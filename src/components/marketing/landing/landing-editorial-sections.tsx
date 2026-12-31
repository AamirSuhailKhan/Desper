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
 * SECTION 2 — Everything in one place
 * Asymmetric 12-column Bento grid (7/5 row 1, 5/7 row 2, 12-col quiet band).
 * Mini-UI previews sit flush against each card's bottom edge with zero dead space.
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
      className="zl-section scroll-mt-24 border-y border-[#E2E5EC] bg-[#F4F5F7]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, ease: EASING.emphasizedOut }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
            Everything in one place
          </p>
          <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-5xl">
            Built for how small teams actually sell on WhatsApp.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Row 1 · 7 cols: Shared team inbox — mini-UI flush to bottom */}
          <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] px-6 pt-6 pb-0 transition-colors hover:border-[#DCE0E8] sm:px-8 sm:pt-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                  <Users className="size-4" aria-hidden="true" />
                </span>
                <div
                  role="group"
                  aria-label="Filter example inbox"
                  className="inline-flex gap-1 rounded-lg border border-[#E2E5EC] bg-[#F4F5F7] p-1"
                >
                  {(["All", "Active", "Follow-up"] as const).map((label) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={inboxFilter === label}
                      onClick={() => setInboxFilter(label)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors",
                        inboxFilter === label
                          ? "bg-[#FFFFFF] text-[#18181B] shadow-xs"
                          : "text-[#52525B] hover:text-[#18181B]",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <h3 className="mt-4 font-display text-2xl leading-[1.15] font-medium tracking-[-0.03em] text-[#18181B]">
                One inbox for your whole team.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#52525B]">
                Everyone replies from their own phone or laptop. Assign chats clearly and keep
                private team notes customers never see.
              </p>
            </div>

            <div className="mt-auto pt-7">
              <div className="zl-bezel-sm space-y-2 rounded-t-xl border-b-0 p-3.5 pb-4 sm:p-4 sm:pb-5">
                <AnimatePresence mode="popLayout">
                  {visibleRows.map((row) => (
                    <motion.div
                      key={row.name}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#18181B]">{row.name}</p>
                        <p className="truncate text-[11px] text-[#52525B]">{row.note}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#E2E5EC] bg-[#F4F5F7] px-2 py-0.5 text-[10.5px] font-medium text-[#18181B]">
                        {row.status === "Follow-up" ? (
                          <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
                        ) : null}
                        <span>{row.status}</span>
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </article>

          {/* Row 1 · 5 cols: Appointment booking — mini-UI flush to bottom */}
          <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] px-6 pt-6 pb-0 transition-colors hover:border-[#DCE0E8] sm:px-8 sm:pt-8 lg:col-span-5">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                <CalendarDays className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl leading-[1.15] font-medium tracking-[-0.03em] text-[#18181B]">
                Easy appointment booking.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Customers pick a slot right in WhatsApp or via a simple link—no double-booking,
                fewer missed visits.
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-[#18181B]">
                <li className="rounded-md border border-[#E2E5EC] bg-[#F4F5F7] px-2 py-1">
                  24h &amp; 1h reminders
                </li>
                <li className="rounded-md border border-[#E2E5EC] bg-[#F4F5F7] px-2 py-1">
                  Waitlist auto-fill
                </li>
                <li className="rounded-md border border-[#E2E5EC] bg-[#F4F5F7] px-2 py-1">
                  8 AM daily report
                </li>
              </ul>
            </div>

            <div className="mt-auto pt-7">
              <div className="zl-bezel-sm rounded-t-xl border-b-0 p-4 pb-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#18181B]">Dr. Asha Verma · Dental</span>
                  <span className="font-mono text-[10.5px] text-[#52525B]">APT-4K9M</span>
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
                            ? "cursor-not-allowed border-[#E2E5EC] bg-[#EAECEF] text-[#52525B] line-through opacity-75"
                            : isPicked
                              ? "border-[#DCE0E8] border-b-[2px] border-b-[#FACC15] bg-[#FFFFFF] font-semibold text-[#18181B] shadow-xs"
                              : "border-[#E2E5EC] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F5F7] active:scale-[0.98]",
                        )}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] text-[#52525B]">
                  {activeSlot.time}: {activeSlot.note}
                </p>
              </div>
            </div>
          </article>

          {/* Row 2 · 5 cols: Send updates safely — mini-UI flush to bottom */}
          <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] px-6 pt-6 pb-0 transition-colors hover:border-[#DCE0E8] sm:px-8 sm:pt-8 lg:col-span-5">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                <Bell className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl leading-[1.15] font-medium tracking-[-0.03em] text-[#18181B]">
                Send updates safely.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                See a safety score before every blast. Sort who read or replied for free, and STOP
                opt-outs are handled automatically.
              </p>
            </div>

            <div className="mt-auto pt-7">
              <div className="zl-bezel-sm space-y-2 rounded-t-xl border-b-0 p-3.5 pb-4 text-xs">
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
                          ? "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] shadow-xs"
                          : "border-[#E2E5EC] bg-[#FFFFFF]/75 hover:bg-[#FFFFFF]",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-20 shrink-0 text-[10.5px] font-semibold text-[#52525B]">
                          {step.time}
                        </span>
                        <span className="font-medium text-[#18181B]">{step.label}</span>
                      </div>
                      {isSelected ? (
                        <p className="mt-1.5 pl-23 text-[11px] leading-snug text-[#52525B]">
                          {step.detail}
                        </p>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          {/* Row 2 · 7 cols: Sales board — mini-UI flush to bottom */}
          <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] px-6 pt-6 pb-0 transition-colors hover:border-[#DCE0E8] sm:px-8 sm:pt-8 lg:col-span-7">
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                <MessageSquare className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl leading-[1.15] font-medium tracking-[-0.03em] text-[#18181B]">
                Track every customer and sale.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#52525B]">
                See new enquiries, booked visits, and paid orders in clear columns—and know which
                WhatsApp ads bring real customers.
              </p>
            </div>

            <div className="mt-auto pt-7">
              <div className="zl-bezel-sm grid gap-3 rounded-t-xl border-b-0 p-3.5 pb-4 sm:grid-cols-3 sm:p-4 sm:pb-5">
                {SALES_COLUMNS.map((col, idx) => {
                  const active = selectedStage === idx;
                  return (
                    <button
                      key={col.stage}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedStage(idx)}
                      className={cn(
                        "rounded-xl border p-3 text-left text-xs transition-[background-color,border-color,transform] active:scale-[0.99]",
                        active
                          ? "border-[#DCE0E8] border-t-[2px] border-t-[#FACC15] bg-[#FFFFFF] shadow-xs"
                          : "border-[#E2E5EC] bg-[#FFFFFF]/70 hover:bg-[#FFFFFF]",
                      )}
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#52525B]">
                        <span>{col.stage}</span>
                        <span className="tabular-nums">{col.count}</span>
                      </div>
                      <div className="mt-2.5 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-2.5">
                        <p className="font-semibold text-[#18181B]">{col.item}</p>
                        <p className="mt-0.5 text-[11px] text-[#52525B] tabular-nums">{col.value}</p>
                        <p className="mt-1 text-[10.5px] text-[#52525B]">{col.note}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          {/* Full-width quiet horizontal band: Optional smart replies with preview toggle */}
          <article className="rounded-2xl border border-[#E2E5EC] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-medium text-[#52525B]">
                  <Sparkles className="size-3.5 text-[#18181B]" aria-hidden="true" />
                  <span>Optional on Growth plans and above</span>
                </div>
                <h3 className="mt-2 font-display text-2xl leading-[1.15] font-medium tracking-[-0.03em] text-[#18181B]">
                  Faster replies, always your call.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                  Turn on optional suggested answers for common questions like prices, timings, or
                  address. Your team reviews every reply before it sends.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDraft((prev) => !prev)}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#FACC15] px-4 text-xs font-semibold whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
                >
                  <span>{showDraft ? "Hide example draft" : "Preview draft reply"}</span>
                </button>
                <Link
                  href="/demo"
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-5 text-xs font-medium whitespace-nowrap text-[#18181B] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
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
                  <div className="zl-bezel-sm mt-5 grid gap-3 rounded-xl p-4 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E2E5EC] bg-[#FFFFFF] p-3">
                      <p className="text-[10.5px] font-semibold text-[#52525B] uppercase">
                        Customer asks (Example)
                      </p>
                      <p className="mt-1 text-[#18181B]">
                        &ldquo;What are your clinic timings on Saturday?&rdquo;
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] p-3">
                      <p className="text-[10.5px] font-semibold text-[#52525B] uppercase">
                        Suggested draft · Waiting for review
                      </p>
                      <p className="mt-1 text-[#18181B]">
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
 * SECTION 3 — See Desper in action
 * Auto-progressing demo inside elevated Light Silver phone bezel.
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
      className="zl-section scroll-mt-24 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: Heading, playback controls, step buttons, scenario picker */}
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
              See Desper in action
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-5xl">
              Clear replies that keep customers coming back.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#52525B]">
              Watch how a message flows from arrival to typing, delivery, and read status—or pause,
              switch scenarios, and send your own test reply.
            </p>

            {/* Playback & manual step controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause reply demonstration" : "Play reply demonstration"}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 text-xs font-medium text-[#18181B] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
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
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-3 text-xs font-medium text-[#18181B] transition-[background-color,transform] hover:bg-[#F4F5F7] active:scale-[0.98]"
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
                    "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                    demoStep === st.id
                      ? "border-[#DCE0E8] bg-[#E6E9EF] font-semibold text-[#18181B]"
                      : "border-[#E2E5EC] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B]",
                  )}
                >
                  {demoStep === st.id ? (
                    <span
                      aria-hidden="true"
                      className="mr-1.5 inline-block size-1.5 rounded-full bg-[#FACC15] align-middle"
                    />
                  ) : null}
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
                        ? "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#F8F9FB] shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
                        : "border-[#E2E5EC] bg-[#FFFFFF] hover:bg-[#F4F5F7]/70",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#18181B]">{sc.label}</span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E9EF] px-2.5 py-0.5 text-[10px] font-semibold text-[#18181B]">
                          <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
                          <span>Viewing</span>
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B]">{sc.summary}</p>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-[#52525B]">
              Fictional example conversations. No real WhatsApp messages are sent from this preview.
            </p>
          </div>

          {/* Right: Elevated Light Silver phone bezel with clean white screen */}
          <div className="zl-bezel mx-auto w-full max-w-[368px] rounded-[38px] p-2.5 sm:p-3">
            <div className="overflow-hidden rounded-[28px] border border-[#E2E5EC] bg-[#F4F5F7]">
              <div className="flex items-center justify-between border-b border-[#E2E5EC] bg-[#FFFFFF] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F8F9FB] to-[#E6E9EF] text-xs font-semibold text-[#18181B]">
                    {active.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#18181B]">{active.customer}</p>
                    <p className="text-[10.5px] text-[#52525B]">
                      {demoStep === 1 ? "Team is typing..." : "WhatsApp chat preview"}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E5EC] bg-[#F4F5F7] px-2 py-0.5 text-[9.5px] font-medium text-[#18181B]">
                  <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
                  <span>Demo</span>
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
                    <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#E2E5EC] bg-[#FFFFFF] px-3.5 py-2.5 text-[#18181B]">
                      {active.incoming}
                    </div>

                    {demoStep === 1 ? (
                      <motion.div
                        key="typing-indicator"
                        initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="ml-auto inline-flex items-center gap-1 rounded-2xl rounded-tr-sm border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 py-2.5"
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
                            className="size-1.5 rounded-full bg-[#52525B]"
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
                        className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#DCE0E8] border-r-[3px] border-r-[#FACC15] bg-[#FFFFFF] px-3.5 py-2.5 text-[#18181B]"
                      >
                        <p>{active.autoReply}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] font-medium text-[#52525B]">
                          <span>{demoStep >= 3 ? "Read" : "Delivered"}</span>
                          {demoStep >= 3 ? (
                            <CheckCheck className="size-3.5 text-[#EAB308]" aria-hidden="true" />
                          ) : (
                            <CheckCheck className="size-3 text-[#52525B]" aria-hidden="true" />
                          )}
                        </p>
                      </motion.div>
                    ) : null}

                    {sentList.map((item, idx) => (
                      <div
                        key={`${active.id}-${idx}`}
                        className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border border-[#DCE0E8] bg-gradient-to-b from-[#F8F9FB] to-[#E6E9EF] px-3.5 py-2.5 text-[#18181B]"
                      >
                        <p>{item.text}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-[9.5px] text-[#52525B]">
                          <span>{item.read ? "Read" : "Sent"}</span>
                          {item.read ? (
                            <CheckCheck className="size-3 text-[#EAB308]" aria-hidden="true" />
                          ) : (
                            <Check className="size-3 text-[#52525B]" aria-hidden="true" />
                          )}
                        </p>
                      </div>
                    ))}

                    {demoStep >= 3 ? (
                      <p className="pt-1 text-center text-[10.5px] font-medium text-[#52525B]">
                        {active.outcome}
                      </p>
                    ) : null}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Quick reply suggestions */}
              <div className="flex flex-wrap gap-1.5 border-t border-[#E2E5EC] bg-[#FFFFFF]/80 px-3 py-2">
                {active.quickOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => sendText(opt)}
                    className="rounded-full border border-[#E2E5EC] bg-[#FFFFFF] px-2.5 py-1 text-[10.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F4F5F7]"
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
                className="flex items-center gap-1.5 border-t border-[#E2E5EC] bg-[#FFFFFF] px-3 py-2.5"
              >
                <input
                  type="text"
                  value={draft}
                  onFocus={() => setPlaying(false)}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a reply..."
                  aria-label={`Write a reply to ${active.customer}`}
                  className="h-9 flex-1 rounded-full border border-[#E2E5EC] bg-[#F8F9FB] px-3 text-xs text-[#18181B] focus:border-[#18181B] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send example reply"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.96]"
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
 * SECTION 5 — Keep more of what you earn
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
      className="zl-section scroll-mt-24 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#52525B] uppercase">
              Keep more of what you earn
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.12] font-medium tracking-[-0.04em] text-balance text-[#18181B] sm:text-5xl">
              Simple costs. No hidden markup.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#52525B]">
              Pay Desper one flat fee. WhatsApp message charges go straight to Meta at official
              rates—no prepaid wallet lock-in.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-5">
                <p className="text-xs font-medium text-[#52525B]">1. Paid to Desper</p>
                <p className="mt-1.5 font-display text-lg font-medium text-[#18181B]">
                  Flat monthly fee
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  Inbox, booking, waitlist, safety checks, follow-up groups, and sales board.
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
                <p className="text-xs font-medium text-[#18181B]">2. Paid directly to Meta</p>
                <p className="mt-1.5 font-display text-lg font-medium text-[#18181B]">
                  Official message rates
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  0% markup. Meta gives 1,000 free monthly replies per number before billing extras.
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-5">
                <p className="text-xs font-medium text-[#52525B]">3. Taxes</p>
                <p className="mt-1.5 font-display text-lg font-medium text-[#18181B]">
                  GST or local tax
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  India plans exclude 18% GST. International USD plans may add local taxes.
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-5">
                <p className="text-xs font-medium text-[#52525B]">4. Optional extras</p>
                <p className="mt-1.5 font-display text-lg font-medium text-[#18181B]">
                  Only if you want them
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  1:1 guided setup (₹2,499 + GST / $29, free on annual Growth+) and optional AI.
                </p>
              </div>
            </div>
          </div>

          {/* Illustrative India estimator inside elevated Light Silver bezel */}
          <div className="zl-bezel rounded-[20px] p-2.5 sm:p-3">
            <div className="rounded-[14px] border border-[#E2E5EC] bg-[#FFFFFF] p-6 sm:p-7">
              <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[#18181B]">
                Illustrative India reply estimate
              </h3>
              <p className="mt-1 text-xs text-[#52525B]">
                Slide monthly customer-care replies on one WhatsApp number to see how Meta&apos;s
                published 1,000 free replies apply.
              </p>

              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#18181B]">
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
                  className="w-full accent-[#EAB308]"
                />
              </div>

              <div className="mt-6 space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between rounded-lg bg-[#F4F5F7] px-3.5 py-2.5">
                  <span className="text-[#52525B]">Free replies per number/month</span>
                  <span className="font-semibold text-[#18181B]">
                    {freeIncluded.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#F4F5F7] px-3.5 py-2.5">
                  <span className="text-[#52525B]">Replies billed by Meta</span>
                  <span className="font-semibold text-[#18181B]">
                    {billableReplies.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#F8F9FB] px-3.5 py-2.5 font-semibold text-[#18181B]">
                  <span>Est. India Meta charge (incl. 18% GST)</span>
                  <span>₹{approxMetaInr.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between px-3.5 pt-1 text-[11px] text-[#52525B]">
                  <span>Desper markup fee</span>
                  <span className="font-semibold text-[#18181B]">₹0</span>
                </div>
                <div className="flex items-center justify-between px-3.5 text-[11px] text-[#52525B]">
                  <span>Follow-up groups &amp; safety check</span>
                  <span className="font-semibold text-[#18181B]">Included free</span>
                </div>
              </div>

              <Link
                href="/calculator"
                className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-4 text-xs font-semibold text-[#18181B] transition-[background-color,transform] hover:bg-[#EAB308] active:scale-[0.98]"
              >
                <span>Check my savings</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <p className="mt-3 text-[11px] leading-relaxed text-[#52525B]">
                Illustrative estimate using published India base rates checked December 27, 2026
                (₹0.1150 service/utility/auth, ₹0.8631 marketing, +18% GST). Confirm current rates and
                other countries on Meta&apos;s official pricing page before budgeting.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
