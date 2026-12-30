"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  Check,
  GraduationCap,
  Megaphone,
  ShoppingBag,
  Stethoscope,
  Wrench,
} from "lucide-react";

import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SimpleSolutionCard {
  icon: typeof Building2;
  shortTitle: string;
  oneLiner: string;
  offers: readonly [string, string, string];
}

const SIMPLE_OFFERS_BY_SLUG: Record<string, SimpleSolutionCard> = {
  "real-estate": {
    icon: Building2,
    shortTitle: "Real Estate",
    oneLiner: "Handle buyer enquiries and book site visits fast.",
    offers: [
      "Route chats to the right broker",
      "Track 2BHK / 3BHK visits & deals",
      "Send brochure & visit reminders",
    ],
  },
  coaching: {
    icon: GraduationCap,
    shortTitle: "Coaching Institutes",
    oneLiner: "Turn admission enquiries into enrolled students.",
    offers: [
      "Share fees & batch timings fast",
      "Save parent & student details",
      "Follow up after demo classes",
    ],
  },
  agencies: {
    icon: Megaphone,
    shortTitle: "Marketing Agencies",
    oneLiner: "Manage ad leads and client numbers in one place.",
    offers: [
      "See which ads bring real sales",
      "Handle up to 10 client numbers",
      "Share savings links & earn 20%",
    ],
  },
  ecommerce: {
    icon: ShoppingBag,
    shortTitle: "Online Stores",
    oneLiner: "Answer product questions and confirm orders fast.",
    offers: [
      "Quick size, stock & delivery replies",
      "Group buyers for safe updates",
      "Keep order notes beside each chat",
    ],
  },
  "local-businesses": {
    icon: Stethoscope,
    shortTitle: "Clinics & Local",
    oneLiner: "Book visits cleanly without missed phone calls.",
    offers: [
      "Book & reschedule right in chat",
      "24h + 1h alerts & waitlist refill",
      "8 AM daily clinic summary report",
    ],
  },
  "service-businesses": {
    icon: Wrench,
    shortTitle: "Home & Services",
    oneLiner: "Track quotes, calls, and repeat service visits.",
    offers: [
      "Save city, work scope & call time",
      "Pass quotes to the right person",
      "Set reminders for quiet leads",
    ],
  },
};

/**
 * SECTION 6 — Solutions we offer
 * Shows all 6 businesses at one glance (no hidden tabs needed to understand what Desper offers),
 * plus an accessible keyboard-navigable detail preview panel below.
 */
export function LandingIndustriesTabs() {
  const reducedMotion = useReducedMotion();
  const [selectedSlug, setSelectedSlug] = useState<string>(SOLUTIONS_CATALOG[0].slug);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeIdx = Math.max(
    0,
    SOLUTIONS_CATALOG.findIndex((item) => item.slug === selectedSlug),
  );
  const active = SOLUTIONS_CATALOG[activeIdx];
  const activeCard = SIMPLE_OFFERS_BY_SLUG[active.slug];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = SOLUTIONS_CATALOG.length;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % count;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + count) % count;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setSelectedSlug(SOLUTIONS_CATALOG[nextIdx].slug);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="solutions"
      aria-label="Solutions we offer"
      className="scroll-mt-24 bg-[#FCFCFD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Solutions we offer
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Clear tools for every kind of business.
            </h2>
            <p className="mt-3 text-base text-[#62666D]">
              See at a glance what Desper does for your business. Tap any card to view a real
              example below.
            </p>
          </div>
          <Link
            href="/solutions"
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
          >
            <span>All solutions</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* All 6 Solutions visible immediately — 3x2 grid on desktop, 2x3 tablet, stacked mobile */}
        <div
          role="tablist"
          aria-label="Choose your business solution"
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SOLUTIONS_CATALOG.map((vertical, idx) => {
            const meta = SIMPLE_OFFERS_BY_SLUG[vertical.slug];
            const Icon = meta?.icon ?? Building2;
            const isSelected = vertical.slug === active.slug;
            return (
              <button
                key={vertical.slug}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`industry-tab-${vertical.slug}`}
                type="button"
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-controls={`industry-panel-${vertical.slug}`}
                onClick={() => setSelectedSlug(vertical.slug)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={cn(
                  "flex h-full flex-col rounded-2xl border p-5 text-left transition-[background-color,border-color,transform] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                  isSelected
                    ? "border-2 border-[#FFD426] bg-[#FFF4C2]/55 p-[19px]"
                    : "border-[#DDE0E4] bg-white hover:border-[#CFD4DC] hover:bg-[#F4F5F7]/50",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg",
                        isSelected ? "bg-[#FFD426] text-[#17181A]" : "bg-[#F4F5F7] text-[#17181A]",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="font-display text-base font-bold text-[#17181A]">
                      {meta?.shortTitle ?? vertical.shortLabel}
                    </span>
                  </div>
                  {isSelected ? (
                    <span className="shrink-0 rounded bg-[#17181A] px-2 py-0.5 text-[10px] font-semibold text-[#FFD426]">
                      Viewing
                    </span>
                  ) : null}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#62666D]">
                  {meta?.oneLiner ?? vertical.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[#DDE0E4]/80 pt-3.5 text-xs text-[#17181A]">
                  {(meta?.offers ?? vertical.workflowSteps.map((s) => s.step)).map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-[#17181A]"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* Selected Business Example Preview */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#DDE0E4] bg-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.slug}
              id={`industry-panel-${active.slug}`}
              role="tabpanel"
              aria-labelledby={`industry-tab-${active.slug}`}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASING.emphasizedOut }}
              className="grid gap-8 p-7 sm:p-9 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#62666D] uppercase">
                  Example · {activeCard?.shortTitle ?? active.shortLabel}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                  {active.headline}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#62666D]">
                  {active.summary}
                </p>

                <ul className="mt-5 space-y-2 text-sm text-[#17181A]">
                  {active.workflowSteps.map((ws) => (
                    <li key={ws.step} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FFF4C2] text-[#17181A]">
                        <Check className="size-3" aria-hidden="true" />
                      </span>
                      <span>
                        <strong>{ws.step}:</strong>{" "}
                        <span className="text-[#62666D]">{ws.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/solutions/${active.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A]"
                >
                  <span>See {activeCard?.shortTitle ?? active.shortLabel} details</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#DDE0E4] bg-[#F4F5F7] p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#62666D]">
                    <span className="font-semibold text-[#17181A]">
                      {active.sampleEnquiry.customerName} (Example)
                    </span>
                    <span className="shrink-0 rounded-md border border-[#DDE0E4] bg-white px-2 py-0.5 font-medium">
                      {active.sampleEnquiry.tag}
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl border border-[#DDE0E4] bg-white p-3.5 text-sm leading-relaxed text-[#17181A]">
                    &ldquo;{active.sampleEnquiry.message}&rdquo;
                  </p>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#DDE0E4] pt-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#62666D]">Stage</span>
                    <span className="font-semibold text-[#17181A]">
                      {active.sampleEnquiry.pipelineStage}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#62666D]">Sample value</span>
                    <span className="font-semibold text-[#17181A] tabular-nums">
                      {active.sampleEnquiry.dealValueInr}
                    </span>
                  </div>
                  <p className="pt-1 text-[11px] text-[#62666D]">
                    {active.sampleEnquiry.followUpNote}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
