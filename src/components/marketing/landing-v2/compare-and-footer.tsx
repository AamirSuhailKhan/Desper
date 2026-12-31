"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check, ExternalLink, Info } from "lucide-react";

import { ZestLogo, ZestMark } from "@/components/brand/zest-logo";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import {
  COMPETITOR_DOSSIERS,
  type CompareSlug,
} from "@/lib/commercial/competitor-research";
import {
  formatPrice,
  getGeoPlanPrice,
  type SupportedCurrency,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { BILLING_COMMITMENT_BY_SLUG, COMPETITOR_NOTES_BY_SLUG } from "./data";
import { LV2_SPRING } from "./motion-primitives";

function InfoTooltip({
  name,
  note,
  openUp,
}: {
  name: string;
  note: string;
  openUp?: boolean;
}) {
  return (
    <span className="group/info relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`Verification note for ${name}: ${note}`}
        onClick={(e) => e.stopPropagation()}
        className="-m-1.5 inline-flex size-8 items-center justify-center rounded-full text-[#5E626A] transition-colors hover:bg-[#E6E9EF] hover:text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
      >
        <Info className="size-3.5" aria-hidden="true" />
      </button>
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none invisible absolute left-0 z-30 w-64 rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] p-3 text-left text-[11.5px] leading-snug font-normal text-[#52525B] opacity-0 shadow-[0_14px_30px_-14px_rgba(24,24,27,0.18)] transition-[opacity,visibility] duration-150 group-hover/info:visible group-hover/info:opacity-100 group-focus-within/info:visible group-focus-within/info:opacity-100",
          openUp ? "bottom-full mb-2" : "top-full mt-2",
        )}
      >
        {note}
      </span>
    </span>
  );
}

