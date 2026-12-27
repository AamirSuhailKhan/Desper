"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCheck,
  Copy,
  Gauge,
  Layers,
  Megaphone,
  MessageSquare,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { ZestMark } from "@/components/brand/zest-logo";
import { useLandingSession } from "@/hooks/use-landing-session";
import { resolveLandingAuthCta } from "@/lib/landing/helpers";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* ============================================================================
 * Shared Architectural Blueprint Helpers
 * Diagonal hatched outer rails + hairline structural lines + yellow diamonds.
 * ========================================================================== */

function DiamondNode({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none hidden size-2 rotate-45 rounded-[1px] bg-[#FFD426] shadow-[0_0_0_2px_#FFFFFF] md:block",
        className,
      )}
    />
  );
}

function HatchedRule() {
  return (
    <div
      aria-hidden="true"
      className="relative h-5 w-full border-y border-[#DADCE0] bg-[repeating-linear-gradient(135deg,#FFFFFF_0px,#FFFFFF_6px,#E4E7EB_6px,#E4E7EB_7px)]"
    >
      <div className="relative mx-auto h-full max-w-[1280px] border-x border-[#DADCE0]">
        <DiamondNode className="absolute -top-[4px] -left-[4px]" />
        <DiamondNode className="absolute -top-[4px] -right-[4px]" />
        <DiamondNode className="absolute -bottom-[4px] -left-[4px]" />
        <DiamondNode className="absolute -right-[4px] -bottom-[4px]" />
      </div>
    </div>
  );
}

