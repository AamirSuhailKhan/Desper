"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Info } from "lucide-react";

import { CurrencySwitcher } from "@/components/marketing/currency-switcher";
import {
  BILLING_TRANSPARENCY,
  CONCIERGE_SETUP_ADDON,
  PLAN_DEFAULTS,
  formatInr,
  PRICING_PLANS,
} from "@/lib/commercial/plans";
import {
  formatCount,
  formatPrice,
  getGeoPlanPrice,
  getPricingSubtitle,
  type SupportedCurrency,
} from "@/lib/pricing";
import { EASING, SPRING, getStaggerDelay, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

function getPlainPlanHighlights(planId: string, currency: SupportedCurrency): readonly string[] {
  const maxContacts = formatCount(
    PRICING_PLANS.find((p) => p.id === planId)?.maxContacts ?? 0,
    currency,
  );
  switch (planId) {
    case "starter":
      return [
        "1 WhatsApp Business number (0% markup)",
        "2 team members included",
        `Up to ${maxContacts} customers`,
        "Number safety check & free follow-up groups",
        "Utility starters & free-reply meter",
        "1-click cancel & data export",
      ];
    case "growth":
      return [
        "1 WhatsApp Business number (0% markup)",
        "5 team members included",
        `Up to ${maxContacts} customers`,
        "In-chat booking, waitlist & 24h + 1h alerts",
        "8 AM clinic report & no-show recovery",
        "Ad-to-sale tracking & 15 automatic tasks",
        "Guided setup included free on annual billing",
      ];
    case "business":
      return [
        "Up to 3 WhatsApp Business numbers (0% markup)",
        "15 team members included",
        `Up to ${maxContacts} customers`,
        "Everything in Growth + unlimited boards",
        "Team roles & free follow-up groups",
        "Priority email support & free annual setup",
      ];
    case "agency":
      return [
        "Up to 10 WhatsApp Business numbers (0% markup)",
        "25 team members included",
        `Up to ${maxContacts} customers`,
        "Shareable client bill audit & referral links",
        "20% recurring partner commission",
        "Dedicated onboarding & free annual setup",
      ];
    default:
      return [];
  }
}

export function PricingClient({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
} = {}) {
  const reducedMotion = useReducedMotion();
  const [interval, setInterval] = useState<"monthly" | "annual">("monthly");
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const taxNote = currency === "USD" ? "Local taxes may apply" : "+18% GST";

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border border-[#F2C313] bg-[#FFF5CC] px-3 py-1 text-xs font-semibold text-[#17181A]">
          Clear {currency} pricing
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
          Simple workspace plans. No hidden message markup.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#62666D] sm:text-lg">
          Pay Desper one monthly or annual fee starting at{" "}
          <strong className="text-[#17181A]">
            {formatPrice(getGeoPlanPrice("starter", currency, "monthly"), currency)}/month
          </strong>
          . {getPricingSubtitle(currency, PLAN_DEFAULTS.trialDays)}
        </p>

        <div className="mt-5 flex justify-center">
          <CurrencySwitcher currency={currency} onChange={setCurrency} />
        </div>

        {/* Monthly / Annual switch */}
        <div
          role="group"
          aria-label="Billing interval"
          className="mt-8 inline-flex rounded-full border border-[#DADCE0] bg-white p-1"
        >
          {(
            [
              { id: "monthly", label: "Monthly" },
              { id: "annual", label: `Annual (Save ${PLAN_DEFAULTS.annualDiscountPct}%)` },
            ] as const
          ).map((option) => {
            const active = interval === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setInterval(option.id)}
                className={cn(
                  "relative min-h-[40px] rounded-full px-5 text-xs font-semibold transition-colors",
                  active ? "text-[#17181A]" : "text-[#62666D] hover:text-[#17181A]",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId={reducedMotion ? undefined : "pricing-interval-pill"}
                    transition={SPRING.snappy}
                    className="absolute inset-0 rounded-full bg-[#FFD426]"
                  />
                ) : null}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pricing cards grid */}
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {PRICING_PLANS.map((plan, planIdx) => {
          const price = getGeoPlanPrice(plan.id, currency, interval);
          const highlights = getPlainPlanHighlights(plan.id, currency);

          return (
            <motion.div
              key={plan.id}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: getStaggerDelay(planIdx, reducedMotion),
                ease: EASING.emphasizedOut,
              }}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-6",
                plan.highlighted
                  ? "border-2 border-[#FFD426] bg-[#E4E7EB] p-[23px] text-[#17181A] shadow-[0_20px_44px_-16px_rgba(23,24,26,0.14)]"
                  : "border-[#DADCE0] bg-white text-[#17181A]",
              )}
            >
              <div>
                <div className="flex min-h-[1.75rem] items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold">{plan.name}</h2>
                  {plan.highlighted ? (
                    <span className="rounded-full bg-[#FFD426] px-2.5 py-0.5 text-[11px] font-bold text-[#17181A]">
                      Popular
                    </span>
                  ) : null}
                </div>
                <p
                  className={cn(
                    "mt-2 text-xs leading-relaxed md:min-h-[3.75rem]",
                    plan.highlighted ? "text-[#4E535B]" : "text-[#62666D]",
                  )}
                >
                  {plan.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold tracking-[-0.04em] tabular-nums">
                    {formatPrice(price, currency)}
                  </span>
                  <span
                    className={cn(
                      "text-xs",
                      plan.highlighted ? "text-[#4E535B]" : "text-[#62666D]",
                    )}
                  >
                    / month
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-1 text-[11px]",
                    plan.highlighted ? "text-[#4E535B]" : "text-[#62666D]",
                  )}
                >
                  {interval === "annual"
                    ? `Billed annually (${formatPrice(price * 12, currency)}/yr) · ${taxNote}`
                    : `Billed monthly · ${taxNote}`}
                </p>

                <ul className="mt-6 space-y-2.5 text-xs">
                  {highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-[#17181A]"
                        aria-hidden="true"
                      />
                      <span className="text-[#17181A]">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href={`/signup?plan=${plan.id}&cycle=${interval}`}
                  className={cn(
                    "flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors",
                    plan.highlighted
                      ? "bg-[#FFD426] text-[#17181A] hover:bg-[#F2C313]"
                      : "border border-[#DADCE0] bg-[#F4F5F6] text-[#17181A] hover:bg-[#E4E7EB]",
                  )}
                >
                  <span>Start {PLAN_DEFAULTS.trialDays}-day trial</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Simple plan comparison table */}
      <div className="mt-14 overflow-x-auto rounded-2xl border border-[#DADCE0] bg-white">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#DADCE0] bg-[#E4E7EB]/60 text-xs font-semibold text-[#62666D]">
              <th className="px-5 py-4">Included in plan</th>
              {PRICING_PLANS.map((p) => (
                <th
                  key={p.id}
                  className={cn(
                    "px-5 py-4 text-[#17181A]",
                    p.highlighted && "bg-[#FFF5CC]",
                  )}
                >
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7EB] text-xs">
            <tr>
              <th className="px-5 py-3.5 font-semibold text-[#17181A]">Team members</th>
              {PRICING_PLANS.map((p) => (
                <td key={p.id} className={cn("px-5 py-3.5 tabular-nums", p.highlighted && "bg-[#FFF5CC]/40 font-semibold")}>
                  {p.seats}
                </td>
              ))}
            </tr>
            <tr>
              <th className="px-5 py-3.5 font-semibold text-[#17181A]">WhatsApp numbers</th>
              {PRICING_PLANS.map((p) => (
                <td key={p.id} className={cn("px-5 py-3.5 tabular-nums", p.highlighted && "bg-[#FFF5CC]/40 font-semibold")}>
                  {p.whatsappNumbers}
                </td>
              ))}
            </tr>
            <tr>
              <th className="px-5 py-3.5 font-semibold text-[#17181A]">Customer limit</th>
              {PRICING_PLANS.map((p) => (
                <td key={p.id} className={cn("px-5 py-3.5 tabular-nums", p.highlighted && "bg-[#FFF5CC]/40 font-semibold")}>
                  {formatCount(p.maxContacts, currency)}
                </td>
              ))}
            </tr>
            <tr>
              <th className="px-5 py-3.5 font-semibold text-[#17181A]">Automatic tasks</th>
              {PRICING_PLANS.map((p) => (
                <td key={p.id} className={cn("px-5 py-3.5", p.highlighted && "bg-[#FFF5CC]/40 font-semibold")}>
                  {p.activeFlows === -1 ? "Unlimited" : p.activeFlows}
                </td>
              ))}
            </tr>
            <tr>
              <th className="px-5 py-3.5 font-semibold text-[#17181A]">Optional AI reply helper</th>
              {PRICING_PLANS.map((p) => (
                <td key={p.id} className={cn("px-5 py-3.5", p.highlighted && "bg-[#FFF5CC]/40 font-semibold")}>
                  {p.byoAi ? "Optional (your key)" : "Not included"}
                </td>
              ))}
            </tr>
            <tr>
              <th className="px-5 py-3.5 font-semibold text-[#17181A]">Support</th>
              {PRICING_PLANS.map((p) => (
                <td key={p.id} className={cn("px-5 py-3.5 text-[#62666D]", p.highlighted && "bg-[#FFF5CC]/40 text-[#17181A]")}>
                  {p.id === "starter"
                    ? "Help guides"
                    : p.id === "growth"
                      ? "Email support (IST)"
                      : p.id === "business"
                        ? "Priority support (IST)"
                        : "Dedicated onboarding"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Transparency disclosures */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#DADCE0] bg-white p-5">
          <h3 className="text-sm font-bold text-[#17181A]">WhatsApp messaging charges</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#62666D]">
            Not included in Desper plans. Meta bills you directly at official rates (1,000 free
            service replies per number each month; utility templates inside 24h windows and replies
            above 1,000 are billed by Meta). Desper adds <strong className="text-[#17181A]">0% markup</strong>.
          </p>
        </div>
        <div className="rounded-2xl border border-[#DADCE0] bg-white p-5">
          <h3 className="text-sm font-bold text-[#17181A]">Optional AI &amp; setup</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#62666D]">
            {BILLING_TRANSPARENCY.aiCharges} Need help connecting your number? One-time guided
            setup is <strong className="text-[#17181A]">{formatInr(CONCIERGE_SETUP_ADDON.amountInr)} + GST</strong>{" "}
            (included free on annual Growth, Business, and Agency plans).
          </p>
        </div>
        <div className="rounded-2xl border border-[#DADCE0] bg-white p-5">
          <h3 className="text-sm font-bold text-[#17181A]">Taxes &amp; cancellation</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#62666D]">
            {currency === "USD"
              ? "Prices exclude WhatsApp messaging charges paid directly to Meta. Local taxes may apply. International credit/debit cards are accepted for USD plans (UPI AutoPay is INR-only)."
              : "All listed prices exclude 18% GST. Cancel renewal in one click anytime before your next billing date. Your past messages and full customer export stay available even if a plan is paused or canceled."}
          </p>
        </div>
      </div>

      <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-[#DADCE0] bg-[#E4E7EB]/50 px-4 py-3 text-xs text-[#62666D]">
        <Info className="mt-0.5 size-4 shrink-0 text-[#17181A]" aria-hidden="true" />
        <p>
          Want to estimate your combined monthly cost (subscription + WhatsApp messages + GST)?{" "}
          <Link href="/calculator" className="font-semibold text-[#17181A] underline">
            Open our savings calculator
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
