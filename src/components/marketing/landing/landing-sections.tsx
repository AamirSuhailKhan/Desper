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
  { note: string; needsVerification?: boolean }
> = {
  wati: {
    note: "Exact per-message rate card varies by tier — verify live rates on WATI's official page.",
    needsVerification: true,
  },
  interakt: {
    note: "Plan seats & migration terms vary by tier — verify live rates before switching.",
    needsVerification: true,
  },
  aisensy: {
    note: "Checked against published India summaries; confirm current promos directly.",
  },
  gallabox: {
    note: "Prepaid wallet & current promotional rates vary — confirm directly.",
  },
  "respond-io": {
    note: "Active-contact overage pricing depends on volume — verify on Respond.io.",
    needsVerification: true,
  },
  kommo: {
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
    tagline: "For small 2-person teams getting started on WhatsApp.",
    highlights: [
      "1 WhatsApp number (0% extra fee)",
      "Up to 2 team members",
      "Number safety check before sends",
      "Free follow-up groups",
      "Cancel anytime & export data",
    ],
  },
  growth: {
    tagline: "Best for clinics, brokers, and coaching teams.",
    highlights: [
      "1 WhatsApp number (0% extra fee)",
      "Up to 5 team members",
      "Chat booking & waitlist auto-fill",
      "24h + 1h alerts & 8 AM report",
      "See which ads bring sales",
    ],
  },
  business: {
    tagline: "For busy teams using up to 3 WhatsApp numbers.",
    highlights: [
      "Up to 3 WhatsApp numbers",
      "Up to 15 team members",
      "Everything in Growth included",
      "Unlimited sales boards & tasks",
      "Priority email help",
    ],
  },
  agency: {
    tagline: "For agencies managing up to 10 client numbers.",
    highlights: [
      "Up to 10 WhatsApp numbers",
      "Up to 25 team members",
      "Shareable client savings links",
      "20% recurring commission",
      "Dedicated setup help",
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

function VerificationHint({
  name,
  note,
  alignBottom,
}: {
  name: string;
  note: string;
  alignBottom?: boolean;
}) {
  return (
    <span className="group/tip relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`Verification note for ${name}: ${note}`}
        onClick={(e) => e.stopPropagation()}
        className="inline-flex size-5 items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#E6E9EF] hover:text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
      >
        <Info className="size-3.5" aria-hidden="true" />
      </button>
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none invisible absolute left-0 z-30 w-64 rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] p-3 text-left text-[11.5px] leading-snug font-normal text-[#52525B] opacity-0 shadow-[0_12px_28px_-12px_rgba(24,24,27,0.18)] transition-[opacity,visibility] duration-150 group-hover/tip:visible group-hover/tip:opacity-100 group-focus-within/tip:visible group-focus-within/tip:opacity-100",
          alignBottom ? "bottom-full mb-2" : "top-full mt-2",
        )}
      >
        {note}
      </span>
    </span>
  );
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
      className="zl-section scroll-mt-24 border-y border-[#E2E5EC] bg-[#F4F5F7]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
              Desper vs competitors
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-5xl">
              Compare published pricing side by side.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#52525B]">
              Starting fees, billing commitments, and WhatsApp messaging policies in one clean view.
              Select any row to spotlight it against Desper.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/calculator"
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg bg-[#FACC15] px-4 text-xs font-semibold whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
            >
              <span>Savings calculator</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/compare"
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-4 text-xs font-medium whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#E6E9EF]/60 active:scale-[0.98]"
            >
              <span>Full breakdown</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Clean spotlight summary strip */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] px-5 py-3.5 text-xs shadow-[0_1px_3px_rgba(24,24,27,0.04)]">
          <div className="space-y-0.5">
            <p className="font-semibold text-[#18181B]">
              Spotlight: Desper ({starterPrice}–{growthPrice}/mo) vs {selectedCompetitor.name}
            </p>
            <p className="text-[#52525B]">
              {BILLING_COMMITMENT_BY_SLUG[selectedCompetitor.slug]} ·{" "}
              {VERIFICATION_STATUS_BY_SLUG[selectedCompetitor.slug].note}
            </p>
          </div>
          <Link
            href={`/compare/${selectedCompetitor.slug}`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#F8F9FB] px-3.5 text-xs font-medium whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#E6E9EF] active:scale-[0.98]"
          >
            <span>Open {selectedCompetitor.name} comparison</span>
            <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop hairline comparison table — overflow-visible so tooltips & bottom row never clip */}
        <div className="mt-5 hidden rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] shadow-[0_12px_32px_-24px_rgba(24,24,27,0.12)] md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E5EC] text-[11px] font-semibold tracking-wider text-[#52525B] uppercase">
                <th scope="col" className="w-[20%] rounded-tl-2xl bg-[#F8F9FB] px-5 py-3.5">
                  Platform
                </th>
                <th scope="col" className="w-[32%] bg-[#F8F9FB] px-5 py-3.5">
                  Published starting price
                </th>
                <th scope="col" className="w-[34%] bg-[#F8F9FB] px-5 py-3.5">
                  WhatsApp messaging fees
                </th>
                <th
                  scope="col"
                  className="w-[14%] rounded-tr-2xl bg-[#F8F9FB] px-5 py-3.5 text-right"
                >
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EC]">
              <tr className="bg-[#FFFFFF]">
                <th
                  scope="row"
                  className="border-l-[3px] border-l-[#FACC15] px-5 py-4.5 align-middle"
                >
                  <div className="flex items-center gap-2.5">
                    <ZestMark className="size-6 shrink-0" />
                    <div>
                      <span className="block font-display text-sm font-semibold text-[#18181B]">
                        Desper
                      </span>
                      <span className="mt-0.5 inline-flex items-center rounded bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-semibold text-[#18181B]">
                        0% markup
                      </span>
                    </div>
                  </div>
                </th>
                <td className="px-5 py-4.5 align-middle tabular-nums">
                  <p className="font-semibold text-[#18181B]">
                    {starterPrice}/mo{" "}
                    <span className="font-normal text-[#52525B]">(Starter · 2 members)</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#52525B]">
                    {growthPrice}/mo (Growth · 5 members) · Monthly or annual · {taxNote}
                  </p>
                </td>
                <td className="px-5 py-4.5 align-middle">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                    <Check className="size-3.5 shrink-0 text-[#52525B]" aria-hidden="true" />
                    <span>Direct Meta billing (no platform markup)</span>
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    1,000 free monthly replies · free follow-up groups · no wallet lock-in
                  </p>
                </td>
                <td className="px-5 py-4.5 text-right align-middle">
                  <Link
                    href="/pricing"
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#FACC15] px-3.5 text-xs font-semibold whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
                  >
                    <span>View plans</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </td>
              </tr>

              {COMPETITOR_DOSSIERS.map((c, idx) => {
                const isHighlighted = highlightedSlug === c.slug;
                const isLast = idx === COMPETITOR_DOSSIERS.length - 1;
                const statusMeta = VERIFICATION_STATUS_BY_SLUG[c.slug];
                return (
                  <tr
                    key={c.slug}
                    onMouseEnter={() => setHighlightedSlug(c.slug)}
                    onClick={() => setHighlightedSlug(c.slug)}
                    className={cn(
                      "cursor-pointer transition-colors",
                      isHighlighted ? "bg-[#F8F9FB]" : "hover:bg-[#F8F9FB]/70",
                    )}
                  >
                    <th
                      scope="row"
                      className={cn(
                        "px-5 py-4.5 align-top",
                        isLast && "rounded-bl-2xl pb-5",
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onFocus={() => setHighlightedSlug(c.slug)}
                          onClick={() => setHighlightedSlug(c.slug)}
                          className="inline-flex items-center gap-2 rounded-sm text-left text-sm font-medium text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                        >
                          {isHighlighted ? (
                            <span
                              aria-hidden="true"
                              className="size-1.5 shrink-0 rounded-full bg-[#FACC15]"
                            />
                          ) : null}
                          <span>{c.name}</span>
                        </button>
                        {statusMeta.needsVerification ? (
                          <VerificationHint
                            name={c.name}
                            note={statusMeta.note}
                            alignBottom={idx >= COMPETITOR_DOSSIERS.length - 2}
                          />
                        ) : null}
                      </div>
                    </th>
                    <td
                      className={cn(
                        "px-5 py-4.5 align-top text-[13px] leading-snug text-[#18181B] tabular-nums",
                        isLast && "pb-5",
                      )}
                    >
                      <p>{c.publishedStartingPrice}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[#52525B]">
                        {BILLING_COMMITMENT_BY_SLUG[c.slug]} · {c.regionContext}
                      </p>
                    </td>
                    <td className={cn("px-5 py-4.5 align-top", isLast && "pb-5")}>
                      <p className="text-xs leading-relaxed text-[#52525B]">
                        {c.messagingChargesNote}
                      </p>
                      <a
                        href={c.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#18181B] underline decoration-[#DCE0E8] underline-offset-2 hover:decoration-[#18181B]"
                      >
                        <span>{c.sourceLabel}</span>
                        <ExternalLink className="size-2.5" aria-hidden="true" />
                      </a>
                    </td>
                    <td
                      className={cn(
                        "px-5 py-4.5 text-right align-top",
                        isLast && "rounded-br-2xl pb-5",
                      )}
                    >
                      <Link
                        href={`/compare/${c.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 text-xs font-medium whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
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

        {/* Mobile stacked cards — zero horizontal overflow on 375px */}
        <div className="mt-6 space-y-3 md:hidden">
          <div className="rounded-2xl border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ZestMark className="size-6 shrink-0" />
                <span className="font-display text-base font-semibold text-[#18181B]">Desper</span>
              </div>
              <span className="rounded bg-[#FACC15] px-2 py-0.5 text-[10px] font-semibold text-[#18181B]">
                0% markup
              </span>
            </div>
            <p className="mt-2.5 text-sm font-semibold text-[#18181B] tabular-nums">
              {starterPrice}/mo (Starter) · {growthPrice}/mo (Growth)
            </p>
            <p className="mt-1 text-xs text-[#52525B]">
              Direct Meta rates · Monthly or annual · {taxNote}
            </p>
            <Link
              href="/pricing"
              className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#EAB308] active:scale-[0.98]"
            >
              <span>View plans</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {COMPETITOR_DOSSIERS.map((c) => {
            const statusMeta = VERIFICATION_STATUS_BY_SLUG[c.slug];
            return (
              <div key={c.slug} className="rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-semibold text-[#18181B]">{c.name}</h3>
                    {statusMeta.needsVerification ? (
                      <VerificationHint name={c.name} note={statusMeta.note} />
                    ) : null}
                  </div>
                  <span className="shrink-0 rounded-md border border-[#E2E5EC] bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-medium text-[#52525B]">
                    {BILLING_COMMITMENT_BY_SLUG[c.slug].split("·")[0].trim()}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-medium text-[#18181B] tabular-nums">
                  {c.publishedStartingPrice}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  {c.messagingChargesNote}
                </p>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#18181B] underline decoration-[#DCE0E8]"
                  >
                    <span>{c.sourceLabel}</span>
                    <ExternalLink className="size-2.5" aria-hidden="true" />
                  </a>
                  <Link
                    href={`/compare/${c.slug}`}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 text-xs font-medium whitespace-nowrap text-[#18181B]"
                  >
                    <span>Compare</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Single caption date note + honest trade-offs note */}
        <p className="mt-4 text-xs text-[#52525B]">
          Checked December 27, 2026 against published pricing summaries. Hover or tap any info
          icon (ⓘ) for tier-specific rate notes that may vary on the vendor&apos;s live page.
        </p>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 text-xs leading-relaxed text-[#52525B]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#52525B]" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-[#18181B]">Honest note on trade-offs:</strong>{" "}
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
      className="zl-section scroll-mt-24 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
            Simple pricing
          </p>
          <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-5xl">
            Four clear plans. Zero message markup.
          </h2>
          <p className="mt-4 text-base text-[#52525B]">
            {getPricingSubtitle(currency, PLAN_DEFAULTS.trialDays)}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div
              role="group"
              aria-label="Billing interval"
              className="inline-flex items-center rounded-full border border-[#DCE0E8] bg-[#F4F5F7] p-0.5 text-xs font-semibold"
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
                      "rounded-full px-3.5 py-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                      active
                        ? "bg-[#FACC15] text-[#18181B]"
                        : "text-[#52525B] hover:text-[#18181B]",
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
                  "flex flex-col justify-between rounded-2xl border p-6 text-[#18181B] transition-colors",
                  plan.highlighted
                    ? "border-[#DCE0E8] border-t-[3px] border-t-[#FACC15] bg-[#F8F9FB] shadow-[0_14px_34px_-22px_rgba(24,24,27,0.16)]"
                    : "border-[#E2E5EC] bg-[#FFFFFF]",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-medium">{plan.name}</h3>
                    {plan.highlighted ? (
                      <span className="rounded bg-[#FACC15] px-2 py-0.5 text-[10px] font-semibold text-[#18181B]">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 min-h-[34px] text-xs leading-relaxed text-[#52525B]">
                    {copy.tagline}
                  </p>

                  <p className="mt-5 font-display text-3xl font-medium tracking-[-0.03em] tabular-nums">
                    {formatPrice(unitPrice, currency)}
                    <span className="ml-1 text-xs font-normal text-[#52525B]">/mo</span>
                  </p>
                  <p className="mt-1 text-[11px] text-[#52525B]">
                    {billingCycle === "annual"
                      ? `Billed yearly · ${taxNote}`
                      : `Billed monthly · ${taxNote}`}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#E2E5EC] pt-5 text-xs text-[#18181B]">
                    <li className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-[#52525B]"
                        aria-hidden="true"
                      />
                      <span>{formatCount(plan.maxContacts, currency)} customers</span>
                    </li>
                    {copy.highlights.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-[#52525B]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 text-[11px] leading-snug text-[#52525B]">
                    {getPlainSupportLabel(plan.id, currency)}
                  </p>
                </div>

                <Link
                  href={`/signup?plan=${plan.id}&cycle=${billingCycle}`}
                  className={cn(
                    "mt-6 flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors",
                    plan.highlighted
                      ? "bg-[#FACC15] text-[#18181B] hover:bg-[#EAB308]"
                      : "border border-[#DCE0E8] bg-[#F8F9FB] text-[#18181B] hover:bg-[#E6E9EF]",
                  )}
                >
                  Start {PLAN_DEFAULTS.trialDays}-day free trial
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] px-5 py-4 text-center text-xs leading-relaxed text-[#52525B]">
          <strong className="font-semibold text-[#18181B]">No hidden fees:</strong> Desper covers
          the workspace software only. WhatsApp messaging charges bill directly to your Meta account
          at official rates (0% markup). Optional one-time guided setup is {setupFeeLabel}, or free
          when billed annually on Growth, Business, or Agency.
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#18181B] underline decoration-[#FACC15] decoration-2 underline-offset-4 hover:decoration-[#18181B]"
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
      className="zl-section scroll-mt-24 border-y border-[#E2E5EC] bg-[#F4F5F7]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
              Questions &amp; answers
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-4xl">
              Clear answers before you start.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
              Plain-English details on pricing, Meta messaging fees, appointments, and moving your
              WhatsApp number safely.
            </p>

            <div className="mt-8 rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] p-5">
              <p className="text-sm font-semibold text-[#18181B]">Still have questions?</p>
              <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                Browse the setup guide or write to us directly before moving your team.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/contact"
                  className="inline-flex h-9 items-center rounded-lg bg-[#FACC15] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#EAB308]"
                >
                  Contact us
                </Link>
                <Link
                  href="/help"
                  className="inline-flex h-9 items-center rounded-lg border border-[#DCE0E8] bg-[#F8F9FB] px-4 text-xs font-medium text-[#18181B] hover:bg-[#E6E9EF]"
                >
                  Help &amp; setup
                </Link>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#E2E5EC] border-y border-[#E2E5EC]">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium text-[#18181B] transition-colors hover:text-[#18181B]/75 sm:text-[15px]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-[#52525B] transition-transform duration-150",
                        isOpen && "rotate-180 text-[#18181B]",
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
                        <p className="pb-5 text-sm leading-relaxed text-[#52525B]">{item.a}</p>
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
      <section aria-label="Get started with Desper" className="zl-section bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="zl-bezel rounded-[22px] p-2.5 sm:p-3">
            <div className="relative overflow-hidden rounded-[16px] border border-[#E2E5EC] bg-[#FFFFFF] p-8 sm:p-12 md:flex md:items-center md:justify-between md:gap-10">
              <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]" />
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#E6E9EF] px-3 py-1 text-[11px] font-medium text-[#18181B]">
                  <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
                  <span>Start in minutes</span>
                </span>
                <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-4xl">
                  Bring every WhatsApp conversation into one calm workspace.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base">
                  Start your 14-day free trial or walk through the interactive tour first. No credit
                  card required, and cancel anytime in one click.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FACC15] px-6 text-sm font-semibold whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                >
                  <span>Start 14-day free trial</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex h-11 items-center rounded-lg border border-[#DCE0E8] bg-[#F8F9FB] px-6 text-sm font-medium whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#E6E9EF] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                >
                  Explore live tour
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ZestFooter />
    </>
  );
}
