import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, orderItems, products, productVariations, users } from "@/db/schema";
import { guestOrderPath, parseAddressContact } from "@/utils/guest-order";
import { sendOrderEmails } from "@/utils/order-email";

type OrderRow = typeof orders.$inferSelect;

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
    const contact = parseAddressContact(order.shippingAddress);
    let customerEmail = /Email:\s*([^,\s]+@[^,\s]+)/i.exec(order.shippingAddress || "")?.[1] || null;
    let customerName = contact.name;
    let customerPhone = contact.phone;
    if (order.userId) {
      const [user] = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
      customerEmail = customerEmail || user?.email || null;
      customerName = customerName || user?.fullName || null;
      customerPhone = customerPhone || user?.phoneNumber || null;
    }
    const orderPath = order.userId ? "/profile/orders" : await guestOrderPath(order.id);
    await sendOrderEmails({
      orderId: order.id,
      totalAmount: order.totalAmount,
      discountAmount: order.discountAmount,
      couponCode: order.couponCode,
      shippingAddress: order.shippingAddress,
      customerName,
      customerPhone,
      customerEmail,
      isGuest: !order.userId,
      items: items.map((i) => ({ name: i.name || "Xevora QuadBeam Pro", size: i.size, quantity: i.quantity, price: i.price })),
      orderUrl: `${baseUrl}${orderPath}`,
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
