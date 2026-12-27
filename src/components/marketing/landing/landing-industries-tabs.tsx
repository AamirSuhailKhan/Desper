"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * SECTION 6 — Built for your business
 * Accessible keyboard (ArrowLeft/Right/Home/End) & touch-friendly industry selector.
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
      aria-label="Built for your business"
      className="scroll-mt-24 bg-[#FCFCFD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Built for your business
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Tailored setups for the way you serve customers.
            </h2>
          </div>
          <Link
            href="/solutions"
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
          >
            <span>All industries</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Accessible keyboard + touch-friendly horizontal tabs */}
        <div
          role="tablist"
          aria-label="Choose your industry"
          className="mt-9 flex snap-x gap-2 overflow-x-auto pb-2"
        >
          {SOLUTIONS_CATALOG.map((vertical, idx) => {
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
                  "min-h-[44px] shrink-0 snap-start rounded-lg border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-[background-color,border-color,transform] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                  isSelected
                    ? "border-[#FFD426] bg-[#FFF4C2] text-[#17181A]"
                    : "border-[#DDE0E4] bg-white text-[#62666D] hover:bg-[#F4F5F7] hover:text-[#17181A]",
                )}
              >
                {vertical.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Focused Editorial Showcase Card */}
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
              className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div>
                <p className="text-xs font-medium text-[#62666D]">{active.audience}</p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A] sm:text-3xl">
                  {active.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#62666D] sm:text-base">
                  {active.summary}
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#17181A]">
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
                  className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A]"
                >
                  <span>Explore {active.shortLabel} setup</span>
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
                    <span className="text-[#62666D]">Estimated value</span>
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