function BlueprintSectionShell({
  id,
  ariaLabel,
  children,
  className,
}: {
  id?: string;
  ariaLabel: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={cn(
        "relative overflow-hidden border-b border-[#DADCE0] bg-[#FFFFFF]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,#F8F9FA_0px,#F8F9FA_8px,#ECEEF1_8px,#ECEEF1_9px)] opacity-80"
      />
      <div className="relative mx-auto max-w-[1280px] border-x border-[#DADCE0] bg-[#FFFFFF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(#CFD4DC_0.75px,transparent_0.75px)] [background-size:20px_20px]"
        />
        <DiamondNode className="absolute -top-[4px] -left-[4px] z-20" />
        <DiamondNode className="absolute -top-[4px] -right-[4px] z-20" />
        <DiamondNode className="absolute -bottom-[4px] -left-[4px] z-20" />
        <DiamondNode className="absolute -right-[4px] -bottom-[4px] z-20" />
        <div className="relative z-10">{children}</div>
      </div>
    </section>
  );
}

/* Animated connector rail between columns on desktop */
function LiveFlowPipe({
  pulseKey,
  reducedMotion,
}: {
  pulseKey: string;
  reducedMotion: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative hidden h-[2px] w-7 shrink-0 items-center overflow-hidden bg-[#DADCE0] lg:flex"
    >
      {reducedMotion ? (
        <span className="h-full w-full bg-[#FFD426]" />
      ) : (
        <motion.span
          key={pulseKey}
          initial={{ x: "-100%", opacity: 0.2 }}
          animate={{ x: "180%", opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 0.95, ease: "easeInOut" }}
          className="h-full w-4 rounded-full bg-[#FFD426] shadow-[0_0_8px_#FFD426]"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * BAND 1 — Live Interactive Blueprint Hero
 * Every left trigger card is clickable + auto-cycles smoothly (pause/resume).
 * Drives the center hub glow, API JSON, Cost Guard meter & phone live!
 * ========================================================================== */

interface HeroEventScenario {
  id: string;
  sender: string;
  text: string;
  tag: string;
  icon: LucideIcon;
  iconBg: string;
  ringColor: string;
  routeLabel: string;
  apiLabel: string;
  apiJson: string;
  costLabel: string;
  costBadge: string;
  costPct: number;
  costCount: string;
  phoneHeader: string;
  bubbles: readonly {
    kicker: string;
    body: string;
    tone: "green" | "yellow" | "neutral" | "dark" | "red";
    align?: "left" | "right";
  }[];
}

const HERO_EVENTS: readonly HeroEventScenario[] = [
  {
    id: "ctwa",
    sender: "ROHAN · CTWA AD",
    text: "Is the 3BHK sample flat open?",
    tag: "72h FREE",
    icon: MessageSquare,
    iconBg: "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]",
    ringColor: "border-[#15803D]/60 bg-[#ECFDF3]/40",
    routeLabel: "0% Markup · CTWA",
    apiLabel: "At-Cost Direct",
    apiJson: `{
  "source": "ctwa_ad",
  "window": "72h_free",
  "markup": "0%",
  "billing": "direct_meta"
}`,
    costLabel: "842 / 1,000 Free Replies",
    costBadge: "₹0 Ad Window",
    costPct: 84,
    costCount: "₹0.00 charged",
    phoneHeader: "Meta Direct API",
    bubbles: [
      { kicker: "CTWA · 72H FREE", body: "Is the 3BHK flat open Saturday?", tone: "green" },
      { kicker: "DESPER · 2S DRAFT", body: "Yes, 11 AM is free. Shall I book it?", tone: "yellow", align: "right" },
      { kicker: "Rohan Kulkarni", body: "Please reserve Saturday 11 AM.", tone: "neutral" },
      { kicker: "ANANYA · SALES JOINED", body: "Confirmed! Gate directions queued.", tone: "dark", align: "right" },
    ],
  },
  {
    id: "keyword",
    sender: "MEERA · KEYWORD",
    text: "Evening batch fee schedule?",
    tag: "FLOW",
    icon: Workflow,
    iconBg: "bg-[#FFF5CC] text-[#17181A] border-[#F2C313]",
    ringColor: "border-[#F2C313] bg-[#FFF5CC]/45",
    routeLabel: "0% Markup · Flow",
    apiLabel: "Flow Dispatched",
    apiJson: `{
  "trigger": "keyword_match",
  "keyword": "FEES",
  "flow": "coaching_admissions",
  "markup": "0%"
}`,
    costLabel: "843 / 1,000 Free Replies",
    costBadge: "1 Free Pool Reply",
    costPct: 84.3,
    costCount: "157 free left",
    phoneHeader: "Admissions Flow",
    bubbles: [
      { kicker: "KEYWORD · FEES", body: "Share evening NEET batch fees?", tone: "neutral" },
      { kicker: "FLOW · INSTANT REPLY", body: "Fee PDF sent. Tap Morning or Evening.", tone: "yellow", align: "right" },
      { kicker: "BUTTON TAP", body: "Evening Batch (6–8 PM)", tone: "green" },
      { kicker: "VIKRAM · ASSIGNED", body: "Counselor call booked for 5 PM.", tone: "dark", align: "right" },
    ],
  },
  {
    id: "optout",
    sender: "AMAN · OPT-OUT",
    text: "Replied STOP — paused safely",
    tag: "DPDP",
    icon: ShieldCheck,
    iconBg: "bg-[#F4F5F6] text-[#17181A] border-[#DADCE0]",
    ringColor: "border-[#17181A]/50 bg-[#F4F5F6]",
    routeLabel: "Opt-Out Enforced",
    apiLabel: "Consent Updated",
    apiJson: `{
  "consent_status": "opted_out",
  "action": "suppress_outbound",
  "broadcasts": "skipped",
  "ai_autoreply": "paused"
}`,
    costLabel: "843 / 1,000 Free Replies",
    costBadge: "Protected · ₹0",
    costPct: 84.3,
    costCount: "Broadcast skipped",
    phoneHeader: "DPDP Consent Guard",
    bubbles: [
      { kicker: "PROMO BROADCAST", body: "Weekend open house invites live.", tone: "neutral", align: "right" },
      { kicker: "Aman Verma", body: "STOP", tone: "red" },
      { kicker: "DPDP GUARD · SAVED", body: "consent_status → opted_out", tone: "yellow", align: "right" },
      { kicker: "SAFETY ACTIVE", body: "Flows, AI & broadcasts paused.", tone: "dark", align: "right" },
    ],
  },
  {
    id: "sla",
    sender: "PRIYA · SLA ALERT",
    text: "Lead waiting 2h without reply",
    tag: "ALERT",
    icon: Zap,
    iconBg: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
    ringColor: "border-[#DC2626]/50 bg-[#FEF2F2]/55",
    routeLabel: "SLA Escalated",
    apiLabel: "Alert Raised",
    apiJson: `{
  "sla_rule": "unanswered_2h",
  "assignee": "priya_sales",
  "status": "escalated",
  "markup": "0%"
}`,
    costLabel: "844 / 1,000 Free Replies",
    costBadge: "SLA Triggered",
    costPct: 84.4,
    costCount: "Saved from drop",
    phoneHeader: "SLA Alert Queue",
    bubbles: [
      { kicker: "KIRAN TRADERS · 2H AGO", body: "Need quote for 200 office chairs.", tone: "neutral" },
      { kicker: "SLA ALERT · > 2H", body: "Unanswered chat flagged to team.", tone: "red", align: "right" },
      { kicker: "PRIYA · REPLIED IN 4M", body: "Sorry for the wait — quote sent!", tone: "yellow", align: "right" },
      { kicker: "DEAL UPDATED", body: "Stage → Negotiation (₹3,25,000)", tone: "dark", align: "right" },
    ],
  },
];

const BUBBLE_TONES = {
  green: "border border-[#BBF7D0] bg-[#ECFDF3] text-[#17181A]",
  yellow: "border border-[#F2C313] bg-[#FFF5CC] text-[#17181A]",
  neutral: "border border-[#E4E7EB] bg-[#F4F5F6] text-[#17181A]",
  dark: "bg-[#17181A] text-white",
  red: "border border-[#FECACA] bg-[#FEF2F2] text-[#17181A]",
} as const;

const KICKER_TONES = {
  green: "text-[#15803D]",
  yellow: "text-[#17181A]",
  neutral: "text-[#4E535B]",
  dark: "text-[#FFD426]",
  red: "text-[#DC2626]",
} as const;

export function BlueprintHero() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const cta = resolveLandingAuthCta(isAuthenticated);

  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || !autoPlay || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_EVENTS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [reducedMotion, autoPlay, isHovered]);

  const active = HERO_EVENTS[activeIdx];

  return (
    <BlueprintSectionShell ariaLabel="Desper Zero-Markup WhatsApp Sales CRM">
      <div className="px-5 pt-14 pb-12 sm:px-10 sm:pt-20 sm:pb-16">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASING.emphasizedOut }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F2C313] bg-[#FFF5CC] px-3.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#17181A] uppercase">
            <span className="size-1.5 rotate-45 bg-[#17181A]" aria-hidden="true" />
            <span>Official Meta WhatsApp Cloud API · 0% Markup</span>
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.045em] text-[#17181A] sm:text-6xl">
            Zero-Markup WhatsApp Sales CRM
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#4E535B] sm:text-lg">
            Pay direct Meta rates with built-in Cost Guard, shared team inbox, and automated sales
            playbooks.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={cta.primaryHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5B800] bg-[#FFD426] px-6 text-sm font-semibold text-[#17181A] shadow-[0_2px_0_rgba(23,24,26,0.08)] transition-colors hover:bg-[#F2C313]"
            >
              <span>{isAuthenticated ? "Open dashboard" : "Start 14-day free trial"}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#CFD4DC] bg-white px-6 text-sm font-semibold text-[#17181A] transition-colors hover:bg-[#F4F5F6]"
            >
              <span>Compare plans</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="mt-3.5 text-xs text-[#62666D]">
            No credit card required · 14-day free trial ·{" "}
            <Link
              href="/calculator"
              className="font-semibold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-2 hover:decoration-[#17181A]"
            >
              Check ₹ savings vs WATI
            </Link>
          </p>
        </motion.div>

        {/* Live Interactive Architectural Flow Diagram */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASING.emphasizedOut }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative mx-auto mt-12 rounded-2xl border border-[#DADCE0] bg-[#F8F9FA]/95 p-4 sm:p-6 lg:p-7"
        >
          <DiamondNode className="absolute -top-[4px] -left-[4px]" />
          <DiamondNode className="absolute -top-[4px] -right-[4px]" />
          <DiamondNode className="absolute -bottom-[4px] -left-[4px]" />
          <DiamondNode className="absolute -right-[4px] -bottom-[4px]" />

          {/* Tiny interactive hint bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-2 font-semibold text-[#4E535B]">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#15803D] opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-[#15803D]" />
              </span>
              <span>Live flow simulation — click any WhatsApp event below</span>
            </span>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-pressed={!autoPlay}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-2.5 py-1 text-[10px] font-bold text-[#17181A] hover:bg-[#E4E7EB]/60"
            >
              {autoPlay ? (
                <>
                  <Pause className="size-3" aria-hidden="true" />
                  <span>Auto-cycle On</span>
                </>
              ) : (
                <>
                  <Play className="size-3" aria-hidden="true" />
                  <span>Paused</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col items-stretch gap-5 lg:flex-row lg:items-center lg:gap-0">
            {/* Left: 4 Interactive Event Buttons */}
            <div className="flex-1 space-y-2.5">
              {HERO_EVENTS.map((ev, idx) => {
                const Icon = ev.icon;
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setActiveIdx(idx);
                      setAutoPlay(false);
                    }}
                    className="group flex w-full items-center gap-2.5 text-left focus-visible:outline-none"
                  >
                    <div
                      className={cn(
                        "flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-all",
                        isSelected
                          ? cn(
                              "shadow-[0_8px_22px_-12px_rgba(23,24,26,0.22)] ring-1 ring-[#FFD426]/60",
                              ev.ringColor,
                            )
                          : "border-[#DADCE0] bg-white hover:border-[#17181A]/35",
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[10px] font-bold tracking-[0.06em] text-[#62666D] uppercase">
                            {ev.sender}
                          </span>
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 text-[9px] font-bold",
                              isSelected ? "bg-[#17181A] text-[#FFD426]" : "bg-[#F4F5F6] text-[#17181A]",
                            )}
                          >
                            {ev.tag}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-medium text-[#17181A]">
                          {ev.text}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border transition-transform",
                        ev.iconBg,
                        isSelected && "scale-105 shadow-xs",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            <LiveFlowPipe pulseKey={`p1-${active.id}`} reducedMotion={reducedMotion} />

            {/* Center: Live Hub */}
            <div className="flex shrink-0 flex-col items-center justify-center">
              <motion.div
                key={`hub-${active.id}`}
                initial={reducedMotion ? false : { scale: 0.96 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.28, ease: EASING.emphasizedOut }}
                className="relative flex w-[132px] flex-col items-center rounded-2xl border-2 border-[#FFD426] bg-white px-4 py-4 shadow-[0_18px_40px_-14px_rgba(242,195,19,0.55)]"
              >
                <ZestMark className="size-10" />
                <span className="mt-2 text-center text-[10px] leading-tight font-bold text-[#17181A]">
                  {active.routeLabel}
                </span>
              </motion.div>
            </div>

            <LiveFlowPipe pulseKey={`p2-${active.id}`} reducedMotion={reducedMotion} />

            {/* Middle-Right: Live JSON + Cost Guard Readout */}
            <div className="w-full shrink-0 space-y-3 lg:w-[235px]">
              <div className="rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.12)]">
                <p className="text-[9px] font-bold tracking-[0.08em] text-[#62666D] uppercase">
                  Live Meta Cloud API
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#17181A]">{active.apiLabel}</p>
                <AnimatePresence mode="wait">
                  <motion.pre
                    key={active.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="mt-2 overflow-hidden rounded-lg border border-[#E4E7EB] bg-[#F4F5F6] p-2 font-mono text-[9.5px] leading-relaxed text-[#4E535B]"
                  >
                    {active.apiJson}
                  </motion.pre>
                </AnimatePresence>
              </div>

              <div className="rounded-xl border border-[#F2C313] bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.12)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] font-bold tracking-[0.08em] text-[#62666D] uppercase">
                    Cost Guard
                  </p>
                  <span className="text-[9px] font-bold text-[#15803D]">{active.costBadge}</span>
                </div>
                <p className="mt-1 text-xs font-bold text-[#17181A] tabular-nums">
                  {active.costLabel}
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E4E7EB]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${active.costPct}%` }}
                    transition={{ duration: 0.35, ease: EASING.emphasizedOut }}
                    className="h-full rounded-full bg-[#FFD426]"
                  />
                </div>
                <p className="mt-1.5 text-[9.5px] font-medium text-[#62666D]">{active.costCount}</p>
              </div>
            </div>

            <LiveFlowPipe pulseKey={`p3-${active.id}`} reducedMotion={reducedMotion} />

            {/* Right: Live Phone Mockup */}
            <div className="mx-auto w-full max-w-[258px] shrink-0 rounded-[28px] border-[3px] border-[#17181A] bg-white p-3 shadow-[0_24px_50px_-20px_rgba(23,24,26,0.28)]">
              <div className="flex items-center justify-between border-b border-[#E4E7EB] pb-2 text-[10px] font-bold text-[#17181A]">
                <span>9:41</span>
                <span>{active.phoneHeader}</span>
                <span className="text-[#15803D]">●</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2.5 min-h-[228px] space-y-2 text-[10px] leading-snug"
                >
                  {active.bubbles.map((b, bi) => (
                    <div
                      key={`${active.id}-${bi}`}
                      className={cn(
                        "rounded-lg p-2",
                        b.align === "right" ? "ml-3" : "mr-2",
                        BUBBLE_TONES[b.tone],
                      )}
                    >
                      <p className={cn("text-[9px] font-bold", KICKER_TONES[b.tone])}>
                        {b.kicker}
                      </p>
                      <p className="mt-0.5">{b.body}</p>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </BlueprintSectionShell>
  );
}

/* ============================================================================
 * BAND 2 — Live Interactive Platform Showcase + Obsidian Strip
 * All inbox threads, deal stages, tags, WABA rows, & broadcast sliders work!
 * ========================================================================== */

type PlatformTabId = "inbox" | "playbooks" | "multiwaba" | "broadcasts";

const PLATFORM_TABS: readonly {
  id: PlatformTabId;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "inbox", label: "Team Inbox", icon: MessageSquare },
  { id: "playbooks", label: "Smart Playbooks", icon: Sparkles },
  { id: "multiwaba", label: "Multi-WABA", icon: Layers },
  { id: "broadcasts", label: "Broadcasts", icon: Megaphone },
];

const OBSIDIAN_PILLARS = [
  {
    icon: Zap,
    title: "Instant Routing",
    desc: "Assign incoming WhatsApp chats to the right rep automatically with round-robin.",
  },
  {
    icon: Gauge,
    title: "Cost Guard Checks",
    desc: "Track 1,000 free monthly replies and flag promotional wording before Meta review.",
  },
  {
    icon: ShieldCheck,
    title: "Zero Markup API",
    desc: "Pay direct Meta Cloud API messaging rates with 0% markup and zero wallet lock-in.",
  },
  {
    icon: Layers,
    title: "Multi-WABA Sync",
    desc: "Run 3 WhatsApp numbers on Business or 10 on Agency inside one workspace.",
  },
] as const;

const MINI_THREADS = [
  {
    id: "aisha",
    initials: "AR",
    name: "Aisha Rahman",
    time: "6m",
    preview: "Can I move visit to Fri?",
    window: "22h 40m session window open",
    incoming: "Can I move my booking to Friday?",
    reply: "Of course! We have 5:30 PM or 8:00 PM free. Which suits you?",
    dealValue: "₹1,49,999",
    stageIdx: 3,
    assignee: "Maya (Sales)",
    tags: ["Site Visit: Friday", "Source: CTWA Ad"],
  },
  {
    id: "rohan",
    initials: "RK",
    name: "Rohan Kulkarni",
    time: "12m",
    preview: "3BHK brochure received",
    window: "71h 12m CTWA free window",
    incoming: "Thanks! Can we tour the east-facing 3BHK this Saturday?",
    reply: "Booked for 11 AM Saturday. Sharing parking pass details shortly.",
    dealValue: "₹1,45,00,000",
    stageIdx: 2,
    assignee: "Ananya (Sales)",
    tags: ["Whitefield", "3BHK"],
  },
  {
    id: "priya",
    initials: "PN",
    name: "Priya Nair",
    time: "18m",
    preview: "See you Friday at 2:30!",
    window: "18h 05m session window open",
    incoming: "Is hostel fee included in the NEET evening batch?",
    reply: "Hostel is optional — full fee schedule attached in one message.",
    dealValue: "₹68,000",
    stageIdx: 1,
    assignee: "Vikram (Counsellor)",
    tags: ["NEET 2027", "Evening Batch"],
  },
  {
    id: "kiran",
    initials: "KT",
    name: "Kiran Traders",
    time: "24m",
    preview: "Quote for 200 seats?",
    window: "14h 50m session window open",
    incoming: "Can you revise the bulk invoice for 200 office chairs?",
    reply: "Updated GST invoice ready — sending Utility template now.",
    dealValue: "₹3,25,000",
    stageIdx: 4,
    assignee: "Priya (B2B)",
    tags: ["Bulk Order", "Hyderabad"],
  },
] as const;

const STAGE_NAMES = ["New", "Qualified", "Follow-up", "Negotiation", "Won"] as const;

const WABA_NUMBERS = [
  {
    id: "sales",
    label: "Sales Desk (+91 98XXX XX119)",
    poolUsed: 842,
    quality: "GREEN",
    primary: true,
    note: "CTWA leads · Round-robin across 5 reps",
  },
  {
    id: "admissions",
    label: "Admissions Line (+91 98XXX XX842)",
    poolUsed: 310,
    quality: "GREEN",
    primary: false,
    note: "Keyword flows active · 14h avg SLA healthy",
  },
  {
    id: "agency",
    label: "Agency Client #3 (+91 99XXX XX774)",
    poolUsed: 194,
    quality: "GREEN",
    primary: false,
    note: "Isolated phone_number_id · Own billing month",
  },
] as const;

function PlatformTabPreview({ tab }: { tab: PlatformTabId }) {
  const [threadId, setThreadId] = useState<string>("aisha");
  const [customStageOffset, setCustomStageOffset] = useState<Record<string, number>>({});
  const [extraTags, setExtraTags] = useState<Record<string, string[]>>({});
  const [activePlaybook, setActivePlaybook] = useState<string>("Real Estate Closer");
  const [selectedWabaId, setSelectedWabaId] = useState<string>("sales");
  const [bcCount, setBcCount] = useState<number>(1200);
  const [bcOptOut] = useState<number>(14);

  if (tab === "playbooks") {
    const playbooks = [
      {
        name: "Real Estate Closer",
        stages: "Enquiry → Site Visit → Offer → Won",
        items: "5 quick replies · 1 draft flow · tags",
      },
      {
        name: "Coaching Admissions",
        stages: "Lead → Demo Class → Fees → Enrolled",
        items: "Batch timings · counsellor SLA alert",
      },
      {
        name: "Interior & B2B",
        stages: "Brief → Quote → Negotiation → Closed",
        items: "Follow-up templates · sandbox leads",
      },
    ];
    return (
      <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
        {playbooks.map((pb) => {
          const installed = activePlaybook === pb.name;
          return (
            <button
              key={pb.name}
              type="button"
              onClick={() => setActivePlaybook(pb.name)}
              className={cn(
                "flex flex-col justify-between rounded-xl border p-4 text-left transition-all",
                installed
                  ? "border-2 border-[#FFD426] bg-[#FFF5CC]/45 shadow-xs"
                  : "border-[#DADCE0] bg-white hover:border-[#17181A]/40",
              )}
            >
              <div>
                <span
                  className={cn(
                    "inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold",
                    installed ? "bg-[#17181A] text-[#FFD426]" : "bg-[#FFF5CC] text-[#17181A]",
                  )}
                >
                  {installed ? "Selected preview" : "Ready"}
                </span>
                <h4 className="mt-2.5 font-display text-sm font-bold text-[#17181A]">{pb.name}</h4>
                <p className="mt-1 text-[11px] font-medium text-[#4E535B]">{pb.stages}</p>
                <p className="mt-2 text-[11px] text-[#62666D]">{pb.items}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#17181A]">
                <Check className="size-3.5 text-[#15803D]" aria-hidden="true" />
                {installed ? "Draft pipeline ready" : "Click to preview"}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  if (tab === "multiwaba") {
    return (
      <div className="space-y-2.5 p-5 sm:p-6">
        {WABA_NUMBERS.map((num) => {
          const selected = selectedWabaId === num.id;
          const pct = Math.round((num.poolUsed / 1000) * 100);
          return (
            <button
              key={num.id}
              type="button"
              onClick={() => setSelectedWabaId(num.id)}
              className={cn(
                "w-full rounded-xl border px-4 py-3.5 text-left transition-all",
                selected
                  ? "border-2 border-[#FFD426] bg-[#FFF5CC]/40 shadow-xs"
                  : "border-[#DADCE0] bg-white hover:border-[#17181A]/40",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#17181A]">{num.label}</span>
                  {num.primary ? (
                    <span className="rounded-full bg-[#17181A] px-2 py-0.5 text-[9px] font-bold text-[#FFD426]">
                      Primary
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#17181A] tabular-nums">
                    {num.poolUsed} / 1,000 free
                  </span>
                  <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 font-bold text-[#15803D]">
                    {num.quality}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-[11px] text-[#62666D]">{num.note}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E4E7EB]">
                <div
                  className="h-full rounded-full bg-[#FFD426] transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  if (tab === "broadcasts") {
    const sendable = Math.max(0, bcCount - bcOptOut);
    const subTotal = sendable * 0.115;
    const totalWithGst = subTotal * 1.18;
    return (
      <div className="grid gap-4 p-5 sm:grid-cols-[1.15fr_0.85fr] sm:p-6">
        <div className="rounded-xl border border-[#DADCE0] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#17181A]">Live Pre-Send Cost Estimator</p>
            <span className="font-mono text-[11px] font-bold text-[#17181A] tabular-nums">
              {bcCount.toLocaleString("en-IN")} msgs
            </span>
          </div>
          <input
            type="range"
            min={200}
            max={10000}
            step={200}
            value={bcCount}
            aria-label="Utility template broadcast volume"
            onChange={(e) => setBcCount(Number(e.target.value))}
            className="mt-2.5 w-full accent-[#17181A]"
          />
          <p className="mt-1 text-[10.5px] text-[#62666D]">
            India Oct-2026 Meta Base Utility Rate (₹0.115 · 0% Markup)
          </p>
          <div className="mt-3 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between rounded-lg bg-[#F4F5F6] px-3 py-2">
              <span className="text-[#4E535B]">
                {sendable.toLocaleString("en-IN")} Utility templates
              </span>
              <span className="font-bold text-[#17181A]">₹{subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#FEF2F2] px-3 py-2 text-[#DC2626]">
              <span>Skipped opted-out (STOP)</span>
              <span className="font-bold">{bcOptOut} contacts</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#FFF5CC] px-3 py-2 font-bold text-[#17181A]">
              <span>Estimated Total (+18% GST)</span>
              <span>₹{totalWithGst.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-4 shadow-xs">
          <div>
            <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
              Resume &amp; Retry Safe
            </span>
            <p className="mt-2 text-xs font-bold text-[#17181A]">Chunked server-side delivery</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#62666D]">
              Closing your tab never breaks a campaign. Opted-out contacts are automatically skipped
              even during Resume/Retry.
            </p>
          </div>
          <Link
            href="/calculator"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4"
          >
            <span>Open full calculator</span>
            <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  // Default: LIVE Team Inbox (click chats, advance stage, add tag!)
  const thread = MINI_THREADS.find((t) => t.id === threadId) ?? MINI_THREADS[0];
  const stageIdx = customStageOffset[thread.id] ?? thread.stageIdx;
  const tags = [...thread.tags, ...(extraTags[thread.id] ?? [])];

  return (
    <div className="grid divide-y divide-[#E4E7EB] bg-white md:grid-cols-[215px_1fr_205px] md:divide-x md:divide-y-0">
      <div className="p-3.5">
        <div className="flex items-center justify-between pb-2.5 text-xs font-bold text-[#17181A]">
          <span>Inbox</span>
          <span className="rounded-full bg-[#FFF5CC] px-2 py-0.5 text-[10px]">
            {MINI_THREADS.length} active
          </span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          {MINI_THREADS.map((row) => {
            const active = row.id === thread.id;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => setThreadId(row.id)}
                className={cn(
                  "flex w-full items-start gap-2 rounded-lg p-2 text-left transition-colors",
                  active
                    ? "border border-[#F2C313] bg-[#FFF5CC]/65"
                    : "border border-transparent hover:bg-[#F4F5F6]",
                )}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#17181A] text-[9px] font-bold text-white">
                  {row.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate font-semibold text-[#17181A]">{row.name}</span>
                    <span className="text-[9px] text-[#62666D]">{row.time}</span>
                  </div>
                  <p className="truncate text-[10px] text-[#62666D]">{row.preview}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col justify-between bg-[#F8F9FA] p-4">
        <div>
          <div className="flex items-center gap-2 border-b border-[#E4E7EB] pb-2.5">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#17181A] text-[10px] font-bold text-white">
              {thread.initials}
            </span>
            <div>
              <p className="text-xs font-bold text-[#17181A]">{thread.name}</p>
              <p className="text-[10px] text-[#62666D]">{thread.window}</p>
            </div>
          </div>

          <div className="mt-3.5 text-center">
            <span className="inline-flex rounded-full border border-[#DADCE0] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#4E535B]">
              Meta Direct API · 0% Markup
            </span>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="max-w-[85%] rounded-xl rounded-tl-sm border border-[#DADCE0] bg-white px-3 py-2 text-[#17181A]">
              {thread.incoming}
            </div>
            <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm border border-[#F2C313] bg-[#FFF5CC] px-3 py-2 text-[#17181A]">
              <p>{thread.reply}</p>
              <p className="mt-1 flex items-center justify-end gap-1 text-[9px] text-[#62666D]">
                <span>Just now</span>
                <CheckCheck className="size-3 text-[#15803D]" aria-hidden="true" />
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 text-[10px] font-semibold">
          <span className="rounded-full border border-[#F2C313] bg-[#FFF5CC] px-2.5 py-0.5 text-[#17181A]">
            Active Deal
          </span>
          <span className="rounded-full border border-[#DADCE0] bg-white px-2.5 py-0.5 text-[#4E535B]">
            Assigned: {thread.assignee}
          </span>
        </div>
      </div>

      <div className="space-y-3.5 p-4 text-xs">
        <div>
          <p className="text-[10px] font-semibold text-[#62666D]">Deal Value</p>
          <p className="mt-0.5 font-display text-xl font-bold text-[#17181A] tabular-nums">
            {thread.dealValue}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold text-[#62666D]">Stage (click bar)</p>
            <span className="text-[10px] font-bold text-[#17181A]">{STAGE_NAMES[stageIdx]}</span>
          </div>
          <div className="mt-1.5 grid grid-cols-5 gap-1">
            {STAGE_NAMES.map((st, idx) => (
              <button
                key={st}
                type="button"
                title={st}
                aria-label={`Set stage to ${st}`}
                onClick={() =>
                  setCustomStageOffset((prev) => ({ ...prev, [thread.id]: idx }))
                }
                className={cn(
                  "h-2 rounded-full transition-colors",
                  idx <= stageIdx ? "bg-[#FFD426]" : "bg-[#E4E7EB] hover:bg-[#CFD4DC]",
                )}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold text-[#62666D]">Tags</p>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-medium text-[#4E535B]">
            {tags.map((tg) => (
              <span
                key={tg}
                className="rounded-md border border-[#DADCE0] bg-[#F4F5F6] px-2 py-0.5"
              >
                {tg}
              </span>
            ))}
            {!(extraTags[thread.id] ?? []).includes("Hot Lead") ? (
              <button
                type="button"
                onClick={() =>
                  setExtraTags((prev) => ({
                    ...prev,
                    [thread.id]: [...(prev[thread.id] ?? []), "Hot Lead"],
                  }))
                }
                className="rounded-md border border-dashed border-[#C7CAD0] px-2 py-0.5 text-[#17181A] hover:border-[#17181A] hover:bg-[#FFF5CC]"
              >
                + Hot Lead
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BlueprintPlatformShowcase() {
  const [activeTab, setActiveTab] = useState<PlatformTabId>("inbox");
  const reducedMotion = useReducedMotion();

  return (
    <BlueprintSectionShell
      id="platform"
      className="scroll-mt-24"
      ariaLabel="One platform for every WhatsApp deal"
    >
      <div className="px-5 pt-16 pb-12 sm:px-10 sm:pt-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-bold tracking-[0.14em] text-[#62666D] uppercase">
            Platform
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
            One platform for every WhatsApp deal.
          </h2>
          <p className="mt-3 text-sm text-[#62666D] sm:text-base">
            Click any tab, chat, stage bar, or volume slider below to test Desper live.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] shadow-[0_22px_50px_-24px_rgba(23,24,26,0.16)] lg:grid lg:grid-cols-[240px_1fr]">
          <div
            role="tablist"
            aria-label="Platform modules"
            className="grid grid-cols-2 divide-x divide-y divide-[#DADCE0] border-b border-[#DADCE0] bg-white lg:grid-cols-1 lg:divide-x-0 lg:border-r lg:border-b-0"
          >
            {PLATFORM_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative flex items-center gap-3 px-4 py-4 text-left text-sm font-semibold transition-colors sm:px-5 lg:py-6",
                    active
                      ? "bg-[#FFF5CC]/80 text-[#17181A]"
                      : "text-[#62666D] hover:bg-[#F4F5F6] hover:text-[#17181A]",
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1 bg-[#FFD426]"
                    />
                  ) : null}
                  <Icon
                    className={cn("size-4 shrink-0", active ? "text-[#17181A]" : "text-[#62666D]")}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="min-h-[280px] bg-[#F4F5F6]/55">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASING.emphasizedOut }}
              >
                <PlatformTabPreview tab={activeTab} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Attached Obsidian Engineering Strip */}
      <div className="border-t border-[#17181A] bg-[#111214] text-white">
        <div className="border-b border-white/10 px-6 py-3 sm:px-10">
          <p className="text-[10px] font-bold tracking-[0.14em] text-white/60 uppercase">
            Engineered for speed and zero waste
          </p>
        </div>
        <div className="grid divide-y divide-white/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {OBSIDIAN_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="relative p-6 sm:p-7">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[4px] -left-[4px] hidden size-2 rotate-45 bg-[#FFD426] lg:block"
                />
                <Icon className="size-5 text-[#FFD426]" aria-hidden="true" />
                <h3 className="mt-3.5 font-display text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/65">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </BlueprintSectionShell>
  );
}

/* ============================================================================
 * BAND 3 — Developer First Split + Obsidian Revenue Spotlight
 * Working JSON/cURL/NODE switcher + Copy button + interactive handoff toggle!
 * ========================================================================== */

type SnippetLang = "json" | "curl" | "node";

const DEV_SNIPPETS: Record<SnippetLang, string> = {
  json: `{
  "to": "+919876543210",
  "type": "template",
  "template": {
    "name": "order_delivery",
    "language": "en"
  }
}`,
  curl: `curl -X POST https://your-desper-host/api/v1/messages \\
  -H "Authorization: Bearer wacrm_live_..." \\
  -d '{"to":"+919876543210","type":"text","text":"Hi!"}'`,
  node: `await fetch("https://your-desper-host/api/v1/messages", {
  method: "POST",
  headers: { Authorization: "Bearer wacrm_live_..." },
  body: JSON.stringify({ to: "+919876543210", type: "text" }),
});`,
};

const SPOTLIGHT_STATS = [
  { value: "0%", title: "Message Markup", sub: "Direct-to-Meta billing" },
  { value: "1,000", title: "Free Replies / Mo", sub: "Per WhatsApp number" },
  { value: "₹499", title: "Starting Floor", sub: "Flat INR · or $9 USD" },
  { value: "100%", title: "Data Portability", sub: "1-click cancel & export" },
] as const;

export function BlueprintDeveloperAndSpotlight() {
  const [lang, setLang] = useState<SnippetLang>("json");
  const [copied, setCopied] = useState(false);
  const [handedOff, setHandedOff] = useState(false);

  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(DEV_SNIPPETS[lang]).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div id="developers" className="relative scroll-mt-24">
      <BlueprintSectionShell ariaLabel="Developer first Meta Cloud API">
        <div className="grid items-center gap-8 px-5 py-16 sm:px-10 sm:py-20 lg:grid-cols-[0.9fr_1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2C313] bg-[#FFF5CC] px-3 py-1 text-[10px] font-bold tracking-[0.06em] text-[#17181A] uppercase">
              <span className="size-1.5 rotate-45 bg-[#17181A]" aria-hidden="true" />
              Developer First · Meta Cloud API
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-4xl">
              From Meta Cloud API to inbox. Built with 0% markup.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#62666D]">
              Direct WABA access with raw Meta billing, HMAC-SHA256 webhooks, MCP server support,
              and instant human team handoff.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-bold">
              <Link
                href="/help"
                className="inline-flex items-center gap-1 text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A]"
              >
                <span>Setup &amp; API docs</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Center Obsidian Code Card with Copy */}
          <div className="overflow-hidden rounded-2xl border border-[#17181A] bg-[#111214] shadow-[0_22px_48px_-20px_rgba(23,24,26,0.38)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-white/25" aria-hidden="true" />
                <span className="size-2 rounded-full bg-white/25" aria-hidden="true" />
                <span className="font-mono text-[10px] font-semibold text-white/70">
                  POST /api/v1/messages
                </span>
              </div>
              <span className="rounded-md bg-[#FFD426] px-2 py-0.5 text-[9.5px] font-bold text-[#17181A]">
                Direct Meta Billing
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px]">
              <div className="flex gap-1">
                {(["json", "curl", "node"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLang(key)}
                    className={cn(
                      "rounded px-2 py-0.5 font-semibold uppercase transition-colors",
                      lang === key ? "bg-white/15 text-[#FFD426]" : "text-white/55 hover:text-white",
                    )}
                  >
                    {key}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
              >
                {copied ? <Check className="size-3 text-[#4ADE80]" /> : <Copy className="size-3" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-[#E4E7EB]">
              <code>{DEV_SNIPPETS[lang]}</code>
            </pre>
          </div>

          {/* Right Live Handoff Card */}
          <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-5 shadow-[0_14px_34px_-22px_rgba(23,24,26,0.2)]">
            <div className="flex justify-center">
              <span className="rounded-full bg-[#FFD426] px-3 py-1 text-[10px] font-bold text-[#17181A]">
                Cost Guard Active · {handedOff ? "843" : "842"} / 1,000 free
              </span>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div>
                <p className="mb-1 text-[10px] font-semibold text-[#62666D]">Aisha Rahman · 2m</p>
                <div className="rounded-xl rounded-tl-sm border border-[#DADCE0] bg-white px-3 py-2 text-[#17181A]">
                  Can I move my visit to Saturday 11 AM?
                </div>
                <span className="mt-1 inline-flex rounded bg-[#E4E7EB] px-2 py-0.5 text-[9.5px] font-semibold text-[#4E535B]">
                  {handedOff ? "AI paused · Human owns chat" : "BYO-AI · Draft ready"}
                </span>
              </div>

              {handedOff ? (
                <div className="text-right">
                  <span className="mb-1 inline-flex rounded bg-[#ECFDF3] px-2 py-0.5 text-[9.5px] font-bold text-[#15803D]">
                    Routed to Sales Rep
                  </span>
                  <div className="ml-auto max-w-[90%] rounded-xl rounded-tr-sm border border-[#F2C313] bg-[#FFF5CC] px-3 py-2 text-left text-[#17181A]">
                    Done — Saturday 11 AM slot is booked!
                  </div>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setHandedOff((v) => !v)}
                className="w-full rounded-lg border border-[#DADCE0] bg-white px-3 py-2 text-[11px] font-bold text-[#17181A] transition-colors hover:border-[#17181A] hover:bg-[#FFF5CC]"
              >
                {handedOff ? "Reset handoff preview" : "Simulate human handoff →"}
              </button>
            </div>
          </div>
        </div>
      </BlueprintSectionShell>

      <HatchedRule />

      <section
        aria-label="Scale your WhatsApp revenue"
        className="relative overflow-hidden border-b border-[#17181A] bg-[#111214] py-20 text-white sm:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,212,38,0.28)_0%,rgba(255,212,38,0.06)_45%,transparent_72%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#FFFFFF_1px,transparent_1px),linear-gradient(to_bottom,#FFFFFF_1px,transparent_1px)] [background-size:48px_48px]"
        />

        <div className="relative mx-auto max-w-[1160px] px-5 text-center sm:px-8">
          <h2 className="mx-auto max-w-3xl font-display text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
            Scale your WhatsApp revenue,
            <br />
            not your messaging bill.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
            Zero per-message markup. Free-pool &amp; template guards. Complete broadcast budget
            control.
          </p>

          <div className="mt-7 flex flex-col items-center gap-2.5">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#FFD426] px-7 text-sm font-bold text-[#17181A] transition-colors hover:bg-[#F2C313]"
            >
              <span>Start 14-day free trial</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <span className="text-[11px] text-white/55">
              No credit card required · Direct Meta WABA ownership
            </span>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SPOTLIGHT_STATS.map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-6 text-center backdrop-blur-xs"
              >
                <p className="font-display text-4xl font-bold tracking-[-0.04em] text-[#FFD426] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-bold text-white">{stat.title}</p>
                <p className="mt-0.5 text-xs text-white/60">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
