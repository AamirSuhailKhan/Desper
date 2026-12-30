import crypto from "node:crypto";

export const DEFAULT_REFERRAL_COMMISSION_PCT = 20;

export function generateReferralCode(accountId: string): string {
  const short = accountId.replaceAll("-", "").slice(0, 6).toUpperCase();
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `DESPER-${short}-${suffix}`;
}

export function isValidReferralCode(code: string | null | undefined): boolean {
  if (!code) return false;
  return /^[A-Z0-9_-]{4,32}$/.test(code.trim().toUpperCase());
}

export const DEFAULT_USD_TO_INR_FX_RATE = 85;

export function getUsdToInrFxRate(): number {
  const raw = Number(process.env.USD_TO_INR_FX_RATE);
  if (Number.isFinite(raw) && raw > 0 && raw < 500) {
    return raw;
  }
  return DEFAULT_USD_TO_INR_FX_RATE;
}

/**
 * Converts a Razorpay payment minor-unit amount (INR paise or USD cents)
 * into INR paise for storage in `referral_commissions.invoice_amount_paise`
 * (which is INR-paise-only in migration 075).
 */
export function normalizeInvoiceAmountToPaise(
  amountMinor: number,
  currency: string | null | undefined,
  usdToInrRate: number = getUsdToInrFxRate(),
): { amountPaise: number; sourceCurrency: "INR" | "USD"; converted: boolean } {
  if (!Number.isFinite(amountMinor) || amountMinor <= 0) {
    return { amountPaise: 0, sourceCurrency: "INR", converted: false };
  }
  const normalized = (currency ?? "INR").trim().toUpperCase();
  if (normalized === "USD") {
    return {
      amountPaise: Math.round(amountMinor * usdToInrRate),
      sourceCurrency: "USD",
      converted: true,
    };
  }
  return {
    amountPaise: Math.round(amountMinor),
    sourceCurrency: "INR",
    converted: false,
  };
}

export function computeReferralCommissionPaise(
  invoiceAmountPaise: number,
  commissionPct: number = DEFAULT_REFERRAL_COMMISSION_PCT,
): number {
  if (!Number.isFinite(invoiceAmountPaise) || invoiceAmountPaise <= 0) return 0;
  if (!Number.isFinite(commissionPct) || commissionPct <= 0 || commissionPct > 50) {
    return 0;
  }
  return Math.round((invoiceAmountPaise * commissionPct) / 100);
}

export function canAttributeReferral(
  referrerAccountId: string,
  referredAccountId: string,
): boolean {
  return Boolean(referrerAccountId && referredAccountId && referrerAccountId !== referredAccountId);
}
