import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, cartItems } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getPhonePeClient, getPhonePeConfig } from "@/utils/phonepe";
import { PHONEPE_FAILED_STATES, PHONEPE_SUCCESS_STATES } from "@/utils/pricing";
import { markOrderPaid } from "@/utils/order-paid";

/**
 * Handle GET/HEAD requests so external monitoring, proxies, or PhonePe verification
 * checks receive an immediate 200 OK.
 */
export async function GET() {
  return NextResponse.json({ success: true, message: "PhonePe webhook endpoint active" }, { status: 200 });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const rawBody = await req.text();

    // Health-check / dashboard registration ping with empty body
    if (!rawBody || rawBody.trim().length === 0) {
      return NextResponse.json(
        { success: true, message: "Webhook validation ping acknowledged" },
        { status: 200 }
      );
    }

    const { username, password } = getPhonePeConfig();
    const phonepeClient = getPhonePeClient();

    let callbackResponse;
    try {
      callbackResponse = phonepeClient.validateCallback(
        username,
        password,
        authHeader,
        rawBody
      );
    } catch (validationError: unknown) {
      console.error("[PhonePe Webhook] Callback validation failed:", validationError);
      return NextResponse.json(
        { success: false, error: "Invalid callback signature or authentication" },
        { status: 401 }
      );
    }

    const payload = callbackResponse?.payload;
    if (!payload) {
      return NextResponse.json(
        { success: true, message: "Ping or non-order payload acknowledged" },
        { status: 200 }
      );
    }

    const merchantOrderId = payload.merchantOrderId || payload.orderId;
    const state = (payload.state || "").toUpperCase();
    const txnId = payload.paymentDetails?.[0]?.transactionId || payload.orderId || null;

    if (!merchantOrderId) {
      return NextResponse.json(
        { success: true, message: "Payload without order ID acknowledged" },
        { status: 200 }
      );
    }

    // Lookup order in DB by phonepeOrderId (merchantOrderId)
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.phonepeOrderId, merchantOrderId))
      .limit(1);

    if (!orderRows.length) {
      console.log(`[PhonePe Webhook] Order not found for merchantOrderId: ${merchantOrderId} (might be test event or already deleted).`);
      return NextResponse.json(
        { success: true, message: "Order not found or already deleted" },
        { status: 200 }
      );
    }

    const order = orderRows[0];
    const isSuccess = PHONEPE_SUCCESS_STATES.includes(state);
    const isFailed = PHONEPE_FAILED_STATES.includes(state);

    if (isSuccess) {
      if (order.paymentStatus === "paid") {
        // Repeated notification: the order may already be shipped or cancelled, so leave it alone
        return NextResponse.json({ success: true, message: "Order already marked paid" });
      }

      // Move order status from "payment_pending" to "pending", paymentStatus to "paid".
      // If the customer cancelled while payment was in flight, keep it cancelled (needs a refund).
      // Marks paid once, reduces stock and sends the order emails
      const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
      const proto = req.headers.get("x-forwarded-proto") || "https";
      const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || (host ? `${proto}://${host}` : "https://xevoralights.com")).replace(/\/+$/, "");
      await markOrderPaid(order, txnId, baseUrl);

      // Clear cart items for the customer ONLY on confirmed payment
      if (order.userId) {
        await db.delete(cartItems).where(eq(cartItems.userId, order.userId));
      }

      console.log(`[PhonePe Webhook] Order #${order.id} payment confirmed successfully.`);
    } else if (isFailed) {
      // Payment definitely failed or was cancelled: Delete unconfirmed pending order record
      // NOTE: Cart items are intentionally NOT deleted, allowing user to retry
      if (order.paymentStatus !== "paid") {
        await db.delete(orderItems).where(eq(orderItems.orderId, order.id));
        await db.delete(orders).where(eq(orders.id, order.id));
        console.log(`[PhonePe Webhook] Order #${order.id} payment failed with state: ${state}. Deleted pending order from DB.`);
      }
    }

    return NextResponse.json({ success: true, message: "Webhook processed" });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[PhonePe Webhook] Error processing webhook:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
