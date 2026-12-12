import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { guestOrderPath, parseAddressContact } from "@/utils/guest-order";

export const dynamic = "force-dynamic";

// Best-effort brute-force guard: a few tries per address per 15 minutes.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRIES = 8;
const attempts = new Map<string, { count: number; since: number }>();

function tooManyTries(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.since > WINDOW_MS) {
    attempts.set(key, { count: 1, since: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_TRIES;
}

const lastTen = (value: string) => value.replace(/\D/g, "").slice(-10);

/**
 * "Find my order": order number + the mobile number used at checkout.
 * On a match it returns the signed order link, the same one sent after payment.
 */
export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (tooManyTries(ip)) {
    return NextResponse.json(
      { success: false, error: "Too many attempts. Please wait 15 minutes or contact us on WhatsApp." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const orderId = Number(String(body.orderId ?? "").replace(/\D/g, ""));
  const phone = lastTen(String(body.phone ?? ""));

  if (!Number.isInteger(orderId) || orderId <= 0 || phone.length !== 10) {
    return NextResponse.json(
      { success: false, error: "Please enter your order number and the 10-digit mobile number you used at checkout." },
      { status: 400 }
    );
  }

  const notFound = NextResponse.json(
    { success: false, error: "We couldn't find an order with that order number and mobile number. Please check both and try again." },
    { status: 404 }
  );

  try {
    const [order] = await db
      .select({ id: orders.id, shippingAddress: orders.shippingAddress, paymentStatus: orders.paymentStatus, status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    // Orders still waiting for payment aren't real orders yet
    if (!order || order.status === "payment_pending") return notFound;

    const contact = parseAddressContact(order.shippingAddress).phone;
    if (!contact || lastTen(contact) !== phone) return notFound;

    attempts.delete(ip);
    return NextResponse.json({ success: true, url: await guestOrderPath(order.id) });
  } catch (error) {
    console.error("[Find Order] Lookup failed:", error);
    return NextResponse.json({ success: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
