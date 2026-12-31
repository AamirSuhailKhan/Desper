"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

import {
  CONCIERGE_SETUP_ADDON,
  PLAN_DEFAULTS,
  PRICING_PLANS,
} from "@/lib/commercial/plans";
import {
  CURRENCY_COOKIE_MAX_AGE_SECONDS,
  CURRENCY_COOKIE_NAME,
  formatCount,
  formatPrice,
  getGeoPlanPrice,
  getPricingSubtitle,
  type SupportedCurrency,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { BillingFlowDiagram } from "./billing-diagram";
import { PLAN_HIGHLIGHTS_V2 } from "./data";
import { LV2_SPRING, RollingNumber } from "./motion-primitives";

const COST_ROWS = [
  {
    num: "01",
    title: "Flat monthly fee to Desper",
    detail: "Shared inbox, booking, waitlist, 0–100 safety checks, and sales boards included.",
  },
  {
    num: "02",
    title: "Direct Meta billing at official rates",
    detail: "0% markup. Meta includes 1,000 free monthly service replies on each number.",
  },
  {
    num: "03",
    title: "Standard GST or local tax",
    detail: "India plans exclude 18% GST. International USD plans may add local taxes.",
  },
  {
    num: "04",
    title: "Optional guided setup & AI",
    detail: "1:1 setup is ₹2,499 + GST ($29 globally), free on annual Growth, Business, or Agency.",
  },
] as const;

function writeCurrencyCookie(next: SupportedCurrency): void {
  if (typeof document === "undefined") return;
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${CURRENCY_COOKIE_NAME}=${next}; Path=/; Max-Age=${CURRENCY_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

export function PricingAndCalculator({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
} = {}) {
  const router = useRouter();
  const [monthlyReplies, setMonthlyReplies] = useState(1400);
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");

  const freeIncluded = Math.min(monthlyReplies, 1000);
  const billableReplies = Math.max(0, monthlyReplies - 1000);
  const approxMetaInr = Math.round(billableReplies * 0.115 * 1.18);
  const sliderPct = ((monthlyReplies - 200) / (5000 - 200)) * 100;

  const taxNote = currency === "USD" ? "local taxes may apply" : "excl. 18% GST";
  const setupFeeLabel =
    currency === "USD"
      ? formatPrice(CONCIERGE_SETUP_ADDON.amountUsd, "USD")
      : `${formatPrice(CONCIERGE_SETUP_ADDON.amountInr, "INR")} + GST`;

  const handleCurrencyChange = (next: SupportedCurrency) => {
    if (next === currency) return;
    writeCurrencyCookie(next);
    setCurrency(next);
    router.refresh();
  };

  return (
    <section
      id="pricing"
      aria-label="Transparent pricing and India Meta calculator"
      className="lv2-band scroll-mt-24 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Top 12-col split: 5-col editorial hairline breakdown + 7-col silver calculator */}
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[clamp(1.95rem,3vw,2.75rem)] leading-[1.08] font-medium tracking-[-0.035em] text-balance text-[#18181B]">
              Simple costs.
              <br />
              Zero hidden markup.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#52525B]">
              One predictable fee for your workspace. WhatsApp messages bill directly to Meta at
              official rates with no prepaid wallet lock-in.
            </p>

            <ol className="mt-8 divide-y divide-[#DCE0E8] border-y border-[#DCE0E8]">
              {COST_ROWS.map((row) => (
                <li key={row.num} className="flex items-start gap-4 py-4">
                  <span className="lv2-tabular mt-0.5 text-xs font-medium text-[#5E626A]">
                    {row.num}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#18181B]">{row.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#52525B]">{row.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7">
            <div className="lv2-bezel rounded-[22px] p-2.5 sm:p-3">
              <div className="rounded-[16px] border border-[#D4D9E2] bg-[#FFFFFF] p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[#18181B]">
                      India Meta reply estimator
                    </h3>
                    <p className="mt-1 text-xs text-[#5E626A]">
                      Slide monthly service replies on one WhatsApp number to preview Meta billing.
                    </p>
                  </div>
                  <span className="rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-[#18181B]">
                    Desper markup: ₹0
                  </span>
                </div>

                {/* Custom silver-and-yellow slider with tactile thumb */}
                <div className="mt-8 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#52525B]">
                      Monthly service replies
                    </span>
                    <RollingNumber
                      value={monthlyReplies}
                      className="lv2-tabular font-display text-2xl font-medium text-[#18181B]"
                    />
                  </div>
                  <div className="relative flex h-11 items-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-[#E6E9EF]"
                    >
                      <div
                        style={{ width: `${sliderPct}%` }}
                        className="h-full rounded-full bg-[#FACC15]"
                      />
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={5000}
                      step={100}
                      value={monthlyReplies}
                      aria-label="Estimated monthly service replies"
                      onChange={(e) => setMonthlyReplies(Number(e.target.value))}
                      className="lv2-slider"
                    />
                  </div>
                  <div className="lv2-tabular flex justify-between text-[11px] text-[#5E626A]">
                    <span>200</span>
                    <span>1,000 free</span>
                    <span>5,000</span>
                  </div>
                </div>

                {/* Crisp hairline breakdown with smooth rolling tabular-nums */}
                <div className="mt-7 divide-y divide-[#DCE0E8] overflow-hidden rounded-xl border border-[#DCE0E8]">
                  <div className="flex items-center justify-between px-4 py-3 text-sm">
                    <span className="text-[#52525B]">Free replies included by Meta</span>
                    <RollingNumber
                      value={freeIncluded}
                      className="lv2-tabular font-medium text-[#18181B]"
                    />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 text-sm">
                    <span className="text-[#52525B]">Replies billed by Meta</span>
                    <RollingNumber
                      value={billableReplies}
                      className="lv2-tabular font-medium text-[#18181B]"
                    />
                  </div>
                  <div className="relative flex items-center justify-between bg-[#F4F5F7]/70 px-4 py-3.5 pl-5 text-sm">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                    />
                    <span className="font-medium text-[#18181B]">
                      Est. India Meta charge (incl. 18% GST)
                    </span>
                    <RollingNumber
                      value={approxMetaInr}
                      prefix="₹"
                      className="lv2-tabular font-display text-xl font-medium text-[#18181B]"
                    />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 text-xs text-[#5E626A]">
                    <span>Desper markup fee</span>
                    <span className="lv2-tabular font-semibold text-[#18181B]">₹0</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <p className="max-w-sm text-[11px] leading-relaxed text-[#5E626A]">
                    Uses published India rates checked Dec 27, 2026: ₹0.1150 service/utility/auth,
                    ₹0.8631 marketing (+18% GST). Verify live rates on Meta before budgeting.
                  </p>
                  <Link
                    href="/calculator"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#FACC15] px-5 text-xs font-semibold whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
                  >
                    <span>Check my savings</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Zero-Markup Billing Flow Diagram (Pass 4 — figure-studio) */}
        <BillingFlowDiagram />

        {/* Crisp 4-column hairline plan matrix with spring layoutId toggles */}
        <div className="mt-20 border-t border-[#DCE0E8] pt-14">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-[#18181B] sm:text-3xl">
                Four flat-fee plans.
              </h3>
              <p className="mt-1.5 text-sm text-[#52525B]">
                {getPricingSubtitle(currency, PLAN_DEFAULTS.trialDays)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {/* Billing cycle spring pill */}
              <div
                role="group"
                aria-label="Billing cycle"
                className="inline-flex items-center rounded-full border border-[#DCE0E8] bg-[#F4F5F7] p-0.5 text-xs font-medium"
              >
                {(
                  [
                    { id: "monthly", label: "Monthly" },
                    { id: "annual", label: `Annual · Save ${PLAN_DEFAULTS.annualDiscountPct}%` },
                  ] as const
                ).map((opt) => {
                  const active = billingCycle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBillingCycle(opt.id)}
                      className={cn(
                        "relative rounded-full px-3.5 py-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                        active
                          ? "font-semibold text-[#18181B]"
                          : "text-[#52525B] hover:text-[#18181B]",
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="lv2-billing-pill"
                          transition={LV2_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[#FACC15]"
                        />
                      ) : null}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Currency spring pill */}
              <div
                role="group"
                aria-label="Display currency"
                className="inline-flex items-center gap-0.5 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] p-0.5 text-[11px] font-semibold"
              >
                {(
                  [
                    { code: "INR", label: "INR ₹" },
                    { code: "USD", label: "USD $" },
                  ] as const
                ).map((option) => {
                  const active = currency === option.code;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleCurrencyChange(option.code)}
                      className={cn(
                        "relative rounded-full px-2.5 py-1 transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                        active
                          ? "text-[#18181B]"
                          : "text-[#52525B] hover:text-[#18181B]",
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="lv2-currency-pill"
                          transition={LV2_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-xs"
                        />
                      ) : null}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 grid overflow-hidden rounded-2xl border border-[#DCE0E8] bg-[#FFFFFF] md:grid-cols-2 lg:grid-cols-4">
            {PRICING_PLANS.map((plan, idx) => {
              const unitPrice = getGeoPlanPrice(plan.id, currency, billingCycle);
              const copy = PLAN_HIGHLIGHTS_V2[plan.id];
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "relative flex flex-col justify-between p-6",
                    plan.highlighted ? "bg-[#F4F5F7]/65" : "bg-[#FFFFFF]",
                    idx > 0 && "border-t border-[#DCE0E8] lg:border-t-0 lg:border-l",
                    idx === 1 && "md:border-t-0 md:border-l",
                    idx === 3 && "md:border-l",
                  )}
                >
                  {plan.highlighted ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px] bg-[#FACC15]"
                    />
                  ) : null}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-semibold text-[#18181B]">
                        {plan.name}
                      </h4>
                      {plan.highlighted ? (
                        <span className="rounded bg-[#FACC15] px-2 py-0.5 text-[10px] font-semibold text-[#18181B]">
                          Popular
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 min-h-[34px] text-xs leading-relaxed text-[#52525B]">
                      {copy.tagline}
                    </p>
                    <p className="lv2-tabular mt-5 font-display text-3xl font-medium tracking-[-0.03em] text-[#18181B]">
                      {formatPrice(unitPrice, currency)}
                      <span className="ml-1 text-xs font-normal text-[#5E626A]">/mo</span>
                    </p>
                    <p className="mt-1 text-[11px] text-[#5E626A]">
                      {billingCycle === "annual"
                        ? `Billed yearly · ${taxNote}`
                        : `Billed monthly · ${taxNote}`}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#DCE0E8] pt-5 text-xs text-[#18181B]">
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-[#52525B]" />
                        <span className="lv2-tabular">
                          {formatCount(plan.maxContacts, currency)} customers
                        </span>
                      </li>
                      {copy.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-[#52525B]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/signup?plan=${plan.id}&cycle=${billingCycle}`}
                    className={cn(
                      "mt-6 flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                      plan.highlighted
                        ? "bg-[#FACC15] text-[#18181B] hover:bg-[#EAB308]"
                        : "border border-[#DCE0E8] bg-[#F4F5F7] text-[#18181B] hover:bg-[#E6E9EF]",
                    )}
                  >
                    Start {PLAN_DEFAULTS.trialDays}-day free trial
                  </Link>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-[#5E626A]">
            Optional one-time guided setup is {setupFeeLabel}, or free with annual billing on
            Growth, Business, or Agency.{" "}
            <Link href="/pricing" className="lv2-link font-medium text-[#18181B]">
              See complete plan details
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
