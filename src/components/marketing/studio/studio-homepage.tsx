"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  Inbox,
  Kanban,
  Plus,
  ShieldCheck,
  Sparkles,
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
import { WorkflowShowcase } from "./workflow-showcase";
import {
  STUDIO_CAPABILITIES,
  STUDIO_COMPARE_ROWS,
  STUDIO_FAQS,
  STUDIO_INDUSTRIES,
  STUDIO_INTEGRATIONS,
  STUDIO_META_RATES_IN,
  STUDIO_PLAN_COPY,
  STUDIO_PROBLEMS,
  STUDIO_TRUST_PILLARS,
} from "./studio-data";
import "./studio.css";

const EASE_OUT: [number, number, number, number] = [0.2, 0, 0, 1];
const SPRING_FLAT = { type: "spring" as const, duration: 0.4, bounce: 0 };

const CAPABILITY_ICONS = [
  Inbox,
  CalendarDays,
  ShieldCheck,
  Kanban,
  Bell,
  Sparkles,
] as const;

const CAPABILITY_FLOWS = [
  "Chat → Assign → Note",
  "Slot → 24h/1h → Waitlist",
  "Check → Score → Skip STOP",
  "Lead → Visit → Value",
  "Due → Alert → 8 AM Report",
  "Draft → Review → Send",
] as const;

