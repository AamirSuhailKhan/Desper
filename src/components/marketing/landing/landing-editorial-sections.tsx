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
 * SECTION 3 — Everything in one place
 * Asymmetric bento (7/5, 5/7, 12-col strip) with real product UI micro-interactions.
 * ========================================================================== */

const INBOX_ROWS = [
  { name: "Rohan Kulkarni", note: "Assigned to Ananya · 3BHK walkthrough", status: "Active" },
  { name: "Kavita Sharma", note: "Internal note: Prefers afternoon callback", status: "Follow-up" },
  { name: "Kiran Traders", note: "Assigned to Priya · Quote sent", status: "Active" },
] as const;

const APPOINTMENT_SLOTS = [
  { time: "10:00 AM", status: "booked", note: "Booked · 24h & 1h reminders queued" },
  { time: "10:30 AM", status: "open", note: "Open slot · bookable right in WhatsApp" },
  { time: "11:00 AM", status: "open", note: "Waitlist ready · auto-fills if cancelled" },
] as const;

const FOLLOWUP_STEPS = [
  {
    time: "Before send",
    label: "Number safety check (0–100 score)",
    detail: "Flags risky promo wording, cold lists, daily caps, and opt-outs before sending.",
  },
  {
    time: "After send",
    label: "Free follow-up groups on every plan",
    detail: "Sort read, delivered-unread, replied, and failed chats in one click — zero add-on fee.",
  },
  {
    time: "Auto opt-out",
    label: "STOP & UNSUBSCRIBE respected automatically",
    detail: "Opted-out customers are paused from broadcasts and automated replies immediately.",
  },
] as const;

const SALES_COLUMNS = [
  { stage: "New enquiry", count: 4, item: "2BHK Garden Wing", value: "₹78,00,000", note: "Waiting for callback" },
  { stage: "Visit booked", count: 3, item: "Whitefield 3BHK", value: "₹1,45,00,000", note: "Saturday 11:00 AM" },
  { stage: "Confirmed", count: 2, item: "Office Chairs (50)", value: "₹3,25,000", note: "Ready for fulfillment" },
] as const;

