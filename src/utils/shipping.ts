export interface ShippingConfig {
  flatFee: number;
  freeShippingThreshold: number | null;
}

export const SHIPPING_SETTING_KEY = "shipping_config";

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  flatFee: 199,
  freeShippingThreshold: null,
};

/**
 * Safely parses a raw JSON string from site_settings into a validated ShippingConfig.
 * Falls back to DEFAULT_SHIPPING_CONFIG if missing or malformed.
 */
export function parseShippingConfig(raw?: string | null): ShippingConfig {
  if (!raw) return { ...DEFAULT_SHIPPING_CONFIG };

  try {
    const parsed = JSON.parse(raw);
    const flatFee =
      typeof parsed?.flatFee === "number" && Number.isFinite(parsed.flatFee) && parsed.flatFee >= 0
        ? Math.round(parsed.flatFee)
        : DEFAULT_SHIPPING_CONFIG.flatFee;

    const rawThreshold = parsed?.freeShippingThreshold;
    const freeShippingThreshold =
      typeof rawThreshold === "number" && Number.isFinite(rawThreshold) && rawThreshold > 0
        ? Math.round(rawThreshold)
        : null;

    return { flatFee, freeShippingThreshold };
  } catch {
    return { ...DEFAULT_SHIPPING_CONFIG };
  }
}

/**
 * Calculates the applicable domestic shipping fee based on hardware subtotal (before coupons)
 * and item count.
 */
export function calculateShippingFee(
  subtotal: number,
  itemCount: number,
  config: ShippingConfig
): number {
  if (itemCount <= 0) return 0;
  if (
    config.freeShippingThreshold !== null &&
    config.freeShippingThreshold > 0 &&
    subtotal >= config.freeShippingThreshold
  ) {
    return 0;
  }
  return Math.max(0, config.flatFee);
}
