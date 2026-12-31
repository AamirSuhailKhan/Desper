"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCheck,
  GraduationCap,
  Megaphone,
  ShoppingBag,
  Stethoscope,
  Tag,
  Wrench,
} from "lucide-react";

import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SimpleSolutionMeta {
  icon: typeof Building2;
  shortTitle: string;
  oneLiner: string;
  offers: readonly [string, string, string];
  sampleReply: string;
  initials: string;
  stageStep: number;
}

const SIMPLE_OFFERS_BY_SLUG: Record<string, SimpleSolutionMeta> = {
  "real-estate": {
    icon: Building2,
    shortTitle: "Real Estate",
    oneLiner: "Handle buyer enquiries and book site visits fast.",
    offers: [
      "Route chats to the right broker",
      "Track 2BHK / 3BHK visits & deals",
      "Send brochure & visit reminders",
    ],
    sampleReply:
      "Saturday 11 AM works well. I have booked your site visit and saved the brochure & location pin reminder.",
    initials: "RE",
    stageStep: 3,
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
    sampleReply:
      "Our evening batch starts at 6 PM Mon–Fri. I have reserved a free demo seat and added your contact to counselling follow-ups.",
    initials: "CI",
    stageStep: 3,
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
    sampleReply:
      "Your lead from the Meta ad is tagged under Client #04 with campaign source preserved through closing.",
    initials: "MA",
    stageStep: 4,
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
    sampleReply:
      "Size M is in stock and ships within 24 hours. I have pinned your delivery note right beside this chat.",
    initials: "OS",
    stageStep: 3,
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
    sampleReply:
      "Your appointment is confirmed. 24h and 1h reminders are queued, and you can reschedule right in this chat.",
    initials: "CL",
    stageStep: 3,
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
    sampleReply:
      "Got your service location and preferred time. Our coordinator has the quote saved and will confirm arrival.",
    initials: "HS",
    stageStep: 2,
  },
};

