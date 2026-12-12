import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, orderItems, products, productVariations, users } from "@/db/schema";
import { guestOrderPath, parseAddressContact } from "@/utils/guest-order";
import { sendCancellationAlert, sendOrderEmails, sendOrderStatusEmail, type OrderStage } from "@/utils/order-email";

type OrderRow = typeof orders.$inferSelect;

/** Base URL for links in emails: NEXT_PUBLIC_BASE_URL, else the request's own host. */
export function requestBaseUrl(req: Request): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "https";
  return (process.env.NEXT_PUBLIC_BASE_URL || (host ? `${proto}://${host}` : "https://xevoralights.com")).replace(/\/+$/, "");
}

/** Buyer's name, phone and email (from the address, else their account) and the page where they can see the order. */
async function getOrderCustomer(order: OrderRow) {
  const contact = parseAddressContact(order.shippingAddress);
  let email = /Email:\s*([^,\s]+@[^,\s]+)/i.exec(order.shippingAddress || "")?.[1] || null;
  let name = contact.name;
  let phone = contact.phone;
  if (order.userId) {
    const [user] = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
    email = email || user?.email || null;
    name = name || user?.fullName || null;
    phone = phone || user?.phoneNumber || null;
  }
  const orderPath = order.userId ? "/profile/orders" : await guestOrderPath(order.id);
  return { name, phone, email, orderPath };
}

/**
 * Emails the buyer that their order has shipped (with tracking), been delivered or
 * been cancelled (with the refund note; a customer cancellation also alerts the store).
 * Only for paid orders; skipped when no email is known. Never throws.
 */
export async function notifyOrderStage(orderId: number, stage: OrderStage, baseUrl: string): Promise<void> {
  try {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order || order.paymentStatus !== "paid") return;
    const customer = await getOrderCustomer(order);
    if (stage === "cancelled" && order.cancelledBy === "customer") {
      await sendCancellationAlert({
        orderId,
        totalAmount: order.totalAmount,
        customerName: customer.name,
        customerPhone: customer.phone,
        reason: order.cancellationReason,
      }).catch((error) => console.error(`[Order Email] Failed to send cancellation alert for order #${orderId}:`, error));
    }
    if (!customer.email) {
      console.log(`[Order Email] No email for order #${orderId}; ${stage} email not sent.`);
      return;
    }
    await sendOrderStatusEmail({
      stage,
      orderId,
      customerName: customer.name,
      customerEmail: customer.email,
      courier: order.courierServiceName,
      trackingNumber: order.trackingNumber,
      trackingLink: order.trackingLink,
      estimatedDelivery: order.estimatedDeliveryDate,
      orderUrl: `${baseUrl}${customer.orderPath}`,
      totalAmount: order.totalAmount,
      cancellationReason: order.cancellationReason,
      cancelledBy: order.cancelledBy,
    });
  } catch (error) {
    console.error(`[Order Email] Failed to send ${stage} email for order #${orderId}:`, error);
  }
}

/**
 * Marks an order paid exactly once (the PhonePe redirect and webhook can both
 * arrive). Only the call that actually flips it from pending to paid reduces
 * stock and sends the order emails, so a repeated notification does nothing.
 * Returns true if this call marked it paid.
 */
export async function markOrderPaid(order: OrderRow, txnId: string | null, baseUrl: string): Promise<boolean> {
  const updated = await db
    .update(orders)
    .set({
      // If the customer cancelled while payment was in flight, keep it cancelled (needs a refund)
      status: order.status === "payment_pending" ? "pending" : order.status,
      paymentStatus: "paid",
      phonepePaymentId: txnId,
    })
    .where(and(eq(orders.id, order.id), eq(orders.paymentStatus, "pending")))
    .returning({ id: orders.id });

  if (!updated.length) return false;

  const items = await db
    .select({
      productId: orderItems.productId,
      variationId: orderItems.variationId,
      quantity: orderItems.quantity,
      price: orderItems.price,
      size: orderItems.size,
      name: products.name,
    })
    .from(orderItems)
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id));

  // Reduce stock (never below 0). Admin sets the product total and the edition's
  // stock together, so keep both in step.
  try {
    for (const item of items) {
      const qty = Math.max(0, item.quantity || 0);
      if (!qty) continue;
      if (item.productId) {
        await db
          .update(products)
          .set({ stock: sql`max(coalesce(${products.stock}, 0) - ${qty}, 0)` })
          .where(eq(products.id, item.productId));
      }
      if (item.variationId) {
        await db
          .update(productVariations)
          .set({ stock: sql`max(${productVariations.stock} - ${qty}, 0)` })
          .where(eq(productVariations.id, item.variationId));
      }
    }
  } catch (error) {
    console.error(`[Order Paid] Failed to update stock for order #${order.id}:`, error);
  }

  try {
    const customer = await getOrderCustomer(order);
    await sendOrderEmails({
      orderId: order.id,
      totalAmount: order.totalAmount,
      discountAmount: order.discountAmount,
      couponCode: order.couponCode,
      shippingAddress: order.shippingAddress,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
      isGuest: !order.userId,
      items: items.map((i) => ({ name: i.name || "Xevora QuadBeam Pro", size: i.size, quantity: i.quantity, price: i.price })),
      orderUrl: `${baseUrl}${customer.orderPath}`,
    });
  } catch (error) {
    console.error(`[Order Paid] Failed to send emails for order #${order.id}:`, error);
  }

  return true;
}

/** Returns the stock problem for a cart, or null if everything is available. */
export async function checkStock(
  items: { productId: number; variationId?: number | null; quantity: number }[]
): Promise<string | null> {
  const ids = [...new Set(items.map((i) => i.productId))];
  if (!ids.length) return null;
  const rows = await db.select({ id: products.id, name: products.name, stock: products.stock }).from(products).where(inArray(products.id, ids));
  for (const id of ids) {
    const row = rows.find((r) => r.id === id);
    const wanted = items.filter((i) => i.productId === id).reduce((s, i) => s + (i.quantity || 0), 0);
    const available = Math.max(0, row?.stock ?? 0);
    if (available <= 0) return `Sorry, ${row?.name || "this product"} is out of stock right now.`;
    if (wanted > available) return `Only ${available} left of ${row?.name || "this product"}. Please reduce the quantity in your cart.`;
  }
  return null;
}
