"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Code2,
  CreditCard,
  Database,
  FileSpreadsheet,
  Globe,
  Kanban,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Terminal,
  Webhook,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { ZestMark } from "@/components/brand/zest-logo";
import { EASING, useReducedMotion } from "@/lib/motion";
import { BlueprintSectionShell } from "@/components/marketing/landing/landing-blueprint";
import { cn } from "@/lib/utils";

/* ============================================================================
 * PATTERN 4 — Verified 4-Metric Proof Strip ("What Sets Desper Apart?")
 * Strictly factual product numbers — zero fabricated customer percentages.
 * ========================================================================== */

const VERIFIED_METRICS = [
  {
    value: "0%",
    label: "Meta Message\nMarkup",
    note: "Direct Cloud API billing",
  },
  {
    value: "1,000",
    label: "Free Replies / Mo\nPer Number",
    note: "Tracked live inside Cost Guard",
  },
  {
    value: "₹499",
    label: "Starting Monthly\nWorkspace Floor",
    note: "Flat INR plans (or $9 USD)",
  },
  {
    value: "100%",
    label: "Workspace Data\nPortability",
    note: "1-click cancel & CSV/JSON export",
  },
] as const;

export function LandingMetricsStrip() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="What sets Desper apart"
      className="border-b border-[#DADCE0] bg-[#FFFFFF] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.035em] text-[#17181A] sm:text-4xl">
            What Sets Desper Apart?
          </h2>
          <p className="mt-3 text-sm text-[#62666D] sm:text-base">
            Transparent unit economics, direct Meta billing, and zero lock-in by design.
          </p>
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, ease: EASING.emphasizedOut }}
          className="mt-10 rounded-2xl border border-[#F2C313] bg-[#FFF5CC]/45 px-4 py-8 sm:px-8 sm:py-10"
        >
          <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:gap-y-0">
            {VERIFIED_METRICS.map((metric, idx) => (
              <div
                key={metric.value + metric.note}
                className={cn(
                  "flex flex-col items-center px-4 text-center",
                  idx > 0 && "md:border-l md:border-dashed md:border-[#C7CAD0]",
                  idx % 2 === 1 && "border-l border-dashed border-[#C7CAD0] md:border-l",
                )}
              >
                <span className="font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] tabular-nums sm:text-5xl">
                  {metric.value}
                </span>
                <span className="mt-2.5 text-sm leading-snug font-semibold whitespace-pre-line text-[#17181A]">
                  {metric.label}
                </span>
                <span className="mt-1 text-[11px] text-[#62666D]">{metric.note}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="mt-6 text-center text-xs font-medium text-[#62666D]">
          Built for sales teams, coaching institutes, and agencies tired of hidden WhatsApp markups.
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
 * PATTERN 2 — Horizontal Scrollable Capabilities Carousel
 * Framed mini-UIs inside restrained Desper tints with ← / → scroll buttons.
 * ========================================================================== */

interface CarouselCard {
  id: string;
  title: string;
  description: string;
  frameClass: string;
  preview: React.ReactNode;
}

const CAROUSEL_CARDS: readonly CarouselCard[] = [
  {
    id: "shared-inbox",
    title: "Every sales lead in one WhatsApp inbox.",
    description:
      "Assign chats to teammates, leave private internal notes, and watch live 24h reply windows without passing one phone around.",
    frameClass: "bg-[linear-gradient(145deg,#FFF5CC_0%,#FFD426_100%)]",
    preview: (
      <div className="w-full rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_14px_30px_-14px_rgba(23,24,26,0.2)]">
        <div className="flex items-center justify-between text-[10px] font-semibold text-[#62666D]">
          <span className="text-[#17181A]">Inbox · Shared</span>
          <span className="rounded-full bg-[#FFF5CC] px-2 py-0.5 text-[#17181A]">All · 24</span>
        </div>
        <div className="mt-2.5 space-y-2 text-[11px]">
          {[
            { name: "Rohan Deshmukh", msg: "Is Saturday 11 AM open?", badge: "3BHK", initials: "RD" },
            { name: "Meera Krishnan", msg: "NEET evening batch fee?", badge: "22h", initials: "MK" },
            { name: "Kiran Traders", msg: "Need 50-chair bulk quote", badge: "B2B", initials: "KT" },
          ].map((row) => (
            <div
              key={row.name}
              className="flex items-center gap-2 rounded-lg border border-[#E4E7EB] bg-[#F4F5F6]/70 px-2.5 py-2"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#17181A] text-[9px] font-bold text-white">
                {row.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#17181A]">{row.name}</p>
                <p className="truncate text-[10px] text-[#62666D]">{row.msg}</p>
              </div>
              <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-semibold text-[#17181A] border border-[#DADCE0]">
                {row.badge}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "cost-guard",
    title: "Stop paying for accidental extra bubbles.",
    description:
      "Track the monthly 1,000 free replies per number, spot 72h free ad windows, and catch promotional wording before submitting templates.",
    frameClass: "bg-[linear-gradient(145deg,#E4E7EB_0%,#CFD4DC_100%)]",
    preview: (
      <div className="w-full rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_14px_30px_-14px_rgba(23,24,26,0.2)]">
        <div className="flex items-center justify-between text-[10px] font-semibold">
          <span className="text-[#17181A]">Oct-2026 Cost Guard</span>
          <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[#15803D]">0% markup</span>
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="flex justify-between text-[11px] font-medium text-[#17181A]">
            <span>Free monthly pool</span>
            <span className="font-mono tabular-nums">842 / 1,000</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#E4E7EB]">
            <div className="h-full w-[84%] rounded-full bg-[#FFD426]" />
          </div>
        </div>
        <div className="mt-3 rounded-lg border border-[#F2C313] bg-[#FFF5CC]/65 px-2.5 py-2 text-[10px] leading-snug text-[#17181A]">
          <strong>Template check:</strong> &quot;Limited offer&quot; may classify as Marketing (~7.5× cost). Consider neutral Utility wording.
        </div>
      </div>
    ),
  },
  {
    id: "byo-ai",
    title: "Repeat questions drafted. Deals stay human.",
    description:
      "Bring your own OpenAI or Anthropic key with zero AI seat markup. Set reply caps and hand off smoothly the moment a teammate owns the chat.",
    frameClass: "bg-[linear-gradient(145deg,#ECFDF3_0%,#D1FAE5_100%)]",
    preview: (
      <div className="w-full space-y-2 rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_14px_30px_-14px_rgba(23,24,26,0.2)]">
        {[
          { who: "FAQ · Brochure", answer: "Sent PDF & timing", tag: "Draft ready", tone: "bg-[#FFF5CC] text-[#17181A]" },
          { who: "STOP Keyword", answer: "Opt-out saved", tag: "Bot paused", tone: "bg-[#E4E7EB] text-[#17181A]" },
          { who: "Custom Quote", answer: "Assigned to Ananya", tag: "Human handoff", tone: "bg-[#ECFDF3] text-[#15803D]" },
        ].map((item) => (
          <div
            key={item.who}
            className="flex items-center justify-between gap-2 rounded-lg border border-[#E4E7EB] bg-[#F4F5F6]/70 px-2.5 py-2 text-[10px]"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#17181A]">{item.who}</p>
              <p className="truncate text-[#62666D]">{item.answer}</p>
            </div>
            <span className={cn("shrink-0 rounded-full px-2 py-0.5 font-semibold", item.tone)}>
              {item.tag}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "pipelines",
    title: "Never lose a hot deal inside chat scroll.",
    description:
      "Connect WhatsApp threads directly to Kanban deal stages with vertical playbooks and SLA alerts for unanswered leads.",
    frameClass: "bg-[linear-gradient(145deg,#F4F5F6_0%,#E4E7EB_100%)]",
    preview: (
      <div className="w-full rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_14px_30px_-14px_rgba(23,24,26,0.2)]">
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg border border-[#E4E7EB] bg-[#F4F5F6] p-2">
            <p className="font-semibold text-[#62666D]">Site Visit · 3</p>
            <p className="mt-1.5 font-semibold text-[#17181A]">Whitefield 3BHK</p>
            <p className="font-mono text-[#62666D] tabular-nums">₹1,45,00,000</p>
          </div>
          <div className="rounded-lg border border-[#BBF7D0] bg-[#ECFDF3] p-2">
            <p className="font-semibold text-[#15803D]">Won · 2</p>
            <p className="mt-1.5 font-semibold text-[#17181A]">50 Office Chairs</p>
            <p className="font-mono text-[#15803D] tabular-nums">₹3,25,000</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between rounded-lg bg-[#FFF5CC] px-2.5 py-1.5 text-[10px] font-semibold text-[#17181A]">
          <span>SLA Alert: 1 lead &gt; 2h waiting</span>
          <span>Check →</span>
        </div>
      </div>
    ),
  },
  {
    id: "zero-lockin",
    title: "Switch in minutes. Leave anytime.",
    description:
      "Import contacts via WATI, AiSensy, or Interakt CSV presets with DPDP consent flags. Cancel in 1 click and export everything.",
    frameClass: "bg-[linear-gradient(145deg,#FEF3C7_0%,#FFF5CC_100%)]",
    preview: (
      <div className="w-full space-y-2 rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_14px_30px_-14px_rgba(23,24,26,0.2)]">
        <div className="flex items-center gap-2 rounded-lg border border-[#E4E7EB] bg-[#F4F5F6] px-2.5 py-2 text-[11px] font-semibold text-[#17181A]">
          <FileSpreadsheet className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Desper Switch CSV Presets</span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-[#E4E7EB] px-2.5 py-2 text-[10px] text-[#62666D]">
          <span>STOP opt-out enforcement</span>
          <span className="font-semibold text-[#15803D]">Active</span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-[#E4E7EB] px-2.5 py-2 text-[10px] text-[#62666D]">
          <span>Full CSV / JSON Export</span>
          <span className="font-semibold text-[#17181A]">Always open</span>
        </div>
      </div>
    ),
  },
];

export function LandingCapabilitiesCarousel() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <BlueprintSectionShell
      id="capabilities"
      ariaLabel="Product capabilities"
      className="scroll-mt-24"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#17181A] uppercase">
              <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
              <span>Capabilities</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Built for every day in your sales inbox.
            </h2>
            <p className="mt-3 text-sm text-[#4E535B] sm:text-base">
              Everything your WhatsApp sales team needs—without seat walls or per-message markups.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll capabilities left"
              className="inline-flex size-10 items-center justify-center rounded-lg border border-[#CFD4DC] bg-white text-[#17181A] transition-colors hover:bg-[#F4F5F6] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll capabilities right"
              className="inline-flex size-10 items-center justify-center rounded-lg border border-[#17181A] bg-white text-[#17181A] transition-colors hover:bg-[#FFD426] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin]"
        >
          {CAROUSEL_CARDS.map((card) => (
            <article
              key={card.id}
              className="flex w-[310px] shrink-0 snap-start flex-col sm:w-[345px]"
            >
              <div
                className={cn(
                  "flex h-[240px] items-center justify-center rounded-2xl border border-[#DADCE0]/70 p-5",
                  card.frameClass,
                )}
              >
                {card.preview}
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-[#17181A]">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E535B]">{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </BlueprintSectionShell>
  );
}

/* ============================================================================
 * PATTERN 3 — Architectural Flow Bridge Diagram
 * Light Silver (#E4E7EB) subtle grid + real Desper events -> D Hub -> Phone.
 * ========================================================================== */

const INBOUND_EVENTS = [
  {
    sender: "ROHAN · CTWA AD",
    text: "Is the 3BHK flat open Saturday?",
    badge: "72h FREE",
    badgeClass: "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]",
    icon: Sparkles,
  },
  {
    sender: "MEERA · KEYWORD",
    text: '"FEES" — NEET evening batch',
    badge: "FLOW",
    badgeClass: "bg-[#FFF5CC] text-[#17181A] border-[#F2C313]",
    icon: Workflow,
  },
  {
    sender: "AMAN · OPT-OUT",
    text: 'Replied "STOP" to promo broadcast',
    badge: "PAUSED",
    badgeClass: "bg-[#F4F5F6] text-[#17181A] border-[#DADCE0]",
    icon: ShieldCheck,
  },
  {
    sender: "PRIYA · SLA ALERT",
    text: "Lead waiting 2h without reply",
    badge: "ALERT",
    badgeClass: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
    icon: Zap,
  },
] as const;

export function LandingFlowBridge() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="How Desper carries every WhatsApp event through"
      className="relative overflow-hidden border-b border-[#DADCE0] bg-[#E4E7EB] py-16 sm:py-24"
    >
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:linear-gradient(to_right,#CFD4DC_1px,transparent_1px),linear-gradient(to_bottom,#CFD4DC_1px,transparent_1px)] [background-size:44px_44px]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
            Every lead, every reply, every handover.
            <br />
            Desper carries it through.
          </h2>
          <p className="mt-4 text-sm text-[#4E535B] sm:text-base">
            From ad click to opt-out guard to human deal close—every WhatsApp event stays in one
            auditable timeline.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1fr_auto_300px]">
          {/* Left: Inbound trigger stack */}
          <div className="space-y-3">
            {INBOUND_EVENTS.map((ev, idx) => {
              const Icon = ev.icon;
              return (
                <motion.div
                  key={ev.sender}
                  initial={reducedMotion ? false : { opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.06, ease: EASING.emphasizedOut }}
                  className="flex items-center gap-3"
                >
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl border border-[#CFD4DC] bg-white px-4 py-3 shadow-[0_6px_18px_-10px_rgba(23,24,26,0.14)]">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-[0.06em] text-[#62666D] uppercase">
                        {ev.sender}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-[#17181A] sm:text-sm">
                        {ev.text}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
                        ev.badgeClass,
                      )}
                    >
                      {ev.badge}
                    </span>
                  </div>
                  <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-[#CFD4DC] bg-white text-[#17181A] sm:inline-flex">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Center: Desper Hub */}
          <div className="relative flex flex-col items-center justify-center">
            <motion.div
              animate={reducedMotion ? undefined : { scale: [1, 1.04, 1] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="flex size-24 items-center justify-center rounded-2xl border-2 border-[#FFD426] bg-[#17181A] shadow-[0_22px_48px_-14px_rgba(23,24,26,0.36)]"
            >
              <ZestMark tone="inverse" className="size-12" />
            </motion.div>
            <span className="mt-2.5 rounded-full border border-[#CFD4DC] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#17181A]">
              RLS · Cost Guard
            </span>
          </div>

          {/* Right: Unified mobile workspace preview */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASING.emphasizedOut }}
            className="mx-auto w-full max-w-[300px] rounded-[28px] border-[3px] border-[#17181A] bg-white p-3.5 shadow-[0_28px_56px_-22px_rgba(23,24,26,0.28)]"
          >
            <div className="flex items-center justify-between border-b border-[#E4E7EB] px-1 pb-2.5 text-[11px] font-semibold text-[#17181A]">
              <span>9:41</span>
              <span className="h-1.5 w-12 rounded-full bg-[#E4E7EB]" aria-hidden="true" />
              <span className="text-[#15803D]">● Live</span>
            </div>

            <div className="mt-3 space-y-2.5 text-[11px] leading-snug">
              <div className="rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] p-2.5 text-[#17181A]">
                <p className="text-[9px] font-bold tracking-wider text-[#15803D] uppercase">
                  CTWA Ad · 72h Free Entry
                </p>
                <p className="mt-0.5">Is the 3BHK sample flat open Saturday?</p>
              </div>
              <div className="rounded-xl border border-[#E4E7EB] bg-[#F4F5F6] p-2.5 text-[#17181A]">
                <p className="text-[9px] font-bold tracking-wider text-[#62666D] uppercase">
                  BYO-AI Draft · 2s
                </p>
                <p className="mt-0.5">Yes, 11 AM is open! Want me to reserve it?</p>
              </div>
              <div className="rounded-xl border border-[#F2C313] bg-[#FFF5CC] p-2.5 text-[#17181A]">
                <p className="text-[9px] font-bold tracking-wider text-[#17181A] uppercase">
                  Ananya · Sales Joined
                </p>
                <p className="mt-0.5">Slot booked &amp; gate pass queued.</p>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#17181A] px-3 py-2 text-[10px] font-semibold text-white">
                <span>Deal → Qualified</span>
                <span className="text-[#FFD426]">₹1.45 Cr</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * PATTERN 1 — Bento Integrations Mosaic Grid
 * Strictly truthful: CONNECTED = real built Desper integrations.
 * Secondary muted tiles accurately note CSV PRESET / VIA WEBHOOK / PLANNED.
 * ========================================================================== */

interface MosaicTile {
  label: string;
  category: string;
  icon: LucideIcon;
  connected?: boolean;
  sublabel?: string;
}

const TOP_ROW_TILES: readonly MosaicTile[] = [
  { label: "Meta Cloud API", category: "Channel", icon: MessageSquare, sublabel: "Official API" },
  { label: "OpenAI", category: "BYO AI", icon: Bot, sublabel: "BYO Key" },
  { label: "Anthropic", category: "BYO AI", icon: Sparkles, sublabel: "BYO Key" },
  { label: "Razorpay", category: "Billing", icon: CreditCard, connected: true },
  { label: "Resend", category: "ROI Email", icon: Mail, sublabel: "Monthly Email" },
  { label: "REST API v1", category: "Developer", icon: Code2, sublabel: "API Key" },
];

const LEFT_SIDE_TILES: readonly MosaicTile[] = [
  { label: "MCP Server", category: "AI Tools", icon: Globe, connected: true },
  { label: "Webhooks", category: "Signed Events", icon: Webhook, sublabel: "HMAC-SHA256" },
  { label: "Google Sheets", category: "CSV Export", icon: FileSpreadsheet, sublabel: "CSV" },
  { label: "Kanban CRM", category: "Pipelines", icon: Kanban, connected: true },
];

const RIGHT_SIDE_TILES: readonly MosaicTile[] = [
  { label: "Desper Switch", category: "Migration", icon: Database, connected: true },
  { label: "Zapier", category: "Automation", icon: Zap, sublabel: "Via Webhook" },
  { label: "Make", category: "Workflows", icon: Workflow, sublabel: "Via Webhook" },
  { label: "n8n", category: "Self-Host", icon: Webhook, sublabel: "Via Webhook" },
];

const BOTTOM_ROW_TILES: readonly MosaicTile[] = [
  { label: "WATI CSV", category: "Preset", icon: FileSpreadsheet, sublabel: "Switch" },
  { label: "AiSensy CSV", category: "Preset", icon: FileSpreadsheet, sublabel: "Switch" },
  { label: "Interakt CSV", category: "Preset", icon: FileSpreadsheet, sublabel: "Switch" },
  { label: "CTWA Ads", category: "72h Free", icon: Sparkles, connected: true },
  { label: "JSON Export", category: "Portability", icon: Database, sublabel: "Always Open" },
  { label: "Slack Alerts", category: "Team", icon: MessageSquare, sublabel: "Via Webhook" },
];

function IntegrationTile({ tile }: { tile: MosaicTile }) {
  const Icon = tile.icon;
  return (
    <div
      className={cn(
        "flex min-h-[108px] flex-col justify-between rounded-2xl border p-3.5 transition-all",
        tile.connected
          ? "border-[#F2C313] bg-white shadow-[0_12px_30px_-14px_rgba(242,195,19,0.45)]"
          : "border-[#E4E7EB] bg-[#F4F5F6]/75 text-[#62666D]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-[0.06em] uppercase opacity-75">
          {tile.category}
        </span>
        {tile.connected ? (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#FFD426] text-[#17181A]">
            <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2 py-2">
        <span
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
            tile.connected ? "bg-[#FFF5CC] text-[#17181A]" : "bg-white text-[#62666D]",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span
          className={cn(
            "truncate text-xs font-semibold",
            tile.connected ? "text-[#17181A]" : "text-[#4E535B]",
          )}
        >
          {tile.label}
        </span>
      </div>

      {tile.connected ? (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.05em] text-[#15803D] uppercase">
          <CheckCircle2 className="size-3" aria-hidden="true" />
          <span>Connected</span>
        </span>
      ) : (
        <span className="text-[10px] font-medium text-[#62666D]">{tile.sublabel}</span>
      )}
    </div>
  );
}

export function LandingIntegrationsGrid() {
  return (
    <section
      aria-label="Integrations and ecosystem"
      className="relative overflow-hidden border-b border-[#DADCE0] bg-[#FFFFFF] py-16 sm:py-24"
    >
      {/* Subtle light grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:linear-gradient(to_right,#E4E7EB_1px,transparent_1px),linear-gradient(to_bottom,#E4E7EB_1px,transparent_1px)] [background-size:40px_40px]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Desktop bento mosaic: 6 columns with centered headline spanning 2x2 */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {TOP_ROW_TILES.map((tile) => (
            <IntegrationTile key={tile.label} tile={tile} />
          ))}

          {/* Left side row 2-3 on desktop */}
          <IntegrationTile tile={LEFT_SIDE_TILES[0]} />
          <IntegrationTile tile={LEFT_SIDE_TILES[1]} />

          {/* Center headline card (2×2 on lg) */}
          <div className="col-span-2 flex flex-col items-center justify-center rounded-2xl border border-[#DADCE0] bg-white/95 px-6 py-8 text-center shadow-[0_18px_42px_-24px_rgba(23,24,26,0.16)] sm:col-span-3 lg:col-span-2 lg:row-span-2">
            <span className="text-[10px] font-bold tracking-[0.14em] text-[#62666D] uppercase">
              Integrations
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A] sm:text-3xl">
              Works with the tools you already run.
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#62666D] sm:text-sm">
              Connect Meta Cloud API, your own AI keys, Razorpay, signed webhooks, REST API v1,
              and MCP server—zero connector fees.
            </p>
            <Link
              href="/help"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A]"
            >
              <span>See integration guides</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <IntegrationTile tile={RIGHT_SIDE_TILES[0]} />
          <IntegrationTile tile={RIGHT_SIDE_TILES[1]} />
          <IntegrationTile tile={LEFT_SIDE_TILES[2]} />
          <IntegrationTile tile={LEFT_SIDE_TILES[3]} />
          <IntegrationTile tile={RIGHT_SIDE_TILES[2]} />
          <IntegrationTile tile={RIGHT_SIDE_TILES[3]} />

          {BOTTOM_ROW_TILES.map((tile) => (
            <IntegrationTile key={tile.label} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * TOP ANNOUNCEMENT STRIP (inspired by live WATI top bar, Desper-branded)
 * ========================================================================== */

export function LandingAnnouncementBar() {
  return (
    <div className="relative z-40 border-b border-[#E7C220]/60 bg-[#FFF5CC] px-4 py-2 text-center text-xs text-[#17181A]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-2">
        <span className="rounded-full bg-[#FFD426] px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.06em] text-[#17181A] uppercase">
          Oct 2026
        </span>
        <span className="font-medium">
          Meta&apos;s 1,000 free monthly replies cap is live — see your exact ₹ savings vs WATI &amp; AiSensy.
        </span>
        <Link
          href="/calculator"
          className="inline-flex items-center gap-1 font-bold underline decoration-[#17181A]/50 underline-offset-2 hover:decoration-[#17181A]"
        >
          <span>Open calculator</span>
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

/* ============================================================================
 * PATTERN 5 — "From API to inbox." Interactive Architecture Stack
 * Plus strictly verified REAL security/compliance badges (no fake ISO/SOC2).
 * ========================================================================== */

type StackLayerId = "api" | "inbox" | "ai" | "cost" | "data";
type CodeLang = "node" | "curl" | "python";

const CODE_SNIPPETS: Record<CodeLang, string> = {
  node: `await fetch("https://your-desper-host/api/v1/messages", {
  method: "POST",
  headers: {
    "Authorization": "Bearer wacrm_live_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    to: "+9198XXXXXXXX",
    type: "text",
    text: "Saturday 11 AM site visit confirmed.",
  }),
});`,
  curl: `curl -X POST https://your-desper-host/api/v1/messages \\
  -H "Authorization: Bearer wacrm_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "to": "+9198XXXXXXXX",
    "type": "text",
    "text": "Saturday 11 AM site visit confirmed."
  }'`,
  python: `import requests

requests.post(
    "https://your-desper-host/api/v1/messages",
    headers={"Authorization": "Bearer wacrm_live_..."},
    json={
        "to": "+9198XXXXXXXX",
        "type": "text",
        "text": "Saturday 11 AM site visit confirmed.",
    },
)`,
};

const STACK_LAYERS: readonly {
  id: StackLayerId;
  eyebrow: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  href: string;
  linkLabel: string;
}[] = [
  {
    id: "api",
    eyebrow: "API · MCP",
    title: "Build on clean rails.",
    desc: "Scoped /api/v1 REST endpoints, HMAC-signed outgoing webhooks, and an MCP server for Claude & Cursor.",
    icon: Terminal,
    href: "/help",
    linkLabel: "Read setup guide",
  },
  {
    id: "inbox",
    eyebrow: "Team Inbox",
    title: "Every number. One shared inbox.",
    desc: "Route 1, 3, or 10 WhatsApp numbers with role permissions, round-robin assignment, and private team notes.",
    icon: MessageSquare,
    href: "/demo",
    linkLabel: "Try inbox tour",
  },
  {
    id: "ai",
    eyebrow: "BYO AI",
    title: "Your own key. Zero AI seat tax.",
    desc: "Connect OpenAI or Anthropic directly with pgvector knowledge retrieval, reply caps, and instant human handoff.",
    icon: Bot,
    href: "/pricing",
    linkLabel: "See AI tiers",
  },
  {
    id: "cost",
    eyebrow: "Cost Guard",
    title: "Built for Oct-2026 Meta rules.",
    desc: "Live 1,000 free replies meter, 72h CTWA free entry tracking, promotional template guard, and STOP opt-out.",
    icon: ShieldCheck,
    href: "/calculator",
    linkLabel: "Estimate savings",
  },
  {
    id: "data",
    eyebrow: "Broadcasts · Data",
    title: "Send safely. Own every row.",
    desc: "Personalized broadcasts with chunked Resume/Retry, Kanban deal stages, 1-click cancel, and full CSV/JSON export.",
    icon: Database,
    href: "/contact",
    linkLabel: "Plan your switch",
  },
];

const SECURITY_BADGES = [
  { label: "51/51 RLS", note: "Tenant-isolated Postgres" },
  { label: "AES-256-GCM", note: "Encrypted keys at rest" },
  { label: "HMAC-SHA256", note: "timingSafeEqual webhooks" },
  { label: "DPDP Rules 2025", note: "STOP opt-out & consent" },
  { label: "Zero Lock-In", note: "Export & cancel anytime" },
] as const;

export function LandingArchitectureStack() {
  const [activeLayer, setActiveLayer] = useState<StackLayerId>("api");
  const [codeLang, setCodeLang] = useState<CodeLang>("node");

  const current = STACK_LAYERS.find((l) => l.id === activeLayer) ?? STACK_LAYERS[0];

  return (
    <section
      aria-label="From API to inbox architecture"
      className="relative overflow-hidden border-b border-[#CFD4DC] bg-[#E4E7EB] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,#CFD4DC_1px,transparent_1px),linear-gradient(to_bottom,#CFD4DC_1px,transparent_1px)] [background-size:48px_48px]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-bold tracking-[0.14em] text-[#4E535B] uppercase">
            Infrastructure
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
            From API to inbox.
          </h2>
          <p className="mt-3 text-sm text-[#4E535B] sm:text-base">
            Every layer engineered on Next.js 16 + Supabase Postgres with strict RLS isolation.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: 5 interactive stack rows */}
          <div className="divide-y divide-[#C9CFD8] rounded-2xl border border-[#CFD4DC] bg-white/80 backdrop-blur-xs">
            {STACK_LAYERS.map((layer) => {
              const Icon = layer.icon;
              const active = layer.id === activeLayer;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayer(layer.id)}
                  className={cn(
                    "flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl sm:px-6 sm:py-5",
                    active ? "bg-[#FFF5CC]/80" : "hover:bg-white",
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className={cn(
                        "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border",
                        active
                          ? "border-[#17181A] bg-[#FFD426] text-[#17181A]"
                          : "border-[#DADCE0] bg-[#F4F5F6] text-[#62666D]",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold tracking-[0.08em] text-[#62666D] uppercase">
                        {layer.eyebrow}
                      </span>
                      <p className="mt-0.5 font-display text-base font-bold text-[#17181A]">
                        {layer.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4E535B]">{layer.desc}</p>
                    </div>
                  </div>
                  <Link
                    href={layer.href}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-1 hidden shrink-0 items-center gap-1 text-xs font-bold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 hover:decoration-[#17181A] sm:inline-flex"
                  >
                    <span>{layer.linkLabel}</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </button>
              );
            })}
          </div>

          {/* Right: Live visual panel (code tabs for API layer + stack summary cards) */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#17181A] bg-[#17181A] text-white shadow-[0_24px_48px_-20px_rgba(23,24,26,0.35)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-white/80">
                  <span className="size-2 rounded-full bg-[#FFD426]" aria-hidden="true" />
                  <span>{current.id === "api" ? "POST /api/v1/messages" : current.eyebrow}</span>
                </div>
                {current.id === "api" ? (
                  <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[11px]">
                    {(["node", "curl", "python"] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setCodeLang(lang)}
                        className={cn(
                          "rounded-md px-2.5 py-0.5 font-semibold capitalize transition-colors",
                          codeLang === lang
                            ? "bg-[#FFD426] text-[#17181A]"
                            : "text-white/75 hover:text-white",
                        )}
                      >
                        {lang === "curl" ? "cURL" : lang}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="rounded-full bg-[#FFD426] px-2.5 py-0.5 text-[10px] font-bold text-[#17181A]">
                    Active Layer
                  </span>
                )}
              </div>

              {current.id === "api" ? (
                <div className="p-4">
                  <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-[#E4E7EB]">
                    <code>{CODE_SNIPPETS[codeLang]}</code>
                  </pre>
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-mono text-[10px]">
                    <span className="text-[#4ADE80]">● 200 OK</span>
                    <span className="text-white/70">{"{ \"status\": \"sent\", \"markup\": \"0%\" }"}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 p-5">
                  <p className="font-display text-xl font-bold text-white">{current.title}</p>
                  <p className="text-xs leading-relaxed text-white/75">{current.desc}</p>
                  <div className="grid grid-cols-2 gap-2.5 pt-2 text-[11px]">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <span className="text-white/60">Isolation</span>
                      <p className="mt-0.5 font-semibold text-[#FFD426]">Strict account_id RLS</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <span className="text-white/60">Exit Policy</span>
                      <p className="mt-0.5 font-semibold text-[#4ADE80]">Always exportable</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Compact visual stack indicator */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {STACK_LAYERS.slice(0, 3).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveLayer(l.id)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left text-[11px] transition-colors",
                    activeLayer === l.id
                      ? "border-[#17181A] bg-[#FFD426] font-bold text-[#17181A]"
                      : "border-[#CFD4DC] bg-white font-semibold text-[#4E535B] hover:border-[#17181A]",
                  )}
                >
                  {l.eyebrow}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Verified engineering security & compliance strip */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3 border-t border-[#C9CFD8] pt-8 sm:gap-4">
          {SECURITY_BADGES.map((badge) => (
            <div
              key={badge.label}
              className="inline-flex items-center gap-2 rounded-full border border-[#CFD4DC] bg-white px-4 py-2 text-xs"
            >
              <Lock className="size-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span className="font-bold text-[#17181A]">{badge.label}</span>
              <span className="hidden text-[#62666D] sm:inline">· {badge.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