/**
 * SECTION 4 — Solutions we offer
 * Compact interactive selector (pill strip on mobile, clean vertical list on desktop)
 * paired with ONE rich live WhatsApp + CRM preview panel inside a Light Silver bezel.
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
  const ActiveIcon = activeCard?.icon ?? Building2;
  const initials = active.sampleEnquiry.customerName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = SOLUTIONS_CATALOG.length;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + count) % count;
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
      className="zl-section scroll-mt-24 border-y border-[#E2E5EC] bg-[#F4F5F7]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
              Solutions we offer
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-5xl">
              Clear tools for every kind of business.
            </h2>
            <p className="mt-3 text-base text-[#52525B]">
              Pick your industry to preview how customer chats, reminders, and deal records stay
              organized inside Desper.
            </p>
          </div>
          <Link
            href="/solutions"
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-4 text-xs font-medium whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#E6E9EF]/60 active:scale-[0.98]"
          >
            <span>All 12 solutions</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Selector + Single Live WhatsApp & CRM Preview Panel */}
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[290px_1fr]">
          {/* Accessible tablist: horizontal pill bar on mobile/tablet, crisp vertical selector on desktop */}
          <div
            role="tablist"
            aria-label="Choose your business solution"
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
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
                    "group flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none lg:w-full lg:px-4 lg:py-3.5",
                    isSelected
                      ? "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] shadow-[0_2px_8px_-4px_rgba(24,24,27,0.08)]"
                      : "border-transparent bg-transparent hover:bg-[#FFFFFF]/70 lg:border-[#E2E5EC]/70 lg:bg-[#FFFFFF]/55 lg:hover:bg-[#FFFFFF]",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                      isSelected
                        ? "border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]"
                        : "border-[#E2E5EC] bg-[#FFFFFF] text-[#52525B] group-hover:text-[#18181B]",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2 text-sm font-medium whitespace-nowrap text-[#18181B]">
                      <span>{meta?.shortTitle ?? vertical.shortLabel}</span>
                      {isSelected ? (
                        <span
                          aria-hidden="true"
                          className="hidden size-1.5 rounded-full bg-[#FACC15] lg:inline-block"
                        />
                      ) : null}
                    </span>
                    <span className="mt-0.5 hidden truncate text-[11.5px] text-[#52525B] lg:block">
                      {meta?.oneLiner ?? vertical.summary}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* One rich live WhatsApp + CRM preview panel inside elevated Light Silver bezel */}
          <div className="zl-bezel rounded-[20px] p-2 sm:p-3">
            <div className="overflow-hidden rounded-[14px] border border-[#E2E5EC] bg-[#FFFFFF]">
              {/* Mockup Chrome Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] bg-gradient-to-b from-[#F8F9FB] to-[#EAECEF] px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-7 items-center justify-center rounded-md border border-[#DCE0E8] bg-[#FFFFFF] text-[#18181B]">
                    <ActiveIcon className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#18181B]">
                    {activeCard?.shortTitle ?? active.shortLabel} workspace preview
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#FFFFFF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#52525B]">
                  <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
                  <span>Example flow</span>
                </span>
              </div>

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
                  className="grid divide-y divide-[#E2E5EC] md:grid-cols-[1.15fr_0.85fr] md:divide-x md:divide-y-0"
                >
                  {/* Left: WhatsApp thread + key capabilities */}
                  <div className="flex flex-col justify-between p-5 sm:p-7">
                    <div>
                      <h3 className="font-display text-xl leading-[1.2] font-medium tracking-[-0.03em] text-[#18181B] sm:text-2xl">
                        {active.headline}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                        {active.summary}
                      </p>

                      {/* Embedded WhatsApp chat preview */}
                      <div className="mt-5 space-y-2.5 rounded-xl border border-[#E2E5EC] bg-[#F4F5F7]/75 p-4 text-xs leading-relaxed">
                        <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#E2E5EC] bg-[#FFFFFF] px-3.5 py-2.5 text-[#18181B]">
                          <p className="mb-1 text-[10px] font-semibold text-[#52525B]">
                            {active.sampleEnquiry.customerName}
                          </p>
                          <p>&ldquo;{active.sampleEnquiry.message}&rdquo;</p>
                        </div>
                        <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#DCE0E8] border-r-[3px] border-r-[#FACC15] bg-[#FFFFFF] px-3.5 py-2.5 text-[#18181B]">
                          <p>{activeCard?.sampleReply}</p>
                          <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] text-[#52525B]">
                            <span>Read</span>
                            <CheckCheck className="size-3 text-[#EAB308]" aria-hidden="true" />
                          </p>
                        </div>
                      </div>
                    </div>

                    <ul className="mt-5 grid gap-2 sm:grid-cols-3">
                      {(activeCard?.offers ?? active.workflowSteps.map((s) => s.step)).map(
                        (bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-2 text-[11.5px] leading-snug text-[#18181B]"
                          >
                            <Check
                              className="mt-0.5 size-3.5 shrink-0 text-[#52525B]"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>

                  {/* Right: Live CRM Details Card */}
                  <div className="flex flex-col justify-between bg-[#F8F9FB] p-5 sm:p-7">
                    <div className="space-y-5">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#FFFFFF] to-[#E6E9EF] text-xs font-semibold text-[#18181B]">
                          {initials || activeCard?.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#18181B]">
                            {active.sampleEnquiry.customerName}
                          </p>
                          <p className="text-[11px] text-[#52525B]">Customer record · Example</p>
                        </div>
                      </div>

                      <div className="space-y-2.5 border-t border-[#E2E5EC] pt-4 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#52525B]">Stage</span>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#FFFFFF] px-2.5 py-0.5 font-semibold text-[#18181B]">
                            <span
                              className="size-1.5 rounded-full bg-[#FACC15]"
                              aria-hidden="true"
                            />
                            <span>{active.sampleEnquiry.pipelineStage}</span>
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#52525B]">Sample value</span>
                          <span className="font-display text-sm font-semibold text-[#18181B] tabular-nums">
                            {active.sampleEnquiry.dealValueInr}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#52525B]">Tag</span>
                          <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E5EC] bg-[#FFFFFF] px-2 py-0.5 font-medium text-[#18181B]">
                            <Tag className="size-2.5 text-[#52525B]" aria-hidden="true" />
                            <span>{active.sampleEnquiry.tag}</span>
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-[#E2E5EC] pt-4">
                        <p className="text-[11px] font-semibold tracking-wide text-[#52525B] uppercase">
                          Workflow
                        </p>
                        <ol className="mt-2.5 space-y-2 text-xs">
                          {active.workflowSteps.map((ws, i) => (
                            <li key={ws.step} className="flex items-start gap-2.5">
                              <span
                                className={cn(
                                  "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                                  i < (activeCard?.stageStep ?? 3)
                                    ? "bg-[#FACC15] text-[#18181B]"
                                    : "bg-[#E6E9EF] text-[#52525B]",
                                )}
                              >
                                {i + 1}
                              </span>
                              <span className="leading-snug text-[#18181B]">
                                <strong>{ws.step}</strong>{" "}
                                <span className="text-[#52525B]">— {ws.detail}</span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <p className="rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] p-3 text-[11px] leading-snug text-[#52525B]">
                        {active.sampleEnquiry.followUpNote}
                      </p>
                    </div>

                    <Link
                      href={`/solutions/${active.slug}`}
                      className="mt-6 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-4 text-xs font-semibold text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
                    >
                      <span>See {activeCard?.shortTitle ?? active.shortLabel} details</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
