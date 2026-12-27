"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Gauge,
  Layers,
  Megaphone,
  MessageSquare,
  MoreVertical,
  Pause,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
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

/* Crisp WhatsApp bubble glyph matching the architectural hero mockup */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("size-5", className)}
    >
      <path
        d="M12 2.5C6.75 2.5 2.5 6.66 2.5 11.79c0 1.84.55 3.63 1.59 5.15L2.8 21.5l4.74-1.23a9.64 9.64 0 0 0 4.46 1.09c5.25 0 9.5-4.16 9.5-9.29 0-5.13-4.25-9.57-9.5-9.57Z"
        fill="#25D366"
      />
      <path
        d="M9.42 8.2c-.19-.42-.39-.43-.57-.44h-.49c-.17 0-.45.06-.68.32-.24.26-.9.87-.9 2.13 0 1.25.92 2.46 1.05 2.63.13.17 1.78 2.83 4.4 3.85 2.18.85 2.62.68 3.09.64.47-.04 1.53-.62 1.74-1.22.22-.6.22-1.11.15-1.22-.06-.1-.23-.17-.49-.3-.26-.13-1.53-.75-1.76-.84-.24-.08-.41-.13-.58.13-.17.26-.66.84-.81 1.01-.15.17-.3.19-.55.06-.26-.13-1.08-.39-2.06-1.26-.76-.67-1.28-1.5-1.43-1.76-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.08-.17.04-.32-.02-.45-.06-.13-.56-1.39-.79-1.9Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/* Curved SVG branch connectors (3 leads -> Desper hub -> 2 readout cards) */
