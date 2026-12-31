"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCheck,
  Clock,
  Tag,
  UserCheck,
} from "lucide-react";

import { useLandingSession } from "@/hooks/use-landing-session";
import { resolveLandingAuthCta } from "@/lib/landing/helpers";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { HERO_STREAM_CARDS, PROOF_RAIL_ITEMS } from "./data";
import { LV2_EASE, LV2_SPRING, TypingDots } from "./motion-primitives";

/** Sequence phase for each hero scenario: typing -> replied -> synced */
type StreamPhase = "typing" | "replied" | "synced";

export function HeroAndProof() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const authCta = resolveLandingAuthCta(isAuthenticated);

  const [activeIdx, setActiveIdx] = useState(0);
  const [phase, setPhase] = useState<StreamPhase>("synced");
  const [hovered, setHovered] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.25 });

  useEffect(() => {
    if (!inView || hovered || reducedMotion) return;

    const tTyping = window.setTimeout(() => setPhase("typing"), 0);
    const tReplied = window.setTimeout(() => setPhase("replied"), 900);
    const tSynced = window.setTimeout(() => setPhase("synced"), 1180);
    const tNext = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_STREAM_CARDS.length);
    }, 4600);

    return () => {
      window.clearTimeout(tTyping);
      window.clearTimeout(tReplied);
      window.clearTimeout(tSynced);
      window.clearTimeout(tNext);
    };
  }, [activeIdx, inView, hovered, reducedMotion]);

  const active = HERO_STREAM_CARDS[activeIdx];
  const showReply = reducedMotion || phase === "replied" || phase === "synced";
  const showSynced = reducedMotion || phase === "synced";

  const handleSelectCard = (idx: number) => {
    setActiveIdx(idx);
    setPhase("synced");
  };

  return (
    <>
      {/* Band 1 — Asymmetric Split Hero (White Canvas + Subtle Silver Architectural Grid) */}
      <section
        id="platform"
        aria-label="Desper overview"
        className="relative scroll-mt-24 overflow-x-clip bg-[#FFFFFF] py-14 sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="lv2-hero-grid pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10">
            {/* Left column: Crisp 2-line display headline + actions (instant SSR first paint) */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#EBEEF4] px-3 py-1 text-xs font-medium text-[#52525B] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <span
                  aria-hidden="true"
                  className="lv2-dot-pulse size-1.5 rounded-full bg-[#FACC15]"
                />
                <span>Official WhatsApp Business Workspace</span>
              </div>

              <h1 className="mt-6 font-display text-[clamp(2.25rem,3.65vw,3.45rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[#18181B]">
                More conversations.
                <br />
                More customers.
              </h1>

              <p className="mt-5 max-w-[460px] text-base leading-relaxed text-[#52525B]">
                Manage every WhatsApp enquiry, book appointments, and track sales from one calm
                workspace—with 0% markup on Meta messages.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={authCta.primaryHref}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FACC15] px-5 text-sm font-semibold text-[#18181B] transition-[background-color,transform] duration-150 hover:bg-[#EAB308] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                >
                  <span>{isAuthenticated ? "Open dashboard" : "Start 14-day free trial"}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex h-11 items-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF]/65 px-5 text-sm font-medium text-[#18181B] transition-[background-color,transform] duration-150 hover:bg-[#E6E9EF] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                >
                  Explore live tour
                </Link>
              </div>

              <p className="mt-5 text-xs text-[#5E626A]">
                No credit card · 0% extra message fee · 5-min setup
              </p>
            </div>

            {/* Right column: Elevated Light Silver Live Workspace Stream */}
            <div
              ref={stageRef}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              <div className="lv2-bezel rounded-[20px] p-2.5">
                <div className="overflow-hidden rounded-[14px] border border-[#D4D9E2] bg-[#FFFFFF]">
                  {/* Workspace top bar */}
                  <div className="flex items-center justify-between gap-2 border-b border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#EBEEF4] px-3.5 py-2.5 sm:px-4">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                        <span className="size-2 rounded-full bg-[#D4D9E2]" />
                        <span className="size-2 rounded-full bg-[#D4D9E2]" />
                        <span className="size-2 rounded-full bg-[#D4D9E2]" />
                      </span>
                      <span className="truncate text-xs font-medium whitespace-nowrap text-[#18181B]">
                        Workspace preview
                      </span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#52525B]">
                      <span
                        aria-hidden="true"
                        className="lv2-dot-pulse size-1.5 rounded-full bg-[#FACC15]"
                      />
                      <span>Sample</span>
                    </span>
                  </div>

                  {/* Multi-card queue + active living chat stream */}
                  <div className="grid divide-y divide-[#DCE0E8] md:grid-cols-[242px_1fr] md:divide-x md:divide-y-0">
                    {/* Queue cards */}
                    <div className="bg-[#F4F5F7]/75 p-3">
                      <p className="px-2 pb-2 text-[11px] font-medium text-[#5E626A]">
                        Incoming enquiries
                      </p>
                      <div className="space-y-1.5">
                        {HERO_STREAM_CARDS.map((card, idx) => {
                          const isSelected = idx === activeIdx;
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => handleSelectCard(idx)}
                              className={cn(
                                "relative w-full overflow-hidden rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                                isSelected
                                  ? "border-[#DCE0E8] bg-[#FFFFFF] shadow-[0_2px_8px_-4px_rgba(24,24,27,0.08)]"
                                  : "border-transparent hover:bg-[#FFFFFF]/75",
                              )}
                            >
                              {isSelected ? (
                                <motion.span
                                  layoutId="lv2-hero-card-bar"
                                  transition={LV2_SPRING}
                                  aria-hidden="true"
                                  className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                                />
                              ) : null}
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-xs font-semibold text-[#18181B]">
                                  {card.customer}
                                </span>
                                <span className="lv2-tabular shrink-0 text-[10.5px] text-[#5E626A]">
                                  {card.time}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[11.5px] text-[#52525B]">
                                {card.topic}
                              </p>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className="lv2-tabular inline-flex items-center gap-1 rounded-md border border-[#DCE0E8] bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-medium text-[#18181B]">
                                  {isSelected ? (
                                    <span
                                      aria-hidden="true"
                                      className="size-1.5 rounded-full bg-[#FACC15]"
                                    />
                                  ) : null}
                                  <span>{card.statusLabel}</span>
                                </span>
                                <span className="text-[10px] text-[#5E626A]">
                                  {card.assignee}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active thread + inline booking confirmation + staggered CRM footer */}
                    <div className="flex min-h-[372px] flex-col justify-between bg-[#FFFFFF]">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={active.id}
                          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          transition={{ duration: 0.24, ease: LV2_EASE }}
                          className="flex flex-1 flex-col justify-between"
                        >
                          {/* Thread header */}
                          <div className="flex items-center justify-between gap-3 border-b border-[#DCE0E8] px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#E6E9EF] text-[11px] font-semibold text-[#18181B]">
                                {active.initials}
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-[#18181B]">
                                  {active.customer}
                                </p>
                                <p className="text-[11px] text-[#5E626A]">{active.topic}</p>
                              </div>
                            </div>
                            <span className="lv2-tabular inline-flex items-center gap-1 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#18181B]">
                              <Clock className="size-3 text-[#52525B]" aria-hidden="true" />
                              <span>{active.replySpeed}</span>
                            </span>
                          </div>

                          {/* Rich conversation body */}
                          <div className="flex flex-1 flex-col justify-center gap-2.5 bg-[#F4F5F7]/55 p-4 text-xs leading-relaxed">
                            <div className="flex justify-center">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#FFFFFF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#5E626A]">
                                <span
                                  aria-hidden="true"
                                  className="size-1.5 rounded-full bg-[#FACC15]"
                                />
                                <span>{active.sourceLabel}</span>
                              </span>
                            </div>

                            {/* Incoming customer message */}
                            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 py-2.5 text-[#18181B]">
                              <p>{active.incoming}</p>
                              <p className="lv2-tabular mt-1 text-[10px] text-[#5E626A]">
                                {active.time}
                              </p>
                            </div>

                            <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-[#5E626A]">
                              <UserCheck className="size-3" aria-hidden="true" />
                              <span>Assigned automatically to {active.assignee}</span>
                            </div>

                            {/* Live 3-dot typing indicator -> soft warm-silver reply bubble */}
                            <div className="flex min-h-[70px] flex-col items-end justify-start">
                              <AnimatePresence mode="wait" initial={false}>
                                {!showReply ? (
                                  <motion.div
                                    key="typing"
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -3 }}
                                    transition={{ duration: 0.16, ease: LV2_EASE }}
                                  >
                                    <TypingDots label={`${active.assignee} is typing`} />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="reply"
                                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.24, ease: LV2_EASE }}
                                    className="max-w-[88%] rounded-2xl rounded-tr-sm border border-[#E6E2D3] bg-[#F8F7F2] px-3.5 py-2.5 text-[#18181B]"
                                  >
                                    <p>{active.reply}</p>
                                    <p className="lv2-tabular mt-1 flex items-center justify-end gap-1 text-[10px] text-[#5E626A]">
                                      <span>{active.assignee} · Read</span>
                                      <motion.span
                                        initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.2, delay: 0.1, ease: LV2_EASE }}
                                        className="inline-flex"
                                      >
                                        <CheckCheck
                                          className="size-3.5 text-[#EAB308]"
                                          aria-hidden="true"
                                        />
                                      </motion.span>
                                    </p>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>

                            {/* Compact inline confirmation chip */}
                            <motion.div
                              initial={false}
                              animate={
                                showSynced
                                  ? { opacity: 1, y: 0 }
                                  : { opacity: 0.35, y: 4 }
                              }
                              transition={{ duration: 0.22, ease: LV2_EASE }}
                              className="flex justify-center pt-0.5"
                            >
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-medium text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
                                <CalendarCheck
                                  className="size-3.5 text-[#EAB308]"
                                  aria-hidden="true"
                                />
                                <span>{active.confirmationChip}</span>
                              </span>
                            </motion.div>
                          </div>

                          {/* Staggered bottom CRM sync strip */}
                          <div className="grid grid-cols-2 items-center gap-3 border-t border-[#DCE0E8] bg-[#FFFFFF] px-4 py-3 text-[11px]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Tag className="size-3 shrink-0 text-[#5E626A]" aria-hidden="true" />
                              {active.tags.map((tg, i) => (
                                <motion.span
                                  key={tg}
                                  initial={false}
                                  animate={{ opacity: showSynced ? 1 : 0.4 }}
                                  transition={{
                                    duration: 0.2,
                                    delay: showSynced && !reducedMotion ? i * 0.06 : 0,
                                  }}
                                  className="rounded border border-[#DCE0E8] bg-[#F4F5F7] px-1.5 py-0.5 font-medium text-[#18181B]"
                                >
                                  {tg}
                                </motion.span>
                              ))}
                            </div>
                            <motion.div
                              initial={false}
                              animate={{ opacity: showSynced ? 1 : 0.45 }}
                              transition={{
                                duration: 0.22,
                                delay: showSynced && !reducedMotion ? 0.12 : 0,
                              }}
                              className="text-right"
                            >
                              <span className="lv2-tabular block text-xs font-semibold text-[#18181B]">
                                {active.value}
                              </span>
                              <div className="mt-1 ml-auto flex max-w-[110px] gap-1">
                                {[0, 1, 2, 3].map((seg) => (
                                  <motion.span
                                    key={seg}
                                    initial={false}
                                    animate={{
                                      backgroundColor:
                                        showSynced && seg < active.stageStep
                                          ? "#FACC15"
                                          : "#E6E9EF",
                                    }}
                                    transition={{
                                      duration: 0.2,
                                      delay: showSynced && !reducedMotion ? seg * 0.05 : 0,
                                    }}
                                    className="h-1 flex-1 rounded-full"
                                  />
                                ))}
                              </div>
                            </motion.div>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 — Architectural Proof Rail (2x2 on phone/tablet, 4x1 on 1024px+ desktop) */}
      <section
        aria-label="Key pricing and billing facts"
        className="border-y border-[#DCE0E8] bg-[#F4F5F7]"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {PROOF_RAIL_ITEMS.map((item, idx) => (
              <div
                key={item.value}
                className={cn(
                  "py-6 sm:py-8",
                  idx % 2 === 1 ? "border-l border-[#DCE0E8] pl-5 sm:pl-8 lg:px-8" : "pr-5 sm:pr-8 lg:px-8",
                  idx >= 2 && "border-t border-[#DCE0E8] lg:border-t-0",
                  idx === 2 && "lg:border-l lg:border-[#DCE0E8]",
                  idx === 0 && "lg:pl-0",
                  idx === PROOF_RAIL_ITEMS.length - 1 && "lg:pr-0",
                )}
              >
                <p className="lv2-tabular font-display text-2xl font-medium tracking-[-0.03em] text-[#18181B] sm:text-[28px]">
                  {item.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#18181B]">{item.label}</p>
                <p className="mt-0.5 text-xs text-[#5E626A]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
