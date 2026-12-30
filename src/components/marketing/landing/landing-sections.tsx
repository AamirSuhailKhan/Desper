"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown, ExternalLink, Info } from "lucide-react";

import { ZestMark } from "@/components/brand/zest-logo";
import { CurrencySwitcher } from "@/components/marketing/currency-switcher";
import { ZestFooter } from "@/components/marketing/zest-footer";
import {
  COMPETITOR_DOSSIERS,
  type CompareSlug,
} from "@/lib/commercial/competitor-research";
import {
  CONCIERGE_SETUP_ADDON,
  PLAN_DEFAULTS,
  PRICING_PLANS,
  type PlanId,
} from "@/lib/commercial/plans";
import {
  formatCount,
  formatPrice,
  getGeoPlanPrice,
  getPricingSubtitle,
  type SupportedCurrency,
} from "@/lib/pricing";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const BILLING_COMMITMENT_BY_SLUG: Record<CompareSlug, string> = {
  wati: "Quarterly commitment",
  interakt: "Quarterly for WhatsApp Starter",
  aisensy: "Monthly billing · extra add-ons",
  gallabox: "Quarterly or annual only",
  "respond-io": "Monthly or annual (USD)",
  kommo: "6-month minimum upfront (USD)",
};

const VERIFICATION_STATUS_BY_SLUG: Record<
  CompareSlug,
  { date: string; note: string; needsVerification?: boolean }
> = {
  wati: {
    date: "December 27, 2026",
    note: "Exact per-message rate card varies by tier — needs verification on official page.",
    needsVerification: true,
  },
  interakt: {
    date: "December 27, 2026",
    note: "Plan seats & migration terms vary by tier — verify live rates before switching.",
    needsVerification: true,
  },
  aisensy: {
    date: "December 27, 2026",
    note: "Rates checked against published India summaries; confirm promos directly.",
  },
  gallabox: {
    date: "December 27, 2026",
    note: "Prepaid wallet & current promotional rates vary — confirm directly.",
  },
  "respond-io": {
    date: "December 27, 2026",
    note: "Active-contact overage pricing depends on volume — needs verification.",
    needsVerification: true,
  },
  kommo: {
    date: "December 27, 2026",
    note: "Multi-month discounts & regional promos vary — confirm on official page.",
  },
};

const PLAN_COPY_BY_ID: Record<
  PlanId,
  {
    tagline: string;
    highlights: readonly string[];
  }
> = {
  starter: {
    tagline: "For lean two-person teams getting organized on WhatsApp.",
    highlights: [
      "1 WhatsApp number (0% markup)",
      "Up to 2 team members",
      "Number safety check & follow-up groups",
      "Utility starters & free-reply meter",
      "1-click cancel & data export",
    ],
  },
  growth: {
    tagline: "Best fit for growing sales desks, clinics, and coaching teams.",
    highlights: [
      "1 WhatsApp number (0% markup)",
      "Up to 5 team members",
      "In-chat booking, waitlist & 24h + 1h alerts",
      "8 AM clinic report & no-show recovery",
      "Ad-to-sale tracking & 15 tasks",
    ],
  },
  business: {
    tagline: "For busier teams running multiple WhatsApp numbers together.",
    highlights: [
      "Up to 3 WhatsApp numbers (0% markup)",
      "Up to 15 team members",
      "Everything in Growth + unlimited boards",
      "Team roles & follow-up groups",
      "Priority email support",
    ],
  },
  agency: {
    tagline: "For marketing agencies managing up to 10 client numbers.",
    highlights: [
      "Up to 10 WhatsApp numbers (0% markup)",
      "Up to 25 team members",
      "Shareable client bill audit & referral links",
      "20% recurring partner commission",
      "Dedicated onboarding guidance",
    ],
  },
};

