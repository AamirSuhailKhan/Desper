import { NextResponse } from "next/server";
import { requireRole, toErrorResponse } from "@/lib/auth/account";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import { CONCIERGE_SETUP_ADDON } from "@/lib/commercial/plans";
import {
  createRazorpayOrder,
  getRazorpayCredentials,
} from "@/lib/commercial/razorpay";
import { detectCurrencyFromRequest } from "@/lib/geo";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `billing-addon:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.billing,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const creds = getRazorpayCredentials();

    if (!creds) {
      return NextResponse.json(
        {
          error:
            "Razorpay is not configured in this environment yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable Guided Setup orders.",
          code: "BILLING_NOT_CONFIGURED",
        },
        { status: 503 },
      );
    }

    const currency = detectCurrencyFromRequest(request);
    const amountMinor =
      currency === "USD"
        ? CONCIERGE_SETUP_ADDON.amountUsdCents
        : CONCIERGE_SETUP_ADDON.amountPaise;

    const receipt = `setup_${ctx.accountId.slice(0, 8)}_${Date.now()}`;
    const order = await createRazorpayOrder({
      amountPaise: amountMinor,
      currency,
      receipt,
      notes: {
        account_id: ctx.accountId,
        addon_code: CONCIERGE_SETUP_ADDON.code,
        currency,
      },
    });

    const admin = supabaseAdmin();
    // addon_orders.amount_paise stores minor currency units (INR paise or USD cents);
    // Razorpay order ID carries authoritative currency context without altering migrations 001–083.
    const { error } = await admin.from("addon_orders").insert({
      account_id: ctx.accountId,
      addon_code: CONCIERGE_SETUP_ADDON.code,
      amount_paise: amountMinor,
      razorpay_order_id: order.id,
      status: "created",
    });

    if (error) {
      console.error("[billing/setup-addon] insert error:", error.message);
      return NextResponse.json(
        { error: "Failed to record setup add-on order" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      orderId: order.id,
      keyId: creds.keyId,
      amountPaise: amountMinor,
      amountMinor,
      currency,
      addonCode: CONCIERGE_SETUP_ADDON.code,
      name: CONCIERGE_SETUP_ADDON.name,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
