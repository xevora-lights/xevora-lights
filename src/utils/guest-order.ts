import { SignJWT, jwtVerify } from "jose";
import { getSessionSecretKey } from "@/utils/auth-token";

// Guest buyers have no account, so their order page is opened with a signed
// link instead. The key is derived from the session secret but is different
// from it, so an order link can never be used as a login session (or the
// other way round).
function getGuestOrderKey(): Uint8Array {
  const base = new TextDecoder().decode(getSessionSecretKey());
  return new TextEncoder().encode(`${base}:guest-order-link`);
}

export async function createGuestOrderToken(orderId: number): Promise<string> {
  return await new SignJWT({ oid: orderId, typ: "guest_order" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(getGuestOrderKey());
}

export async function verifyGuestOrderToken(token: string, orderId: number): Promise<boolean> {
  if (!token || !Number.isInteger(orderId)) return false;
  try {
    const { payload } = await jwtVerify(token, getGuestOrderKey());
    return payload.typ === "guest_order" && payload.oid === orderId;
  } catch {
    return false;
  }
}

export async function guestOrderPath(orderId: number, payment?: "success" | "pending"): Promise<string> {
  const token = await createGuestOrderToken(orderId);
  const params = new URLSearchParams({ id: String(orderId), t: token });
  if (payment) params.set("payment", payment);
  return `/order-status?${params.toString()}`;
}

// Pulls "Name: …" and "Contact: …" out of the shipping address string the
// cart builds, so guest orders still show a name and phone in Admin.
export function parseAddressContact(address: string | null | undefined): { name: string | null; phone: string | null } {
  if (!address) return { name: null, phone: null };
  const name = /Name:\s*([^,]+)/i.exec(address)?.[1]?.trim() || null;
  const phone = /Contact:\s*([+\d\s-]+)/i.exec(address)?.[1]?.trim() || null;
  return { name, phone };
}
