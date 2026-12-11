import { db } from "@/db";
import { products, productVariations } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";

export const MAX_ITEM_QUANTITY = 50;

export interface IncomingCartItem {
  productId: unknown;
  quantity: unknown;
  price?: unknown;
  size?: unknown;
  color?: unknown;
  variationId?: unknown;
  customizations?: unknown;
}

export interface PricedCartItem {
  productId: number;
  variationId: number | null;
  quantity: number;
  price: number; // unit price taken from the database, never from the client
  size: string;
  color: string | null;
  customizations: unknown;
}

export type PricingResult =
  | { ok: true; items: PricedCartItem[]; subtotal: number }
  | { ok: false; error: string };

/**
 * Kits the store no longer sells. A cart saved in the browser before they were removed can
 * still hold one, so checkout refuses them instead of charging for a kit that will not ship.
 */
const DISCONTINUED_KITS = ["Solo Creator Kit", "Pro Master Kit", "Cinema Duo Kit"];

function isDiscontinuedKit(size: string): boolean {
  return DISCONTINUED_KITS.some((kit) => size.startsWith(kit));
}

/**
 * Re-prices cart items from the database. The client-supplied price is only used to detect a
 * stale cart (price changed since the item was added), never to decide what is charged.
 */
export async function priceCartItems(rawItems: unknown): Promise<PricingResult> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: "Cart items are required" };
  }

  const items = rawItems as IncomingCartItem[];
  const productIds: number[] = [];
  for (const item of items) {
    const productId = Number(item?.productId);
    const quantity = Number(item?.quantity);
    if (!Number.isInteger(productId) || productId <= 0) {
      return { ok: false, error: "Invalid product in cart" };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
      return { ok: false, error: `Quantity must be a whole number between 1 and ${MAX_ITEM_QUANTITY}` };
    }
    productIds.push(productId);
  }

  const uniqueIds = [...new Set(productIds)];
  const productRows = await db
    .select()
    .from(products)
    .where(and(inArray(products.id, uniqueIds), eq(products.isActive, true)));
  const productMap = new Map(productRows.map((p) => [p.id, p]));

  const variationRows = await db
    .select()
    .from(productVariations)
    .where(inArray(productVariations.productId, uniqueIds));

  const priced: PricedCartItem[] = [];
  for (const item of items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    const product = productMap.get(productId);
    if (!product) {
      return { ok: false, error: "A product in your cart is no longer available. Please refresh your cart." };
    }

    const size = typeof item.size === "string" && item.size ? item.size : "Standard Kit";
    const color = typeof item.color === "string" && item.color ? item.color : null;

    if (isDiscontinuedKit(size)) {
      return {
        ok: false,
        error: `The ${size} is no longer sold. Please remove it from your cart and add ${product.name} again.`,
      };
    }

    // Use a variation only if it really belongs to this product
    const requestedVariationId = Number(item.variationId);
    const variation =
      variationRows.find((v) => v.id === requestedVariationId && v.productId === productId) ||
      variationRows.find(
        (v) => v.productId === productId && v.size === size && (v.color ?? null) === color
      );

    const basePrice = variation
      ? variation.salePrice || variation.mrp || product.salePrice || product.basePrice
      : product.salePrice || product.basePrice;
    const unitPrice = basePrice;

    if (!(unitPrice > 0)) {
      return { ok: false, error: "A product in your cart has no valid price." };
    }

    const clientPrice = Number(item.price);
    if (item.price !== undefined && Math.abs(clientPrice - unitPrice) > 0.5) {
      return {
        ok: false,
        error: `The price of ${product.name} has changed to ₹${unitPrice}. Please remove it from your cart and add it again.`,
      };
    }

    priced.push({
      productId,
      variationId: variation?.id ?? null,
      quantity,
      price: unitPrice,
      size,
      color,
      customizations: item.customizations ?? null,
    });
  }

  const subtotal = priced.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { ok: true, items: priced, subtotal };
}

/** PhonePe order states that mean the payment definitely did not and will not go through. */
export const PHONEPE_FAILED_STATES = ["FAILED", "PAYMENT_ERROR", "PAYMENT_DECLINED", "CANCELLED", "EXPIRED", "TIMED_OUT"];
export const PHONEPE_SUCCESS_STATES = ["COMPLETED", "PAYMENT_SUCCESS", "SUCCESS"];
