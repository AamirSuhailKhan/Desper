import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, toErrorResponse } from "@/lib/auth/account";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import {
  DEFAULT_REFERRAL_COMMISSION_PCT,
  canAttributeReferral,
  generateReferralCode,
  isValidReferralCode,
} from "@/lib/commercial/referrals";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

const AttributeSchema = z.object({
  code: z.string().trim().min(4).max(32).optional(),
  useCookie: z.boolean().optional(),
});

export async function GET() {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `referral-get:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.referral,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const admin = supabaseAdmin();

    let { data: codeRow } = await admin
      .from("referral_codes")
      .select("id, code, commission_pct, created_at")
      .eq("referrer_account_id", ctx.accountId)
      .maybeSingle();

    if (!codeRow) {
      const code = generateReferralCode(ctx.accountId);
      const { data: created } = await admin
        .from("referral_codes")
        .insert({
          referrer_account_id: ctx.accountId,
          code,
          commission_pct: DEFAULT_REFERRAL_COMMISSION_PCT,
        })
        .select("id, code, commission_pct, created_at")
        .maybeSingle();
      codeRow = created ?? null;
    }

    const [{ count: referredCount }, { data: commissions }] = await Promise.all([
      codeRow?.id
        ? admin
            .from("referral_attributions")
            .select("referred_account_id", { count: "exact", head: true })
            .eq("referral_code_id", codeRow.id)
        : Promise.resolve({ count: 0 }),
      admin
        .from("referral_commissions")
        .select("id, referred_account_id, invoice_amount_paise, commission_paise, status, created_at")
        .eq("referrer_account_id", ctx.accountId)
        .order("created_at", { ascending: false }),
    ]);

    const rows = (commissions ?? []) as Array<{
      id: string;
      invoice_amount_paise: number;
      commission_paise: number;
      status: string;
      created_at: string;
    }>;

    const pendingPaise = rows
      .filter((r) => r.status === "pending" || r.status === "approved")
      .reduce((acc, r) => acc + r.commission_paise, 0);
    const paidPaise = rows
      .filter((r) => r.status === "paid")
      .reduce((acc, r) => acc + r.commission_paise, 0);

    return NextResponse.json({
      code: codeRow?.code ?? null,
      commissionPct: Number(codeRow?.commission_pct ?? DEFAULT_REFERRAL_COMMISSION_PCT),
      referredCount: referredCount ?? 0,
      pendingPaise,
      paidPaise,
      commissions: rows,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      const rawValue = part.slice(eq + 1).trim();
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const ctx = await requireRole("owner");
    const limit = checkRateLimit(
      `referral-post:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.referral,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const raw = await request.json().catch(() => ({}));
    const parsed = AttributeSchema.safeParse(raw ?? {});
    const cookieCode = readCookie(request.headers.get("cookie"), "desper_ref")?.trim();
    const candidateCode =
      (parsed.success ? parsed.data.code : undefined) ?? cookieCode;
    const forwardedProto = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim()
      .toLowerCase();
    const isHttps =
      forwardedProto === "https" || request.url.startsWith("https://");
    const clearRefCookie = (res: NextResponse) => {
      if (cookieCode) {
        res.cookies.set("desper_ref", "", {
          httpOnly: true,
          sameSite: "lax",
          secure: isHttps,
          maxAge: 0,
          path: "/",
        });
      }
      return res;
    };

    if (parsed.success && parsed.data.useCookie && !candidateCode) {
      return NextResponse.json({ success: true, attributed: false });
    }
    if (!parsed.success || !candidateCode || !isValidReferralCode(candidateCode)) {
      return clearRefCookie(
        NextResponse.json({ error: "Invalid referral code" }, { status: 400 }),
      );
    }

    const admin = supabaseAdmin();
    const { data: codeRow } = await admin
      .from("referral_codes")
      .select("id, referrer_account_id")
      .eq("code", candidateCode.toUpperCase())
      .maybeSingle();

    if (!codeRow) {
      return clearRefCookie(
        NextResponse.json({ error: "Referral code not found" }, { status: 404 }),
      );
    }
    if (!canAttributeReferral(codeRow.referrer_account_id, ctx.accountId)) {
      return clearRefCookie(
        NextResponse.json({ error: "Self-referrals are not allowed" }, { status: 400 }),
      );
    }

    const { error } = await admin.from("referral_attributions").insert({
      referred_account_id: ctx.accountId,
      referral_code_id: codeRow.id,
    });

    if (error && (error as { code?: string }).code !== "23505") {
      console.error("[referrals] attribution insert error:", error.message);
      return NextResponse.json(
        { error: "Failed to save referral attribution" },
        { status: 500 },
      );
    }

    return clearRefCookie(NextResponse.json({ success: true, attributed: true }));
  } catch (err) {
    return toErrorResponse(err);
  }
}
