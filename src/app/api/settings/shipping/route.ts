import { NextResponse } from "next/server";
import { getShippingConfig } from "@/utils/shipping-server";

export const dynamic = "force-dynamic";

/**
 * Public endpoint returning the active admin-configured shipping fee and free-shipping threshold.
 */
export async function GET() {
  try {
    const config = await getShippingConfig();
    return NextResponse.json({ success: true, data: config });
  } catch (error) {
    console.error("[GET /api/settings/shipping] Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load shipping configuration" },
      { status: 500 }
    );
  }
}
