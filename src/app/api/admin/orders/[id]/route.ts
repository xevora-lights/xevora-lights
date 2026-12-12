import { verifyAdminRequest } from "@/utils/auth";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, productReviews } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notifyOrderStage, requestBaseUrl } from "@/utils/order-paid";

async function isAdmin(request?: Request) {
  return !!(await verifyAdminRequest(request));
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!await isAdmin(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { status, paymentStatus, phonepePaymentId, cancellationReason } = await req.json();
    const orderId = parseInt(id);

    if (!status && !paymentStatus) {
      return NextResponse.json({ success: false, error: "Status or Payment Status is required" }, { status: 400 });
    }

    // Fetch current order status
    const currentOrder = await db.select({ status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!currentOrder.length) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    const currentStatus = currentOrder[0].status?.toLowerCase() || "";
    if (currentStatus === "cancelled") {
      return NextResponse.json({ success: false, error: "Cannot modify a cancelled order" }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};

    if (status) {
      if (status.toLowerCase() === "cancelled" && (currentStatus === "shipped" || currentStatus === "delivered")) {
        return NextResponse.json(
          { success: false, error: "Cannot cancel an order that has already been shipped or delivered" },
          { status: 400 }
        );
      }
      if (status.toLowerCase() === "cancelled") {
        updateData.status = "Cancelled";
        updateData.cancellationReason = cancellationReason || "Cancelled by store administrator";
        updateData.cancelledBy = "admin";
      } else {
        updateData.status = status;
      }
    }

    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
    }

    if (phonepePaymentId !== undefined) {
      updateData.phonepePaymentId = phonepePaymentId;
    }

    await db.update(orders)
      .set(updateData)
      .where(eq(orders.id, orderId));

    // Tell the buyer when the order moves to Shipped, Delivered or Cancelled
    const newStatus = typeof updateData.status === "string" ? updateData.status.toLowerCase() : "";
    if ((newStatus === "shipped" || newStatus === "delivered" || newStatus === "cancelled") && newStatus !== currentStatus) {
      await notifyOrderStage(orderId, newStatus, requestBaseUrl(req));
    }

    return NextResponse.json({ success: true, message: "Order updated successfully" });
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}

/**
 * Permanently deletes an order with its items and any reviews linked to it.
 * Meant for clearing test orders; real orders should be cancelled instead.
 */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!await isAdmin(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const orderId = parseInt(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ success: false, error: "Invalid order ID" }, { status: 400 });
  }

  try {
    const existing = await db.select({ id: orders.id }).from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!existing.length) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    // Delete child rows explicitly: SQLite only cascades when foreign keys are switched on
    await db.transaction(async (tx) => {
      await tx.delete(productReviews).where(eq(productReviews.orderId, orderId));
      await tx.delete(orderItems).where(eq(orderItems.orderId, orderId));
      await tx.delete(orders).where(eq(orders.id, orderId));
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Admin Orders] Delete failed:", error);
    return NextResponse.json({ success: false, error: "Failed to delete order" }, { status: 500 });
  }
}
