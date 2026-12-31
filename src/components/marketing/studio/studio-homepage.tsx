"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Plus,
} from "lucide-react";

import { PRICING_PLANS } from "@/lib/commercial/plans";
import {
  formatPrice,
  getGeoPlanPrice,
  type SupportedCurrency,
} from "@/lib/pricing";
import { HeroLiveChatOverlay } from "./hero-live-chat";
import { StudioFooter } from "./studio-footer";
import { StudioNavbar } from "./studio-navbar";
import {
  STUDIO_CAPABILITIES,
  STUDIO_COMPARE_ROWS,
  STUDIO_FAQS,
  STUDIO_INDUSTRIES,
  STUDIO_INTEGRATIONS,
  STUDIO_JOURNEY,
  STUDIO_META_RATES_IN,
  STUDIO_PLAN_COPY,
  STUDIO_PROBLEMS,
  STUDIO_TRUST_PILLARS,
} from "./studio-data";
import "./studio.css";

const EASE_OUT: [number, number, number, number] = [0.2, 0, 0, 1];
const SPRING_FLAT = { type: "spring" as const, duration: 0.4, bounce: 0 };

export function StudioHomepage({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
}) {
  const [journeyIdx, setJourneyIdx] = useState(0);
  const [journeyHovered, setJourneyHovered] = useState(false);
  const [industryId, setIndustryId] = useState<string>(STUDIO_INDUSTRIES[0].id);
  const [withDesper, setWithDesper] = useState(true);
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const journeyRef = useRef<HTMLDivElement>(null);
  const journeyInView = useInView(journeyRef, { amount: 0.25 });

  useEffect(() => {
    if (!journeyInView || journeyHovered) return;
    const t = window.setInterval(() => {
      setJourneyIdx((i) => (i + 1) % STUDIO_JOURNEY.length);
    }, 3600);
    return () => window.clearInterval(t);
  }, [journeyInView, journeyHovered]);

  const activeStep = STUDIO_JOURNEY[journeyIdx];
  const activeIndustry =
    STUDIO_INDUSTRIES.find((item) => item.id === industryId) ?? STUDIO_INDUSTRIES[0];

  return (
    <div className="desper-studio min-h-screen w-full overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#FACC15] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#141518]"
      >
        Skip to main content
      </a>

      <StudioNavbar />

      <main id="main-content" className="w-full overflow-x-clip">
        {/* 01. Crisp White Hero */}
        <section className="w-full bg-white pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="text-[clamp(2.8rem,6.3vw,5.4rem)] leading-[1.03] font-medium tracking-[-0.04em] text-[#141518]">
                Good conversations.
                <br />
                Better business.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-[1.55] text-[#52555E] sm:text-xl">
                Reply as a team, book appointments in chat, and turn WhatsApp enquiries
                into sales—from one calm workspace with 0% extra message markup.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#FACC15] px-7 text-[15px] font-semibold text-[#141518] transition-[transform,background-color] duration-150 hover:bg-[#EAB308] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
                >
                  <span>Start 14-day free trial</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/demo"
                  className="desper-text-link text-[15px] font-medium text-[#141518]"
                >
                  Walk through the demo
                </Link>
              </div>
            </div>

            {/* Full-bleed editorial photograph with live floating story */}
            <div className="relative mt-12 overflow-hidden rounded-[26px] sm:mt-16 sm:rounded-[34px]">
              <Image
                src="/images/editorial/store-real.jpg"
                alt="Shop owner greeting a smiling customer paying on her phone at a bright white counter"
                width={1400}
                height={933}
                priority
                sizes="(max-width: 1320px) 100vw, 1240px"
                className="desper-photo-edge aspect-[16/10] w-full rounded-b-[22px] object-cover object-top sm:aspect-[16/9] sm:rounded-none lg:aspect-[16/8]"
              />
              <div
                className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#141518]/26 via-transparent to-transparent sm:block"
                aria-hidden="true"
              />

              <HeroLiveChatOverlay />
            </div>

            <p className="mt-3.5 text-center text-xs text-[#5C606B]">
              Sample conversation preview. Built on Meta&apos;s WhatsApp Cloud API · Independent workspace.
            </p>
          </div>
        </section>

        {/* 02. Light Grey Problem Narrative + Distinct Office Workflow Photo */}
        <section className="w-full bg-[#F5F6F8] py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
              <div className="min-w-0 lg:sticky lg:top-24">
                <h2 className="text-[clamp(2rem,4vw,3.2rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#141518]">
                  Why growing teams stop juggling personal phones.
                </h2>
                <p className="mt-4 max-w-md text-[16px] leading-[1.6] text-[#52555E]">
                  When customer enquiries live across five phones and notebooks, good buyers
                  slip through quietly.
                </p>
                <div className="mt-8 overflow-hidden rounded-[22px]">
                  <Image
                    src="/images/editorial/team-workflow-real.jpg"
                    alt="Team collaborating around laptops and workflow notes at a bright white office wall"
                    width={1400}
                    height={933}
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="desper-photo-edge aspect-[4/3] w-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="min-w-0 divide-y divide-[#DCE0E8] border-y border-[#DCE0E8]">
                {STUDIO_PROBLEMS.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid gap-3 py-7 sm:grid-cols-[1fr_1.1fr] sm:gap-8 sm:py-9"
                  >
                    <div className="min-w-0">
                      <span className="desper-tabular text-xs font-medium text-[#5C606B]">
                        0{idx + 1}
                      </span>
                      <h3 className="mt-1.5 text-[21px] font-medium tracking-[-0.02em] text-[#141518]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[14.5px] leading-[1.55] text-[#5C606B]">
                        {item.before}
                      </p>
                    </div>
                    <div className="flex min-w-0 flex-col justify-center">
                      <p className="text-[15.5px] leading-[1.55] font-medium text-[#141518]">
                        {item.after}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 03. Crisp White Stage: From Hello to Booked Visit (pauses smoothly on hover) */}
        <section
          id="journey"
          ref={journeyRef}
          onMouseEnter={() => setJourneyHovered(true)}
          onMouseLeave={() => setJourneyHovered(false)}
          className="scroll-mt-16 w-full border-y border-[#E2E6EE] bg-white py-20 text-[#141518] sm:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="max-w-2xl">
              <h2 className="text-[clamp(2.1rem,4.3vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.035em] text-[#141518]">
                From hello to booked visit—every moment connected.
              </h2>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
              <div className="min-w-0 space-y-2">
                {STUDIO_JOURNEY.map((step, idx) => {
                  const isActive = idx === journeyIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setJourneyIdx(idx)}
                      className={`relative flex w-full items-start gap-4 rounded-xl px-4 py-4 text-left transition-colors ${
                        isActive
                          ? "bg-[#F5F6F8] text-[#141518] shadow-[0_8px_24px_-14px_rgba(20,21,24,0.1)]"
                          : "text-[#52555E] hover:bg-[#F5F6F8]/60 hover:text-[#141518]"
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="studio-journey-bar"
                          transition={SPRING_FLAT}
                          className="absolute top-3 bottom-3 left-0 w-[3px] rounded-full bg-[#FACC15]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="desper-tabular mt-0.5 text-xs font-semibold text-[#5C606B]">
                        {step.step}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[16px] font-medium">{step.title}</span>
                        {isActive ? (
                          <span className="mt-1 block text-[13.5px] leading-[1.5] text-[#52555E]">
                            {step.outcome}
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE0E8] bg-white p-7 shadow-[0_24px_56px_-26px_rgba(20,21,24,0.12)] sm:p-10">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5C606B]">
                  <span className="font-semibold text-[#141518]">
                    Sample clinic story · {activeStep.badge}
                  </span>
                  <span className="desper-tabular shrink-0">{activeStep.time}</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    className="mt-7 space-y-5"
                  >
                    <div
                      className={`rounded-2xl border p-5 text-[18px] leading-[1.45] text-[#141518] sm:text-[21px] ${
                        activeStep.actor === "Customer"
                          ? "border-[#DCE0E8] bg-[#E8ECF2]"
                          : "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#F5F6F8]"
                      }`}
                    >
                      <p className="mb-1.5 text-xs font-medium text-[#5C606B]">
                        {activeStep.actor}
                      </p>
                      <p>{activeStep.bubble}</p>
                    </div>
                    <p className="text-[15px] leading-[1.6] text-[#52555E]">
                      {activeStep.outcome}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 flex gap-2">
                  {STUDIO_JOURNEY.map((s, idx) => (
                    <span
                      key={s.id}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                        idx <= journeyIdx ? "bg-[#FACC15]" : "bg-[#E8ECF2]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Light Grey Capabilities + Overhead Desk Photo */}
        <section id="capabilities" className="scroll-mt-16 w-full bg-[#F5F6F8] py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div className="min-w-0 overflow-hidden rounded-[24px] bg-white">
                <Image
                  src="/images/editorial/team-desk-real.jpg"
                  alt="Overhead photograph of a team collaborating with silver laptops and phones on a light wooden desk"
                  width={1400}
                  height={933}
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="desper-photo-edge aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="min-w-0">
                <h2 className="text-[clamp(2rem,4vw,3.2rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#141518]">
                  Everything your team needs, in plain English.
                </h2>
                <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  {STUDIO_CAPABILITIES.map((cap, idx) => (
                    <div key={cap.title} className="min-w-0 border-t border-[#D4DAE4] pt-5">
                      <span className="desper-tabular text-xs text-[#5C606B]">0{idx + 1}</span>
                      <h3 className="mt-2 text-[17.5px] font-medium tracking-[-0.015em] text-[#141518]">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.6] text-[#52555E]">
                        {cap.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 05. Light Silver Interactive Industry Experiences */}
        <section id="industries" className="scroll-mt-16 w-full bg-[#E8ECF2] py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="flex min-w-0 flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <h2 className="max-w-xl text-[clamp(2rem,4vw,3.2rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#141518]">
                Built for real people running real businesses.
              </h2>

              <div
                role="tablist"
                aria-label="Industries"
                className="flex max-w-full min-w-0 flex-wrap gap-1.5 sm:flex-nowrap sm:overflow-x-auto"
              >
                {STUDIO_INDUSTRIES.map((ind) => {
                  const selected = ind.id === activeIndustry.id;
                  return (
                    <button
                      key={ind.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setIndustryId(ind.id)}
                      className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                        selected ? "text-[#141518]" : "text-[#52555E] hover:text-[#141518]"
                      }`}
                    >
                      {selected ? (
                        <motion.span
                          layoutId="studio-industry-pill"
                          transition={SPRING_FLAT}
                          className="absolute inset-0 rounded-full bg-[#FACC15]"
                        />
                      ) : null}
                      <span className="relative z-10">{ind.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndustry.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
              >
                <div className="relative min-w-0 overflow-hidden rounded-[26px]">
                  <Image
                    src={activeIndustry.photo}
                    alt={activeIndustry.photoAlt}
                    width={1408}
                    height={768}
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className="desper-photo-edge aspect-[16/10] w-full object-cover object-top"
                  />
                  <div className="mt-4 rounded-[20px] border border-[#DCE0E8] bg-white p-5 sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:mt-0 sm:bg-white/96 sm:backdrop-blur-md">
                    <p className="text-xs text-[#5C606B]">{activeIndustry.sampleRole}</p>
                    <p className="mt-1 text-[15px] font-medium text-[#141518]">
                      &ldquo;{activeIndustry.customerMsg}&rdquo;
                    </p>
                    <p className="mt-1.5 text-[13.5px] text-[#52555E]">
                      {activeIndustry.teamReply}
                    </p>
                  </div>
                </div>

                <div className="min-w-0 space-y-6">
                  <h3 className="text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.03em] text-[#141518]">
                    {activeIndustry.headline}
                  </h3>
                  <p className="text-[16px] leading-[1.65] text-[#52555E]">
                    {activeIndustry.story}
                  </p>
                  <div className="rounded-[20px] border border-[#DCE0E8] bg-white p-5">
                    <p className="text-sm font-semibold text-[#141518]">
                      {activeIndustry.outcomeTitle}
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#52555E]">
                      {activeIndustry.outcomeDetail}
                    </p>
                  </div>
                  <Link
                    href={activeIndustry.solutionHref}
                    className="inline-flex items-center gap-2 text-[15px] font-medium text-[#141518] hover:opacity-70"
                  >
                    <span>Explore {activeIndustry.label} workflow</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 06. Crisp White Before/After + Honest Ecosystem */}
        <section className="w-full bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="min-w-0">
                <h2 className="text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-medium tracking-[-0.035em] text-[#141518]">
                  Less repetitive chasing. You stay in control.
                </h2>
                <p className="mt-4 max-w-md text-[15.5px] leading-[1.6] text-[#52555E]">
                  Draft flows stay paused until you activate them. Optional AI drafting uses
                  your own account key—nothing sends automatically behind your back.
                </p>
                <div className="mt-7 inline-flex rounded-full bg-[#E8ECF2] p-1">
                  <button
                    type="button"
                    onClick={() => setWithDesper(false)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      !withDesper ? "bg-white text-[#141518] shadow-xs" : "text-[#52555E]"
                    }`}
                  >
                    Before Desper
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithDesper(true)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      withDesper ? "bg-[#FACC15] text-[#141518]" : "text-[#52555E]"
                    }`}
                  >
                    With Desper
                  </button>
                </div>
              </div>

              <div className="min-w-0 rounded-[24px] border border-[#DCE0E8] bg-[#F5F6F8] p-7 sm:p-9">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={withDesper ? "after" : "before"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="space-y-4"
                  >
                    {withDesper ? (
                      <>
                        <p className="text-lg font-medium text-[#141518]">One calm front desk</p>
                        <ul className="space-y-3 text-[15px] text-[#52555E]">
                          <li className="flex gap-3">
                            <Check className="mt-0.5 size-4 shrink-0 text-[#141518]" />
                            <span>New enquiries assigned clearly to available staff</span>
                          </li>
                          <li className="flex gap-3">
                            <Check className="mt-0.5 size-4 shrink-0 text-[#141518]" />
                            <span>24h &amp; 1h booking reminders queued with one tap</span>
                          </li>
                          <li className="flex gap-3">
                            <Check className="mt-0.5 size-4 shrink-0 text-[#141518]" />
                            <span>STOP opt-outs skipped before every customer update</span>
                          </li>
                        </ul>
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-medium text-[#141518]">Manual phone juggling</p>
                        <ul className="space-y-3 text-[15px] text-[#52555E]">
                          <li>Calling 30 patients individually every evening to confirm</li>
                          <li>Copy-pasting the same fee sheet across three devices</li>
                          <li>Discovering a warm buyer waited two days without a reply</li>
                        </ul>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-20 border-t border-[#DCE0E8] pt-14">
              <h3 className="text-2xl font-medium tracking-[-0.025em] text-[#141518]">
                Connected honestly to the tools you already use.
              </h3>
              <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {STUDIO_INTEGRATIONS.map((tool) => (
                  <div key={tool.name} className="min-w-0 space-y-2">
                    <p className="text-xs font-medium text-[#5C606B]">{tool.type}</p>
                    <p className="text-[17px] font-medium text-[#141518]">{tool.name}</p>
                    <p className="text-[14px] leading-[1.55] text-[#52555E]">{tool.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 07. Crisp White Transparent Costs & Market Ledger */}
        <section id="costs" className="scroll-mt-16 w-full bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="min-w-0">
                <h2 className="text-[clamp(2rem,4vw,3.1rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#141518]">
                  Know what you pay Meta—and what you pay us.
                </h2>
                <p className="mt-4 text-[15.5px] leading-[1.6] text-[#52555E]">
                  Desper charges a flat monthly subscription. WhatsApp message fees go straight
                  to Meta at official rates—with 0% Desper markup and no prepaid wallet.
                </p>
                <div className="mt-6 flex flex-wrap gap-5">
                  <Link
                    href="/calculator"
                    className="desper-text-link text-[15px] font-medium text-[#141518]"
                  >
                    Open bill calculator
                  </Link>
                  <Link
                    href="/compare"
                    className="desper-text-link text-[15px] font-medium text-[#52555E]"
                  >
                    Full comparisons
                  </Link>
                </div>
              </div>

              <div className="min-w-0 overflow-hidden rounded-[24px] border border-[#DCE0E8] bg-[#EAEDF2] p-6 sm:p-8">
                <p className="text-sm font-semibold text-[#141518]">
                  Published Meta India rates (excl. 18% GST)
                </p>
                <div className="mt-5 divide-y divide-[#D4DAE4]">
                  {STUDIO_META_RATES_IN.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 py-3.5 text-[14.5px]"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#141518]">{row.label}</span>
                        <span className="block text-xs text-[#52555E]">{row.note}</span>
                      </div>
                      <span className="desper-tabular shrink-0 font-semibold text-[#141518]">
                        {row.price}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-[#52555E]">
                  Click-to-WhatsApp Ad chats also carry a 72-hour free window under Meta rules.
                </p>
              </div>
            </div>

            <div className="mt-20 border-t border-[#DCE0E8] pt-14">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)] font-medium tracking-[-0.03em] text-[#141518]">
                  At a glance vs other WhatsApp tools
                </h2>
                <Link
                  href="/compare"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#141518] hover:opacity-70"
                >
                  <span>Full verified comparison</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 w-full overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-[14.5px]">
                  <thead>
                    <tr className="border-b border-[#D4DAE4] text-xs font-medium text-[#5C606B]">
                      <th className="py-3 pr-4 pl-3">Platform</th>
                      <th className="py-3 pr-4">Entry plan</th>
                      <th className="py-3 pr-4">Published rate</th>
                      <th className="py-3 pr-4">Billing</th>
                      <th className="py-3">Message charges</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE0E8]">
                    {STUDIO_COMPARE_ROWS.map((row) => (
                      <tr
                        key={row.name}
                        className={
                          row.isDesper
                            ? "bg-[#F5F6F8] font-medium shadow-[inset_3px_0_0_#FACC15]"
                            : ""
                        }
                      >
                        <td className="py-4 pr-4 pl-3 font-semibold text-[#141518]">{row.name}</td>
                        <td className="py-4 pr-4 text-[#52555E]">{row.plan}</td>
                        <td className="desper-tabular py-4 pr-4 text-[#141518]">{row.price}</td>
                        <td className="py-4 pr-4 text-[#52555E]">{row.commitment}</td>
                        <td className="py-4 text-[#52555E]">{row.messaging}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-[#5C606B]">
                WATI India plans re-verified Dec 27, 2026. Exact third-party message rate cards
                vary by tier and market; inspect official links on /compare.
              </p>
            </div>
          </div>
        </section>

        {/* 08. Light Silver Architectural Pricing Ledger */}
        <section id="pricing" className="scroll-mt-16 w-full border-y border-[#D4DAE4] bg-[#ECEFF4] py-20 text-[#141518] sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#D4DAE4] pb-8">
              <div className="min-w-0">
                <h2 className="text-[clamp(2.2rem,4.4vw,3.6rem)] leading-none font-medium tracking-[-0.04em] text-[#141518]">
                  Simple pricing.
                </h2>
                <p className="mt-3 text-sm text-[#52555E]">
                  14-day free trial · Excl. {currency === "INR" ? "18% GST" : "local taxes"} &amp; direct Meta message fees
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-xs font-medium">
                <div className="inline-flex rounded-full bg-[#DFE4EC] p-1">
                  {(["monthly", "annual"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCycle(c)}
                      className={`rounded-full px-4 py-1.5 transition-colors ${
                        cycle === c
                          ? "bg-white font-semibold text-[#141518] shadow-[0_1px_3px_rgba(20,21,24,0.1)]"
                          : "text-[#52555E] hover:text-[#141518]"
                      }`}
                    >
                      {c === "monthly" ? "Monthly" : "Annual (-20%)"}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-full bg-[#DFE4EC] p-1">
                  {(["INR", "USD"] as const).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      className={`rounded-full px-3.5 py-1.5 transition-colors ${
                        currency === cur
                          ? "bg-white font-semibold text-[#141518] shadow-[0_1px_3px_rgba(20,21,24,0.1)]"
                          : "text-[#52555E] hover:text-[#141518]"
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid divide-y divide-[#D4DAE4] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
              {PRICING_PLANS.map((plan) => {
                const price = getGeoPlanPrice(plan.id, currency, cycle);
                const copy = STUDIO_PLAN_COPY[plan.id];
                return (
                  <div
                    key={plan.id}
                    className={`flex min-w-0 flex-col justify-between gap-8 py-8 sm:px-6 lg:first:pl-0 lg:last:pr-0 ${
                      plan.highlighted ? "border-t-4 border-t-[#FACC15] lg:pt-7" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-medium text-[#141518]">{plan.name}</h3>
                        {plan.highlighted ? (
                          <span className="rounded-full bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-semibold text-[#141518]">
                            Popular
                          </span>
                        ) : null}
                      </div>
                      <p className="desper-tabular mt-5 text-5xl font-medium tracking-[-0.04em] text-[#141518]">
                        {formatPrice(price, currency)}
                      </p>
                      <p className="mt-1 text-xs text-[#5C606B]">per month</p>
                      <p className="mt-4 text-[14px] leading-[1.5] text-[#52555E]">
                        {copy.whoFor}
                      </p>
                      <ul className="mt-6 space-y-2.5 text-[13.5px] text-[#52555E]">
                        {copy.highlights.map((h) => (
                          <li key={h} className="flex gap-2.5">
                            <Check className="mt-1 size-3.5 shrink-0 text-[#141518]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link
                      href={`/signup?plan=${plan.id}&cycle=${cycle}`}
                      className={`inline-flex h-11 items-center justify-center rounded-full text-sm font-semibold transition-transform active:scale-[0.96] ${
                        plan.highlighted
                          ? "bg-[#FACC15] text-[#141518] hover:bg-[#EAB308]"
                          : "border border-[#D4DAE4] bg-white text-[#141518] hover:bg-[#F5F6F8]"
                      }`}
                    >
                      Start {plan.name} trial
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 09. Crisp White Trust Pillars + FAQ */}
        <section className="w-full bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="grid gap-8 border-b border-[#DCE0E8] pb-16 sm:grid-cols-2 lg:grid-cols-4">
              {STUDIO_TRUST_PILLARS.map((tp) => (
                <div key={tp.title} className="min-w-0">
                  <h3 className="text-[16px] font-semibold text-[#141518]">{tp.title}</h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#52555E]">{tp.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
              <h2 className="text-[clamp(1.9rem,3.4vw,2.6rem)] font-medium tracking-[-0.03em] text-[#141518]">
                Plain answers before you start.
              </h2>
              <div className="min-w-0 divide-y divide-[#DCE0E8] border-y border-[#DCE0E8]">
                {STUDIO_FAQS.map((faq, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={faq.q}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-medium text-[#141518]"
                      >
                        <span>{faq.q}</span>
                        {open ? (
                          <ChevronDown className="size-4 shrink-0 rotate-180 transition-transform" />
                        ) : (
                          <Plus className="size-4 shrink-0 transition-transform" />
                        )}
                      </button>
                      {open ? (
                        <p className="pb-5 text-[14.5px] leading-[1.65] text-[#52555E]">
                          {faq.a}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 10. Signature Brand Yellow Full-Bleed Closing CTA */}
        <section className="w-full bg-[#FACC15] py-20 text-[#141518] sm:py-28">
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 sm:px-10 lg:flex-row lg:items-end">
            <div className="min-w-0 max-w-2xl">
              <h2 className="text-[clamp(2.4rem,5vw,4.3rem)] leading-[1.02] font-medium tracking-[-0.04em]">
                Bring every customer chat into one calm room.
              </h2>
              <p className="mt-4 max-w-lg text-[17px] leading-[1.55] text-[#141518]/85">
                Try Desper free for 14 days. Connect your own WhatsApp number step by step,
                with zero lock-in and full export anytime.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-[#141518] shadow-[0_6px_18px_-8px_rgba(20,21,24,0.18)] transition-transform hover:bg-[#F5F6F8] active:scale-[0.96]"
              >
                <span>Start free trial</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center rounded-full border border-[rgba(20,21,24,0.32)] px-6 text-[15px] font-medium text-[#141518] transition-colors hover:bg-[rgba(20,21,24,0.06)]"
              >
                Talk to us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <StudioFooter />
    </div>
  );
}
