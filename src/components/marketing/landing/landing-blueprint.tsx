"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCheck,
  Gauge,
  Layers,
  Megaphone,
  MessageSquare,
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
      {/* Subtle diagonal hatched outer side rails */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,#F8F9FA_0px,#F8F9FA_8px,#ECEEF1_8px,#ECEEF1_9px)] opacity-80"
      />
      <div className="relative mx-auto max-w-[1280px] border-x border-[#DADCE0] bg-[#FFFFFF]">
        {/* Subtle inner architectural dot/grid texture */}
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

/* ============================================================================
 * BAND 1 — Blueprint Hero (Image #2)
 * "Zero-Markup WhatsApp Sales CRM" + 4 real WA events -> D Hub -> Readouts + Phone
 * ========================================================================== */

const HERO_EVENTS = [
  {
    sender: "ROHAN · CTWA AD",
    text: "Is the 3BHK sample flat open?",
    tag: "72h FREE",
    icon: MessageSquare,
    iconBg: "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]",
  },
  {
    sender: "MEERA · KEYWORD",
    text: "Evening batch fee schedule?",
    tag: "FLOW",
    icon: Workflow,
    iconBg: "bg-[#FFF5CC] text-[#17181A] border-[#F2C313]",
  },
  {
    sender: "AMAN · OPT-OUT",
    text: "Replied STOP — paused safely",
    tag: "DPDP",
    icon: ShieldCheck,
    iconBg: "bg-[#F4F5F6] text-[#17181A] border-[#DADCE0]",
  },
  {
    sender: "PRIYA · SLA ALERT",
    text: "Lead waiting 2h without reply",
    tag: "ALERT",
    icon: Zap,
    iconBg: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
  },
] as const;

export function BlueprintHero() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const cta = resolveLandingAuthCta(isAuthenticated);

  return (
    <BlueprintSectionShell ariaLabel="Desper Zero-Markup WhatsApp Sales CRM">
      <div className="px-5 pt-14 pb-12 sm:px-10 sm:pt-20 sm:pb-16">
        {/* Centered Headline Block */}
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

        {/* Architectural Flow Diagram */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASING.emphasizedOut }}
          className="relative mx-auto mt-12 rounded-2xl border border-[#DADCE0] bg-[#F8F9FA]/95 p-4 sm:p-6 lg:p-8"
        >
          <DiamondNode className="absolute -top-[4px] -left-[4px]" />
          <DiamondNode className="absolute -top-[4px] -right-[4px]" />
          <DiamondNode className="absolute -bottom-[4px] -left-[4px]" />
          <DiamondNode className="absolute -right-[4px] -bottom-[4px]" />

          <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_auto_0.82fr_256px]">
            {/* Left: 4 Real WhatsApp Inbound Events */}
            <div className="space-y-2.5">
              {HERO_EVENTS.map((ev) => {
                const Icon = ev.icon;
                return (
                  <div key={ev.sender} className="flex items-center gap-2.5">
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-[#DADCE0] bg-white px-3.5 py-2.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.12)]">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[10px] font-bold tracking-[0.06em] text-[#62666D] uppercase">
                            {ev.sender}
                          </span>
                          <span className="rounded bg-[#F4F5F6] px-1.5 py-0.5 text-[9px] font-bold text-[#17181A]">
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
                        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border",
                        ev.iconBg,
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Center: 0% Markup Route Hub */}
            <div className="flex flex-col items-center justify-center">
              <div className="relative flex flex-col items-center rounded-2xl border-2 border-[#FFD426] bg-white px-5 py-4 shadow-[0_18px_40px_-14px_rgba(242,195,19,0.5)]">
                <ZestMark className="size-10" />
                <span className="mt-2 text-[10px] font-bold whitespace-nowrap text-[#17181A]">
                  0% Markup Route
                </span>
              </div>
            </div>

            {/* Middle-Right: Two stacked live readouts */}
            <div className="space-y-3">
              <div className="rounded-xl border border-[#DADCE0] bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.12)]">
                <p className="text-[9px] font-bold tracking-[0.08em] text-[#62666D] uppercase">
                  Live Meta Cloud API
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#17181A]">At-Cost Direct</p>
                <pre className="mt-2 overflow-hidden rounded-lg border border-[#E4E7EB] bg-[#F4F5F6] p-2 font-mono text-[9.5px] leading-relaxed text-[#4E535B]">
{`{
  "markup": "0%",
  "billing": "direct_meta"
}`}
                </pre>
              </div>

              <div className="rounded-xl border border-[#F2C313] bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(23,24,26,0.12)]">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-bold tracking-[0.08em] text-[#62666D] uppercase">
                    Cost Guard
                  </p>
                  <span className="text-[9px] font-bold text-[#15803D]">₹0 Platform Fee</span>
                </div>
                <p className="mt-1 text-xs font-bold text-[#17181A] tabular-nums">
                  842 / 1,000 Free Replies
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E4E7EB]">
                  <div className="h-full w-[84%] rounded-full bg-[#FFD426]" />
                </div>
              </div>
            </div>

            {/* Right: Phone Mockup */}
            <div className="mx-auto w-full max-w-[256px] rounded-[28px] border-[3px] border-[#17181A] bg-white p-3 shadow-[0_24px_50px_-20px_rgba(23,24,26,0.28)]">
              <div className="flex items-center justify-between border-b border-[#E4E7EB] pb-2 text-[10px] font-bold text-[#17181A]">
                <span>9:41</span>
                <span>Meta Direct API</span>
                <span className="text-[#15803D]">●</span>
              </div>
              <div className="mt-2.5 space-y-2 text-[10px] leading-snug">
                <div className="rounded-lg border border-[#BBF7D0] bg-[#ECFDF3] p-2 text-[#17181A]">
                  <p className="font-bold text-[#15803D]">CTWA · 72H FREE</p>
                  <p className="mt-0.5">Is the 3BHK flat open Saturday?</p>
                </div>
                <div className="ml-4 rounded-lg border border-[#F2C313] bg-[#FFF5CC] p-2 text-[#17181A]">
                  <p className="font-bold">DESPER · 2S DRAFT</p>
                  <p className="mt-0.5">Yes, 11 AM is free. Shall I book it?</p>
                </div>
                <div className="rounded-lg bg-[#F4F5F6] p-2 text-[#17181A]">
                  <p className="font-semibold">Rohan Kulkarni</p>
                  <p className="mt-0.5">Please reserve Saturday 11 AM.</p>
                </div>
                <div className="ml-3 rounded-lg bg-[#17181A] p-2 text-white">
                  <p className="text-[9px] font-bold text-[#FFD426]">ANANYA · SALES JOINED</p>
                  <p className="mt-0.5">Confirmed! Gate directions queued.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </BlueprintSectionShell>
  );
}

/* ============================================================================
 * BAND 2 — Platform Tabbed Showcase + Attached Obsidian Strip (Image #1)
 * "One platform for every WhatsApp deal."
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

function PlatformTabPreview({ tab }: { tab: PlatformTabId }) {
  if (tab === "playbooks") {
    return (
      <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
        {[
          {
            name: "Real Estate Closer",
            stages: "Enquiry → Site Visit → Offer → Won",
            items: "5 quick replies · 1 draft flow · tags",
            tag: "Ready",
          },
          {
            name: "Coaching Admissions",
            stages: "Lead → Demo Class → Fees → Enrolled",
            items: "Batch timings · counselor SLA alert",
            tag: "Ready",
          },
          {
            name: "Interior & B2B",
            stages: "Brief → Quote → Negotiation → Closed",
            items: "Follow-up templates · sandbox leads",
            tag: "Ready",
          },
        ].map((pb) => (
          <div
            key={pb.name}
            className="flex flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-4 shadow-xs"
          >
            <div>
              <span className="inline-flex rounded-full bg-[#FFF5CC] px-2 py-0.5 text-[10px] font-bold text-[#17181A]">
                {pb.tag}
              </span>
              <h4 className="mt-2.5 font-display text-sm font-bold text-[#17181A]">{pb.name}</h4>
              <p className="mt-1 text-[11px] font-medium text-[#4E535B]">{pb.stages}</p>
              <p className="mt-2 text-[11px] text-[#62666D]">{pb.items}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#17181A]">
              <Check className="size-3.5 text-[#15803D]" aria-hidden="true" />
              Installs in draft mode
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (tab === "multiwaba") {
    return (
      <div className="space-y-2.5 p-5 sm:p-6">
        {[
          { label: "Sales Desk (+91 98XXX XX119)", pool: "842 / 1,000 free", quality: "GREEN", primary: true },
          { label: "Admissions Line (+91 98XXX XX842)", pool: "310 / 1,000 free", quality: "GREEN", primary: false },
          { label: "Agency Client #3 (+91 99XXX XX774)", pool: "194 / 1,000 free", quality: "GREEN", primary: false },
        ].map((num) => (
          <div
            key={num.label}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DADCE0] bg-white px-4 py-3.5 shadow-xs"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#17181A]">{num.label}</span>
                {num.primary ? (
                  <span className="rounded-full bg-[#FFF5CC] px-2 py-0.5 text-[9px] font-bold text-[#17181A]">
                    Primary
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-[11px] text-[#62666D]">
                Explicit `phone_number_id` routing · independent 1,000 free pool
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-mono font-semibold text-[#17181A] tabular-nums">{num.pool}</span>
              <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 font-bold text-[#15803D]">
                {num.quality}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tab === "broadcasts") {
    return (
      <div className="grid gap-4 p-5 sm:grid-cols-[1.1fr_0.9fr] sm:p-6">
        <div className="rounded-xl border border-[#DADCE0] bg-white p-4 shadow-xs">
          <p className="text-xs font-bold text-[#17181A]">Pre-Send Cost Estimator</p>
          <p className="mt-0.5 text-[11px] text-[#62666D]">India Oct-2026 Meta Base Rates (0% Markup)</p>
          <div className="mt-3 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between rounded-lg bg-[#F4F5F6] px-3 py-2">
              <span className="text-[#4E535B]">1,200 Utility templates</span>
              <span className="font-bold text-[#17181A]">₹138.00</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#FEF2F2] px-3 py-2 text-[#DC2626]">
              <span>Skipped opted-out (STOP)</span>
              <span className="font-bold">14 contacts</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#FFF5CC] px-3 py-2 font-bold text-[#17181A]">
              <span>Estimated Total (+18% GST)</span>
              <span>₹162.84</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-4 shadow-xs">
          <div>
            <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
              Resume &amp; Retry Safe
            </span>
            <p className="mt-2 text-xs font-bold text-[#17181A]">
              Chunked server-side delivery
            </p>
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

  // Default: Team Inbox (matches Image #1 closely, typos fixed!)
  return (
    <div className="grid divide-y divide-[#E4E7EB] bg-white md:grid-cols-[210px_1fr_195px] md:divide-x md:divide-y-0">
      {/* Mini Inbox List */}
      <div className="p-3.5">
        <div className="flex items-center justify-between pb-2.5 text-xs font-bold text-[#17181A]">
          <span>Inbox</span>
          <span className="rounded-full bg-[#FFF5CC] px-2 py-0.5 text-[10px]">4 active</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          {[
            { initials: "AR", name: "Aisha Rahman", msg: "Can I move visit to Fri?", time: "6m", active: true },
            { initials: "RK", name: "Rohan Kulkarni", msg: "3BHK brochure received", time: "12m", active: false },
            { initials: "PN", name: "Priya Nair", msg: "See you Friday at 2:30!", time: "18m", active: false },
            { initials: "KT", name: "Kiran Traders", msg: "Quote for 200 seats?", time: "24m", active: false },
          ].map((row) => (
            <div
              key={row.name}
              className={cn(
                "flex items-start gap-2 rounded-lg p-2",
                row.active ? "border border-[#F2C313] bg-[#FFF5CC]/55" : "hover:bg-[#F4F5F6]",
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
                <p className="truncate text-[10px] text-[#62666D]">{row.msg}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Center Chat */}
      <div className="flex flex-col justify-between bg-[#F8F9FA] p-4">
        <div>
          <div className="flex items-center justify-between border-b border-[#E4E7EB] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#17181A] text-[10px] font-bold text-white">
                AR
              </span>
              <div>
                <p className="text-xs font-bold text-[#17181A]">Aisha Rahman · 10:24 AM</p>
                <p className="text-[10px] text-[#62666D]">22h 40m session window open</p>
              </div>
            </div>
          </div>

          <div className="mt-3.5 text-center">
            <span className="inline-flex rounded-full border border-[#DADCE0] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#4E535B]">
              Meta Direct API · 0% Markup
            </span>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="max-w-[82%] rounded-xl rounded-tl-sm border border-[#DADCE0] bg-white px-3 py-2 text-[#17181A]">
              Can I move my booking to Friday?
            </div>
            <div className="ml-auto max-w-[82%] rounded-xl rounded-tr-sm border border-[#F2C313] bg-[#FFF5CC] px-3 py-2 text-[#17181A]">
              <p>Of course! We have 5:30 PM or 8:00 PM free. Which suits you?</p>
              <p className="mt-1 flex items-center justify-end gap-1 text-[9px] text-[#62666D]">
                <span>10:24 AM</span>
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
            Assigned: Maya (Sales)
          </span>
        </div>
      </div>

      {/* Right Deal Panel */}
      <div className="space-y-3.5 p-4 text-xs">
        <div>
          <p className="text-[10px] font-semibold text-[#62666D]">Deal Value</p>
          <p className="mt-0.5 font-display text-xl font-bold text-[#17181A] tabular-nums">
            ₹1,49,999
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-[#62666D]">Stage</p>
          <p className="mt-0.5 font-semibold text-[#17181A]">Negotiation</p>
          <div className="mt-1.5 grid grid-cols-5 gap-1">
            {[0, 1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={cn(
                  "h-1.5 rounded-full",
                  step < 4 ? "bg-[#FFD426]" : "bg-[#E4E7EB]",
                )}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold text-[#62666D]">Custom Fields</p>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-medium text-[#4E535B]">
            <span className="rounded-md border border-[#DADCE0] bg-[#F4F5F6] px-2 py-0.5">
              Site Visit: Friday
            </span>
            <span className="rounded-md border border-[#DADCE0] bg-[#F4F5F6] px-2 py-0.5">
              Source: CTWA Ad
            </span>
            <span className="rounded-md border border-dashed border-[#C7CAD0] px-2 py-0.5 text-[#62666D]">
              + Add Tag
            </span>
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
            Shared team inbox, playbooks, and direct Meta Cloud API messaging with zero markup.
          </p>
        </div>

        {/* 4-Tab Sidebar + Live Right Preview */}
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
 * BAND 3 — Developer First Split + Obsidian Revenue Spotlight (Image #3)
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
  {
    value: "0%",
    title: "Message Markup",
    sub: "Direct-to-Meta billing",
  },
  {
    value: "1,000",
    title: "Free Replies / Mo",
    sub: "Per WhatsApp number",
  },
  {
    value: "₹499",
    title: "Starting Floor",
    sub: "Flat INR · or $9 USD",
  },
  {
    value: "100%",
    title: "Data Portability",
    sub: "1-click cancel & export",
  },
] as const;

export function BlueprintDeveloperAndSpotlight() {
  const [lang, setLang] = useState<SnippetLang>("json");

  return (
    <div id="developers" className="relative scroll-mt-24">
      <BlueprintSectionShell ariaLabel="Developer first Meta Cloud API">
        <div className="grid items-center gap-8 px-5 py-16 sm:px-10 sm:py-20 lg:grid-cols-[0.9fr_1.05fr_0.95fr]">
          {/* Left Copy */}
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

          {/* Center Obsidian Code Card */}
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
            <div className="flex gap-1 border-b border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px]">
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
            <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-[#E4E7EB]">
              <code>{DEV_SNIPPETS[lang]}</code>
            </pre>
          </div>

          {/* Right Live Cost Guard + Handoff Card */}
          <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-5 shadow-[0_14px_34px_-22px_rgba(23,24,26,0.2)]">
            <div className="flex justify-center">
              <span className="rounded-full bg-[#FFD426] px-3 py-1 text-[10px] font-bold text-[#17181A]">
                Cost Guard Active · 842 / 1,000 free
              </span>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div>
                <p className="mb-1 text-[10px] font-semibold text-[#62666D]">Aisha Rahman · 2m</p>
                <div className="rounded-xl rounded-tl-sm border border-[#DADCE0] bg-white px-3 py-2 text-[#17181A]">
                  Can I move my visit to Saturday 11 AM?
                </div>
                <span className="mt-1 inline-flex rounded bg-[#E4E7EB] px-2 py-0.5 text-[9.5px] font-semibold text-[#4E535B]">
                  BYO-AI · Draft ready
                </span>
              </div>

              <div className="text-right">
                <span className="mb-1 inline-flex rounded bg-[#ECFDF3] px-2 py-0.5 text-[9.5px] font-bold text-[#15803D]">
                  Routed to Sales Rep
                </span>
                <div className="ml-auto max-w-[90%] rounded-xl rounded-tr-sm border border-[#F2C313] bg-[#FFF5CC] px-3 py-2 text-left text-[#17181A]">
                  Done — Saturday 11 AM slot is booked!
                </div>
              </div>
            </div>
          </div>
        </div>
      </BlueprintSectionShell>

      <HatchedRule />

      {/* Obsidian Spotlight Banner with Warm Yellow Glow */}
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
