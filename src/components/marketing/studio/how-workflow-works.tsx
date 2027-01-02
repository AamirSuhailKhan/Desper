"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Inbox,
  MessageSquare,
  UserCheck,
} from "lucide-react";

import { useReducedMotion } from "@/lib/motion";

const EASE_OUT: [number, number, number, number] = [0.2, 0, 0, 1];
const SPRING_FLAT = { type: "spring" as const, duration: 0.35, bounce: 0 };

interface WorkflowStep {
  id: string;
  num: number;
  shortLabel: string;
  title: string;
  summary: string;
  badge: string;
  time: string;
  icon: typeof MessageSquare;
}

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    id: "enquiry",
    num: 1,
    shortLabel: "Enquiry",
    title: "Customer sends a WhatsApp enquiry",
    summary: "A patient asks about tomorrow's appointment from your booking link or ad.",
    badge: "WhatsApp message",
    time: "10:14 AM",
    icon: MessageSquare,
  },
  {
    id: "inbox",
    num: 2,
    shortLabel: "Inbox",
    title: "Message arrives in a shared team inbox",
    summary: "Every enquiry lands in one calm desk view—no juggling personal phones.",
    badge: "Shared inbox",
    time: "10:14 AM",
    icon: Inbox,
  },
  {
    id: "assign",
    num: 3,
    shortLabel: "Reply",
    title: "A teammate is assigned and replies",
    summary: "Reception takes ownership, leaves a private note, and replies once—no duplicate answers.",
    badge: "Assigned · Vikram",
    time: "10:15 AM",
    icon: UserCheck,
  },
  {
    id: "book",
    num: 4,
    shortLabel: "Book",
    title: "Team follows up or books the next step",
    summary:
      "Confirm the visit slot; 24h and 1h reminders run on the hourly schedule (approved template required outside Meta's 24h window).",
    badge: "Booking & reminders",
    time: "10:15 AM",
    icon: CalendarDays,
  },
  {
    id: "record",
    num: 5,
    shortLabel: "Pipeline",
    title: "Saved in the customer record or pipeline",
    summary: "Name, visit type, notes, and value stay linked directly to the WhatsApp thread.",
    badge: "Customer record",
    time: "10:16 AM",
    icon: FileText,
  },
  {
    id: "outcome",
    num: 6,
    shortLabel: "Status",
    title: "See the final status and next action",
    summary: "Review completed visits, open slots, and tomorrow's follow-ups in one clear view.",
    badge: "Final status",
    time: "Next day · 8 AM",
    icon: ClipboardCheck,
  },
];

const SAMPLE_SLOTS = ["10:00 AM", "10:30 AM", "11:30 AM"] as const;

const INBOX_ROWS = [
  { name: "Riya Sharma", msg: "Is Dr. Asha free tomorrow morning?", time: "10:14", status: "New" },
  { name: "Aman Verma", msg: "Can I shift my 4 PM visit to 5?", time: "10:09", status: "Waitlist" },
  { name: "Kavita Nair", msg: "Please share clinic parking details", time: "09:58", status: "Replied" },
] as const;

const PIPELINE_STAGES = [
  { name: "New Enquiry", done: true, active: false },
  { name: "Slot Offered", done: true, active: false },
  { name: "Visit Booked", done: false, active: true },
  { name: "Completed", done: false, active: false },
] as const;

/**
 * Interactive 6-step "How the workflow works" section preserving the restored
 * 79d6495 Sunshine & Silver identity (#FFFFFF, #F5F6F8, #E8ECF2, #DCE0E8, #FACC15).
 */
