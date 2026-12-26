import {
  PLAN_BY_ID,
  PLAN_DEFAULTS,
  PRICING_PLANS,
  type PlanEntitlements,
  type PlanId,
} from "@/lib/commercial/plans";

export type SupportedCurrency = "INR" | "USD";

export const CURRENCY_COOKIE_NAME = "desper_currency";
export const CURRENCY_COOKIE_MAX_AGE_SECONDS = 2_592_000; // 30 days

export interface GeoPlanPriceConfig {
  id: PlanId;
  monthlyInr: number;
  annualMonthlyInr: number;
  monthlyUsd: number;
  annualMonthlyUsd: number;
  razorpayPlanEnvKeys: {
    INR: { monthly: string; annual: string };
    USD: { monthly: string; annual: string };
  };
  entitlements: PlanEntitlements;
}

const USD_PRICING_BY_PLAN: Record<PlanId, { monthly: number; annualMonthly: number }> = {
  starter: { monthly: 9, annualMonthly: 7 },
  growth: { monthly: 19, annualMonthly: 15 },
  business: { monthly: 29, annualMonthly: 23 },
  agency: { monthly: 49, annualMonthly: 39 },
};

export function getUsdRazorpayPlanEnvKey(
  planId: PlanId,
  billingCycle: "monthly" | "annual" = "monthly",
): string {
  const tier = planId.toUpperCase();
  return billingCycle === "annual"
    ? `RAZORPAY_PLAN_${tier}_ANNUAL_USD`
    : `RAZORPAY_PLAN_${tier}_USD`;
}

export function getInrRazorpayPlanEnvKey(
  planId: PlanId,
  billingCycle: "monthly" | "annual",
): string {
  return `RAZORPAY_PLAN_${planId.toUpperCase()}_${billingCycle.toUpperCase()}`;
}

export const GEO_PRICING_PLANS: readonly GeoPlanPriceConfig[] = PRICING_PLANS.map((plan) => ({
  id: plan.id,
  monthlyInr: plan.monthlyPriceInr,
  annualMonthlyInr: plan.annualMonthlyInr,
  monthlyUsd: USD_PRICING_BY_PLAN[plan.id].monthly,
  annualMonthlyUsd: USD_PRICING_BY_PLAN[plan.id].annualMonthly,
  razorpayPlanEnvKeys: {
    INR: {
      monthly: getInrRazorpayPlanEnvKey(plan.id, "monthly"),
      annual: getInrRazorpayPlanEnvKey(plan.id, "annual"),
    },
    USD: {
      monthly: getUsdRazorpayPlanEnvKey(plan.id, "monthly"),
      annual: getUsdRazorpayPlanEnvKey(plan.id, "annual"),
    },
  },
  entitlements: PLAN_BY_ID[plan.id],
}));

export const GEO_PLAN_BY_ID: Record<PlanId, GeoPlanPriceConfig> = Object.fromEntries(
  GEO_PRICING_PLANS.map((plan) => [plan.id, plan]),
) as Record<PlanId, GeoPlanPriceConfig>;

export function parseCurrencyOverride(value?: string | null): SupportedCurrency | null {
  const normalized = value?.trim().toUpperCase();
  if (normalized === "INR" || normalized === "USD") return normalized;
  return null;
}

/**
 * Resolves visitor currency from an ISO 3166-1 alpha-2 country header.
 * - `'IN'` (case-insensitive) -> `'INR'`
 * - Any other non-empty country code -> `'USD'`
 * - Missing / empty (e.g. localhost dev) -> `'INR'`
 */
export function resolveCurrencyFromCountry(countryCode?: string | null): SupportedCurrency {
  const normalized = countryCode?.trim().toUpperCase();
  if (!normalized) return "INR";
  return normalized === "IN" ? "INR" : "USD";
}

export function getGeoPlanPrice(
  planId: PlanId,
  currency: SupportedCurrency,
  billingCycle: "monthly" | "annual" = "monthly",
): number {
  const plan = GEO_PLAN_BY_ID[planId];
  if (currency === "USD") {
    return billingCycle === "annual" ? plan.annualMonthlyUsd : plan.monthlyUsd;
  }
  return billingCycle === "annual" ? plan.annualMonthlyInr : plan.monthlyInr;
}

export function formatPrice(amount: number, currency: SupportedCurrency): string {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCount(value: number, currency: SupportedCurrency): string {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale).format(value);
}

export function getPricingSubtitle(
  currency: SupportedCurrency,
  trialDays: number = PLAN_DEFAULTS.trialDays,
): string {
  if (currency === "USD") {
    return `Start with a ${trialDays}-day free trial. Prices exclude WhatsApp messaging charges paid directly to Meta. Local taxes may apply.`;
  }
  return `Start with a ${trialDays}-day free trial. Prices exclude 18% GST and WhatsApp messaging charges paid directly to Meta.`;
}

export function getCheckoutPaymentMethodNote(currency: SupportedCurrency): string {
  if (currency === "USD") {
    return "Pay securely with an international credit or debit card. UPI AutoPay is available for INR billing only.";
  }
  return "Pay securely via UPI AutoPay, credit/debit card, or netbanking.";
}
