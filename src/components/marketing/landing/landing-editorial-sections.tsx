"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Users,
} from "lucide-react";

import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* ============================================================================
 * SECTION 4 — Asymmetric Product Capabilities Showcase
 * Editorial 12-col bento (7/5, 5/7, wide strip) — calm light surfaces.
 * ========================================================================== */

export function LandingCapabilitiesBento() {
  return (
    <section
      id="capabilities"
      aria-label="Product capabilities"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#F4F5F7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
            Everything in one place
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
            Built for how small teams actually sell on WhatsApp.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* 7 cols: Shared team inbox */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 sm:p-8 lg:col-span-7">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#17181A]">
                <Users className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                One shared inbox instead of passing one phone around.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#62666D]">
                Every teammate signs in from their own laptop or phone, assigns chats cleanly, and
                keeps private internal notes right beside the customer conversation.
              </p>
            </div>

            <div className="mt-7 space-y-2 rounded-xl border border-[#DDE0E4] bg-[#F4F5F7] p-4">
              {[
                { name: "Rohan Kulkarni", note: "Assigned to Ananya · 3BHK walkthrough", tag: "Active" },
                { name: "Kavita Sharma", note: "Internal note: Prefers afternoon callback", tag: "Follow-up" },
                { name: "Kiran Traders", note: "Assigned to Priya · Quote sent", tag: "Proposal" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#DDE0E4] bg-white px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#17181A]">{row.name}</p>
                    <p className="truncate text-[11px] text-[#62666D]">{row.note}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#F4F5F7] px-2 py-0.5 text-[10.5px] font-medium text-[#17181A]">
                    {row.tag}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* 5 cols: Hospital & Clinic Appointments */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#E5E7EB] text-[#17181A]">
                <CalendarDays className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Book patient and client appointments cleanly.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
                Share a self-service booking link from WhatsApp with doctor schedules, slot limits
                that prevent double-booking, and automated reminders.
              </p>
            </div>

            <div className="mt-7 rounded-xl border border-[#DDE0E4] bg-[#FCFCFD] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#17181A]">Dr. Asha Verma · Dental</span>
                <span className="font-mono text-[10.5px] text-[#62666D]">APT-4K9M</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-medium">
                <span className="rounded-lg border border-[#DDE0E4] bg-white py-2 text-[#62666D] line-through">
                  10:00 AM
                </span>
                <span className="rounded-lg border border-[#FFD426] bg-[#FFF4C2] py-2 font-semibold text-[#17181A]">
                  10:30 AM
                </span>
                <span className="rounded-lg border border-[#DDE0E4] bg-white py-2 text-[#17181A]">
                  11:00 AM
                </span>
              </div>
              <p className="mt-3 text-[11px] text-[#62666D]">
                Reminder scheduled before visit · Easy cancellation anytime
              </p>
            </div>
          </article>

          {/* 5 cols: Automatic follow-ups */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#E5E7EB] text-[#17181A]">
                <Bell className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Never forget a warm lead.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
                Set instant welcome replies, gentle follow-up reminders, and alerts whenever an
                enquiry sits waiting without an answer.
              </p>
            </div>

            <div className="mt-7 space-y-2.5 text-xs">
              {[
                { time: "Right away", label: "Send welcome reply with quick choices" },
                { time: "After 30 min", label: "Alert team if no one has replied yet" },
                { time: "Before visit", label: "Remind customer about tomorrow's slot" },
              ].map((step) => (
                <div
                  key={step.time}
                  className="flex items-center gap-3 rounded-lg border border-[#DDE0E4] bg-[#F4F5F7] px-3.5 py-2.5"
                >
                  <span className="w-20 shrink-0 text-[10.5px] font-semibold text-[#17181A]">
                    {step.time}
                  </span>
                  <span className="text-[#62666D]">{step.label}</span>
                </div>
              ))}
            </div>
          </article>

          {/* 7 cols: Sales board */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 sm:p-8 lg:col-span-7">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#17181A]">
                <MessageSquare className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Keep every opportunity visible beside the chat.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#62666D]">
                Move customers through clear stages from new enquiry to booked visit or completed
                sale so nothing gets buried in old messages.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                { stage: "New enquiry", count: 4, item: "2BHK Garden Wing", value: "₹78,00,000" },
                { stage: "Visit booked", count: 3, item: "Whitefield 3BHK", value: "₹1,45,00,000" },
                { stage: "Confirmed", count: 2, item: "Office Chairs (50)", value: "₹3,25,000" },
              ].map((col, idx) => (
                <div
                  key={col.stage}
                  className={cn(
                    "rounded-xl border p-3.5 text-xs",
                    idx === 1
                      ? "border-[#FFD426] bg-[#FFF4C2]/50"
                      : "border-[#DDE0E4] bg-[#F4F5F7]",
                  )}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#62666D]">
                    <span>{col.stage}</span>
                    <span>{col.count}</span>
                  </div>
                  <div className="mt-2.5 rounded-lg border border-[#DDE0E4] bg-white p-2.5">
                    <p className="font-semibold text-[#17181A]">{col.item}</p>
                    <p className="mt-0.5 text-[11px] text-[#62666D] tabular-nums">{col.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Full-width quiet horizontal band: Optional smart replies */}
          <article className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#DDE0E4] bg-[#FCFCFD] p-6 sm:p-8 lg:col-span-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#62666D]">
                <Sparkles className="size-3.5 text-[#17181A]" aria-hidden="true" />
                <span>Optional on Growth plans and above</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Draft faster replies, keep people in control.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
                Turn on our optional smart assistant to suggest polite answers for common questions
                about prices, timings, or addresses—your team reviews before sending, and takes over
                instantly whenever needed.
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#DDE0E4] bg-white px-5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F4F5F7]"
            >
              <span>See it in action</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * SECTION 5 — Interactive Customer Communication Demonstration
 * Distinct side-by-side split: scenario picker + live phone chat preview.
 * ========================================================================== */

interface CommScenario {
  id: string;
  label: string;
  summary: string;
  customer: string;
  initials: string;
  incoming: string;
  autoReply: string;
  outcome: string;
  quickOptions: readonly string[];
}

const COMM_SCENARIOS: readonly CommScenario[] = [
  {
    id: "clinic",
    label: "Hospital appointment",
    summary: "A patient asks for an evening doctor slot. Reception confirms in one clear message and sets a reminder.",
    customer: "Suresh Iyer",
    initials: "SI",
    incoming: "Hi, is Dr. Asha free for a dental checkup tomorrow morning?",
    autoReply: "Yes Suresh! Tomorrow 10:30 AM is open. Your slot is reserved under APT-7M2Q. Please arrive 10 minutes early.",
    outcome: "Appointment saved · Reminder queued",
    quickOptions: ["Move to 11:00 AM instead?", "Directions shared!"],
  },
  {
    id: "realestate",
    label: "Property visit",
    summary: "A buyer messages from an ad. Desper routes it to the right specialist and saves their home preferences.",
    customer: "Aarav Mehta",
    initials: "AM",
    incoming: "Saw your 3BHK listing. Can we visit this Saturday morning?",
    autoReply: "Welcome Aarav! Saturday 11 AM works well. Ananya from our team will host your visit and share the map pin.",
    outcome: "Lead qualified · Visit booked",
    quickOptions: ["Floor plan PDF sent.", "Afternoon 4 PM is also open."],
  },
  {
    id: "coaching",
    label: "Coaching admission",
    summary: "A parent asks about evening batch fees. Counsellors reply cleanly with timings and reserve a free demo seat.",
    customer: "Meera Krishnan",
    initials: "MK",
    incoming: "Please share evening NEET batch timings and demo class details.",
    autoReply: "Evening batches run 6–8 PM Mon–Fri. I have saved a free demo seat this Wednesday at 6 PM.",
    outcome: "Demo seat reserved · Follow-up ready",
    quickOptions: ["Fee brochure sent.", "Call booked for 5 PM."],
  },
];

export function LandingCommunicationDemo() {
  const reducedMotion = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [draft, setDraft] = useState("");
  const [extraSent, setExtraSent] = useState<Record<string, string[]>>({});

  const active = COMM_SCENARIOS[selectedIdx];
  const sentList = extraSent[active.id] ?? [];

  const sendText = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setExtraSent((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), clean],
    }));
    setDraft("");
  };

  return (
    <section
      id="live-demo"
      aria-label="Customer communication demonstration"
      className="scroll-mt-24 bg-[#FCFCFD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: Scenario list & plain-English explanation */}
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Interactive demonstration
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Clear replies that keep customers coming back.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#62666D]">
              Choose a business example below to see how messages flow—or type your own reply inside
              the preview phone.
            </p>

            <div className="mt-8 space-y-2.5">
              {COMM_SCENARIOS.map((sc, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left transition-colors",
                      isSelected
                        ? "border-[#FFD426] bg-[#FFF4C2]/60"
                        : "border-[#DDE0E4] bg-white hover:bg-[#F4F5F7]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#17181A]">{sc.label}</span>
                      {isSelected ? (
                        <span className="rounded bg-[#FFD426] px-2 py-0.5 text-[10px] font-bold text-[#17181A]">
                          Viewing
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#62666D]">{sc.summary}</p>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-[#62666D]">
              Example conversations using fictional details. No real messages are sent.
            </p>
          </div>

          {/* Right: Tactile clean silver phone preview */}
          <div className="mx-auto w-full max-w-[360px] rounded-[36px] border-[6px] border-[#E5E7EB] bg-white p-2 shadow-[0_28px_60px_-32px_rgba(23,24,26,0.25)]">
            <div className="overflow-hidden rounded-[26px] border border-[#DDE0E4] bg-[#F4F5F7]">
              <div className="flex items-center justify-between border-b border-[#DDE0E4] bg-white px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#E5E7EB] text-xs font-bold text-[#17181A]">
                    {active.initials}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#17181A]">{active.customer}</p>
                    <p className="text-[10.5px] text-[#62666D]">WhatsApp chat preview</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#FFF4C2] px-2 py-0.5 text-[9.5px] font-semibold text-[#17181A]">
                  Demo
                </span>
              </div>

              <div className="min-h-[290px] space-y-2.5 p-4 text-xs leading-relaxed">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2.5"
                  >
                    <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#DDE0E4] bg-white px-3.5 py-2.5 text-[#17181A]">
                      {active.incoming}
                    </div>
                    <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#FFD426] bg-[#FFF4C2] px-3.5 py-2.5 text-[#17181A]">
                      <p>{active.autoReply}</p>
                      <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] text-[#62666D]">
                        <span>Desper reply</span>
                        <CheckCheck className="size-3 text-[#17181A]" aria-hidden="true" />
                      </p>
                    </div>
                    {sentList.map((text, idx) => (
                      <div
                        key={`${active.id}-${idx}`}
                        className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#17181A] px-3.5 py-2.5 text-white"
                      >
                        {text}
                      </div>
                    ))}
                    <p className="pt-1 text-center text-[10.5px] font-medium text-[#62666D]">
                      {active.outcome}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Quick reply suggestions */}
              <div className="flex flex-wrap gap-1.5 border-t border-[#DDE0E4] bg-white/75 px-3 py-2">
                {active.quickOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => sendText(opt)}
                    className="rounded-full border border-[#DDE0E4] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#17181A] hover:bg-[#FFF4C2]"
                  >
                    + {opt}
                  </button>
                ))}
              </div>

              {/* Working message input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendText(draft);
                }}
                className="flex items-center gap-1.5 border-t border-[#DDE0E4] bg-white px-3 py-2.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a reply..."
                  aria-label={`Write a reply to ${active.customer}`}
                  className="h-9 flex-1 rounded-full border border-[#DDE0E4] bg-[#FCFCFD] px-3 text-xs text-[#17181A] focus:border-[#17181A] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send example reply"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FFD426] text-[#17181A] hover:bg-[#F2C313]"
                >
                  <Send className="size-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * SECTION 6 — Horizontal Animated Customer Journey
 * Distinct horizontal timeline stepper (pause/play/replay + viewport aware).
 * ========================================================================== */

const JOURNEY_STEPS = [
  {
    n: 1,
    short: "Message arrives",
    title: "A customer sends a WhatsApp message.",
    detail: "Whether they click an ad, scan a clinic link, or message your number directly, it lands cleanly in one shared inbox.",
    example: '"Hi, is Saturday morning open for a visit?"',
    note: "Zero missed personal phones",
  },
  {
    n: 2,
    short: "Teammate assigned",
    title: "The right person picks it up quickly.",
    detail: "Chats are assigned clearly so teammates never answer the same customer twice or leave an enquiry waiting.",
    example: "Assigned to Ananya · Private note added",
    note: "Clear team ownership",
  },
  {
    n: 3,
    short: "Info organized",
    title: "Customer details stay beside the chat.",
    detail: "Save preferences, tags, visit dates, and earlier conversations together so nobody has to repeat themselves.",
    example: "Saved: 3BHK · Whitefield · Saturday AM",
    note: "Tidy customer memory",
  },
  {
    n: 4,
    short: "Follow-up set",
    title: "Reminders keep things moving on time.",
    detail: "Prepare appointment confirmations, directions, or gentle follow-ups before a warm lead cools off.",
    example: "Reminder queued: Friday 6 PM directions",
    note: "Automatic follow-up care",
  },
  {
    n: 5,
    short: "Sale completed",
    title: "Track the deal right through to won.",
    detail: "Move the enquiry across your sales board and keep the full relationship history ready for repeat business.",
    example: "Stage updated: Visit booked → Won",
    note: "Simple revenue clarity",
  },
] as const;

export function LandingJourneyTimeline() {
  const reducedMotion = useReducedMotion();
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView || reducedMotion) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % JOURNEY_STEPS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [playing, inView, reducedMotion]);

  const active = JOURNEY_STEPS[stepIdx];
  const progress = ((stepIdx + 1) / JOURNEY_STEPS.length) * 100;

  return (
    <section
      id="how-it-works"
      ref={ref}
      aria-label="Customer journey from first message to completed sale"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#F4F5F7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              How it works
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              From first message to completed sale.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause customer journey" : "Play customer journey"}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-3.5 text-xs font-semibold text-[#17181A] hover:bg-[#E5E7EB]/60"
            >
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStepIdx(0);
                setPlaying(true);
              }}
              aria-label="Replay customer journey"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-[#DDE0E4] bg-white text-[#17181A] hover:bg-[#E5E7EB]/60"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Horizontal 5-step timeline rail */}
        <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {JOURNEY_STEPS.map((st, idx) => {
            const isCurrent = idx === stepIdx;
            const isDone = idx < stepIdx;
            return (
              <button
                key={st.n}
                type="button"
                onClick={() => {
                  setStepIdx(idx);
                  setPlaying(false);
                }}
                className={cn(
                  "flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors",
                  isCurrent
                    ? "border-[#FFD426] bg-[#FFF4C2]"
                    : "border-[#DDE0E4] bg-white hover:bg-[#FCFCFD]",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-full text-[11px] font-bold",
                    isCurrent
                      ? "bg-[#17181A] text-[#FFD426]"
                      : isDone
                        ? "bg-[#FFD426] text-[#17181A]"
                        : "bg-[#E5E7EB] text-[#62666D]",
                  )}
                >
                  {isDone ? <Check className="size-3" /> : st.n}
                </span>
                <span className="mt-2.5 text-xs font-semibold text-[#17181A]">{st.short}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#E5E7EB]">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: reducedMotion ? 0 : 0.35, ease: EASING.emphasizedOut }}
            className="h-full rounded-full bg-[#FFD426]"
          />
        </div>

        {/* Wide Focused Stage Card */}
        <div className="mt-6 rounded-2xl border border-[#DDE0E4] bg-white p-7 sm:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.n}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASING.emphasizedOut }}
              className="grid items-center gap-6 md:grid-cols-[1.25fr_0.75fr]"
            >
              <div>
                <p className="text-xs font-semibold text-[#62666D]">Step {active.n} of 5</p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A] sm:text-3xl">
                  {active.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#62666D] sm:text-base">
                  {active.detail}
                </p>
              </div>
              <div className="rounded-xl border border-[#DDE0E4] bg-[#F4F5F7] p-5">
                <p className="text-[11px] font-semibold tracking-wide text-[#62666D] uppercase">
                  Example moment
                </p>
                <p className="mt-2 text-sm font-semibold text-[#17181A]">{active.example}</p>
                <p className="mt-3 inline-flex rounded-full bg-[#FFF4C2] px-2.5 py-0.5 text-[11px] font-semibold text-[#17181A]">
                  {active.note}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * SECTION 8 — Transparent Messaging Cost Explanation
 * Calm light silver band explaining Desper fee vs direct Meta charges.
 * ========================================================================== */

export function LandingMessagingCosts() {
  const [monthlyReplies, setMonthlyReplies] = useState(1400);
  const freeIncluded = Math.min(monthlyReplies, 1000);
  const billableReplies = Math.max(0, monthlyReplies - 1000);
  const approxMetaInr = Math.round(billableReplies * 0.115 * 1.18);

  return (
    <section
      id="messaging-costs"
      aria-label="Transparent WhatsApp messaging costs"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#E5E7EB]/60 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Transparent messaging costs
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Know exactly what goes to Desper and what goes to Meta.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#62666D]">
              Many platforms add extra fees on every WhatsApp message. With Desper, your workspace
              subscription and your WhatsApp message bill stay completely separate—with zero markup
              added by us.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DDE0E4] bg-white p-5">
                <p className="text-xs font-semibold text-[#62666D]">Paid to Desper</p>
                <p className="mt-1.5 font-display text-xl font-bold text-[#17181A]">
                  Flat monthly plan
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#62666D]">
                  Covers your shared inbox, customer records, appointments, sales board, and
                  follow-up reminders. Excludes applicable taxes.
                </p>
              </div>
              <div className="rounded-xl border border-[#FFD426] bg-[#FFF4C2]/65 p-5">
                <p className="text-xs font-semibold text-[#17181A]">Paid directly to Meta</p>
                <p className="mt-1.5 font-display text-xl font-bold text-[#17181A]">
                  Official rates · 0% markup
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#17181A]/80">
                  Under Meta&apos;s October 2026 rules, each number receives 1,000 free monthly
                  service replies. Extra replies and templates bill directly to your Meta account.
                </p>
              </div>
            </div>
          </div>

          {/* Simple interactive reply estimator */}
          <div className="rounded-2xl border border-[#DDE0E4] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#17181A]">
                See how the 1,000 free replies work
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#62666D]">
              Slide to estimate monthly customer-care replies on one WhatsApp number.
            </p>

            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#17181A]">
                <span>Monthly service replies</span>
                <span className="tabular-nums">
                  {monthlyReplies.toLocaleString("en-IN")} replies
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={5000}
                step={200}
                value={monthlyReplies}
                aria-label="Estimated monthly service replies"
                onChange={(e) => setMonthlyReplies(Number(e.target.value))}
                className="w-full accent-[#17181A]"
              />
            </div>

            <div className="mt-6 space-y-2.5 text-xs tabular-nums">
              <div className="flex items-center justify-between rounded-lg bg-[#F4F5F7] px-3.5 py-2.5">
                <span className="text-[#62666D]">Free replies included by Meta</span>
                <span className="font-semibold text-[#17181A]">
                  {freeIncluded.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#F4F5F7] px-3.5 py-2.5">
                <span className="text-[#62666D]">Replies billed by Meta</span>
                <span className="font-semibold text-[#17181A]">
                  {billableReplies.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#FFD426] bg-[#FFF4C2]/70 px-3.5 py-2.5 font-semibold text-[#17181A]">
                <span>Est. India Meta charge (incl. 18% GST)</span>
                <span>₹{approxMetaInr.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex items-center justify-between px-3.5 pt-1 text-[11px] text-[#62666D]">
                <span>Desper markup fee</span>
                <span className="font-semibold text-[#17181A]">₹0</span>
              </div>
            </div>

            <Link
              href="/calculator"
              className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold text-[#17181A] transition-colors hover:bg-[#F2C313]"
            >
              <span>Open full savings calculator</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <p className="mt-3 text-[11px] leading-relaxed text-[#62666D]">
              Illustrative India base rate (₹0.115/reply above 1,000 + 18% GST). Marketing messages
              and other countries carry different Meta rates.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