function getPlainSupportLabel(planId: PlanId, currency: SupportedCurrency): string {
  const setupFee =
    currency === "USD"
      ? formatPrice(CONCIERGE_SETUP_ADDON.amountUsd, "USD")
      : formatPrice(CONCIERGE_SETUP_ADDON.amountInr, "INR");

  switch (planId) {
    case "starter":
      return "Self-serve guides & walkthroughs";
    case "growth":
      return `Email support · Free ${setupFee} setup on annual`;
    case "business":
      return `Priority support · Free ${setupFee} setup on annual`;
    case "agency":
      return `Dedicated onboarding · Free ${setupFee} setup on annual`;
  }
}

export function LandingComparePreview({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
} = {}) {
  const [highlightedSlug, setHighlightedSlug] = useState<CompareSlug>("wati");
  const starterPrice = formatPrice(
    getGeoPlanPrice("starter", initialCurrency, "monthly"),
    initialCurrency,
  );
  const growthPrice = formatPrice(
    getGeoPlanPrice("growth", initialCurrency, "monthly"),
    initialCurrency,
  );
  const taxNote = initialCurrency === "USD" ? "excl. local taxes" : "excl. 18% GST";
  const selectedCompetitor =
    COMPETITOR_DOSSIERS.find((c) => c.slug === highlightedSlug) ?? COMPETITOR_DOSSIERS[0];

  return (
    <section
      id="compare"
      aria-label="Desper vs competitors"
      className="scroll-mt-24 bg-[#FCFCFD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Desper vs competitors
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Compare published pricing side by side.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#62666D]">
              Starting fees, billing periods, and message-charge policies reviewed on December 27,
              2026 against published pricing summaries. Select any row below to spotlight it against
              Desper; details that vary by tier are flagged as needing verification.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/calculator"
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.98]"
            >
              <span>Bill leak audit</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/compare"
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
            >
              <span>Full breakdown</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Interactive highlight summary strip */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#FFD426] bg-[#FFF4C2]/55 px-5 py-3.5 text-xs">
          <div className="space-y-0.5">
            <p className="font-semibold text-[#17181A]">
              Spotlight: Desper ({starterPrice}–{growthPrice}/mo) vs {selectedCompetitor.name}
            </p>
            <p className="text-[#62666D]">
              {BILLING_COMMITMENT_BY_SLUG[selectedCompetitor.slug]} · Checked{" "}
              {VERIFICATION_STATUS_BY_SLUG[selectedCompetitor.slug].date} ·{" "}
              {VERIFICATION_STATUS_BY_SLUG[selectedCompetitor.slug].note}
            </p>
          </div>
          <Link
            href={`/compare/${selectedCompetitor.slug}`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#17181A] px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-[background-color,transform] hover:bg-[#2A2C30] active:scale-[0.98]"
          >
            <span>Open {selectedCompetitor.name} comparison</span>
            <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop hairline comparison table with interactive highlighting */}
        <div className="mt-5 hidden overflow-hidden rounded-2xl border border-[#DDE0E4] bg-white md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDE0E4] bg-[#F4F5F7] text-[11px] font-semibold tracking-wider text-[#62666D] uppercase">
                <th scope="col" className="w-[19%] px-5 py-3.5">
                  Platform
                </th>
                <th scope="col" className="w-[33%] px-5 py-3.5">
                  Published starting price
                </th>
                <th scope="col" className="w-[34%] px-5 py-3.5">
                  WhatsApp messaging fees
                </th>
                <th scope="col" className="w-[14%] px-5 py-3.5 text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE0E4]">
              <tr className="bg-[#FFF4C2]/65">
                <th scope="row" className="px-5 py-4 align-middle">
                  <div className="flex items-center gap-2.5">
                    <ZestMark className="size-6 shrink-0" />
                    <div>
                      <span className="block font-display text-sm font-bold text-[#17181A]">
                        Desper
                      </span>
                      <span className="mt-0.5 inline-flex items-center rounded bg-[#17181A] px-1.5 py-0.5 text-[10px] font-semibold text-[#FFD426]">
                        0% markup
                      </span>
                    </div>
                  </div>
                </th>
                <td className="px-5 py-4 align-middle tabular-nums">
                  <p className="font-semibold text-[#17181A]">
                    {starterPrice}/mo{" "}
                    <span className="font-normal text-[#62666D]">(Starter · 2 members)</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#62666D]">
                    {growthPrice}/mo (Growth · 5 members) · Monthly or annual · {taxNote}
                  </p>
                </td>
                <td className="px-5 py-4 align-middle">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#17181A]">
                    <Check className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Direct Meta billing (no platform markup)</span>
                  </p>
                  <p className="mt-1 text-xs text-[#62666D]">
                    1,000 free monthly replies · free follow-up groups · no wallet lock-in
                  </p>
                </td>
                <td className="px-5 py-4 text-right align-middle">
                  <Link
                    href="/pricing"
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#FFD426] px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.98]"
                  >
                    <span>View plans</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </td>
              </tr>

              {COMPETITOR_DOSSIERS.map((c) => {
                const isHighlighted = highlightedSlug === c.slug;
                const statusMeta = VERIFICATION_STATUS_BY_SLUG[c.slug];
                return (
                  <tr
                    key={c.slug}
                    onMouseEnter={() => setHighlightedSlug(c.slug)}
                    onClick={() => setHighlightedSlug(c.slug)}
                    className={cn(
                      "cursor-pointer transition-colors",
                      isHighlighted ? "bg-[#F4F5F7]" : "hover:bg-[#F4F5F7]/55",
                    )}
                  >
                    <th scope="row" className="px-5 py-4 align-top">
                      <button
                        type="button"
                        onFocus={() => setHighlightedSlug(c.slug)}
                        onClick={() => setHighlightedSlug(c.slug)}
                        className="text-left focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none rounded-sm"
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold text-[#17181A]">
                          {isHighlighted ? (
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-[#FFD426]"
                            />
                          ) : null}
                          <span>{c.name}</span>
                        </span>
                        <span className="mt-0.5 block text-[11px] font-normal text-[#62666D]">
                          Checked {statusMeta.date}
                        </span>
                        {statusMeta.needsVerification ? (
                          <span className="mt-1 inline-block rounded bg-[#E5E7EB] px-1.5 py-0.5 text-[10px] font-semibold text-[#17181A]">
                            Needs verification
                          </span>
                        ) : null}
                      </button>
                    </th>
                    <td className="px-5 py-4 align-top text-[13px] leading-snug text-[#17181A] tabular-nums">
                      <p>{c.publishedStartingPrice}</p>
                      <p className="mt-1 text-[11px] text-[#62666D]">
                        {BILLING_COMMITMENT_BY_SLUG[c.slug]} · {c.regionContext}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="text-xs leading-relaxed text-[#62666D]">
                        {c.messagingChargesNote}
                      </p>
                      <a
                        href={c.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#17181A] underline decoration-[#DDE0E4] underline-offset-2 hover:decoration-[#17181A]"
                      >
                        <span>{c.sourceLabel}</span>
                        <ExternalLink className="size-2.5" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      <Link
                        href={`/compare/${c.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DDE0E4] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#FCFCFD] active:scale-[0.98]"
                      >
                        <span>Compare</span>
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked cards — zero horizontal overflow on 390px */}
        <div className="mt-6 space-y-3 md:hidden">
          <div className="rounded-2xl border-2 border-[#FFD426] bg-[#FFF4C2]/65 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ZestMark className="size-6 shrink-0" />
                <span className="font-display text-base font-bold text-[#17181A]">Desper</span>
              </div>
              <span className="rounded bg-[#17181A] px-2 py-0.5 text-[10px] font-semibold text-[#FFD426]">
                0% markup
              </span>
            </div>
            <p className="mt-2.5 text-sm font-semibold text-[#17181A] tabular-nums">
              {starterPrice}/mo (Starter) · {growthPrice}/mo (Growth)
            </p>
            <p className="mt-1 text-xs text-[#62666D]">
              Direct Meta rates · Monthly or annual · {taxNote}
            </p>
            <Link
              href="/pricing"
              className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold text-[#17181A] hover:bg-[#F2C313] active:scale-[0.98]"
            >
              <span>View plans</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {COMPETITOR_DOSSIERS.map((c) => {
            const statusMeta = VERIFICATION_STATUS_BY_SLUG[c.slug];
            return (
              <div key={c.slug} className="rounded-2xl border border-[#DDE0E4] bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#17181A]">{c.name}</h3>
                    <p className="text-[11px] text-[#62666D]">Checked {statusMeta.date}</p>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#DDE0E4] bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-medium text-[#62666D]">
                    {statusMeta.needsVerification
                      ? "Needs verification"
                      : BILLING_COMMITMENT_BY_SLUG[c.slug].split("·")[0].trim()}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-medium text-[#17181A] tabular-nums">
                  {c.publishedStartingPrice}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#62666D]">
                  {c.messagingChargesNote}
                </p>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#17181A] underline decoration-[#DDE0E4]"
                  >
                    <span>{c.sourceLabel}</span>
                    <ExternalLink className="size-2.5" aria-hidden="true" />
                  </a>
                  <Link
                    href={`/compare/${c.slug}`}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DDE0E4] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A]"
                  >
                    <span>Compare</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Honest limitations note */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#DDE0E4] bg-[#F4F5F7] p-4 text-xs leading-relaxed text-[#62666D]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#17181A]" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-[#17181A]">Honest note on trade-offs:</strong>{" "}
            Several platforms above offer built-in online store connectors, Instagram or voice
            inboxes, native mobile apps, or included onboarding on entry tiers. Desper focuses on
            a calm, WhatsApp-first sales and appointment workspace today—open any comparison row to
            check where each product is stronger. Third-party names belong to their respective
            owners.
          </p>
        </div>
      </div>
    </section>
  );
}

export function LandingPricingOverview({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
} = {}) {
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");

  const setupFeeLabel =
    currency === "USD"
      ? formatPrice(CONCIERGE_SETUP_ADDON.amountUsd, "USD")
      : `${formatPrice(CONCIERGE_SETUP_ADDON.amountInr, "INR")} + GST`;
  const taxNote = currency === "USD" ? "local taxes may apply" : "excl. 18% GST";

  return (
    <section
      id="pricing"
      aria-label="Desper pricing plans"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#F4F5F7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
            Simple pricing
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
            Four clear plans. Zero message markup.
          </h2>
          <p className="mt-4 text-base text-[#62666D]">
            {getPricingSubtitle(currency, PLAN_DEFAULTS.trialDays)}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div
              role="group"
              aria-label="Billing interval"
              className="inline-flex items-center rounded-full border border-[#DDE0E4] bg-white p-0.5 text-xs font-semibold"
            >
              {(
                [
                  { id: "monthly", label: "Monthly" },
                  { id: "annual", label: `Annual · Save ${PLAN_DEFAULTS.annualDiscountPct}%` },
                ] as const
              ).map((option) => {
                const active = billingCycle === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBillingCycle(option.id)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                      active
                        ? "bg-[#FFD426] text-[#17181A]"
                        : "text-[#62666D] hover:text-[#17181A]",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <CurrencySwitcher currency={currency} onChange={setCurrency} />
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PRICING_PLANS.map((plan) => {
            const unitPrice = getGeoPlanPrice(plan.id, currency, billingCycle);
            const copy = PLAN_COPY_BY_ID[plan.id];

            return (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border transition-colors",
                  plan.highlighted
                    ? "border-2 border-[#FFD426] bg-[#FFF4C2]/60 p-[23px] text-[#17181A]"
                    : "border-[#DDE0E4] bg-white p-6 text-[#17181A]",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold">{plan.name}</h3>
                    {plan.highlighted ? (
                      <span className="rounded bg-[#17181A] px-2 py-0.5 text-[10px] font-semibold text-[#FFD426]">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 min-h-[34px] text-xs leading-relaxed text-[#62666D]">
                    {copy.tagline}
                  </p>

                  <p className="mt-5 font-display text-3xl font-bold tabular-nums">
                    {formatPrice(unitPrice, currency)}
                    <span className="ml-1 text-xs font-normal text-[#62666D]">/mo</span>
                  </p>
                  <p className="mt-1 text-[11px] text-[#62666D]">
                    {billingCycle === "annual"
                      ? `Billed yearly · ${taxNote}`
                      : `Billed monthly · ${taxNote}`}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#DDE0E4] pt-5 text-xs text-[#17181A]">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-[#17181A]" aria-hidden="true" />
                      <span>{formatCount(plan.maxContacts, currency)} customers</span>
                    </li>
                    {copy.highlights.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-[#17181A]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 text-[11px] leading-snug text-[#62666D]">
                    {getPlainSupportLabel(plan.id, currency)}
                  </p>
                </div>

                <Link
                  href={`/signup?plan=${plan.id}&cycle=${billingCycle}`}
                  className={cn(
                    "mt-6 flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors",
                    plan.highlighted
                      ? "bg-[#FFD426] text-[#17181A] hover:bg-[#F2C313]"
                      : "border border-[#DDE0E4] bg-[#FCFCFD] text-[#17181A] hover:bg-[#F4F5F7]",
                  )}
                >
                  Start {PLAN_DEFAULTS.trialDays}-day free trial
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-[#DDE0E4] bg-white px-5 py-4 text-center text-xs leading-relaxed text-[#62666D]">
          <strong className="font-semibold text-[#17181A]">No hidden fees:</strong> Desper covers
          the workspace software only. WhatsApp messaging charges bill directly to your Meta account
          at official rates (0% markup). Optional one-time guided setup is {setupFeeLabel}, or free
          when billed annually on Growth, Business, or Agency.
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A]"
          >
            <span>View complete plan details</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "What is Desper?",
    a: "Desper is a shared workspace that helps teams manage WhatsApp customer conversations, organize customer details, book appointments, track sales, and remember follow-ups.",
  },
  {
    q: "Who is Desper built for?",
    a: "Any business that handles enquiries on WhatsApp—such as real estate teams, hospitals and clinics, coaching institutes, marketing agencies, online stores, and local service teams.",
  },
  {
    q: "Can a hospital or clinic book patient appointments?",
    a: "Yes. Patients can book, reschedule, or cancel right inside WhatsApp chat—or through a booking link—with doctor schedules, slot limits, 24h and 1h reminders, a smart waitlist that offers cancelled slots to the first YES reply, missed-visit recovery nudges, and an 8:00 AM daily clinic owner report. No separate Google Calendar setup is required.",
  },
  {
    q: "How does Desper help protect my WhatsApp number from blocks?",
    a: "Before every broadcast sends, Desper calculates a 0–100 safety score that checks your number quality, daily send limits, recent message frequency, cold contact lists, and promotional wording. High-risk sends pause for explicit review, and STOP or UNSUBSCRIBE replies opt contacts out immediately.",
  },
  {
    q: "Are broadcast follow-up groups included, or do they cost extra?",
    a: "They are included free on every plan. After any broadcast, you can view plain-English delivery failure reasons and group contacts who read, received without reading, replied, or failed—then follow up with opted-in groups in one click.",
  },
  {
    q: "Can I see which WhatsApp ads bring bookings and sales?",
    a: "Yes. Enquiries arriving from WhatsApp ads stay linked through booked visits and won deals, with INR and USD totals tracked separately so reporting stays accurate. You can export the summary anytime.",
  },
  {
    q: "Can my whole team reply from the same number?",
    a: "Yes. Depending on your plan, 2 to 25 team members sign in from their own laptops or phones, share the same inbox, assign chats clearly, and leave private internal notes.",
  },
  {
    q: "Can I bring my existing WhatsApp number?",
    a: "Yes, as long as the number connects to the official WhatsApp Business platform. If it is currently active inside the mobile app, Meta asks you to disconnect it from the phone app before moving it over.",
  },
  {
    q: "How much does Desper cost?",
    a: "In India, monthly plans are ₹499 (Starter, 2 members), ₹999 (Growth, 5 members), ₹1,999 (Business, 15 members), and ₹3,999 (Agency, 25 members), excluding 18% GST. Outside India, plans start at $9/month in USD, and annual billing saves 20%.",
  },
  {
    q: "Are WhatsApp message charges included?",
    a: "No. Meta bills messaging directly to your own WhatsApp Business account at official rates—1,000 free monthly service replies per number, with extra replies and templates billed by Meta. Desper adds 0% markup.",
  },
  {
    q: "Do I need technical knowledge to get started?",
    a: "Not for daily work. Connecting your WhatsApp account follows a short guided checklist. If you prefer help moving over, optional one-time guided setup (₹2,499 + GST in India / $29 USD globally) is available—and free on annual Growth, Business, or Agency plans.",
  },
  {
    q: "Is the smart reply assistant optional?",
    a: "Yes. Desper works completely without it. On Growth plans and above, you can switch it on with your own provider account so your team reviews suggested replies before sending.",
  },
  {
    q: "Can I cancel anytime and keep my customer list?",
    a: "Yes. Cancel renewal in one click anytime before your next billing date. You can still read past conversations and export your customer records even after canceling.",
  },
  {
    q: "How is customer information protected?",
    a: "Every business workspace stays isolated from other accounts. Connection credentials are encrypted at rest, and uploaded files remain private to your signed-in team.",
  },
] as const;

export function LandingFaqSection() {
  const reducedMotion = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="scroll-mt-24 bg-[#FCFCFD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Questions &amp; answers
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-4xl">
              Clear answers before you start.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#62666D]">
              Plain-English details on pricing, Meta messaging fees, appointments, and moving your
              WhatsApp number safely.
            </p>

            <div className="mt-8 rounded-2xl border border-[#DDE0E4] bg-[#F4F5F7] p-5">
              <p className="text-sm font-semibold text-[#17181A]">Still have questions?</p>
              <p className="mt-1 text-xs leading-relaxed text-[#62666D]">
                Browse the setup guide or write to us directly before moving your team.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/contact"
                  className="inline-flex h-9 items-center rounded-lg bg-[#FFD426] px-4 text-xs font-semibold text-[#17181A] hover:bg-[#F2C313]"
                >
                  Contact us
                </Link>
                <Link
                  href="/help"
                  className="inline-flex h-9 items-center rounded-lg border border-[#DDE0E4] bg-white px-4 text-xs font-semibold text-[#17181A] hover:bg-[#FCFCFD]"
                >
                  Help &amp; setup
                </Link>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#DDE0E4] border-y border-[#DDE0E4]">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-[#17181A] transition-colors hover:text-[#17181A]/80 sm:text-[15px]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-[#62666D] transition-transform duration-150",
                        isOpen && "rotate-180 text-[#17181A]",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: EASING.emphasizedOut }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm leading-relaxed text-[#62666D]">{item.a}</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingClosingAndFooter() {
  return (
    <>
      <section aria-label="Get started with Desper" className="border-t border-[#DDE0E4] bg-[#E5E7EB]/65 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-[#DDE0E4] bg-white p-8 sm:p-12 md:flex md:items-center md:justify-between md:gap-10">
            <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[#FFD426]" />
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-[#FFF4C2] px-3 py-1 text-[11px] font-semibold text-[#17181A]">
                Start in minutes
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-4xl">
                Bring every WhatsApp conversation into one calm workspace.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#62666D] sm:text-base">
                Start your 14-day free trial or walk through the interactive tour first. No credit
                card required, and cancel anytime in one click.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FFD426] px-6 text-sm font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
              >
                <span>Start 14-day free trial</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex h-11 items-center rounded-lg border border-[#DDE0E4] bg-[#F4F5F7] px-6 text-sm font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#E5E7EB] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
              >
                Explore live tour
              </Link>
            </div>
          </div>
        </div>
      </section>
      <ZestFooter />
    </>
  );
}