export function LandingCapabilitiesBento() {
  const reducedMotion = useReducedMotion();
  const [inboxFilter, setInboxFilter] = useState<"All" | "Active" | "Follow-up">("All");
  const [selectedSlot, setSelectedSlot] = useState("10:30 AM");
  const [selectedFollowup, setSelectedFollowup] = useState(0);
  const [selectedStage, setSelectedStage] = useState(1);
  const [showDraft, setShowDraft] = useState(false);

  const visibleRows =
    inboxFilter === "All"
      ? INBOX_ROWS
      : INBOX_ROWS.filter((row) => row.status === inboxFilter);
  const activeSlot =
    APPOINTMENT_SLOTS.find((s) => s.time === selectedSlot) ?? APPOINTMENT_SLOTS[1];

  return (
    <section
      id="capabilities"
      aria-label="Everything in one place"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#F4F5F7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, ease: EASING.emphasizedOut }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
            Everything in one place
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
            Built for how small teams actually sell on WhatsApp.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* 7 cols: Shared team inbox with working filter pills */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 transition-colors hover:border-[#CFD4DC] sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#17181A]">
                  <Users className="size-4" aria-hidden="true" />
                </span>
                <div role="group" aria-label="Filter example inbox" className="inline-flex gap-1 rounded-lg bg-[#F4F5F7] p-1">
                  {(["All", "Active", "Follow-up"] as const).map((label) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={inboxFilter === label}
                      onClick={() => setInboxFilter(label)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors",
                        inboxFilter === label
                          ? "bg-white text-[#17181A] shadow-xs"
                          : "text-[#62666D] hover:text-[#17181A]",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                One shared inbox instead of passing one phone around.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#62666D]">
                Every teammate signs in from their own laptop or phone, assigns chats cleanly, and
                keeps private internal notes right beside the customer conversation.
              </p>
            </div>

            <div className="mt-7 space-y-2 rounded-xl border border-[#DDE0E4] bg-[#F4F5F7] p-4">
              <AnimatePresence mode="popLayout">
                {visibleRows.map((row) => (
                  <motion.div
                    key={row.name}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#DDE0E4] bg-white px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#17181A]">{row.name}</p>
                      <p className="truncate text-[11px] text-[#62666D]">{row.note}</p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-semibold",
                        row.status === "Follow-up"
                          ? "bg-[#FFF4C2] text-[#17181A]"
                          : "bg-[#F4F5F7] text-[#17181A]",
                      )}
                    >
                      {row.status}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </article>

          {/* 5 cols: Hospital & Clinic Appointments with clickable slots */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 transition-colors hover:border-[#CFD4DC] sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#E5E7EB] text-[#17181A]">
                <CalendarDays className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Book patient and client appointments right in chat.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
                Let customers pick doctor slots inside WhatsApp or via a booking link—with 24h and
                1h reminders, self-service reschedule, smart waitlist auto-fill, no-show recovery,
                and an 8 AM daily owner report.
              </p>
            </div>

            <div className="mt-7 rounded-xl border border-[#DDE0E4] bg-[#FCFCFD] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#17181A]">Dr. Asha Verma · Dental</span>
                <span className="font-mono text-[10.5px] text-[#62666D]">APT-4K9M</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-medium">
                {APPOINTMENT_SLOTS.map((slot) => {
                  const isBooked = slot.status === "booked";
                  const isPicked = selectedSlot === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={isBooked}
                      aria-pressed={!isBooked && isPicked}
                      onClick={() => setSelectedSlot(slot.time)}
                      className={cn(
                        "rounded-lg border py-2 transition-[background-color,border-color,transform]",
                        isBooked
                          ? "cursor-not-allowed border-[#DDE0E4] bg-[#F4F5F7] text-[#62666D] line-through opacity-75"
                          : isPicked
                            ? "border-[#FFD426] bg-[#FFF4C2] font-semibold text-[#17181A]"
                            : "border-[#DDE0E4] bg-white text-[#17181A] hover:bg-[#F4F5F7] active:scale-[0.98]",
                      )}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[11px] text-[#62666D]">
                {activeSlot.time}: {activeSlot.note}
              </p>
            </div>
          </article>

          {/* 5 cols: Automatic follow-ups with interactive step detail */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 transition-colors hover:border-[#CFD4DC] sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#E5E7EB] text-[#17181A]">
                <Bell className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Broadcast safely and follow up for free.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
                Check every campaign with a pre-send number safety score, group delivered-unread or
                replied chats without paying extra, and honor STOP opt-outs automatically.
              </p>
            </div>

            <div className="mt-7 space-y-2 text-xs">
              {FOLLOWUP_STEPS.map((step, idx) => {
                const isSelected = selectedFollowup === idx;
                return (
                  <button
                    key={step.time}
                    type="button"
                    aria-expanded={isSelected}
                    onClick={() => setSelectedFollowup(idx)}
                    className={cn(
                      "w-full rounded-lg border px-3.5 py-2.5 text-left transition-colors",
                      isSelected
                        ? "border-[#FFD426] bg-[#FFF4C2]/65"
                        : "border-[#DDE0E4] bg-[#F4F5F7] hover:bg-[#FCFCFD]",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-20 shrink-0 text-[10.5px] font-semibold text-[#17181A]">
                        {step.time}
                      </span>
                      <span className="font-medium text-[#17181A]">{step.label}</span>
                    </div>
                    {isSelected ? (
                      <p className="mt-1.5 pl-23 text-[11px] leading-snug text-[#62666D]">
                        {step.detail}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </article>

          {/* 7 cols: Sales board with selectable deal columns */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-6 transition-colors hover:border-[#CFD4DC] sm:p-8 lg:col-span-7">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#17181A]">
                <MessageSquare className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                Track every deal from WhatsApp ad to closed sale.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#62666D]">
                Move customers from first chat to booked visit or won order—and see which WhatsApp
                ads turn into confirmed revenue with INR and USD totals kept separate.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {SALES_COLUMNS.map((col, idx) => {
                const active = selectedStage === idx;
                return (
                  <button
                    key={col.stage}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedStage(idx)}
                    className={cn(
                      "rounded-xl border p-3.5 text-left text-xs transition-[background-color,border-color,transform] active:scale-[0.99]",
                      active
                        ? "border-[#FFD426] bg-[#FFF4C2]/60"
                        : "border-[#DDE0E4] bg-[#F4F5F7] hover:bg-white",
                    )}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#62666D]">
                      <span>{col.stage}</span>
                      <span>{col.count}</span>
                    </div>
                    <div className="mt-2.5 rounded-lg border border-[#DDE0E4] bg-white p-2.5">
                      <p className="font-semibold text-[#17181A]">{col.item}</p>
                      <p className="mt-0.5 text-[11px] text-[#62666D] tabular-nums">{col.value}</p>
                      <p className="mt-1 text-[10.5px] text-[#62666D]">{col.note}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </article>

          {/* Full-width quiet horizontal band: Optional smart replies with preview toggle */}
          <article className="rounded-2xl border border-[#DDE0E4] bg-[#FCFCFD] p-6 sm:p-8 lg:col-span-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#62666D]">
                  <Sparkles className="size-3.5 text-[#17181A]" aria-hidden="true" />
                  <span>Optional on Growth plans and above</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A]">
                  Draft faster replies, keep people in control.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
                  Turn on our optional smart assistant to suggest polite answers for common
                  questions about prices, timings, or addresses—your team reviews before sending,
                  and takes over instantly whenever needed.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDraft((prev) => !prev)}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.98]"
                >
                  <span>{showDraft ? "Hide example draft" : "Preview draft reply"}</span>
                </button>
                <Link
                  href="/demo"
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#DDE0E4] bg-white px-5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
                >
                  <span>See it in action</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {showDraft ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mt-5 grid gap-3 rounded-xl border border-[#FFD426] bg-[#FFF4C2]/50 p-4 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-[#DDE0E4] bg-white p-3">
                      <p className="text-[10.5px] font-semibold text-[#62666D] uppercase">
                        Customer asks (Example)
                      </p>
                      <p className="mt-1 text-[#17181A]">
                        &ldquo;What are your clinic timings on Saturday?&rdquo;
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#DDE0E4] bg-white p-3">
                      <p className="text-[10.5px] font-semibold text-[#62666D] uppercase">
                        Suggested draft · Waiting for review
                      </p>
                      <p className="mt-1 text-[#17181A]">
                        &ldquo;We are open Saturday 9:30 AM to 6:30 PM. Would you like me to share
                        the open booking slots?&rdquo;
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * SECTION 4 — See Desper in action
 * Auto-progressing demo with pause/replay, typing dots & Sent->Delivered->Read states.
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

const DEMO_STEPS = [
  { id: 0, label: "Message arrives" },
  { id: 1, label: "Typing reply" },
  { id: 2, label: "Sent & delivered" },
  { id: 3, label: "Read & saved" },
] as const;

const COMM_SCENARIOS: readonly CommScenario[] = [
  {
    id: "clinic",
    label: "Hospital appointment",
    summary: "A patient asks for a doctor slot. Reception confirms in one clear reply and queues a reminder.",
    customer: "Suresh Iyer",
    initials: "SI",
    incoming: "Hi, is Dr. Asha free for a dental checkup tomorrow morning?",
    autoReply: "Yes Suresh! Tomorrow 10:30 AM is open. Your slot is reserved under APT-7M2Q. Please arrive 10 minutes early.",
    outcome: "In-chat slot saved · 24h & 1h reminders queued",
    quickOptions: ["Add to waitlist instead?", "Directions shared!"],
  },
  {
    id: "realestate",
    label: "Property visit",
    summary: "A buyer messages from an ad. Desper routes it to the right specialist and saves their preferences.",
    customer: "Aarav Mehta",
    initials: "AM",
    incoming: "Saw your 3BHK listing. Can we visit this Saturday morning?",
    autoReply: "Welcome Aarav! Saturday 11 AM works well. Ananya from our team will host your visit and share the map pin.",
    outcome: "Ad lead tracked · Visit booked",
    quickOptions: ["Floor plan PDF sent.", "Afternoon 4 PM is also open."],
  },
  {
    id: "coaching",
    label: "Coaching admission",
    summary: "A parent asks about evening batch fees. Counsellors share timings and reserve a free demo seat.",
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
  const [demoStep, setDemoStep] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [draft, setDraft] = useState("");
  const [extraSent, setExtraSent] = useState<Record<string, { text: string; read: boolean }[]>>({});
  const sectionRef = useRef<HTMLElement>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const el = sectionRef.current;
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
      setDemoStep((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, inView, reducedMotion]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const active = COMM_SCENARIOS[selectedIdx];
  const sentList = extraSent[active.id] ?? [];

  const sendText = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setPlaying(false);
    setDemoStep(3);
    const key = active.id;
    setExtraSent((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []), { text: clean, read: false }],
    }));
    setDraft("");
    const tId = window.setTimeout(() => {
      setExtraSent((prev) => ({
        ...prev,
        [key]: (prev[key] ?? []).map((item) =>
          item.text === clean ? { ...item, read: true } : item,
        ),
      }));
    }, 900);
    timersRef.current.push(tId);
  };

  return (
    <section
      id="live-demo"
      ref={sectionRef}
      aria-label="See Desper in action"
      className="scroll-mt-24 bg-[#FCFCFD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: Heading, playback controls, step buttons, scenario picker */}
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              See Desper in action
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Clear replies that keep customers coming back.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#62666D]">
              Watch how a message flows from arrival to typing, delivery, and read status—or pause,
              switch scenarios, and send your own test reply.
            </p>

            {/* Playback & manual step controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause reply demonstration" : "Play reply demonstration"}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-3.5 text-xs font-semibold text-[#17181A] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
              >
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoStep(0);
                  setPlaying(true);
                }}
                aria-label="Replay reply demonstration"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-3 text-xs font-semibold text-[#17181A] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
              >
                <RotateCcw className="size-3.5" />
                <span>Replay</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {DEMO_STEPS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={demoStep === st.id}
                  onClick={() => {
                    setDemoStep(st.id);
                    setPlaying(false);
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                    demoStep === st.id
                      ? "border-[#FFD426] bg-[#FFF4C2] text-[#17181A]"
                      : "border-[#DDE0E4] bg-white text-[#62666D] hover:text-[#17181A]",
                  )}
                >
                  {st.id + 1}. {st.label}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-2.5">
              {COMM_SCENARIOS.map((sc, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setDemoStep(0);
                      setPlaying(true);
                    }}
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
              Fictional example conversations. No real WhatsApp messages are sent from this preview.
            </p>
          </div>

          {/* Right: Clean silver phone preview with typing & delivery states */}
          <div className="mx-auto w-full max-w-[360px] rounded-[36px] border-[6px] border-[#E5E7EB] bg-white p-2 shadow-[0_28px_60px_-32px_rgba(23,24,26,0.25)]">
            <div className="overflow-hidden rounded-[26px] border border-[#DDE0E4] bg-[#F4F5F7]">
              <div className="flex items-center justify-between border-b border-[#DDE0E4] bg-white px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#E5E7EB] text-xs font-bold text-[#17181A]">
                    {active.initials}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#17181A]">{active.customer}</p>
                    <p className="text-[10.5px] text-[#62666D]">
                      {demoStep === 1 ? "Team is typing..." : "WhatsApp chat preview"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#FFF4C2] px-2 py-0.5 text-[9.5px] font-semibold text-[#17181A]">
                  Demo
                </span>
              </div>

              <div className="min-h-[300px] space-y-2.5 p-4 text-xs leading-relaxed">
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

                    {demoStep === 1 ? (
                      <motion.div
                        key="typing-indicator"
                        initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="ml-auto inline-flex items-center gap-1 rounded-2xl rounded-tr-sm border border-[#FFD426] bg-[#FFF4C2] px-3.5 py-2.5"
                        aria-label="Teammate is typing"
                      >
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={reducedMotion ? undefined : { opacity: [0.35, 1, 0.35] }}
                            transition={
                              reducedMotion
                                ? undefined
                                : { duration: 1, repeat: Infinity, delay: dot * 0.18 }
                            }
                            className="size-1.5 rounded-full bg-[#17181A]"
                          />
                        ))}
                      </motion.div>
                    ) : null}

                    {demoStep >= 2 ? (
                      <motion.div
                        key={`${active.id}-reply`}
                        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24 }}
                        className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#FFD426] bg-[#FFF4C2] px-3.5 py-2.5 text-[#17181A]"
                      >
                        <p>{active.autoReply}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] font-medium text-[#62666D]">
                          <span>{demoStep >= 3 ? "Read" : "Delivered"}</span>
                          {demoStep >= 3 ? (
                            <span className="inline-flex items-center rounded bg-[#17181A] px-1 py-0.5 text-[#FFD426]">
                              <CheckCheck className="size-2.5" aria-hidden="true" />
                            </span>
                          ) : (
                            <CheckCheck className="size-3 text-[#62666D]" aria-hidden="true" />
                          )}
                        </p>
                      </motion.div>
                    ) : null}

                    {sentList.map((item, idx) => (
                      <div
                        key={`${active.id}-${idx}`}
                        className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#17181A] px-3.5 py-2.5 text-white"
                      >
                        <p>{item.text}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] text-white/70">
                          <span>{item.read ? "Read" : "Sent"}</span>
                          {item.read ? (
                            <CheckCheck className="size-3 text-[#FFD426]" aria-hidden="true" />
                          ) : (
                            <Check className="size-3 text-white/70" aria-hidden="true" />
                          )}
                        </p>
                      </div>
                    ))}

                    {demoStep >= 3 ? (
                      <p className="pt-1 text-center text-[10.5px] font-medium text-[#62666D]">
                        {active.outcome}
                      </p>
                    ) : null}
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
                    className="rounded-full border border-[#DDE0E4] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#17181A] transition-colors hover:bg-[#FFF4C2]"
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
                  onFocus={() => setPlaying(false)}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a reply..."
                  aria-label={`Write a reply to ${active.customer}`}
                  className="h-9 flex-1 rounded-full border border-[#DDE0E4] bg-[#FCFCFD] px-3 text-xs text-[#17181A] focus:border-[#17181A] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send example reply"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FFD426] text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.96]"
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
 * SECTION 5 — From hello to sale
 * Horizontal connected stages with animated connector line & pulse.
 * ========================================================================== */

const JOURNEY_STEPS = [
  {
    n: 1,
    short: "Message received",
    title: "A customer sends a WhatsApp message.",
    detail: "Whether they click an ad, scan a clinic booking link, or message your number directly, it lands cleanly in one shared inbox.",
    example: '"Hi, is Saturday morning open for a visit?"',
    note: "Zero missed personal phones",
  },
  {
    n: 2,
    short: "Conversation handled",
    title: "The right teammate picks it up quickly.",
    detail: "Chats are assigned clearly so teammates never answer the same customer twice or leave an enquiry waiting.",
    example: "Assigned to Ananya · Private note added",
    note: "Clear team ownership",
  },
  {
    n: 3,
    short: "Details saved",
    title: "Customer details stay beside the chat.",
    detail: "Save preferences, tags, visit dates, and earlier conversations together so nobody has to repeat themselves.",
    example: "Saved: 3BHK · Whitefield · Saturday AM",
    note: "Organized customer history",
  },
  {
    n: 4,
    short: "Follow-up scheduled",
    title: "Reminders and waitlists keep things moving.",
    detail: "Queue 24h and 1h visit reminders, refill cancelled slots via first-YES waitlist offers, or re-message opted-in follow-up groups.",
    example: "Reminder queued: 24h & 1h before visit",
    note: "Smart reminders & waitlist",
  },
  {
    n: 5,
    short: "Sale progressed",
    title: "Move the enquiry clearly across your board.",
    detail: "Update the deal stage right beside the chat and see which WhatsApp ads actually turned into booked visits or won orders.",
    example: "Stage updated: Visit booked → Confirmed",
    note: "Ad-to-sale visibility",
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
  const progress = (stepIdx / (JOURNEY_STEPS.length - 1)) * 100;

  return (
    <section
      id="how-it-works"
      ref={ref}
      aria-label="From hello to sale"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#F4F5F7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              From hello to sale
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Every step connected in one clear path.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause customer journey" : "Play customer journey"}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-3.5 text-xs font-semibold text-[#17181A] transition-[background-color,transform] hover:bg-[#E5E7EB]/60 active:scale-[0.98]"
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
              className="inline-flex size-9 items-center justify-center rounded-lg border border-[#DDE0E4] bg-white text-[#17181A] transition-[background-color,transform] hover:bg-[#E5E7EB]/60 active:scale-[0.98]"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Connected horizontal stage rail with animated connector */}
        <div className="relative mt-10">
          <div
            aria-hidden="true"
            className="absolute top-[26px] right-[10%] left-[10%] hidden h-[2px] bg-[#DDE0E4] sm:block"
          >
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: reducedMotion ? 0 : 0.4, ease: EASING.emphasizedOut }}
              className="relative h-full bg-[#FFD426]"
            >
              {!reducedMotion && playing && inView ? (
                <span className="absolute -top-[3px] right-0 size-2 rounded-full bg-[#17181A] ring-2 ring-[#FFD426]" />
              ) : null}
            </motion.div>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
        </div>

        {/* Focused Stage Card */}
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
 * SECTION 7 — Keep more of what you earn
 * Separates Desper subscription, Meta message charges, taxes, and optional extras.
 * ========================================================================== */

export function LandingMessagingCosts() {
  const [monthlyReplies, setMonthlyReplies] = useState(1400);
  const freeIncluded = Math.min(monthlyReplies, 1000);
  const billableReplies = Math.max(0, monthlyReplies - 1000);
  const approxMetaInr = Math.round(billableReplies * 0.115 * 1.18);

  return (
    <section
      id="messaging-costs"
      aria-label="Keep more of what you earn"
      className="scroll-mt-24 border-y border-[#DDE0E4] bg-[#E5E7EB]/60 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#62666D] uppercase">
              Keep more of what you earn
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.04em] text-balance text-[#17181A] sm:text-5xl">
              Clear separation between software fees and WhatsApp charges.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#62666D]">
              We do not bundle hidden message markups into a prepaid wallet. Every part of your
              monthly cost stays separate and easy to verify before you subscribe.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DDE0E4] bg-white p-5">
                <p className="text-xs font-semibold text-[#62666D]">1. Paid to Desper</p>
                <p className="mt-1.5 font-display text-lg font-bold text-[#17181A]">
                  Flat workspace fee
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#62666D]">
                  Covers your shared inbox, booking with waitlist, number safety checks, free
                  follow-up groups, and sales boards by plan tier.
                </p>
              </div>
              <div className="rounded-xl border border-[#FFD426] bg-[#FFF4C2]/65 p-5">
                <p className="text-xs font-semibold text-[#17181A]">2. Paid directly to Meta</p>
                <p className="mt-1.5 font-display text-lg font-bold text-[#17181A]">
                  Official message rates
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#17181A]/80">
                  Desper adds 0% markup. Utility starter templates help avoid surprise promo rates,
                  and Meta publishes 1,000 free monthly replies per number.
                </p>
              </div>
              <div className="rounded-xl border border-[#DDE0E4] bg-white p-5">
                <p className="text-xs font-semibold text-[#62666D]">3. Taxes</p>
                <p className="mt-1.5 font-display text-lg font-bold text-[#17181A]">
                  GST or local taxes
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#62666D]">
                  Indian subscriptions and local messaging exclude 18% GST. International USD
                  billing may carry applicable local taxes.
                </p>
              </div>
              <div className="rounded-xl border border-[#DDE0E4] bg-white p-5">
                <p className="text-xs font-semibold text-[#62666D]">4. Optional services</p>
                <p className="mt-1.5 font-display text-lg font-bold text-[#17181A]">
                  Only if you choose them
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#62666D]">
                  One-time guided setup (₹2,499 + GST / $29, free on annual Growth+) and optional
                  smart assistant usage billed by your own provider account.
                </p>
              </div>
            </div>
          </div>

          {/* Illustrative India estimator */}
          <div className="rounded-2xl border border-[#DDE0E4] bg-white p-6 sm:p-8">
            <h3 className="font-display text-lg font-bold text-[#17181A]">
              Illustrative India reply estimate
            </h3>
            <p className="mt-1 text-xs text-[#62666D]">
              Slide monthly customer-care replies on one WhatsApp number to see how Meta&apos;s
              published 1,000 free replies apply.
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
                <span className="text-[#62666D]">Free replies per number/month</span>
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
              <div className="flex items-center justify-between px-3.5 text-[11px] text-[#62666D]">
                <span>Follow-up groups &amp; safety check</span>
                <span className="font-semibold text-[#17181A]">Included free</span>
              </div>
            </div>

            <Link
              href="/calculator"
              className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.98]"
            >
              <span>Run free Bill Leak Audit</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <p className="mt-3 text-[11px] leading-relaxed text-[#62666D]">
              Illustrative estimate using published India base rates checked December 27, 2026
              (₹0.1150 service/utility/auth, ₹0.8631 marketing, +18% GST). Confirm current rates and
              other countries on Meta&apos;s official pricing page before budgeting.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
