"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown, ExternalLink } from "lucide-react";

import { ZestMark } from "@/components/brand/zest-logo";
import { CurrencySwitcher } from "@/components/marketing/currency-switcher";
import { BlueprintSectionShell } from "@/components/marketing/landing/landing-blueprint";
import { ZestFooter } from "@/components/marketing/zest-footer";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import {
  COMPETITOR_DOSSIERS,
  RESEARCH_VERIFIED_DATE,
} from "@/lib/commercial/competitor-research";
import { PLAN_DEFAULTS, PRICING_PLANS } from "@/lib/commercial/plans";
import {
  formatCount,
  formatPrice,
  getGeoPlanPrice,
  getPricingSubtitle,
  type SupportedCurrency,
} from "@/lib/pricing";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function LandingIndustries() {
  return (
    <BlueprintSectionShell
      id="solutions"
      ariaLabel="Industry solutions"
      className="scroll-mt-24"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#17181A] uppercase">
              <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
              <span>By industry</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Practical setups for the way your business works.
            </h2>
          </div>
          <Link
            href="/solutions"
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#CFD4DC] bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F4F5F6]"
          >
            <span>See all solutions</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS_CATALOG.map((vertical) => (
            <Link
              key={vertical.slug}
              href={`/solutions/${vertical.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-6 transition-all hover:border-[#E6BE1A] hover:bg-white hover:shadow-[0_12px_28px_-16px_rgba(23,24,26,0.18)]"
            >
              <div>
                <p className="text-[11px] font-bold tracking-[0.05em] text-[#62666D] uppercase">
                  {vertical.shortLabel}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#17181A]">
                  {vertical.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E535B]">{vertical.summary}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4">
                <span>View playbook</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </BlueprintSectionShell>
  );
}

export function LandingComparePreview({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
} = {}) {
  const starterPrice = formatPrice(getGeoPlanPrice("starter", initialCurrency, "monthly"), initialCurrency);
  const growthPrice = formatPrice(getGeoPlanPrice("growth", initialCurrency, "monthly"), initialCurrency);
  const taxNote = initialCurrency === "USD" ? "excl. local taxes" : "excl. 18% GST";
  const featuredCompetitors = COMPETITOR_DOSSIERS.slice(0, 4);

  return (
    <section
      id="compare"
      aria-label="How Desper compares with alternatives"
      className="relative scroll-mt-24 overflow-hidden border-b border-[#DADCE0] bg-white"
    >
      {/* Architectural hatched outer rails matching Blueprint sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,#F8F9FA_0px,#F8F9FA_8px,#ECEEF1_8px,#ECEEF1_9px)] opacity-80"
      />
      <div className="relative mx-auto max-w-[1280px] border-x border-[#DADCE0] bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 [background-image:radial-gradient(#CFD4DC_0.75px,transparent_0.75px)] [background-size:20px_20px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[4px] -left-[4px] hidden size-2 rotate-45 rounded-[1px] bg-[#FFD426] shadow-[0_0_0_2px_#FFFFFF] md:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[4px] -right-[4px] hidden size-2 rotate-45 rounded-[1px] bg-[#FFD426] shadow-[0_0_0_2px_#FFFFFF] md:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[4px] -left-[4px] hidden size-2 rotate-45 rounded-[1px] bg-[#FFD426] shadow-[0_0_0_2px_#FFFFFF] md:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[4px] -bottom-[4px] hidden size-2 rotate-45 rounded-[1px] bg-[#FFD426] shadow-[0_0_0_2px_#FFFFFF] md:block"
        />

        <div className="relative z-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3 py-1 text-[11px] font-bold tracking-[0.05em] text-[#17181A] uppercase">
                <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
                <span>Compare · Source-verified {RESEARCH_VERIFIED_DATE}</span>
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
                How Desper compares.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4E535B]">
                Published starting prices and messaging fee policies from official vendor pricing
                pages. WATI quarterly plans re-verified December 27, 2026.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/calculator"
                className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#E5B800] bg-[#FFD426] px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F2C313]"
              >
                <span>Savings calculator</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/compare"
                className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#CFD4DC] bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F4F5F6]"
              >
                <span>All 6 comparisons</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Desktop Comparison Table */}
          <div className="mt-10 hidden overflow-hidden rounded-2xl border border-[#DADCE0] bg-white shadow-[0_18px_40px_-28px_rgba(23,24,26,0.2)] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DADCE0] bg-[#F4F5F6] text-[11px] font-bold tracking-[0.06em] text-[#4E535B] uppercase">
                  <th scope="col" className="w-[19%] px-5 py-3.5">
                    Platform
                  </th>
                  <th scope="col" className="w-[33%] px-5 py-3.5">
                    Published starting price
                  </th>
                  <th scope="col" className="w-[34%] px-5 py-3.5">
                    WhatsApp messaging charges
                  </th>
                  <th scope="col" className="w-[14%] px-5 py-3.5 text-right">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EB]">
                {/* Highlighted Desper Row */}
                <tr className="bg-[#FFF8DC]/85">
                  <th scope="row" className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-2.5">
                      <ZestMark className="size-6 shrink-0" />
                      <div>
                        <span className="block font-display text-sm font-bold text-[#17181A]">
                          Desper
                        </span>
                        <span className="mt-0.5 inline-flex items-center rounded bg-[#17181A] px-1.5 py-0.5 text-[9.5px] font-bold text-[#FFD426]">
                          0% Markup
                        </span>
                      </div>
                    </div>
                  </th>
                  <td className="px-5 py-4 align-middle tabular-nums">
                    <p className="font-semibold text-[#17181A]">
                      {starterPrice}/mo <span className="font-normal text-[#4E535B]">(Starter · 2 seats)</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#4E535B]">
                      {growthPrice}/mo (Growth · 5 seats) · {taxNote}
                    </p>
                  </td>
                  <td className="px-5 py-4 align-middle">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                      <Check className="size-3" aria-hidden="true" />
                      Direct Meta billing
                    </span>
                    <p className="mt-1 text-xs text-[#4E535B]">
                      1,000 free replies/mo/number · zero wallet lock-in
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right align-middle">
                    <Link
                      href="/pricing"
                      className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#FFD426] px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F2C313]"
                    >
                      <span>View plans</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>

                {featuredCompetitors.map((c) => (
                  <tr key={c.slug} className="transition-colors hover:bg-[#F8F9FA]">
                    <th scope="row" className="px-5 py-4 align-top">
                      <span className="block text-sm font-bold text-[#17181A]">{c.name}</span>
                      <span className="mt-0.5 block text-[11px] font-normal text-[#62666D]">
                        Verified {c.lastVerified}
                      </span>
                    </th>
                    <td className="px-5 py-4 align-top text-[13px] leading-snug text-[#17181A] tabular-nums">
                      <p>{c.publishedStartingPrice}</p>
                      <p className="mt-1 text-[11px] text-[#62666D]">{c.regionContext}</p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className="inline-flex items-center rounded-full border border-[#F2C313]/70 bg-[#FFF8DC] px-2 py-0.5 text-[10.5px] font-semibold text-[#17181A]">
                        Above Meta base rates
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4E535B]">
                        {c.messagingChargesNote}
                      </p>
                      <a
                        href={c.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#62666D] underline decoration-[#CFD4DC] hover:text-[#17181A]"
                      >
                        <span>{c.sourceLabel}</span>
                        <ExternalLink className="size-2.5" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      <Link
                        href={`/compare/${c.slug}`}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#CFD4DC] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:border-[#17181A] hover:bg-[#F4F5F6]"
                      >
                        <span>Compare</span>
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards (Zero Horizontal Clipping on 390px) */}
          <div className="mt-8 space-y-3 md:hidden">
            <div className="rounded-2xl border-2 border-[#FFD426] bg-[#FFF8DC]/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ZestMark className="size-6 shrink-0" />
                  <span className="font-display text-base font-bold text-[#17181A]">Desper</span>
                </div>
                <span className="rounded bg-[#17181A] px-2 py-0.5 text-[10px] font-bold text-[#FFD426]">
                  0% Markup
                </span>
              </div>
              <p className="mt-2.5 text-sm font-semibold text-[#17181A] tabular-nums">
                {starterPrice}/mo (Starter) · {growthPrice}/mo (Growth)
              </p>
              <p className="mt-1 text-xs text-[#4E535B]">
                Direct Meta rates · 1,000 free replies/mo/number · {taxNote}
              </p>
              <Link
                href="/pricing"
                className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold text-[#17181A] hover:bg-[#F2C313]"
              >
                <span>View plans</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {featuredCompetitors.map((c) => (
              <div
                key={c.slug}
                className="rounded-2xl border border-[#DADCE0] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#17181A]">{c.name}</h3>
                    <p className="text-[11px] text-[#62666D]">Verified {c.lastVerified}</p>
                  </div>
                  <span className="rounded-full border border-[#F2C313]/70 bg-[#FFF8DC] px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-[#17181A]">
                    + Markup
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-medium text-[#17181A] tabular-nums">
                  {c.publishedStartingPrice}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E535B]">
                  {c.messagingChargesNote}
                </p>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#62666D] underline"
                  >
                    <span>{c.sourceLabel}</span>
                    <ExternalLink className="size-2.5" aria-hidden="true" />
                  </a>
                  <Link
                    href={`/compare/${c.slug}`}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#CFD4DC] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A]"
                  >
                    <span>Compare</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-center text-[11.5px] text-[#62666D]">
            Third-party names belong to their respective owners. Click any vendor row above for a
            13-point side-by-side breakdown including areas where Desper lacks a feature.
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

  return (
    <BlueprintSectionShell
      id="pricing"
      ariaLabel="Desper pricing plans"
      className="scroll-mt-24"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#17181A] uppercase">
            <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
            <span>Transparent pricing</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
            Simple plans. Zero message markup.
          </h2>
          <p className="mt-3 text-base text-[#4E535B]">
            {getPricingSubtitle(currency, PLAN_DEFAULTS.trialDays)}
          </p>
          <div className="mt-5 flex justify-center">
            <CurrencySwitcher currency={currency} onChange={setCurrency} />
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-6 transition-all",
                plan.highlighted
                  ? "border-2 border-[#FFD426] bg-[#FFF8DC]/85 text-[#17181A] shadow-[0_18px_38px_-18px_rgba(242,195,19,0.55)]"
                  : "border-[#DADCE0] bg-[#F8F9FA] text-[#17181A]",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold">{plan.name}</h3>
                  {plan.highlighted ? (
                    <span className="rounded bg-[#17181A] px-2 py-0.5 text-[10px] font-bold text-[#FFD426]">
                      Popular
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 font-display text-3xl font-bold tabular-nums">
                  {formatPrice(getGeoPlanPrice(plan.id, currency, "monthly"), currency)}
                  <span className="ml-1 text-xs font-normal text-[#4E535B]">/mo</span>
                </p>
                <ul className="mt-5 space-y-2 text-xs">
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{plan.seats} team members</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>
                      {plan.whatsappNumbers} WhatsApp number{plan.whatsappNumbers > 1 ? "s" : ""}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{formatCount(plan.maxContacts, currency)} customers</span>
                  </li>
                </ul>
              </div>
              <Link
                href={`/signup?plan=${plan.id}`}
                className={cn(
                  "mt-6 flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors",
                  plan.highlighted
                    ? "border border-[#E5B800] bg-[#FFD426] text-[#17181A] hover:bg-[#F2C313]"
                    : "border border-[#CFD4DC] bg-white text-[#17181A] hover:bg-[#F4F5F6]",
                )}
              >
                Get started
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A]"
          >
            <span>Compare all plan details &amp; messaging fees</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </BlueprintSectionShell>
  );
}

const FAQS = [
  {
    q: "What is Desper?",
    a: "Desper is a shared workspace that helps teams manage WhatsApp customer conversations, keep customer details organized, track sales, and remember follow-ups.",
  },
  {
    q: "Who can use Desper?",
    a: "Any business that receives enquiries or serves customers on WhatsApp—such as real estate teams, coaching institutes, marketing agencies, online stores, clinics, and service firms.",
  },
  {
    q: "Can my entire team manage customer messages?",
    a: "Yes. Depending on your plan, 2 to 25 team members can sign in from their own devices, share the same inbox, assign chats, and leave private internal notes.",
  },
  {
    q: "Can I use my existing WhatsApp number?",
    a: "Yes, provided the number is connected to the official WhatsApp Business platform. If it is currently active on the mobile app, Meta requires disconnecting it from the app first before moving it over.",
  },
  {
    q: "How much does Desper cost?",
    a: "In India, plans are ₹499/mo (Starter, 2 seats), ₹999/mo (Growth, 5 seats), ₹1,999/mo (Business, 15 seats), and ₹3,999/mo (Agency, 25 seats) plus 18% GST. International workspaces are billed in USD starting at $9/mo.",
  },
  {
    q: "Are WhatsApp messaging charges included?",
    a: "No. Meta bills messaging directly to your own WhatsApp Business account at official rates (1,000 free service replies per number each month; utility templates inside 24h windows and extra replies are charged by Meta). Desper adds 0% markup.",
  },
  {
    q: "Can Desper help me remember follow-ups?",
    a: "Yes. You can set reminders, turn on automatic follow-up tasks, and get alerted when an enquiry sits waiting without a reply.",
  },
  {
    q: "Do I need technical knowledge?",
    a: "No for daily work. Connecting your WhatsApp account takes a few guided steps, and optional one-time guided setup (₹2,499 + GST in India / $29 USD globally) is available—or free on annual Growth, Business, and Agency plans.",
  },
  {
    q: "Is AI assistance optional?",
    a: "Yes. Desper works completely without AI. If you turn it on (Growth, Business, Agency), you connect your own AI account and review suggested replies before sending.",
  },
  {
    q: "Can I cancel my subscription?",
    a: "Yes. Cancel renewal in one click anytime before your next billing date. You can still read past conversations and export your customer list even after canceling.",
  },
  {
    q: "How is my customer information protected?",
    a: "Each workspace is kept private and isolated from other businesses. Connection credentials are stored encrypted, and uploaded files remain private to your signed-in team.",
  },
] as const;

export function LandingFaqSection() {
  const reducedMotion = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <BlueprintSectionShell
      id="faq"
      ariaLabel="Frequently asked questions"
      className="scroll-mt-24"
    >
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#17181A] uppercase">
            <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
            <span>Questions &amp; answers</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-10 divide-y divide-[#DADCE0] overflow-hidden rounded-2xl border border-[#DADCE0] bg-white shadow-[0_14px_34px_-26px_rgba(23,24,26,0.2)]">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#17181A] transition-colors hover:bg-[#F8F9FA] sm:px-6"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-[#62666D] transition-transform duration-150",
                      isOpen && "rotate-180",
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
                      <p className="px-5 pb-5 text-sm leading-relaxed text-[#4E535B] sm:px-6">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </BlueprintSectionShell>
  );
}

export function LandingClosingAndFooter() {
  return (
    <>
      <BlueprintSectionShell ariaLabel="Get started with Desper">
        <div className="px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
          <div className="relative overflow-hidden rounded-2xl border border-[#17181A] bg-[#111214] p-8 text-white sm:p-12 md:flex md:items-center md:justify-between md:gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 right-0 h-56 w-80 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,212,38,0.22)_0%,transparent_70%)] blur-2xl"
            />
            <div className="relative max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-[-0.04em] text-balance sm:text-4xl">
                Bring your team&apos;s WhatsApp work into one calm place.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
                Start your 14-day free trial or explore the interactive tour first. No credit card
                required.
              </p>
            </div>
            <div className="relative mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FFD426] px-6 text-sm font-bold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F2C313]"
              >
                <span>Start 14-day free trial</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex h-11 items-center rounded-lg border border-white/25 bg-white/5 px-6 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/10"
              >
                See product tour
              </Link>
            </div>
          </div>
        </div>
      </BlueprintSectionShell>
      <ZestFooter />
    </>
  );
}
