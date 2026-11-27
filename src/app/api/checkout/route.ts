import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, users, cartItems } from "@/db/schema";
import { getAuthenticatedUser } from "@/db/auth-helper";
import { eq } from "drizzle-orm";
import { validateAndCalculateCoupon } from "@/utils/coupon";
import { calculateShippingFee } from "@/utils/shipping";
import { getShippingConfig } from "@/utils/shipping-server";

export async function POST(req: Request) {
  try {
    const { items, totalAmount, paymentMethod, shippingAddress, couponCode } = await req.json();
    const user = await getAuthenticatedUser("auth_session");

    if (!user) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    // Validate Coupon securely if provided
    let discountAmount = 0;
    if (couponCode) {
      const couponValidation = await validateAndCalculateCoupon(couponCode, items, user.id);
      if (!couponValidation.valid) {
        return NextResponse.json({ success: false, error: couponValidation.error || "Invalid coupon" }, { status: 400 });
      }
      discountAmount = couponValidation.discountAmount;
    }

    // Recalculate subtotal and verify expected total (including admin-managed courier fee)
    const subtotal = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
    const shippingConfig = await getShippingConfig();
    const domesticShippingFee = calculateShippingFee(subtotal, items.length, shippingConfig);
    const expectedTotal = Math.max(0, subtotal + domesticShippingFee - discountAmount);

    if (totalAmount !== undefined && Math.abs(totalAmount - expectedTotal) > 1.0) {
      return NextResponse.json({
        success: false,
        error: `Total amount mismatch. Expected: ₹${expectedTotal}, Received: ₹${totalAmount}`
      }, { status: 400 });
    }

    // Append new address to user's saved addresses
    if (shippingAddress) {
      let addresses: string[] = [];
      if (user.address) {
        try {
          addresses = JSON.parse(user.address);
          if (!Array.isArray(addresses)) addresses = [user.address];
        } catch {
          addresses = [user.address];
        }
      }
      if (!addresses.includes(shippingAddress)) {
        addresses.push(shippingAddress);
        await db.update(users)
          .set({ address: JSON.stringify(addresses) })
          .where(eq(users.id, user.id));
      }
    }

    // Create Order (Test Mode / Gateway Bypass -> status: Confirmed, paymentStatus: paid)
    const [newOrder] = await db.insert(orders).values({
      userId: user.id,
      totalAmount: expectedTotal,
      status: "Confirmed",
      paymentStatus: "paid",
      paymentGateway: "test_bypass",
      shippingAddress: shippingAddress,
      couponCode: couponCode || null,
      discountAmount: discountAmount || 0,
      createdAt: new Date().toISOString(),
    }).returning();

    // Create Order Items
    for (const item of items) {
      await db.insert(orderItems).values({
        orderId: newOrder.id,
        productId: Number(item.productId),
        quantity: item.quantity,
        price: item.price,
        size: item.size || "Standard Kit",
        color: item.color || null,
        customizations: item.customizations ? JSON.stringify(item.customizations) : null,
      });
    }

    // Clear cart items for this user
    await db.delete(cartItems).where(eq(cartItems.userId, user.id));

    return NextResponse.json({ success: true, orderId: newOrder.id });
  } catch (error: any) {
    console.error("Checkout API Error:", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}