function LeftBranchConnectors({
  activeIdx,
  pulseKey,
  reducedMotion,
}: {
  activeIdx: number;
  pulseKey: string;
  reducedMotion: boolean;
}) {
  const paths = [
    "M 0 36 C 22 36, 20 112, 42 112",
    "M 0 112 L 42 112",
    "M 0 188 C 22 188, 20 112, 42 112",
  ];
  return (
    <svg
      viewBox="0 0 46 224"
      fill="none"
      aria-hidden="true"
      className="hidden h-[224px] w-[46px] shrink-0 overflow-visible md:block"
    >
      {paths.map((d, i) => {
        const isActive = i === activeIdx;
        return (
          <g key={d}>
            <path
              d={d}
              stroke={isActive ? "#D4A700" : "#CBD2DC"}
              strokeWidth={isActive ? 1.8 : 1.25}
              strokeLinecap="round"
            />
            {isActive && !reducedMotion ? (
              <motion.path
                key={`${pulseKey}-l-${i}`}
                d={d}
                stroke="#FFD426"
                strokeWidth={2.8}
                strokeLinecap="round"
                initial={{ pathLength: 0.25, pathOffset: 0, opacity: 0.9 }}
                animate={{ pathLength: 0.28, pathOffset: 0.78, opacity: [0.2, 1, 0] }}
                transition={{ duration: 0.85, ease: "easeInOut" }}
              />
            ) : null}
          </g>
        );
      })}
      {/* Small chevron arrowhead entering the Desper hub */}
      <path
        d="M 38 108 L 43 112 L 38 116"
        stroke="#A0A8B5"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RightBranchConnectors({
  pulseKey,
  reducedMotion,
}: {
  pulseKey: string;
  reducedMotion: boolean;
}) {
  const paths = [
    "M 2 112 C 22 112, 20 52, 42 52",
    "M 2 112 C 22 112, 20 172, 42 172",
  ];
  return (
    <svg
      viewBox="0 0 46 224"
      fill="none"
      aria-hidden="true"
      className="hidden h-[224px] w-[46px] shrink-0 overflow-visible md:block"
    >
      {paths.map((d, i) => (
        <g key={d}>
          <path d={d} stroke="#CBD2DC" strokeWidth={1.35} strokeLinecap="round" />
          {!reducedMotion ? (
            <motion.path
              key={`${pulseKey}-r-${i}`}
              d={d}
              stroke="#FFD426"
              strokeWidth={2.6}
              strokeLinecap="round"
              initial={{ pathLength: 0.26, pathOffset: 0, opacity: 0.9 }}
              animate={{ pathLength: 0.28, pathOffset: 0.78, opacity: [0.2, 1, 0] }}
              transition={{ duration: 0.85, delay: 0.14, ease: "easeInOut" }}
            />
          ) : null}
        </g>
      ))}
      <path
        d="M 38 48 L 43 52 L 38 56"
        stroke="#A0A8B5"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 38 168 L 43 172 L 38 176"
        stroke="#A0A8B5"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============================================================================
 * BAND 1 — Live Asymmetric Blueprint Hero (Flow Diagram + Interactive iPhone)
 * Clicking any lead switches the curved SVG flow, billing/cost cards, and
 * WhatsApp phone chat. Typing & sending inside the iPhone works live and
 * updates the Monthly Free Pool counter!
 * ========================================================================== */

interface ChatMessage {
  id: string;
  direction: "in" | "out";
  text: string;
  time: string;
}

interface HeroLeadScenario {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  senderLabel: string;
  preview: string;
  assignedNote: string;
  billingTitle: string;
  billingBadge: string;
  billingSub: string;
  costStatus: string;
  windowTag: string;
  quickReplies: readonly string[];
  initialMessages: readonly ChatMessage[];
}

const BASE_FREE_POOL_USED = 842;

const HERO_LEADS: readonly HeroLeadScenario[] = [
  {
    id: "aarav",
    name: "Aarav",
    initials: "AR",
    avatarBg: "bg-[#E0F2FE] text-[#0369A1]",
    senderLabel: "Aarav · New Lead",
    preview: "Is medium back in stock?",
    assignedNote: "Assigned to Maya · Replied in 12s",
    billingTitle: "Platform Markup: 0%",
    billingBadge: "0% Markup · Active",
    billingSub: "You pay Meta's wholesale rates directly",
    costStatus: "Protected",
    windowTag: "72h CTWA Free Window",
    quickReplies: [
      "Yes, 4 pieces left. Want the link?",
      "COD & express dispatch available!",
    ],
    initialMessages: [
      { id: "a1", direction: "in", text: "Is medium back in stock?", time: "10:42 AM" },
      { id: "a2", direction: "out", text: "Yes! Here is your checkout link.", time: "10:42 AM" },
    ],
  },
  {
    id: "priya",
    name: "Priya",
    initials: "PN",
    avatarBg: "bg-[#FCE7F3] text-[#BE185D]",
    senderLabel: "Priya · Order Help",
    preview: "Can I get my tracking link?",
    assignedNote: "Assigned to Vikram · Replied in 9s",
    billingTitle: "Platform Markup: 0%",
    billingBadge: "0% Markup · Active",
    billingSub: "Utility templates billed at direct Meta rate",
    costStatus: "Protected",
    windowTag: "24h Free Service Window",
    quickReplies: [
      "Dispatched! Tracking shared in one message.",
      "Arriving tomorrow by 6 PM.",
    ],
    initialMessages: [
      { id: "p1", direction: "in", text: "Can I get my tracking link?", time: "11:05 AM" },
      { id: "p2", direction: "out", text: "Sent! Parcel reaches you by Friday.", time: "11:05 AM" },
    ],
  },
  {
    id: "rohan",
    name: "Rohan",
    initials: "RK",
    avatarBg: "bg-[#FFF5CC] text-[#92400E]",
    senderLabel: "Rohan · Sales Quote",
    preview: "Need prices for 50 units",
    assignedNote: "Assigned to Ananya · Stage: Quoted",
    billingTitle: "Platform Markup: 0%",
    billingBadge: "0% Markup · Active",
    billingSub: "Zero per-seat AI or wallet lock-in fees",
    costStatus: "Protected",
    windowTag: "24h Session Window Open",
    quickReplies: [
      "Bulk rate: ₹820/unit + 18% GST.",
      "Shall I send the formal PDF quote?",
    ],
    initialMessages: [
      { id: "r1", direction: "in", text: "Need prices for 50 units", time: "11:18 AM" },
      { id: "r2", direction: "out", text: "Best bulk rate is ₹820/unit. Sharing PDF now.", time: "11:19 AM" },
    ],
  },
];

function formatLiveClock(): string {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${period}`;
}

export function BlueprintHero() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const cta = resolveLandingAuthCta(isAuthenticated);

  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isTypingFocused, setIsTypingFocused] = useState(false);
  const [draft, setDraft] = useState("");
  const [showQuickChips, setShowQuickChips] = useState(false);
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [pulseSeq, setPulseSeq] = useState(0);

  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>(() =>
    Object.fromEntries(HERO_LEADS.map((lead) => [lead.id, [...lead.initialMessages]])),
  );
  const [extraRepliesSent, setExtraRepliesSent] = useState(0);
  const [assignedOverrides, setAssignedOverrides] = useState<Record<string, string>>({});

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !autoPlay || isHovered || isTypingFocused || showChatMenu) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_LEADS.length);
      setPulseSeq((s) => s + 1);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [reducedMotion, autoPlay, isHovered, isTypingFocused, showChatMenu]);

  const active = HERO_LEADS[activeIdx];
  const messages = threads[active.id] ?? active.initialMessages;
  const freePoolUsed = Math.min(1000, BASE_FREE_POOL_USED + extraRepliesSent);
  const freePoolPct = Math.round((freePoolUsed / 1000) * 1000) / 10;
  const activeAssignedNote = assignedOverrides[active.id] ?? active.assignedNote;

  const selectLead = (idx: number) => {
    setActiveIdx(idx);
    setAutoPlay(false);
    setShowChatMenu(false);
    setPulseSeq((s) => s + 1);
  };

  const nextReplySeq = useRef(0);

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;
    nextReplySeq.current += 1;
    const newMsg: ChatMessage = {
      id: `user-${active.id}-${nextReplySeq.current}`,
      direction: "out",
      text,
      time: formatLiveClock(),
    };
    setThreads((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? active.initialMessages), newMsg],
    }));
    setAssignedOverrides((prev) => ({
      ...prev,
      [active.id]: "Sent via Desper · 0% markup · Free Pool",
    }));
    setExtraRepliesSent((c) => c + 1);
    setDraft("");
    setShowQuickChips(false);
    setAutoPlay(false);
    setPulseSeq((s) => s + 1);
    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "end" });
    }, 60);
  };

  const handleResetActiveChat = () => {
    setThreads((prev) => ({ ...prev, [active.id]: [...active.initialMessages] }));
    setAssignedOverrides((prev) => {
      const next = { ...prev };
      delete next[active.id];
      return next;
    });
    setShowChatMenu(false);
  };

  return (
    <BlueprintSectionShell ariaLabel="Desper Zero-Markup WhatsApp Sales CRM">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="px-5 pt-10 pb-10 sm:px-8 sm:pt-14 sm:pb-12 lg:px-10 lg:pt-14 lg:pb-14"
      >
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.52fr)_minmax(300px,0.74fr)] lg:gap-8 xl:gap-10">
          {/* LEFT COLUMN: Copy + CTAs + Architectural Flow Diagram */}
          <div className="min-w-0">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASING.emphasizedOut }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3.5 py-1 text-[10.5px] font-bold tracking-[0.06em] text-[#17181A] uppercase sm:text-[11px]">
                <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
                <span>Official Meta WhatsApp Cloud API · 0% Markup</span>
              </span>

              <h1 className="mt-4 font-display text-4xl leading-[1.06] font-bold tracking-[-0.045em] text-balance text-[#17181A] sm:text-5xl lg:text-[44px] xl:text-[48px]">
                Zero-Markup WhatsApp Sales CRM
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4E535B] sm:text-[17px]">
                Pay direct Meta rates with built-in Cost Guard, shared team inbox, and automated
                sales playbooks.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={cta.primaryHref}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5B800] bg-[#FFD426] px-5 text-sm font-semibold text-[#17181A] shadow-[0_2px_0_rgba(23,24,26,0.08)] transition-colors hover:bg-[#F2C313]"
                >
                  <span>{isAuthenticated ? "Open dashboard" : "Start 14-day free trial"}</span>
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#CFD4DC] bg-white px-5 text-sm font-semibold text-[#17181A] transition-colors hover:bg-[#F4F5F6]"
                >
                  <span>Compare plans</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-3 text-xs text-[#62666D]">
                No credit card required · 14-day free trial · Setup in 5 minutes ·{" "}
                <Link
                  href="/calculator"
                  className="font-semibold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-2 hover:decoration-[#17181A]"
                >
                  ₹ Savings calculator
                </Link>
              </p>
            </motion.div>

            {/* Architectural Live Flow Diagram Card */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: EASING.emphasizedOut }}
              className="relative mt-8 rounded-2xl border border-[#DADCE0] bg-[#F8F9FA]/95 p-4 sm:p-5"
            >
              <DiamondNode className="absolute -top-[4px] -left-[4px]" />
              <DiamondNode className="absolute -top-[4px] -right-[4px]" />
              <DiamondNode className="absolute -bottom-[4px] -left-[4px]" />
              <DiamondNode className="absolute -right-[4px] -bottom-[4px]" />

              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#4E535B]">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#15803D] opacity-65 motion-reduce:hidden" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-[#15803D]" />
                  </span>
                  <span>Live routing — click a chat or reply inside the phone</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  aria-pressed={!autoPlay}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DADCE0] bg-white px-2 py-0.5 text-[10px] font-bold text-[#17181A] hover:bg-[#E4E7EB]/60"
                >
                  {autoPlay ? (
                    <>
                      <Pause className="size-2.5" aria-hidden="true" />
                      <span>Auto</span>
                    </>
                  ) : (
                    <>
                      <Play className="size-2.5" aria-hidden="true" />
                      <span>Paused</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center md:gap-0">
                {/* 3 Clickable WhatsApp Lead Cards */}
                <div className="min-w-0 flex-1 space-y-2.5">
                  {HERO_LEADS.map((lead, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => selectLead(idx)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                          isSelected
                            ? "border-[#E6BE1A] bg-white shadow-[0_8px_20px_-12px_rgba(23,24,26,0.22)] ring-1 ring-[#FFD426]/65"
                            : "border-[#DADCE0] bg-white/95 hover:border-[#17181A]/35",
                        )}
                      >
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#E7FBEF]">
                          <WhatsAppIcon className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12px] font-bold text-[#17181A]">
                              {lead.senderLabel}
                            </span>
                            <span
                              className={cn(
                                "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide",
                                isSelected
                                  ? "bg-[#17181A] text-[#FFD426]"
                                  : "bg-[#EFF1F5] text-[#4E535B]",
                              )}
                            >
                              NOW
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[#4E535B]">
                            {lead.preview}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Curved SVG Connector (3 -> 1) */}
                <LeftBranchConnectors
                  activeIdx={activeIdx}
                  pulseKey={`p-${pulseSeq}-${active.id}`}
                  reducedMotion={reducedMotion}
                />

                {/* Center Desper 0% Markup Hub */}
                <div className="flex shrink-0 justify-center">
                  <motion.div
                    key={`hub-${pulseSeq}`}
                    initial={reducedMotion ? false : { scale: 0.96 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.28, ease: EASING.emphasizedOut }}
                    className="flex w-[108px] flex-col items-center rounded-2xl border-2 border-[#FFD426] bg-white px-3 py-4 shadow-[0_14px_34px_-12px_rgba(242,195,19,0.55)]"
                  >
                    <ZestMark className="size-9" />
                    <span className="mt-1.5 font-display text-xs font-bold text-[#17181A]">
                      Desper
                    </span>
                    <span className="text-[10px] font-medium text-[#62666D]">0% Markup</span>
                  </motion.div>
                </div>

                {/* Curved SVG Connector (1 -> 2) */}
                <RightBranchConnectors
                  pulseKey={`p-${pulseSeq}-${active.id}`}
                  reducedMotion={reducedMotion}
                />

                {/* 2 Stacked Live Readout Cards */}
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.12)]">
                    <p className="text-[12.5px] font-bold text-[#17181A]">Direct Meta Billing</p>
                    <p className="mt-0.5 text-[11px] text-[#4E535B]">{active.billingTitle}</p>
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] px-2.5 py-0.5 text-[10.5px] font-bold text-[#17181A]">
                      <CheckCircle2 className="size-3 fill-[#17181A] text-[#FFD426]" aria-hidden="true" />
                      <span>{active.billingBadge}</span>
                    </span>
                    <p className="mt-2 text-[10.5px] text-[#62666D]">{active.billingSub}</p>
                  </div>

                  <div className="rounded-xl border border-[#F2C313] bg-[#FFFDF2] p-3.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.1)]">
                    <p className="text-[12.5px] font-bold text-[#17181A]">Cost Guard</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-[#4E535B]">
                      <span>Monthly Free Pool:</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#15803D]">
                        <span className="size-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                        {active.costStatus}
                      </span>
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E4E7EB]">
                      <motion.div
                        initial={false}
                        animate={{ width: `${freePoolPct}%` }}
                        transition={{ duration: 0.35, ease: EASING.emphasizedOut }}
                        className="h-full rounded-full bg-[#FFD426]"
                      />
                    </div>
                    <p className="mt-1.5 text-[10.5px] font-medium text-[#62666D] tabular-nums">
                      {freePoolUsed.toLocaleString("en-IN")} / 1,000 free replies · Zero waste
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Tall Interactive Realistic WhatsApp iPhone Mockup */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: EASING.emphasizedOut }}
            className="mx-auto w-full max-w-[328px]"
          >
            <div className="relative rounded-[44px] border-[7px] border-[#E4E7EB] bg-white p-1.5 shadow-[0_30px_70px_-24px_rgba(23,24,26,0.32),0_0_0_1px_#C9CFD8]">
              {/* Side buttons purely decorative */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-24 -left-[10px] h-10 w-[3px] rounded-l bg-[#CFD4DC]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-38 -left-[10px] h-10 w-[3px] rounded-l bg-[#CFD4DC]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-28 -right-[10px] h-14 w-[3px] rounded-r bg-[#CFD4DC]"
              />

              <div className="relative flex flex-col overflow-hidden rounded-[34px] border border-[#E4E7EB] bg-[#EFEAE2]">
                {/* iOS Status Bar + Notch */}
                <div className="relative flex items-center justify-between bg-white px-6 pt-3 pb-1.5 text-[11px] font-bold text-[#17181A]">
                  <span className="tabular-nums">9:41</span>
                  <span
                    aria-hidden="true"
                    className="h-4 w-24 rounded-full bg-[#17181A]/95"
                  />
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <svg viewBox="0 0 16 10" className="h-2.5 w-3.5 fill-[#17181A]">
                      <rect x="0" y="6" width="2.5" height="4" rx="0.6" />
                      <rect x="4" y="4" width="2.5" height="6" rx="0.6" />
                      <rect x="8" y="2" width="2.5" height="8" rx="0.6" />
                      <rect x="12" y="0" width="2.5" height="10" rx="0.6" />
                    </svg>
                    <svg viewBox="0 0 22 11" className="h-2.5 w-5 fill-[#17181A]">
                      <rect
                        x="0.7"
                        y="0.7"
                        width="17.6"
                        height="9.6"
                        rx="2.4"
                        fill="none"
                        stroke="#17181A"
                        strokeWidth="1.2"
                      />
                      <rect x="2.6" y="2.6" width="13.8" height="5.8" rx="1.2" />
                      <rect x="19.5" y="3.5" width="1.8" height="4" rx="0.6" />
                    </svg>
                  </span>
                </div>

                {/* WhatsApp Chat Header */}
                <div className="relative z-20 flex items-center justify-between border-b border-[#E4E7EB] bg-white px-2.5 py-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => selectLead((activeIdx - 1 + HERO_LEADS.length) % HERO_LEADS.length)}
                      aria-label="Previous WhatsApp lead"
                      className="inline-flex size-7 items-center justify-center rounded-full text-[#17181A] hover:bg-[#F4F5F6]"
                    >
                      <ChevronLeft className="size-4.5" aria-hidden="true" />
                    </button>
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                        active.avatarBg,
                      )}
                    >
                      {active.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] leading-tight font-bold text-[#17181A]">
                        {active.name}
                      </p>
                      <p className="text-[10.5px] leading-tight text-[#15803D]">online</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#4E535B]">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-7 items-center justify-center rounded-full"
                    >
                      <Phone className="size-4" />
                    </span>
                    <button
                      type="button"
                      aria-label="Chat info and reset"
                      onClick={() => setShowChatMenu((v) => !v)}
                      className="inline-flex size-7 items-center justify-center rounded-full hover:bg-[#F4F5F6]"
                    >
                      <MoreVertical className="size-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Working chat info popover */}
                  <AnimatePresence>
                    {showChatMenu ? (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.14 }}
                        className="absolute top-full right-2 z-30 mt-1 w-48 rounded-xl border border-[#DADCE0] bg-white p-2.5 text-[11px] shadow-lg"
                      >
                        <p className="font-bold text-[#17181A]">{active.windowTag}</p>
                        <p className="mt-0.5 text-[#62666D]">Direct Meta Cloud API · 0%</p>
                        <button
                          type="button"
                          onClick={handleResetActiveChat}
                          className="mt-2 w-full rounded-lg border border-[#DADCE0] bg-[#F4F5F6] px-2 py-1 font-semibold text-[#17181A] hover:bg-[#FFF5CC]"
                        >
                          Reset conversation
                        </button>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* WhatsApp Doodle Wallpaper + Scrollable Live Messages */}
                <div
                  className="relative flex h-[340px] flex-col overflow-y-auto px-3.5 py-4"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(120,108,88,0.12) 1px, transparent 1px), radial-gradient(rgba(120,108,88,0.08) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                    backgroundPosition: "0 0, 9px 9px",
                  }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-2.5"
                    >
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className={cn(
                            "max-w-[88%] rounded-xl px-3 py-2 text-[12px] leading-snug text-[#17181A] shadow-[0_1px_1.5px_rgba(23,24,26,0.08)]",
                            m.direction === "out"
                              ? "ml-auto rounded-tr-xs bg-[#D9FDD3]"
                              : "mr-auto rounded-tl-xs bg-white",
                          )}
                        >
                          <p>{m.text}</p>
                          <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] text-[#5B626A] tabular-nums">
                            <span>{m.time}</span>
                            {m.direction === "out" ? (
                              <CheckCheck className="size-3 text-[#2B8DC6]" aria-hidden="true" />
                            ) : null}
                          </p>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>

                  <p className="mt-3 text-center text-[10.5px] font-medium text-[#5B626A]">
                    {activeAssignedNote}
                  </p>
                  <div ref={chatEndRef} />
                </div>

                {/* Toggleable Quick Reply Chips */}
                <AnimatePresence>
                  {showQuickChips ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-[#E4E7EB] bg-white/95 px-2.5"
                    >
                      <div className="flex flex-wrap gap-1.5 py-2">
                        {active.quickReplies.map((qr) => (
                          <button
                            key={qr}
                            type="button"
                            onClick={() => sendMessage(qr)}
                            className="rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-2.5 py-1 text-[10.5px] font-semibold text-[#17181A] hover:bg-[#FFD426]"
                          >
                            {qr}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                {/* Live Working Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(draft);
                  }}
                  className="flex items-center gap-1.5 bg-[#F4F5F6] px-2.5 py-2"
                >
                  <div className="flex flex-1 items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-2.5 py-1.5">
                    <button
                      type="button"
                      aria-label="Toggle quick replies"
                      onClick={() => setShowQuickChips((v) => !v)}
                      className="text-[#5B626A] hover:text-[#17181A]"
                    >
                      <Smile className="size-4" aria-hidden="true" />
                    </button>
                    <input
                      type="text"
                      value={draft}
                      onFocus={() => setIsTypingFocused(true)}
                      onBlur={() => setIsTypingFocused(false)}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Message"
                      aria-label={`Reply to ${active.name}`}
                      className="w-full min-w-0 bg-transparent text-[12px] text-[#17181A] placeholder:text-[#6B7280] focus:outline-none"
                    />
                  </div>
                  <button
                    type={draft.trim() ? "submit" : "button"}
                    aria-label={draft.trim() ? "Send WhatsApp reply" : "Insert quick reply"}
                    onClick={() => {
                      if (!draft.trim()) setShowQuickChips((v) => !v);
                    }}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white shadow-xs transition-colors hover:bg-[#166534]"
                  >
                    <Send className="size-3.5" aria-hidden="true" />
                  </button>
                </form>

                {/* Home indicator bar */}
                <div className="flex justify-center bg-[#F4F5F6] pb-2">
                  <span className="h-1 w-24 rounded-full bg-[#17181A]/20" aria-hidden="true" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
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