export function HowWorkflowWorks() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isInView = useInView(sectionRef, { amount: 0.2 });

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string>(SAMPLE_SLOTS[1]);
  const [paused, setPaused] = useState(false);

  const step = WORKFLOW_STEPS[activeIdx];
  const progressPct = ((activeIdx + 1) / WORKFLOW_STEPS.length) * 100;

  useEffect(() => {
    if (reducedMotion || !isInView || paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [reducedMotion, isInView, paused]);

  function selectStep(nextIdx: number, moveFocus = false) {
    const wrapped = (nextIdx + WORKFLOW_STEPS.length) % WORKFLOW_STEPS.length;
    setActiveIdx(wrapped);
    if (moveFocus) {
      tabRefs.current[wrapped]?.focus();
    }
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectStep(idx + 1, true);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectStep(idx - 1, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectStep(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectStep(WORKFLOW_STEPS.length - 1, true);
    }
  }

  return (
    <section
      id="journey"
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="scroll-mt-20 w-full border-y border-[#E2E6EE] bg-white py-20 text-[#141518] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] text-[#5C606B] uppercase">
              How the workflow works
            </p>
            <h2 className="mt-2.5 text-[clamp(2.1rem,4.3vw,3.4rem)] leading-[1.05] font-medium tracking-[-0.035em] text-[#141518]">
              One WhatsApp enquiry, start to finish.
            </h2>
            <p className="mt-3.5 max-w-xl text-[16px] leading-[1.6] text-[#52555E]">
              Follow a sample clinic enquiry from the first message to a booked visit, saved
              customer record, and clear next action.
            </p>
          </div>

          <p className="desper-tabular text-xs font-medium text-[#5C606B]">
            Sample walkthrough · Step {step.num} of {WORKFLOW_STEPS.length}
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          {/* Left: Numbered Steps (compact 2x3/3x2 grid on mobile, vertical list on desktop) */}
          <div
            role="tablist"
            aria-label="How the workflow works steps"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1 lg:gap-1.5"
          >
            {WORKFLOW_STEPS.map((item, idx) => {
              const isActive = idx === activeIdx;
              const isPast = idx < activeIdx;
              return (
                <button
                  key={item.id}
                  id={`workflow-tab-${item.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`workflow-panel-${item.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectStep(idx)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative flex min-h-[48px] w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none lg:px-4 lg:py-3.5 ${
                    isActive
                      ? "bg-[#F5F6F8] text-[#141518] shadow-[0_8px_22px_-14px_rgba(20,21,24,0.14)]"
                      : "text-[#52555E] hover:bg-[#F5F6F8]/65 hover:text-[#141518]"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="studio-workflow-bar"
                      transition={SPRING_FLAT}
                      className="absolute top-2.5 bottom-2.5 left-0 hidden w-[3px] rounded-full bg-[#FACC15] lg:block"
                      aria-hidden="true"
                    />
                  ) : null}

                  <span
                    className={`desper-tabular mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#FACC15] text-[#141518]"
                        : isPast
                          ? "bg-[#E8ECF2] text-[#141518]"
                          : "bg-[#F5F6F8] text-[#5C606B] ring-1 ring-[#DCE0E8]"
                    }`}
                  >
                    {isPast && !isActive ? (
                      <Check className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                    ) : (
                      item.num
                    )}
                  </span>

                  <div className="min-w-0">
                    <span className="block text-[14px] font-medium lg:hidden">
                      {item.shortLabel}
                    </span>
                    <span className="hidden text-[15.5px] font-medium leading-snug lg:block">
                      {item.title}
                    </span>
                    {isActive ? (
                      <span className="mt-1 hidden text-[13.5px] leading-[1.5] text-[#52555E] lg:block">
                        {item.summary}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Matching Interactive Product Preview Panel */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE0E8] bg-[#F5F6F8] shadow-[0_24px_56px_-28px_rgba(20,21,24,0.14)]">
            {/* Preview header bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE0E8] bg-white px-5 py-3.5 text-xs sm:px-7">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#FACC15]" aria-hidden="true" />
                <span className="font-semibold text-[#141518]">
                  Step {step.num} · {step.badge}
                </span>
              </div>
              <span className="desper-tabular text-[#5C606B]">{step.time}</span>
            </div>

            {/* Mobile active step title + summary */}
            <div className="border-b border-[#DCE0E8] bg-white/75 px-5 py-3 lg:hidden">
              <p className="text-[15px] font-semibold text-[#141518]">{step.title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#52555E]">{step.summary}</p>
            </div>

            {/* Swapping Preview Body */}
            <div className="min-h-[300px] p-5 sm:p-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step.id}
                  id={`workflow-panel-${step.id}`}
                  role="tabpanel"
                  aria-labelledby={`workflow-tab-${step.id}`}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className="space-y-4"
                >
                  {activeIdx === 0 ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-[#E8ECF2] px-3 py-1 font-medium text-[#141518]">
                          Source: Clinic booking link
                        </span>
                        <span className="text-[#5C606B]">Incoming WhatsApp message · Free from Meta</span>
                      </div>

                      <div className="max-w-lg rounded-2xl rounded-bl-md border border-[#DCE0E8] bg-white p-5 shadow-[0_8px_20px_-14px_rgba(20,21,24,0.12)]">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 items-center justify-center rounded-full bg-[#E8ECF2] text-xs font-semibold text-[#141518]">
                            RS
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#141518]">Riya Sharma</p>
                            <p className="text-[11px] text-[#5C606B]">Sample patient · WhatsApp</p>
                          </div>
                        </div>
                        <p className="mt-3.5 text-[16px] leading-[1.5] text-[#141518]">
                          &ldquo;Hi, is Dr. Asha free tomorrow morning for a dental checkup?&rdquo;
                        </p>
                        <p className="mt-2 text-[11px] text-[#5C606B]">10:14 AM · Received</p>
                      </div>

                      <p className="text-[13.5px] leading-relaxed text-[#52555E]">
                        Customers simply message your regular WhatsApp Business number—no new app or
                        form required.
                      </p>
                    </div>
                  ) : activeIdx === 1 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#141518]">Shared team inbox</span>
                        <span className="rounded-full bg-[#FACC15] px-2.5 py-0.5 font-semibold text-[#141518]">
                          3 open
                        </span>
                      </div>
                      <div className="space-y-2">
                        {INBOX_ROWS.map((row, rIdx) => (
                          <div
                            key={row.name}
                            className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                              rIdx === 0
                                ? "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-white shadow-[0_8px_20px_-14px_rgba(20,21,24,0.12)]"
                                : "border-[#DCE0E8]/70 bg-white/70"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#141518]">{row.name}</p>
                              <p className="mt-0.5 truncate text-xs text-[#52555E]">{row.msg}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <span className="desper-tabular block text-[11px] text-[#5C606B]">
                                {row.time} AM
                              </span>
                              <span
                                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                                  rIdx === 0
                                    ? "bg-[#E8ECF2] text-[#141518]"
                                    : "bg-[#F5F6F8] text-[#52555E]"
                                }`}
                              >
                                {row.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[13px] text-[#52555E]">
                        Everyone at reception sees the same queue—nothing sits hidden on one phone.
                      </p>
                    </div>
                  ) : activeIdx === 2 ? (
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE0E8] bg-white px-4 py-2.5 text-xs">
                        <span className="font-semibold text-[#141518]">
                          Assigned to Vikram · Reception
                        </span>
                        <span className="rounded-full bg-[#E8ECF2] px-2.5 py-0.5 font-medium text-[#141518]">
                          Tag: Dental OPD
                        </span>
                      </div>

                      <div className="rounded-xl border border-dashed border-[#DCE0E8] bg-[#E8ECF2]/65 px-4 py-2.5 text-xs text-[#52555E]">
                        <strong className="font-semibold text-[#141518]">Private team note:</strong>{" "}
                        Patient prefers morning slot before 12 PM. (Customer cannot see this.)
                      </div>

                      <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-md border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-white p-4 text-[14.5px] leading-[1.5] text-[#141518] shadow-[0_8px_20px_-14px_rgba(20,21,24,0.12)]">
                        <p>
                          Hi Riya! Dr. Asha is free tomorrow morning at 10:00 AM, 10:30 AM, or
                          11:30 AM. Which timing works best?
                        </p>
                        <p className="mt-2 flex items-center justify-end gap-1 text-[11px] text-[#5C606B]">
                          <span>Vikram · 10:15 AM</span>
                          <CheckCheck className="size-3.5 text-[#854D0E]" aria-hidden="true" />
                        </p>
                      </div>
                    </div>
                  ) : activeIdx === 3 ? (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-[#DCE0E8] bg-white p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#141518]">
                              Dr. Asha · Tomorrow
                            </p>
                            <p className="text-xs text-[#5C606B]">
                              Tap a time slot to preview confirmation &amp; reminders
                            </p>
                          </div>
                          <span className="desper-tabular rounded-full bg-[#E8ECF2] px-2.5 py-1 text-[11px] font-semibold text-[#141518]">
                            APT-7M2Q
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {SAMPLE_SLOTS.map((slot) => {
                            const chosen = slot === selectedSlot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedSlot(slot)}
                                className={`desper-tabular min-h-[40px] rounded-full px-4 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none ${
                                  chosen
                                    ? "bg-[#FACC15] text-[#141518]"
                                    : "border border-[#DCE0E8] bg-[#F5F6F8] text-[#141518] hover:bg-[#E8ECF2]"
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-4 rounded-xl border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#F5F6F8] px-4 py-3 text-xs text-[#141518]">
                          <p className="font-semibold">
                            Confirmed: Riya Sharma · Tomorrow {selectedSlot}
                          </p>
                          <p className="mt-1 text-[#52555E]">
                            Waitlist alerts waiting patients inside open 24h windows—first YES locks the slot.
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE0E8] bg-white px-3.5 py-3 text-xs text-[#141518]">
                          <Bell className="size-4 shrink-0 text-[#854D0E]" aria-hidden="true" />
                          <span>24h reminder scheduled ({selectedSlot})</span>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE0E8] bg-white px-3.5 py-3 text-xs text-[#141518]">
                          <Bell className="size-4 shrink-0 text-[#52555E]" aria-hidden="true" />
                          <span>1h reminder (requires hourly cron)</span>
                        </div>
                      </div>
                    </div>
                  ) : activeIdx === 4 ? (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-[#DCE0E8] bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-base font-semibold text-[#141518]">Riya Sharma</p>
                            <p className="text-xs text-[#5C606B]">
                              Sample customer record · Linked to WhatsApp chat
                            </p>
                          </div>
                          <span className="desper-tabular rounded-full bg-[#E8ECF2] px-3 py-1 text-xs font-semibold text-[#141518]">
                            Value: ₹1,500
                          </span>
                        </div>

                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E8ECF2] pt-4 text-xs sm:grid-cols-3">
                          <div>
                            <dt className="text-[#5C606B]">Owner</dt>
                            <dd className="mt-0.5 font-medium text-[#141518]">Vikram</dd>
                          </div>
                          <div>
                            <dt className="text-[#5C606B]">Visit</dt>
                            <dd className="desper-tabular mt-0.5 font-medium text-[#141518]">
                              Tomorrow {selectedSlot}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#5C606B]">Source</dt>
                            <dd className="mt-0.5 font-medium text-[#141518]">Booking link</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="rounded-xl border border-[#DCE0E8] bg-white p-4">
                        <p className="text-xs font-semibold text-[#141518]">
                          Sales &amp; appointment pipeline
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {PIPELINE_STAGES.map((st) => (
                            <div
                              key={st.name}
                              className={`rounded-lg border px-2.5 py-2 text-center text-[11.5px] font-medium ${
                                st.active
                                  ? "border-[#141518]/15 border-t-[3px] border-t-[#FACC15] bg-[#F5F6F8] text-[#141518]"
                                  : st.done
                                    ? "border-[#DCE0E8] bg-[#E8ECF2] text-[#141518]"
                                    : "border-[#DCE0E8] bg-white text-[#5C606B]"
                              }`}
                            >
                              {st.name}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-white p-5">
                        <p className="text-xs font-medium text-[#5C606B]">Final status</p>
                        <p className="mt-1 text-lg font-semibold text-[#141518]">
                          Visit completed · ₹1,500 recorded
                        </p>
                        <p className="mt-1.5 text-sm text-[#52555E]">
                          <strong className="font-medium text-[#141518]">Next action:</strong>{" "}
                          Follow-up note saved &amp; routine check-up template ready to send (STOP
                          opt-outs are skipped when you send).
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: "Booked", value: "18" },
                          { label: "Open slots", value: "7" },
                          { label: "Cancelled", value: "2" },
                        ].map((m) => (
                          <div
                            key={m.label}
                            className="rounded-xl border border-[#DCE0E8] bg-white p-4 text-center"
                          >
                            <p className="desper-tabular text-2xl font-semibold text-[#141518]">
                              {m.value}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[#5C606B]">{m.label}</p>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-[#5C606B]">
                        Sample 8:00 AM clinic summary (hourly cron required) · Export contacts,
                        deals, templates &amp; conversation records in CSV/JSON anytime.
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Progress Indicator + Mouse/Touch/Keyboard Prev/Next Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE0E8] bg-white px-5 py-4 sm:px-7">
              <div className="min-w-[160px] flex-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8ECF2]">
                  <motion.div
                    className="h-full rounded-full bg-[#FACC15]"
                    animate={{ width: `${progressPct}%` }}
                    transition={reducedMotion ? { duration: 0 } : SPRING_FLAT}
                  />
                </div>
                <p className="desper-tabular mt-1.5 text-[11.5px] text-[#5C606B]">
                  Step {step.num} of {WORKFLOW_STEPS.length} · Use arrow keys or tap any step
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selectStep(activeIdx - 1)}
                  aria-label="Previous workflow step"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE0E8] bg-white text-[#141518] transition-[background-color,transform] duration-150 hover:bg-[#F5F6F8] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => selectStep(activeIdx + 1)}
                  className="inline-flex h-10 items-center gap-1 rounded-full bg-[#FACC15] px-4 text-xs font-semibold text-[#141518] transition-[background-color,transform] duration-150 hover:bg-[#EAB308] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
                >
                  <span>{activeIdx === WORKFLOW_STEPS.length - 1 ? "Start over" : "Next step"}</span>
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