export function CompareAndFooter({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
} = {}) {
  const [selectedSlug, setSelectedSlug] = useState<CompareSlug>("wati");
  const starterPrice = formatPrice(
    getGeoPlanPrice("starter", initialCurrency, "monthly"),
    initialCurrency,
  );
  const growthPrice = formatPrice(
    getGeoPlanPrice("growth", initialCurrency, "monthly"),
    initialCurrency,
  );
  const taxNote = initialCurrency === "USD" ? "excl. local taxes" : "excl. 18% GST";
  const selected =
    COMPETITOR_DOSSIERS.find((c) => c.slug === selectedSlug) ?? COMPETITOR_DOSSIERS[0];

  return (
    <>
      {/* Band 7 — Financial-Grade Competitor Comparison (Light Grey) */}
      <section
        id="compare"
        aria-label="Competitor comparison"
        className="lv2-band scroll-mt-24 border-y border-[#DCE0E8] bg-[#F4F5F7]"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-balance text-[#18181B] sm:text-5xl">
                Compare published pricing side by side.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#52525B]">
                Starting fees, billing commitments, and message-charge policies reviewed against
                public summaries.
              </p>
            </div>
            <Link
              href="/compare"
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-4 text-xs font-medium whitespace-nowrap text-[#18181B] transition-colors hover:bg-[#E6E9EF]/60"
            >
              <span>Full comparison</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Interactive competitor filter pills with spring layoutId indicator */}
          <div
            role="group"
            aria-label="Spotlight competitor"
            className="mt-9 flex flex-wrap gap-1.5"
          >
            {COMPETITOR_DOSSIERS.map((c) => {
              const active = c.slug === selectedSlug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSlug(c.slug)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                    active
                      ? "font-semibold text-[#18181B]"
                      : "bg-[#E6E9EF]/55 text-[#52525B] hover:bg-[#FFFFFF] hover:text-[#18181B]",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="lv2-competitor-pill"
                      transition={LV2_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-[0_1px_2px_rgba(24,24,27,0.06)]"
                    />
                  ) : null}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="relative z-10 size-1.5 rounded-full bg-[#FACC15]"
                    />
                  ) : null}
                  <span className="relative z-10">{c.name}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic 1-line spotlight bar — overflow-hidden clips 3px bar cleanly to rounded corners */}
          <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] py-3 pr-5 pl-6 text-xs">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
            />
            <p className="text-[#52525B]">
              <strong className="font-semibold text-[#18181B]">
                Desper ({starterPrice}–{growthPrice}/mo) vs {selected.name}:
              </strong>{" "}
              {BILLING_COMMITMENT_BY_SLUG[selected.slug]} ·{" "}
              {COMPETITOR_NOTES_BY_SLUG[selected.slug].note}
            </p>
            <Link
              href={`/compare/${selected.slug}`}
              className="lv2-link inline-flex shrink-0 items-center gap-1 font-semibold whitespace-nowrap text-[#18181B]"
            >
              <span>Read {selected.name} notes</span>
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          {/* Desktop 1px hairline comparison table — lg+ only so 768px tablets never feel cramped */}
          <div className="mt-5 hidden rounded-2xl border border-[#DCE0E8] bg-[#FFFFFF] lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE0E8] text-[11px] font-semibold tracking-wider text-[#5E626A] uppercase">
                  <th scope="col" className="w-[20%] rounded-tl-2xl bg-[#F9FAFC] px-5 py-3.5">
                    Platform
                  </th>
                  <th scope="col" className="w-[33%] bg-[#F9FAFC] px-5 py-3.5">
                    Published starting fee
                  </th>
                  <th scope="col" className="w-[33%] bg-[#F9FAFC] px-5 py-3.5">
                    WhatsApp message billing
                  </th>
                  <th
                    scope="col"
                    className="w-[14%] rounded-tr-2xl bg-[#F9FAFC] px-5 py-3.5 text-right"
                  >
                    Breakdown
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE0E8]">
                {/* Desper top row — crisp white + inset 3px yellow left bar (never protrudes past border) */}
                <tr className="bg-[#FFFFFF]">
                  <th
                    scope="row"
                    className="relative py-5 pr-5 pl-6 align-middle"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                    />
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
                  <td className="lv2-tabular px-5 py-5 align-middle">
                    <p className="font-semibold text-[#18181B]">
                      {starterPrice}/mo{" "}
                      <span className="font-normal text-[#52525B]">(Starter · 2 members)</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#5E626A]">
                      {growthPrice}/mo (Growth · 5 members) · Monthly or annual · {taxNote}
                    </p>
                  </td>
                  <td className="px-5 py-5 align-middle">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                      <Check className="size-3.5 shrink-0 text-[#52525B]" aria-hidden="true" />
                      <span>Direct Meta billing (no markup)</span>
                    </p>
                    <p className="mt-1 text-xs text-[#5E626A]">
                      1,000 free monthly replies · free follow-up groups
                    </p>
                  </td>
                  <td className="px-5 py-5 text-right align-middle">
                    <Link
                      href="/#pricing"
                      className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#FACC15] px-3.5 text-xs font-semibold whitespace-nowrap text-[#18181B] hover:bg-[#EAB308]"
                    >
                      <span>Plans</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>

                {COMPETITOR_DOSSIERS.map((c, idx) => {
                  const active = c.slug === selectedSlug;
                  const isLast = idx === COMPETITOR_DOSSIERS.length - 1;
                  const meta = COMPETITOR_NOTES_BY_SLUG[c.slug];
                  return (
                    <tr
                      key={c.slug}
                      onMouseEnter={() => setSelectedSlug(c.slug)}
                      onClick={() => setSelectedSlug(c.slug)}
                      className={cn(
                        "cursor-pointer transition-colors",
                        active ? "bg-[#F4F5F7]/90" : "hover:bg-[#F4F5F7]/50",
                      )}
                    >
                      <th
                        scope="row"
                        className={cn("px-5 py-4.5 align-top", isLast && "rounded-bl-2xl pb-5")}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-2 text-sm font-medium text-[#18181B]">
                            {active ? (
                              <span
                                aria-hidden="true"
                                className="size-1.5 shrink-0 rounded-full bg-[#FACC15]"
                              />
                            ) : null}
                            <span>{c.name}</span>
                          </span>
                          {meta.needsVerification ? (
                            <InfoTooltip
                              name={c.name}
                              note={meta.note}
                              openUp={idx >= COMPETITOR_DOSSIERS.length - 2}
                            />
                          ) : null}
                        </div>
                      </th>
                      <td
                        className={cn(
                          "lv2-tabular px-5 py-4.5 align-top text-[13px] leading-snug text-[#18181B]",
                          isLast && "pb-5",
                        )}
                      >
                        <p>{c.publishedStartingPrice}</p>
                        <p className="mt-1 text-[11.5px] text-[#5E626A]">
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
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 text-xs font-medium whitespace-nowrap text-[#18181B] hover:bg-[#E6E9EF]/60"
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

          {/* Mobile stacked / Tablet 2-col cards — zero horizontal scroll or cramped cells */}
          <div className="mt-5 space-y-3 lg:hidden">
            <div className="relative overflow-hidden rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] py-4 pr-4 pl-5">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ZestMark className="size-5 shrink-0" />
                  <span className="font-display text-base font-semibold text-[#18181B]">
                    Desper
                  </span>
                </div>
                <span className="rounded bg-[#FACC15] px-2 py-0.5 text-[10px] font-semibold text-[#18181B]">
                  0% markup
                </span>
              </div>
              <p className="lv2-tabular mt-2 text-sm font-medium text-[#18181B]">
                {starterPrice}/mo (Starter) · {growthPrice}/mo (Growth)
              </p>
              <p className="mt-1 text-xs text-[#5E626A]">
                Direct Meta rates · Monthly or annual · {taxNote}
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {COMPETITOR_DOSSIERS.map((c) => {
                const meta = COMPETITOR_NOTES_BY_SLUG[c.slug];
                return (
                  <div
                    key={c.slug}
                    className="flex flex-col justify-between rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-semibold text-[#18181B]">{c.name}</h3>
                          {meta.needsVerification ? <InfoTooltip name={c.name} note={meta.note} /> : null}
                        </div>
                        <span className="shrink-0 rounded border border-[#DCE0E8] bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-medium text-[#52525B]">
                          {BILLING_COMMITMENT_BY_SLUG[c.slug].split("·")[0].trim()}
                        </span>
                      </div>
                      <p className="lv2-tabular mt-2 text-xs font-medium text-[#18181B]">
                        {c.publishedStartingPrice}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                        {c.messagingChargesNote}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                      <a
                        href={c.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="lv2-link inline-flex items-center gap-1 text-[11px] font-medium text-[#18181B]"
                      >
                        <span>{c.sourceLabel}</span>
                        <ExternalLink className="size-2.5" aria-hidden="true" />
                      </a>
                      <Link
                        href={`/compare/${c.slug}`}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DCE0E8] px-3 text-xs font-medium text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                      >
                        <span>Compare</span>
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 text-xs text-[#5E626A]">
            Checked December 27, 2026 against published pricing summaries. Hover or tap info icons
            (ⓘ) for tier-specific caveats that may differ on the vendor&apos;s live page. Several
            platforms above also offer Shopify sync, voice, or Instagram channels; Desper focuses on
            a calm, WhatsApp-first sales and booking workspace.
          </p>
        </div>
      </section>

      {/* Band 8 — Clean Silver Gradient Conversion Banner */}
      <section aria-label="Switch to Desper" className="lv2-silver-band border-b border-[#DCE0E8]">
        <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-balance text-[#18181B] sm:text-5xl">
                Switch to 0% markup WhatsApp CRM in 5 minutes.
              </h2>
              <p className="mt-4 text-base text-[#52525B]">
                Start your 14-day free trial with zero credit card, or book a quick walkthrough with
                our team before migrating your number.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:shrink-0">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FACC15] px-6 text-sm font-semibold whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
              >
                <span>Start 14-day free trial</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-6 text-sm font-medium whitespace-nowrap text-[#18181B] transition-colors hover:bg-[#F4F5F7]"
              >
                Book a walkthrough
              </Link>
              <a
                href="/videos/desper-showreel.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF]/70 px-5 text-sm font-medium whitespace-nowrap text-[#18181B] transition-colors hover:bg-[#E6E9EF]"
              >
                Watch 20s showcase
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Crisp White Multi-Column Architectural Footer */}
      <footer className="bg-[#FFFFFF] text-[#18181B]">
        <div className="mx-auto max-w-[1280px] px-5 pt-16 pb-10 sm:px-8">
          <div className="grid gap-12 border-b border-[#DCE0E8] pb-12 lg:grid-cols-[1.2fr_2.4fr]">
            <div className="max-w-xs space-y-4">
              <Link
                href="/"
                aria-label="Desper home"
                className="inline-flex w-fit items-center rounded-md focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
              >
                <ZestLogo size="md" />
              </Link>
              <p className="text-sm leading-relaxed text-[#52525B]">
                One calm workspace for WhatsApp enquiries, appointment booking, safe broadcasts, and
                sales tracking—billed directly by Meta at 0% markup.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#18181B]">Product</p>
                <ul className="space-y-2 text-[#52525B]">
                  <li><Link href="/#platform" className="hover:text-[#18181B]">Shared Inbox</Link></li>
                  <li><Link href="/#capabilities" className="hover:text-[#18181B]">Booking</Link></li>
                  <li><Link href="/#capabilities" className="hover:text-[#18181B]">Safety Checks</Link></li>
                  <li><Link href="/#simulator" className="hover:text-[#18181B]">Dual Simulator</Link></li>
                  <li><Link href="/#pricing" className="hover:text-[#18181B]">Pricing</Link></li>
                </ul>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#18181B]">Solutions</p>
                <ul className="space-y-2 text-[#52525B]">
                  {SOLUTIONS_CATALOG.map((v) => (
                    <li key={v.slug}>
                      <Link href={`/solutions/${v.slug}`} className="hover:text-[#18181B]">
                        {v.shortLabel}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#18181B]">Compare</p>
                <ul className="space-y-2 text-[#52525B]">
                  <li><Link href="/compare" className="hover:text-[#18181B]">Compare All</Link></li>
                  <li><Link href="/compare/wati" className="hover:text-[#18181B]">vs WATI</Link></li>
                  <li><Link href="/compare/interakt" className="hover:text-[#18181B]">vs Interakt</Link></li>
                  <li><Link href="/compare/aisensy" className="hover:text-[#18181B]">vs AiSensy</Link></li>
                  <li><Link href="/compare/gallabox" className="hover:text-[#18181B]">vs Gallabox</Link></li>
                  <li><Link href="/compare/respond-io" className="hover:text-[#18181B]">vs Respond.io</Link></li>
                  <li><Link href="/compare/kommo" className="hover:text-[#18181B]">vs Kommo</Link></li>
                </ul>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#18181B]">Resources</p>
                <ul className="space-y-2 text-[#52525B]">
                  <li><Link href="/demo" className="hover:text-[#18181B]">Interactive Tour</Link></li>
                  <li><Link href="/calculator" className="hover:text-[#18181B]">Savings Calculator</Link></li>
                  <li><Link href="/help" className="hover:text-[#18181B]">Help &amp; Setup</Link></li>
                  <li><Link href="/about" className="hover:text-[#18181B]">About Desper</Link></li>
                  <li><Link href="/contact" className="hover:text-[#18181B]">Contact</Link></li>
                </ul>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#18181B]">Legal</p>
                <ul className="space-y-2 text-[#52525B]">
                  <li><Link href="/privacy" className="hover:text-[#18181B]">Privacy Policy</Link></li>
                  <li><Link href="/terms" className="hover:text-[#18181B]">Terms of Service</Link></li>
                  <li><Link href="/login" className="hover:text-[#18181B]">Sign In</Link></li>
                  <li><Link href="/signup" className="hover:text-[#18181B]">Start Free Trial</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 pt-6 text-xs text-[#5E626A] sm:flex-row sm:items-center">
            <p>© {new Date().getUTCFullYear()} Desper. Built on open-source software (MIT notice preserved in LICENSE).</p>
            <p>Connected directly to your official WhatsApp Business account.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
