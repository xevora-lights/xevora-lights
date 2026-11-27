import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import {
  DEFAULT_SHIPPING_CONFIG,
  parseShippingConfig,
  SHIPPING_SETTING_KEY,
  type ShippingConfig,
} from "./shipping";

/**
 * Fetches the admin-managed shipping configuration from site_settings.
 * Falls back to DEFAULT_SHIPPING_CONFIG if not yet configured.
 */
export async function getShippingConfig(): Promise<ShippingConfig> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, SHIPPING_SETTING_KEY))
      .limit(1);

    if (!rows.length) {
      return { ...DEFAULT_SHIPPING_CONFIG };
    }

    return parseShippingConfig(rows[0].value);
  } catch (error) {
    console.error("[ShippingConfig] Failed to load shipping_config, using default:", error);
    return { ...DEFAULT_SHIPPING_CONFIG };
  }
}
