"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  Check,
  CheckCheck,
  Send,
  Sparkles,
  Tag,
} from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { INDUSTRY_SIMULATORS } from "./data";
import { LV2_EASE, LV2_SPRING, TypingDots } from "./motion-primitives";

const DEAL_STAGES = ["Enquiry", "Qualified", "Booked", "Confirmed"] as const;
type ChatPhase = "typing" | "replied" | "synced";

export function DualSimulatorAndAiStrip() {
  const reducedMotion = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [phase, setPhase] = useState<ChatPhase>("synced");
  const [hovered, setHovered] = useState(false);
  const [draft, setDraft] = useState("");
  const [customMsgs, setCustomMsgs] = useState<Record<string, { text: string; read: boolean }[]>>(
    {},
  );
  const [showDraftPreview, setShowDraftPreview] = useState(false);
  const [draftApproved, setDraftApproved] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!inView || reducedMotion) return;

    const tTyping = window.setTimeout(() => setPhase("typing"), 0);
    const tReplied = window.setTimeout(() => setPhase("replied"), 900);
    const tSynced = window.setTimeout(() => setPhase("synced"), 1180);

    return () => {
      window.clearTimeout(tTyping);
      window.clearTimeout(tReplied);
      window.clearTimeout(tSynced);
    };
  }, [selectedIdx, inView, reducedMotion]);

  useEffect(() => {
    if (!inView || hovered || reducedMotion || draft.length > 0) return;
    const id = window.setInterval(() => {
      setSelectedIdx((prev) => (prev + 1) % INDUSTRY_SIMULATORS.length);
    }, 5600);
    return () => window.clearInterval(id);
  }, [inView, hovered, reducedMotion, draft.length]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const active = INDUSTRY_SIMULATORS[selectedIdx];
  const extras = customMsgs[active.id] ?? [];
  const showReply = reducedMotion || phase === "replied" || phase === "synced" || extras.length > 0;
  const showSynced = reducedMotion || phase === "synced" || extras.length > 0;
  const effectiveStageIndex = extras.length > 0 ? 3 : active.stageIndex;

  const sendMessage = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setHovered(true);
    setPhase("synced");
    const key = active.id;
    setCustomMsgs((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []), { text: clean, read: false }],
    }));
    setDraft("");
    const tId = window.setTimeout(() => {
      setCustomMsgs((prev) => ({
        ...prev,
        [key]: (prev[key] ?? []).map((m) => (m.text === clean ? { ...m, read: true } : m)),
      }));
    }, 850);
    timersRef.current.push(tId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = INDUSTRY_SIMULATORS.length;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next !== null) {
      e.preventDefault();
      setSelectedIdx(next);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <>
      {/* Band 4 — Interactive WhatsApp + CRM Dual Simulator */}
      <section
        id="simulator"
        ref={sectionRef}
        aria-label="Interactive WhatsApp and CRM simulator"
        className="lv2-band scroll-mt-24 border-y border-[#DCE0E8] bg-[#F4F5F7]"
      >
        <div
          className="mx-auto max-w-[1280px] px-5 sm:px-8"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-balance text-[#18181B] sm:text-5xl">
                Built for every business that closes on WhatsApp.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#52525B]">
                Choose your industry to test a live reply on the left and watch the customer record
                update automatically on the right.
              </p>
            </div>
            <Link
              href="/solutions"
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-4 text-xs font-medium whitespace-nowrap text-[#18181B] transition-colors hover:bg-[#E6E9EF]/60"
            >
              <span>All 12 solutions</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Horizontal Light Silver segmented selector with scroll fade hint on narrow screens */}
          <div className="relative mt-9">
            <div
              role="tablist"
              aria-label="Choose business industry"
              className="flex gap-1 overflow-x-auto rounded-xl border border-[#DCE0E8] bg-[#E6E9EF]/75 p-1.5 pr-8 lg:pr-1.5"
            >
              {INDUSTRY_SIMULATORS.map((item, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`sim-tab-${item.id}`}
                    type="button"
                    role="tab"
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    aria-controls={`sim-panel-${item.id}`}
                    onClick={() => setSelectedIdx(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={cn(
                      "relative inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none sm:text-[13px]",
                      isSelected ? "font-semibold text-[#18181B]" : "text-[#52525B] hover:text-[#18181B]",
                    )}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="lv2-industry-pill"
                        transition={LV2_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-[#FFFFFF] shadow-[0_1px_3px_rgba(24,24,27,0.08)]"
                      />
                    ) : null}
                    {isSelected ? (
                      <span
                        aria-hidden="true"
                        className="relative z-10 size-1.5 rounded-full bg-[#FACC15]"
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-px right-px w-10 rounded-r-xl bg-gradient-to-l from-[#E6E9EF] to-transparent lg:hidden"
            />
          </div>

          {/* Wide Elevated Light Silver Dual-Panel Showcase */}
          <div className="lv2-bezel mt-5 rounded-[22px] p-2.5 sm:p-3">
            <div className="overflow-hidden rounded-[16px] border border-[#D4D9E2] bg-[#FFFFFF]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  id={`sim-panel-${active.id}`}
                  role="tabpanel"
                  aria-labelledby={`sim-tab-${active.id}`}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: LV2_EASE }}
                  className="grid divide-y divide-[#DCE0E8] lg:grid-cols-[1.05fr_0.95fr] lg:divide-x lg:divide-y-0"
                >
                  {/* Left Panel: Subtle Light Silver dot-grid + metallic radial backdrop behind phone */}
                  <div className="lv2-sim-backdrop flex items-center justify-center p-5 sm:p-8">
                    <div className="w-full max-w-[392px] rounded-[30px] border border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#E6E9EF] p-2 shadow-[0_20px_42px_-22px_rgba(24,24,27,0.2)]">
                      <div className="overflow-hidden rounded-[22px] border border-[#D4D9E2] bg-[#FFFFFF]">
                        {/* Phone Header */}
                        <div className="flex items-center justify-between border-b border-[#DCE0E8] bg-[#FFFFFF] px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#E6E9EF] text-[11px] font-semibold text-[#18181B]">
                              {active.initials}
                            </span>
                            <div>
                              <p className="text-xs font-semibold text-[#18181B]">
                                {active.customer}
                              </p>
                              <p className="text-[10.5px] text-[#5E626A]">
                                {showReply ? `${active.label} · Example chat` : "Team is typing..."}
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-medium text-[#52525B]">
                            <span className="lv2-dot-pulse size-1.5 rounded-full bg-[#FACC15]" />
                            <span>Live</span>
                          </span>
                        </div>

                        {/* Chat Messages */}
                        <div className="min-h-[280px] space-y-2.5 bg-[#F4F5F7]/60 p-4 text-xs leading-relaxed">
                          <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 py-2.5 text-[#18181B]">
                            {active.incoming}
                          </div>

                          <div className="flex min-h-[68px] flex-col items-end justify-start">
                            <AnimatePresence mode="wait" initial={false}>
                              {!showReply ? (
                                <motion.div
                                  key="sim-typing"
                                  initial={{ opacity: 0, y: 4 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -3 }}
                                  transition={{ duration: 0.16, ease: LV2_EASE }}
                                >
                                  <TypingDots label="Teammate is typing" />
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="sim-reply"
                                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.24, ease: LV2_EASE }}
                                  className="max-w-[88%] rounded-2xl rounded-tr-sm border border-[#E6E2D3] bg-[#F8F7F2] px-3.5 py-2.5 text-[#18181B]"
                                >
                                  <p>{active.reply}</p>
                                  <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#5E626A]">
                                    <span>Read</span>
                                    <motion.span
                                      initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={{ duration: 0.2, delay: 0.1, ease: LV2_EASE }}
                                      className="inline-flex"
                                    >
                                      <CheckCheck
                                        className="size-3 text-[#EAB308]"
                                        aria-hidden="true"
                                      />
                                    </motion.span>
                                  </p>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          {/* Compact 3rd confirmation/action card inside phone chat */}
                          <motion.div
                            initial={false}
                            animate={
                              showSynced ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 4 }
                            }
                            transition={{ duration: 0.22, ease: LV2_EASE }}
                            className="rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 py-2.5 shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
                          >
                            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#18181B]">
                              <CalendarCheck
                                className="size-3.5 shrink-0 text-[#EAB308]"
                                aria-hidden="true"
                              />
                              <span>{active.actionCardTitle}</span>
                            </div>
                            <p className="mt-0.5 pl-5.5 text-[10.5px] text-[#5E626A]">
                              {active.actionCardMeta}
                            </p>
                          </motion.div>

                          {extras.map((msg, idx) => (
                            <motion.div
                              key={`${active.id}-extra-${idx}`}
                              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.22, ease: LV2_EASE }}
                              className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#E6E2D3] bg-[#F8F7F2] px-3.5 py-2.5 text-[#18181B]"
                            >
                              <p>{msg.text}</p>
                              <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#5E626A]">
                                <span>{msg.read ? "Read" : "Sent"}</span>
                                {msg.read ? (
                                  <CheckCheck className="size-3 text-[#EAB308]" />
                                ) : (
                                  <Check className="size-3 text-[#5E626A]" />
                                )}
                              </p>
                            </motion.div>
                          ))}
                        </div>

                        {/* Quick-reply chip bar */}
                        <div className="flex flex-wrap gap-1.5 border-t border-[#DCE0E8] bg-[#FFFFFF] px-3 py-2">
                          {active.quickReplies.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => sendMessage(opt)}
                              className="rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-1 text-[10.5px] font-medium text-[#18181B] transition-colors hover:bg-[#E6E9EF]"
                            >
                              + {opt}
                            </button>
                          ))}
                        </div>

                        {/* Try replying input — 44px touch target on mobile */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            sendMessage(draft);
                          }}
                          className="flex items-center gap-2 border-t border-[#DCE0E8] bg-[#FFFFFF] px-3 py-2.5"
                        >
                          <input
                            type="text"
                            value={draft}
                            onFocus={() => setHovered(true)}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="Try replying..."
                            aria-label={`Try replying to ${active.customer}`}
                            className="h-11 flex-1 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-3.5 text-xs text-[#18181B] placeholder:text-[#5E626A] focus:border-[#18181B] focus:bg-[#FFFFFF] focus:outline-none"
                          />
                          <button
                            type="submit"
                            aria-label="Send sample reply"
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.96]"
                          >
                            <Send className="size-3.5" aria-hidden="true" />
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>

                  {/* Right Panel: Live Desper CRM Inspector with staggered 60ms sync updates */}
                  <div className="flex flex-col justify-between p-6 sm:p-8">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[#5E626A]">
                          Live CRM record
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-0.5 text-[11px] font-medium text-[#18181B]">
                          <span className="size-1.5 rounded-full bg-[#FACC15]" />
                          <span>
                            {extras.length > 0 ? "Updated from reply" : active.stageLabel}
                          </span>
                        </span>
                      </div>

                      <div className="mt-5 flex items-center gap-3 border-b border-[#DCE0E8] pb-5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#E6E9EF] text-sm font-semibold text-[#18181B]">
                          {active.initials}
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-xl font-medium tracking-[-0.02em] text-[#18181B]">
                            {active.customer}
                          </h3>
                          <p className="lv2-tabular text-xs text-[#5E626A]">{active.phone}</p>
                        </div>
                      </div>

                      <dl className="mt-5 space-y-3.5 text-sm">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-xs text-[#5E626A]">Source</dt>
                          <dd className="text-right font-medium text-[#18181B]">{active.source}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-xs text-[#5E626A]">Detected intent</dt>
                          <dd className="text-right font-medium text-[#18181B]">{active.intent}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-xs text-[#5E626A]">Sample value</dt>
                          <dd className="lv2-tabular text-right font-semibold text-[#18181B]">
                            {active.dealValue}
                          </dd>
                        </div>
                      </dl>

                      {/* Staggered Tags */}
                      <div className="mt-5 border-t border-[#DCE0E8] pt-5">
                        <p className="flex items-center gap-1.5 text-xs text-[#5E626A]">
                          <Tag className="size-3.5" aria-hidden="true" />
                          <span>Customer tags</span>
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {active.tags.map((tg, i) => (
                            <motion.span
                              key={tg}
                              initial={false}
                              animate={{
                                opacity: showSynced ? 1 : 0.4,
                                y: showSynced ? 0 : 3,
                              }}
                              transition={{
                                duration: 0.2,
                                delay: showSynced && !reducedMotion ? i * 0.06 : 0,
                                ease: LV2_EASE,
                              }}
                              className="rounded-md border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-1 text-xs font-medium text-[#18181B]"
                            >
                              {tg}
                            </motion.span>
                          ))}
                          {extras.length > 0 ? (
                            <span className="relative overflow-hidden rounded-md border border-[#DCE0E8] bg-[#FFFFFF] py-1 pr-2.5 pl-3 text-xs font-medium text-[#18181B]">
                              <span
                                aria-hidden="true"
                                className="absolute inset-y-0 left-0 w-[2px] bg-[#FACC15]"
                              />
                              Replied
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {/* Scheduled reminder */}
                      <motion.div
                        initial={false}
                        animate={{
                          opacity: showSynced ? 1 : 0.45,
                          y: showSynced ? 0 : 3,
                        }}
                        transition={{
                          duration: 0.22,
                          delay: showSynced && !reducedMotion ? 0.12 : 0,
                          ease: LV2_EASE,
                        }}
                        className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#DCE0E8] bg-[#F4F5F7] p-3.5 text-xs text-[#18181B]"
                      >
                        <Bell className="mt-0.5 size-4 shrink-0 text-[#52525B]" aria-hidden="true" />
                        <div>
                          <p className="font-medium">Scheduled reminder</p>
                          <p className="mt-0.5 text-[#52525B]">{active.reminder}</p>
                        </div>
                      </motion.div>

                      {/* Deal progress bar */}
                      <div className="mt-5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5E626A]">Deal progress</span>
                          <span className="font-medium text-[#18181B]">
                            {DEAL_STAGES[effectiveStageIndex]}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-4 gap-1.5">
                          {DEAL_STAGES.map((st, idx) => (
                            <div key={st} className="space-y-1">
                              <motion.div
                                initial={false}
                                animate={{
                                  backgroundColor:
                                    showSynced && idx <= effectiveStageIndex
                                      ? "#FACC15"
                                      : "#E6E9EF",
                                }}
                                transition={{
                                  duration: 0.2,
                                  delay: showSynced && !reducedMotion ? idx * 0.06 : 0,
                                  ease: LV2_EASE,
                                }}
                                className="h-1.5 rounded-full"
                              />
                              <span className="block text-[10px] text-[#5E626A]">{st}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#DCE0E8] pt-5">
                      <span className="text-xs text-[#5E626A]">Fictional example data</span>
                      <Link
                        href={`/solutions/${active.solutionSlug}`}
                        className="lv2-link inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B]"
                      >
                        <span>Explore {active.label}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5 — Optional AI Draft Strip (Compact Silver Architectural Callout) */}
      <section aria-label="Optional draft replies" className="lv2-silver-band border-b border-[#DCE0E8]">
        <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B]">
                <Sparkles className="size-3.5 text-[#18181B]" aria-hidden="true" />
                <span>Optional on Growth plans · Human reviews before sending</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.03em] text-[#18181B]">
                Draft faster replies, keep every final send in human hands.
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowDraftPreview((v) => !v);
                setDraftApproved(false);
              }}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-4 text-xs font-semibold whitespace-nowrap text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.05)] transition-colors hover:bg-[#F4F5F7]"
            >
              <span>{showDraftPreview ? "Hide draft example" : "Preview draft reply"}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showDraftPreview ? (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: LV2_EASE }}
                className="overflow-hidden"
              >
                <div className="mt-6 grid items-center gap-4 rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] p-4 sm:p-5 lg:grid-cols-[1fr_1.2fr_auto]">
                  <div className="text-xs">
                    <p className="font-medium text-[#5E626A]">Customer message</p>
                    <p className="mt-1 text-[#18181B]">
                      &ldquo;Are you open on Saturday for a dental visit?&rdquo;
                    </p>
                  </div>
                  <div className="relative overflow-hidden rounded-lg border border-[#DCE0E8] bg-[#F4F5F7]/70 p-3 pl-4 text-xs">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                    />
                    <p className="font-medium text-[#5E626A]">
                      {draftApproved
                        ? "Approved by Vikram · Ready"
                        : "Suggested draft · Review first"}
                    </p>
                    <p className="mt-1 text-[#18181B]">
                      &ldquo;Yes, Saturday hours are 9:30 AM to 6:30 PM. Would you like our open
                      slots?&rdquo;
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDraftApproved(true)}
                    disabled={draftApproved}
                    className={cn(
                      "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap transition-colors",
                      draftApproved
                        ? "border border-[#DCE0E8] bg-[#F4F5F7] text-[#52525B]"
                        : "bg-[#FACC15] text-[#18181B] hover:bg-[#EAB308]",
                    )}
                  >
                    {draftApproved ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>Marked approved</span>
                      </>
                    ) : (
                      <span>Approve draft</span>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
