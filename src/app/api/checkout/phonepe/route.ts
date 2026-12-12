import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, users } from "@/db/schema";
import { getAuthenticatedUser } from "@/db/auth-helper";
import { eq } from "drizzle-orm";
import { validateAndCalculateCoupon } from "@/utils/coupon";
import { getPhonePeClient } from "@/utils/phonepe";
import { calculateShippingFee } from "@/utils/shipping";
import { getShippingConfig } from "@/utils/shipping-server";
import { StandardCheckoutPayRequest } from "@phonepe-pg/pg-sdk-node";
import { priceCartItems } from "@/utils/pricing";
import { randomBytes } from "crypto";
import { checkStock } from "@/utils/order-paid";

export async function POST(req: Request) {
  try {
    // Signed-in buyers get the order on their account; everyone else checks out
    // as a guest and is sent to a signed order-status link after payment.
    const user = await getAuthenticatedUser("auth_session");

    const { items: rawItems, totalAmount, shippingAddress: rawShippingAddress, couponCode } = await req.json();

    const shippingAddress = typeof rawShippingAddress === "string" ? rawShippingAddress.trim() : "";
    if (!shippingAddress || shippingAddress.length > 600) {
      return NextResponse.json(
        { success: false, error: "Shipping address is required" },
        { status: 400 }
      );
    }

    // Guests type the address on the spot, so check it has a name, a 6-digit
    // pincode and a 10-digit Indian mobile number before taking payment.
    if (!user) {
      const name = /Name:\s*([^,]+)/i.exec(shippingAddress)?.[1]?.trim() || "";
      const pincode = /Pincode:\s*(\d+)/i.exec(shippingAddress)?.[1] || "";
      const phoneDigits = (/Contact:\s*([+\d\s-]+)/i.exec(shippingAddress)?.[1] || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      if (!name || !/^[1-9]\d{5}$/.test(pincode) || !/^[6-9]\d{9}$/.test(phoneDigits)) {
        return NextResponse.json(
          { success: false, error: "Please enter your name, a 6-digit pincode and a 10-digit mobile number." },
          { status: 400 }
        );
      }
    }

    // Re-price every item from the database; client-sent prices are never charged
    const pricing = await priceCartItems(rawItems);
    if (!pricing.ok) {
      return NextResponse.json({ success: false, error: pricing.error }, { status: 400 });
    }
    const items = pricing.items;
    const subtotal = pricing.subtotal;

    // Don't take payment for more units than are in stock
    const stockProblem = await checkStock(items);
    if (stockProblem) {
      return NextResponse.json({ success: false, error: stockProblem }, { status: 409 });
    }

    // Validate Coupon securely if provided (against database prices)
    let discountAmount = 0;
    if (couponCode) {
      const couponValidation = await validateAndCalculateCoupon(
        couponCode,
        items,
        user?.id ?? null
      );
      if (!couponValidation.valid) {
        return NextResponse.json(
          { success: false, error: couponValidation.error || "Invalid coupon" },
          { status: 400 }
        );
      }
      discountAmount = couponValidation.discountAmount;
    }

    // Verify expected total including admin-managed domestic express courier
    const shippingConfig = await getShippingConfig();
    const domesticShippingFee = calculateShippingFee(subtotal, items.length, shippingConfig);
    const expectedTotal = Math.max(0, subtotal + domesticShippingFee - discountAmount);

    if (!(expectedTotal > 0)) {
      return NextResponse.json(
        { success: false, error: "Order total must be greater than zero" },
        { status: 400 }
      );
    }

    if (totalAmount !== undefined && Math.abs(Number(totalAmount) - expectedTotal) > 1.0) {
      return NextResponse.json(
        {
          success: false,
          error: `Total amount mismatch. Expected: ₹${expectedTotal}, Received: ₹${totalAmount}`,
        },
        { status: 400 }
      );
    }

    // Append new shipping address to a signed-in user's saved addresses
    if (user && shippingAddress) {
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
        await db
          .update(users)
          .set({ address: JSON.stringify(addresses) })
          .where(eq(users.id, user.id));
      }
    }

    // Generate unique merchant order ID for PhonePe
    const merchantOrderId = `PP_ORDER_${Date.now()}_${randomBytes(8).toString("hex")}`;

    // Create Order in DB with status "payment_pending"
    const [newOrder] = await db
      .insert(orders)
      .values({
        userId: user?.id ?? null,
        totalAmount: expectedTotal,
        status: "payment_pending",
        paymentStatus: "pending",
        paymentGateway: "phonepe",
        phonepeOrderId: merchantOrderId,
        shippingAddress: shippingAddress,
        couponCode: couponCode || null,
        discountAmount: discountAmount || 0,
        createdAt: new Date().toISOString(),
      })
      .returning();

    // Insert Order Items
    for (const item of items) {
      await db.insert(orderItems).values({
        orderId: newOrder.id,
        productId: item.productId,
        variationId: item.variationId,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
        color: item.color,
        customizations: item.customizations
          ? JSON.stringify(item.customizations)
          : null,
      });
    }

    // Construct clean return callback URL without trailing slash or dummy domain
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    const proto = req.headers.get("x-forwarded-proto") || "https";
    const reqOrigin = host ? `${proto}://${host}` : "";
    const rawBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || reqOrigin || "https://xevoralights.com";
    const baseUrl = rawBaseUrl.replace(/\/+$/, "");
    const redirectUrl = `${baseUrl}/api/checkout/phonepe/callback?merchantOrderId=${merchantOrderId}`;

    // PhonePe PG accepts amount in Paise (1 INR = 100 Paise)
    const amountInPaise = Math.round(expectedTotal * 100);

    // Build standard checkout pay request
    const payRequest = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amountInPaise)
      .redirectUrl(redirectUrl)
      .build();

    const phonepeClient = getPhonePeClient();
    const payResponse = await phonepeClient.pay(payRequest);

    if (!payResponse || !payResponse.redirectUrl) {
      return NextResponse.json(
        { success: false, error: "Failed to obtain payment redirect URL from PhonePe" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      redirectUrl: payResponse.redirectUrl,
      merchantOrderId,
      orderId: newOrder.id,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("PhonePe Checkout Initiate Error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