export function StudioHomepage({
  initialCurrency = "INR",
}: {
  initialCurrency?: SupportedCurrency;
}) {
  const [industryId, setIndustryId] = useState<string>(STUDIO_INDUSTRIES[0].id);
  const [withDesper, setWithDesper] = useState(true);
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency);
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeIndustry =
    STUDIO_INDUSTRIES.find((item) => item.id === industryId) ?? STUDIO_INDUSTRIES[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="desper-studio min-h-screen w-full overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#F5B700] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#131417]"
        >
          Skip to main content
        </a>

        <StudioNavbar />

        <main id="main-content" className="w-full overflow-x-clip">
          {/* 01. Pure White Hero */}
          <section className="w-full bg-white pt-14 pb-16 sm:pt-20 sm:pb-24">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="mx-auto max-w-4xl text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D7D8DC] bg-[#F4F4F5] px-3.5 py-1 text-xs font-medium text-[#46494F]">
                  <span className="size-1.5 rounded-full bg-[#F5B700]" aria-hidden="true" />
                  <span>Built on Meta&apos;s WhatsApp Cloud API · 0% extra markup</span>
                </span>
                <h1 className="mt-5 text-[clamp(2.8rem,6.2vw,5.3rem)] leading-[1.03] font-medium tracking-[-0.04em] text-[#131417]">
                  Good conversations.
                  <br />
                  Better business.
                </h1>
                <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-[1.55] text-[#46494F] sm:text-xl">
                  Reply as a team, book appointments in chat, and turn WhatsApp enquiries
                  into sales—from one calm workspace with direct Meta rates.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/signup"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5B700] px-7 text-[15px] font-semibold text-[#131417] shadow-[0_6px_18px_-8px_rgba(122,70,0,0.35)] transition-[transform,background-color] duration-150 hover:bg-[#DE9F00] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#131417] focus-visible:outline-none"
                  >
                    <span>Start 14-day free trial</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/demo"
                    className="desper-text-link text-[15px] font-medium text-[#131417]"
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
                  className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#131417]/28 via-transparent to-transparent sm:block"
                  aria-hidden="true"
                />

                <HeroLiveChatOverlay />
              </div>

              <p className="mt-3.5 text-center text-xs text-[#5A5D66]">
                Sample conversation preview. Independent workspace connected directly to your Meta Business number.
              </p>
            </div>
          </section>

          {/* 02. Neutral Pearl Problem Narrative + Distinct Office Workflow Photo */}
          <section className="w-full bg-[#F4F4F5] py-20 sm:py-28">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
                <div className="min-w-0 lg:sticky lg:top-24">
                  <h2 className="text-[clamp(2rem,4vw,3.2rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#131417]">
                    Why growing teams stop juggling personal phones.
                  </h2>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.6] text-[#46494F]">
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

                <div className="min-w-0 divide-y divide-[#D7D8DC] border-y border-[#D7D8DC]">
                  {STUDIO_PROBLEMS.map((item, idx) => (
                    <div
                      key={item.id}
                      className="grid gap-3 py-7 sm:grid-cols-[1fr_1.1fr] sm:gap-8 sm:py-9"
                    >
                      <div className="min-w-0">
                        <span className="desper-tabular text-xs font-semibold text-[#7A4600]">
                          0{idx + 1}
                        </span>
                        <h3 className="mt-1.5 text-[21px] font-medium tracking-[-0.02em] text-[#131417]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-[14.5px] leading-[1.55] text-[#5A5D66]">
                          {item.before}
                        </p>
                      </div>
                      <div className="flex min-w-0 flex-col justify-center">
                        <p className="text-[15.5px] leading-[1.55] font-medium text-[#131417]">
                          {item.after}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 03. Connected Interactive Workflow Builder & Stage Preview (Wati-inspired, 100% original Desper) */}
          <WorkflowShowcase />

          {/* 04. Neutral Pearl Capabilities with Workflow Paths + Overhead Desk Photo */}
          <section id="capabilities" className="scroll-mt-20 w-full bg-[#F4F4F5] py-20 sm:py-28">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="grid gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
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
                  <p className="text-xs font-semibold tracking-[0.06em] text-[#7A4600] uppercase">
                    Inside one workspace
                  </p>
                  <h2 className="mt-2 text-[clamp(2rem,4vw,3.1rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#131417]">
                    Everything your team needs, in plain English.
                  </h2>
                  <div className="mt-9 grid gap-4 sm:grid-cols-2">
                    {STUDIO_CAPABILITIES.map((cap, idx) => {
                      const Icon = CAPABILITY_ICONS[idx] ?? Inbox;
                      return (
                        <div
                          key={cap.title}
                          className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#D7D8DC] bg-white p-5"
                        >
                          <div>
                            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#E9EAEC] text-[#131417]">
                              <Icon className="size-4" strokeWidth={1.65} aria-hidden="true" />
                            </span>
                            <h3 className="mt-3.5 text-[16.5px] font-semibold tracking-[-0.015em] text-[#131417]">
                              {cap.title}
                            </h3>
                            <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#46494F]">
                              {cap.desc}
                            </p>
                          </div>
                          <p className="mt-4 inline-flex w-fit items-center rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#7A4600]">
                            {CAPABILITY_FLOWS[idx]}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 05. Brushed Silver Interactive Industry Experiences */}
          <section id="industries" className="scroll-mt-20 w-full bg-[#E9EAEC] py-20 sm:py-28">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="flex min-w-0 flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <h2 className="max-w-xl text-[clamp(2rem,4vw,3.2rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#131417]">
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
                        className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors active:scale-[0.96] ${
                          selected ? "text-[#131417]" : "text-[#46494F] hover:text-[#131417]"
                        }`}
                      >
                        {selected ? (
                          <motion.span
                            layoutId="studio-industry-pill"
                            transition={SPRING_FLAT}
                            className="absolute inset-0 rounded-full bg-[#F5B700]"
                          />
                        ) : null}
                        <span className="relative z-10">{ind.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeIndustry.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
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
                    <div className="mt-4 rounded-[20px] border border-[#D7D8DC] bg-white p-5 sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:mt-0 sm:bg-white/96 sm:backdrop-blur-md">
                      <p className="text-xs text-[#5A5D66]">{activeIndustry.sampleRole}</p>
                      <p className="mt-1 text-[15px] font-medium text-[#131417]">
                        &ldquo;{activeIndustry.customerMsg}&rdquo;
                      </p>
                      <p className="mt-1.5 text-[13.5px] text-[#46494F]">
                        {activeIndustry.teamReply}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 space-y-6">
                    <h3 className="text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.03em] text-[#131417]">
                      {activeIndustry.headline}
                    </h3>
                    <p className="text-[16px] leading-[1.65] text-[#46494F]">
                      {activeIndustry.story}
                    </p>
                    <div className="rounded-[20px] border border-[#D7D8DC] border-l-[3px] border-l-[#F5B700] bg-white p-5">
                      <p className="text-sm font-semibold text-[#131417]">
                        {activeIndustry.outcomeTitle}
                      </p>
                      <p className="mt-1 text-[13.5px] text-[#46494F]">
                        {activeIndustry.outcomeDetail}
                      </p>
                    </div>
                    <Link
                      href={activeIndustry.solutionHref}
                      className="inline-flex items-center gap-2 text-[15px] font-medium text-[#131417] transition-opacity hover:opacity-70"
                    >
                      <span>Explore {activeIndustry.label} workflow</span>
                      <ArrowUpRight className="size-4 text-[#7A4600]" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* 06. Pure White Before/After + Honest Ecosystem */}
          <section className="w-full bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
                <div className="min-w-0">
                  <h2 className="text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-medium tracking-[-0.035em] text-[#131417]">
                    Less repetitive chasing. You stay in control.
                  </h2>
                  <p className="mt-4 max-w-md text-[15.5px] leading-[1.6] text-[#46494F]">
                    Draft flows stay paused until you activate them. Optional AI drafting uses
                    your own account key—nothing sends automatically behind your back.
                  </p>
                  <div className="mt-7 inline-flex rounded-full bg-[#E9EAEC] p-1">
                    <button
                      type="button"
                      onClick={() => setWithDesper(false)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors active:scale-[0.96] ${
                        !withDesper ? "bg-white text-[#131417] shadow-xs" : "text-[#46494F]"
                      }`}
                    >
                      Before Desper
                    </button>
                    <button
                      type="button"
                      onClick={() => setWithDesper(true)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors active:scale-[0.96] ${
                        withDesper ? "bg-[#F5B700] text-[#131417]" : "text-[#46494F]"
                      }`}
                    >
                      With Desper
                    </button>
                  </div>
                </div>

                <div className="min-w-0 rounded-[24px] border border-[#D7D8DC] bg-[#F4F4F5] p-7 sm:p-9">
                  <AnimatePresence mode="wait" initial={false}>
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
                          <p className="text-lg font-medium text-[#131417]">One calm front desk</p>
                          <ul className="space-y-3 text-[15px] text-[#46494F]">
                            <li className="flex gap-3">
                              <Check className="mt-0.5 size-4 shrink-0 text-[#7A4600]" />
                              <span>New enquiries assigned clearly to available staff</span>
                            </li>
                            <li className="flex gap-3">
                              <Check className="mt-0.5 size-4 shrink-0 text-[#7A4600]" />
                              <span>24h &amp; 1h booking reminders queued with one tap</span>
                            </li>
                            <li className="flex gap-3">
                              <Check className="mt-0.5 size-4 shrink-0 text-[#7A4600]" />
                              <span>STOP opt-outs skipped before every customer update</span>
                            </li>
                          </ul>
                        </>
                      ) : (
                        <>
                          <p className="text-lg font-medium text-[#131417]">Manual phone juggling</p>
                          <ul className="space-y-3 text-[15px] text-[#46494F]">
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

              <div className="mt-20 border-t border-[#D7D8DC] pt-14">
                <h3 className="text-2xl font-medium tracking-[-0.025em] text-[#131417]">
                  Connected honestly to the tools you already use.
                </h3>
                <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {STUDIO_INTEGRATIONS.map((tool) => (
                    <div key={tool.name} className="min-w-0 space-y-2">
                      <p className="text-xs font-semibold text-[#7A4600]">{tool.type}</p>
                      <p className="text-[17px] font-medium text-[#131417]">{tool.name}</p>
                      <p className="text-[14px] leading-[1.55] text-[#46494F]">{tool.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 07. Pure White Transparent Costs & Market Ledger */}
          <section id="costs" className="scroll-mt-20 w-full border-t border-[#E4E5E9] bg-white py-20 sm:py-28">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
                <div className="min-w-0">
                  <h2 className="text-[clamp(2rem,4vw,3.1rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#131417]">
                    Know what you pay Meta—and what you pay us.
                  </h2>
                  <p className="mt-4 text-[15.5px] leading-[1.6] text-[#46494F]">
                    Desper charges a flat monthly subscription. WhatsApp message fees go straight
                    to Meta at official rates—with 0% Desper markup and no prepaid wallet.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-5">
                    <Link
                      href="/calculator"
                      className="desper-text-link text-[15px] font-medium text-[#131417]"
                    >
                      Open bill calculator
                    </Link>
                    <Link
                      href="/compare"
                      className="desper-text-link text-[15px] font-medium text-[#46494F]"
                    >
                      Full comparisons
                    </Link>
                  </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-[24px] border border-[#D7D8DC] bg-[#E9EAEC] p-6 sm:p-8">
                  <p className="text-sm font-semibold text-[#131417]">
                    Published Meta India rates (excl. 18% GST)
                  </p>
                  <div className="mt-5 divide-y divide-[#C8CAD0]">
                    {STUDIO_META_RATES_IN.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-4 py-3.5 text-[14.5px]"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-[#131417]">{row.label}</span>
                          <span className="block text-xs text-[#46494F]">{row.note}</span>
                        </div>
                        <span className="desper-tabular shrink-0 font-semibold text-[#131417]">
                          {row.price}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-[#46494F]">
                    Click-to-WhatsApp Ad chats also carry a 72-hour free window under Meta rules.
                  </p>
                </div>
              </div>

              <div className="mt-20 border-t border-[#D7D8DC] pt-14">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)] font-medium tracking-[-0.03em] text-[#131417]">
                    At a glance vs other WhatsApp tools
                  </h2>
                  <Link
                    href="/compare"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#131417] transition-opacity hover:opacity-70"
                  >
                    <span>Full verified comparison</span>
                    <ArrowRight className="size-3.5 text-[#7A4600]" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-8 w-full overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-[14.5px]">
                    <thead>
                      <tr className="border-b border-[#C8CAD0] text-xs font-medium text-[#5A5D66]">
                        <th className="py-3 pr-4 pl-3">Platform</th>
                        <th className="py-3 pr-4">Entry plan</th>
                        <th className="py-3 pr-4">Published rate</th>
                        <th className="py-3 pr-4">Billing</th>
                        <th className="py-3">Message charges</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D7D8DC]">
                      {STUDIO_COMPARE_ROWS.map((row) => (
                        <tr
                          key={row.name}
                          className={
                            row.isDesper
                              ? "bg-[#F4F4F5] font-medium shadow-[inset_3px_0_0_#F5B700]"
                              : ""
                          }
                        >
                          <td className="py-4 pr-4 pl-3 font-semibold text-[#131417]">{row.name}</td>
                          <td className="py-4 pr-4 text-[#46494F]">{row.plan}</td>
                          <td className="desper-tabular py-4 pr-4 text-[#131417]">{row.price}</td>
                          <td className="py-4 pr-4 text-[#46494F]">{row.commitment}</td>
                          <td className="py-4 text-[#46494F]">{row.messaging}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-[#5A5D66]">
                  WATI India plans re-verified Dec 27, 2026. Exact third-party message rate cards
                  vary by tier and market; inspect official links on /compare.
                </p>
              </div>
            </div>
          </section>

          {/* 08. Anodized Silver Architectural Pricing Ledger */}
          <section id="pricing" className="scroll-mt-20 w-full border-y border-[#C8CAD0] bg-[#E6E7EA] py-20 text-[#131417] sm:py-28">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#C8CAD0] pb-8">
                <div className="min-w-0">
                  <h2 className="text-[clamp(2.2rem,4.4vw,3.6rem)] leading-none font-medium tracking-[-0.04em] text-[#131417]">
                    Simple pricing.
                  </h2>
                  <p className="mt-3 text-sm text-[#46494F]">
                    14-day free trial · Excl. {currency === "INR" ? "18% GST" : "local taxes"} &amp; direct Meta message fees
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-xs font-medium">
                  <div className="inline-flex rounded-full bg-[#D9DBDF] p-1">
                    {(["monthly", "annual"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCycle(c)}
                        className={`rounded-full px-4 py-1.5 transition-colors active:scale-[0.96] ${
                          cycle === c
                            ? "bg-white font-semibold text-[#131417] shadow-[0_1px_3px_rgba(19,20,23,0.12)]"
                            : "text-[#46494F] hover:text-[#131417]"
                        }`}
                      >
                        {c === "monthly" ? "Monthly" : "Annual (-20%)"}
                      </button>
                    ))}
                  </div>
                  <div className="inline-flex rounded-full bg-[#D9DBDF] p-1">
                    {(["INR", "USD"] as const).map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setCurrency(cur)}
                        className={`rounded-full px-3.5 py-1.5 transition-colors active:scale-[0.96] ${
                          currency === cur
                            ? "bg-white font-semibold text-[#131417] shadow-[0_1px_3px_rgba(19,20,23,0.12)]"
                            : "text-[#46494F] hover:text-[#131417]"
                        }`}
                      >
                        {cur}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid divide-y divide-[#C8CAD0] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
                {PRICING_PLANS.map((plan) => {
                  const price = getGeoPlanPrice(plan.id, currency, cycle);
                  const copy = STUDIO_PLAN_COPY[plan.id];
                  return (
                    <div
                      key={plan.id}
                      className={`flex min-w-0 flex-col justify-between gap-8 py-8 sm:px-6 lg:first:pl-0 lg:last:pr-0 ${
                        plan.highlighted ? "border-t-4 border-t-[#F5B700] lg:pt-7" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xl font-medium text-[#131417]">{plan.name}</h3>
                          {plan.highlighted ? (
                            <span className="rounded-full bg-[#1E2024] px-2.5 py-0.5 text-[11px] font-semibold text-[#F5B700]">
                              Popular
                            </span>
                          ) : null}
                        </div>
                        <p className="desper-tabular mt-5 text-5xl font-medium tracking-[-0.04em] text-[#131417]">
                          {formatPrice(price, currency)}
                        </p>
                        <p className="mt-1 text-xs text-[#5A5D66]">per month</p>
                        <p className="mt-4 text-[14px] leading-[1.5] text-[#46494F]">
                          {copy.whoFor}
                        </p>
                        <ul className="mt-6 space-y-2.5 text-[13.5px] text-[#46494F]">
                          {copy.highlights.map((h) => (
                            <li key={h} className="flex gap-2.5">
                              <Check className="mt-1 size-3.5 shrink-0 text-[#7A4600]" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Link
                        href={`/signup?plan=${plan.id}&cycle=${cycle}`}
                        className={`inline-flex h-11 items-center justify-center rounded-full text-sm font-semibold transition-[transform,background-color] duration-150 active:scale-[0.96] ${
                          plan.highlighted
                            ? "bg-[#F5B700] text-[#131417] hover:bg-[#DE9F00]"
                            : "border border-[#C8CAD0] bg-white text-[#131417] hover:bg-[#F4F4F5]"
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

          {/* 09. Pure White Trust Pillars + FAQ */}
          <section className="w-full bg-white py-20 sm:py-24">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="grid gap-8 border-b border-[#D7D8DC] pb-16 sm:grid-cols-2 lg:grid-cols-4">
                {STUDIO_TRUST_PILLARS.map((tp) => (
                  <div key={tp.title} className="min-w-0">
                    <h3 className="text-[16px] font-semibold text-[#131417]">{tp.title}</h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#46494F]">{tp.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-16 grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
                <h2 className="text-[clamp(1.9rem,3.4vw,2.6rem)] font-medium tracking-[-0.03em] text-[#131417]">
                  Plain answers before you start.
                </h2>
                <div className="min-w-0 divide-y divide-[#D7D8DC] border-y border-[#D7D8DC]">
                  {STUDIO_FAQS.map((faq, idx) => {
                    const open = openFaq === idx;
                    return (
                      <div key={faq.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(open ? null : idx)}
                          aria-expanded={open}
                          className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-medium text-[#131417]"
                        >
                          <span>{faq.q}</span>
                          {open ? (
                            <ChevronDown className="size-4 shrink-0 rotate-180 transition-transform" />
                          ) : (
                            <Plus className="size-4 shrink-0 transition-transform" />
                          )}
                        </button>
                        {open ? (
                          <p className="pb-5 text-[14.5px] leading-[1.65] text-[#46494F]">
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

          {/* 10. Signature Cavendish Gold Closing Banner with Graphite Primary Pill */}
          <section className="w-full bg-[#F5B700] py-20 text-[#131417] sm:py-28">
            <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 sm:px-10 lg:flex-row lg:items-end">
              <div className="min-w-0 max-w-2xl">
                <h2 className="text-[clamp(2.4rem,5vw,4.3rem)] leading-[1.02] font-medium tracking-[-0.04em]">
                  Bring every customer chat into one calm room.
                </h2>
                <p className="mt-4 max-w-lg text-[17px] leading-[1.55] text-[#131417]/85">
                  Try Desper free for 14 days. Connect your own WhatsApp number step by step,
                  with zero lock-in and full export anytime.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#131417] px-7 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(19,20,23,0.45)] transition-[transform,background-color] duration-150 hover:bg-[#26282E] active:scale-[0.96]"
                >
                  <span>Start free trial</span>
                  <ArrowRight className="size-4 text-[#F5B700]" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center rounded-full border border-[rgba(19,20,23,0.34)] bg-white/45 px-6 text-[15px] font-medium text-[#131417] transition-colors hover:bg-white/75"
                >
                  Talk to us
                </Link>
              </div>
            </div>
          </section>
        </main>

        <StudioFooter />
      </div>
    </MotionConfig>
  );
}
