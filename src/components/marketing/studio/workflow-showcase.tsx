"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  GitBranch,
  Kanban,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";

import { useReducedMotion } from "@/lib/motion";

const EASE_OUT: [number, number, number, number] = [0.2, 0, 0, 1];
const SPRING_FLAT = { type: "spring" as const, duration: 0.36, bounce: 0 };

interface WorkflowBranch {
  label: string;
  routeTo: string;
  note: string;
}

interface WorkflowScenario {
  id: string;
  label: string;
  customer: string;
  initials: string;
  source: string;
  incomingText: string;
  incomingTime: string;
  unreadInboxCount: number;
  owner: string;
  tag: string;
  keywordHint: string;
  branches: readonly WorkflowBranch[];
  slotHeading: string;
  slotSubtitle: string;
  slots: readonly string[];
  bookingCode: string;
  reminder1Prefix: string;
  reminder2: string;
  waitlistNote: string;
  stages: readonly { name: string; count: number; value?: string; active?: boolean }[];
  safetyScore: number;
  safetySummary: string;
  reportTitle: string;
  reportMetrics: readonly { label: string; value: string }[];
  inboxQueue: readonly { name: string; preview: string; time: string; badge: string }[];
}

const WORKFLOW_SCENARIOS: readonly WorkflowScenario[] = [
  {
    id: "clinic",
    label: "Clinic Booking",
    customer: "Riya Sharma",
    initials: "RS",
    source: "Booking link",
    incomingText: "Hi, is Dr. Anita free tomorrow morning for a dental checkup?",
    incomingTime: "10:14 AM",
    unreadInboxCount: 3,
    owner: "Vikram (Reception)",
    tag: "OPD · Dental",
    keywordHint: '"appointment", "doctor", "opd"',
    branches: [
      { label: "Book OPD Visit", routeTo: "Assign → Dr. Anita slots", note: "Opens live available slots inside chat" },
      { label: "Reschedule", routeTo: "Show open timings", note: "Frees old slot and alerts waitlist" },
      { label: "Clinic Timings", routeTo: "Instant reply", note: "Mon–Sat · 9:00 AM to 7:00 PM" },
    ],
    slotHeading: "Dr. Anita · Tomorrow",
    slotSubtitle: "Tap a time to preview instant confirmation",
    slots: ["10:00 AM", "10:30 AM", "11:30 AM"],
    bookingCode: "APT-7M2Q",
    reminder1Prefix: "24h reminder queued · Tomorrow",
    reminder2: "1h reminder queued · Before visit",
    waitlistNote: "If cancelled, waitlisted patients get a first-YES-wins alert.",
    stages: [
      { name: "New Request", count: 6 },
      { name: "Slot Booked", count: 14, value: "₹1,500", active: true },
      { name: "Completed", count: 22 },
    ],
    safetyScore: 92,
    safetySummary: "7-point check clear · 2 STOP opt-outs skipped automatically",
    reportTitle: "Daily 8:00 AM clinic summary (sample)",
    reportMetrics: [
      { label: "Booked", value: "18" },
      { label: "Open slots", value: "7" },
      { label: "Cancelled", value: "2" },
    ],
    inboxQueue: [
      { name: "Riya Sharma", preview: "Dental checkup tomorrow morning?", time: "10:14", badge: "Vikram" },
      { name: "Aman Verma", preview: "Can I shift my 4 PM visit to 5?", time: "10:09", badge: "Waitlist" },
      { name: "Kavita Nair", preview: "Need clinic address & parking", time: "09:58", badge: "Replied" },
    ],
  },
  {
    id: "realestate",
    label: "Real Estate Visit",
    customer: "Rohan Deshmukh",
    initials: "RD",
    source: "Click-to-WhatsApp Ad",
    incomingText: "Saw your Whitefield 3BHK listing. Can we schedule a site visit Saturday?",
    incomingTime: "11:22 AM",
    unreadInboxCount: 5,
    owner: "Ananya (Area Lead)",
    tag: "3BHK · Hot",
    keywordHint: '"flat", "3bhk", "brochure"',
    branches: [
      { label: "3BHK Visit", routeTo: "Assign → Ananya", note: "Adds 3BHK + Hot tag automatically" },
      { label: "2BHK Floor Plan", routeTo: "Send single bubble", note: "Shares price band + brochure prompt" },
      { label: "Investor Call", routeTo: "Assign → Senior Desk", note: "Moves to Discovery stage" },
    ],
    slotHeading: "Whitefield Project · Sat",
    slotSubtitle: "Tap a walkthrough slot to preview confirmation",
    slots: ["11:00 AM", "2:30 PM", "4:30 PM"],
    bookingCode: "VST-4K9P",
    reminder1Prefix: "24h alert queued · Saturday",
    reminder2: "1h alert queued · Before walkthrough",
    waitlistNote: "72h free Meta window from Click-to-WhatsApp Ad click.",
    stages: [
      { name: "Ad Enquiry", count: 11 },
      { name: "Visit Booked", count: 7, value: "₹1.45 Cr", active: true },
      { name: "Negotiation", count: 3 },
    ],
    safetyScore: 89,
    safetySummary: "7-point check clear · Opt-outs excluded before brochure follow-up",
    reportTitle: "Team pipeline snapshot (sample)",
    reportMetrics: [
      { label: "Visits set", value: "7" },
      { label: "Open leads", value: "11" },
      { label: "Hot tags", value: "5" },
    ],
    inboxQueue: [
      { name: "Rohan Deshmukh", preview: "Whitefield 3BHK Saturday visit?", time: "11:22", badge: "Ananya" },
      { name: "Sneha Kulkarni", preview: "Please send payment schedule", time: "11:10", badge: "3BHK" },
      { name: "Vikram Joshi", preview: "Ready-to-move 2BHK options?", time: "10:48", badge: "Ad lead" },
    ],
  },
  {
    id: "coaching",
    label: "Coaching Admissions",
    customer: "Meera Krishnan",
    initials: "MK",
    source: "Direct WhatsApp",
    incomingText: "Please share evening NEET batch fees and book a free demo class.",
    incomingTime: "02:05 PM",
    unreadInboxCount: 4,
    owner: "Maya (Counsellor)",
    tag: "Demo · Evening",
    keywordHint: '"fees", "batch", "demo"',
    branches: [
      { label: "Evening Demo", routeTo: "Assign → Maya", note: "Saves demo seat & sends checklist" },
      { label: "Weekend Batch", routeTo: "Send single bubble", note: "Consolidates syllabus + fees cleanly" },
      { label: "Counsellor Call", routeTo: "Queue callback", note: "Flags parent for same-day follow-up" },
    ],
    slotHeading: "NEET Demo Batch · Wed",
    slotSubtitle: "Tap a demo seat to preview reminder setup",
    slots: ["5:00 PM", "6:00 PM", "7:30 PM"],
    bookingCode: "DMO-8R1T",
    reminder1Prefix: "24h alert queued · Wednesday",
    reminder2: "1h alert queued · Join link reminder",
    waitlistNote: "Missed-demo follow-up template ready in one click.",
    stages: [
      { name: "Syllabus Sent", count: 19 },
      { name: "Demo Booked", count: 12, value: "₹85,000", active: true },
      { name: "Enrolled", count: 9 },
    ],
    safetyScore: 95,
    safetySummary: "7-point check clear · Single-bubble fee reply saves per-send cost",
    reportTitle: "Admissions desk snapshot (sample)",
    reportMetrics: [
      { label: "Demo seats", value: "12" },
      { label: "Enrolled", value: "9" },
      { label: "Callbacks", value: "4" },
    ],
    inboxQueue: [
      { name: "Meera Krishnan", preview: "Evening NEET batch fees & demo?", time: "14:05", badge: "Maya" },
      { name: "Karan Gill", preview: "Installment dates for Q1 cohort", time: "13:42", badge: "Fees" },
      { name: "Ananya Verma", preview: "Missed yesterday's live demo", time: "13:18", badge: "Follow-up" },
    ],
  },
];

const STEP_META = [
  { id: 0, code: "01", role: "Trigger", title: "Message arrives", icon: MessageSquare },
  { id: 1, code: "02", role: "Route", title: "Draft-safe flow & owner", icon: GitBranch },
  { id: 2, code: "03", role: "Book", title: "Slot, reminders & waitlist", icon: CalendarDays },
  { id: 3, code: "04", role: "Track", title: "Sales board & safety", icon: Kanban },
] as const;

export function WorkflowShowcase() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.2 });

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(1);
  const [hovered, setHovered] = useState(false);

  const scenario = WORKFLOW_SCENARIOS[scenarioIdx];
  const selectedSlot = scenario.slots[selectedSlotIdx] ?? scenario.slots[0];
  const selectedBranch = scenario.branches[selectedBranchIdx] ?? scenario.branches[0];

  useEffect(() => {
    if (reducedMotion || !isInView || hovered) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEP_META.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isInView, hovered]);

  function switchScenario(nextIdx: number) {
    setScenarioIdx(nextIdx);
    setSelectedBranchIdx(0);
    setSelectedSlotIdx(1);
  }

  return (
    <section
      id="journey"
      ref={sectionRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="scroll-mt-20 w-full border-y border-[#D7D8DC] bg-white py-20 text-[#131417] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        {/* Heading + Business Workflow Switcher */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] text-[#7A4600] uppercase">
              Visual workflow · Sample walkthrough
            </p>
            <h2 className="mt-2.5 text-[clamp(2.1rem,4.3vw,3.4rem)] leading-[1.05] font-medium tracking-[-0.035em] text-[#131417]">
              See how every WhatsApp chat moves from hello to booked.
            </h2>
            <p className="mt-3.5 max-w-xl text-[16px] leading-[1.6] text-[#46494F]">
              Click any step below to inspect the real Desper flow—shared inbox, draft-safe
              button routing, slot reminders, waitlist refill, and sales tracking connected in
              one view.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Workflow examples"
            className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-[#E9EAEC] p-1"
          >
            {WORKFLOW_SCENARIOS.map((item, idx) => {
              const active = idx === scenarioIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchScenario(idx)}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#131417] focus-visible:outline-none ${
                    active ? "text-[#131417]" : "text-[#46494F] hover:text-[#131417]"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="studio-wf-scenario"
                      transition={SPRING_FLAT}
                      className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(19,20,23,0.12)]"
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Outer Brushed-Silver Bezel framing the Connected Dot-Grid Workflow Canvas */}
        <div
          className={`desper-stage-frame mt-11 rounded-[28px] p-2.5 sm:p-4 ${
            hovered ? "desper-flow-paused" : ""
          }`}
        >
          <div className="desper-workflow-canvas overflow-hidden rounded-[20px] border border-[#D7D8DC] p-4 sm:p-7">
            {/* Connected 4-Stage Node Rail */}
            <div className="grid grid-cols-1 gap-0 lg:grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr] lg:items-stretch">
              {STEP_META.map((meta, idx) => {
                const Icon = meta.icon;
                const isSelected = activeStep === idx;
                const isPassed = idx < activeStep;
                return (
                  <div key={meta.id} className="contents">
                    <button
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      aria-pressed={isSelected}
                      className={`group relative flex min-w-0 flex-col justify-between rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#131417] focus-visible:outline-none ${
                        isSelected
                          ? "border-[#D7D8DC] bg-white shadow-[0_14px_30px_-14px_rgba(19,20,23,0.16)]"
                          : "border-[#D7D8DC] bg-white/85 hover:bg-white"
                      }`}
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="studio-wf-node-bar"
                          transition={SPRING_FLAT}
                          className="absolute inset-x-4 top-0 h-[3px] rounded-b-full bg-[#F5B700]"
                          aria-hidden="true"
                        />
                      ) : null}

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isSelected
                                ? "bg-[#1E2024] text-[#F5B700]"
                                : isPassed
                                  ? "bg-[#FEF3C7] text-[#7A4600]"
                                  : "bg-[#E9EAEC] text-[#46494F]"
                            }`}
                          >
                            <Icon className="size-3" strokeWidth={1.75} aria-hidden="true" />
                            <span>{meta.role}</span>
                          </span>
                          <span className="desper-tabular text-[11px] font-medium text-[#5A5D66]">
                            {meta.code}
                          </span>
                        </div>

                        <p className="mt-3 text-[15px] font-semibold tracking-[-0.015em] text-[#131417]">
                          {meta.title}
                        </p>

                        {/* Compact live summary unique to each node */}
                        <div className="mt-2.5 text-[12.5px] leading-[1.45] text-[#46494F]">
                          {idx === 0 ? (
                            <p className="line-clamp-2">
                              <strong className="font-medium text-[#131417]">
                                {scenario.customer}:
                              </strong>{" "}
                              &ldquo;{scenario.incomingText}&rdquo;
                            </p>
                          ) : idx === 1 ? (
                            <p className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md bg-[#F4F4F5] px-1.5 py-0.5 text-[11.5px] font-medium text-[#131417]">
                                {selectedBranch.label}
                              </span>
                              <span className="text-[#5A5D66]">→ {scenario.owner.split(" ")[0]}</span>
                            </p>
                          ) : idx === 2 ? (
                            <p className="flex items-center gap-1.5">
                              <span className="desper-tabular font-semibold text-[#131417]">
                                {selectedSlot}
                              </span>
                              <span className="text-[#5A5D66]">· 24h &amp; 1h alerts</span>
                            </p>
                          ) : (
                            <p className="flex items-center justify-between gap-2">
                              <span className="truncate font-medium text-[#131417]">
                                {scenario.stages[1].name}
                              </span>
                              <span className="desper-tabular shrink-0 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#7A4600]">
                                {scenario.safetyScore}/100
                              </span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-[#E9EAEC] pt-2.5 text-[11px] font-medium text-[#5A5D66]">
                        <span>{isSelected ? "Viewing details" : "Inspect step"}</span>
                        <ArrowRight
                          className={`size-3 transition-transform duration-150 ${
                            isSelected ? "translate-x-0.5 text-[#7A4600]" : "group-hover:translate-x-0.5"
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </button>

                    {idx < STEP_META.length - 1 ? (
                      <>
                        <div
                          className="relative hidden items-center justify-center lg:flex"
                          aria-hidden="true"
                        >
                          <span className="h-[2px] w-full bg-[#C8CAD0]" />
                          {!reducedMotion ? (
                            <span
                              className="desper-flow-packet absolute left-0 size-2 rounded-full bg-[#F5B700] ring-2 ring-[#FEF3C7]"
                              style={{ animationDelay: `${idx * 0.45}s` }}
                            />
                          ) : null}
                        </div>
                        <div
                          className="flex justify-center lg:hidden"
                          aria-hidden="true"
                        >
                          <span className="h-4 w-[2px] bg-[#C8CAD0]" />
                        </div>
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Connected Live Software Stage Detail Panel */}
            <div className="mt-5 overflow-hidden rounded-2xl border border-[#D7D8DC] bg-white shadow-[0_18px_40px_-24px_rgba(19,20,23,0.14)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9EAEC] bg-[#F4F4F5] px-5 py-3 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-[#131417]">
                  <span className="size-2 rounded-full bg-[#F5B700]" aria-hidden="true" />
                  <span>
                    Step {STEP_META[activeStep].code}: {STEP_META[activeStep].title} · {scenario.label}
                  </span>
                </span>
                <span className="text-[#5A5D66]">
                  Sample interface · Draft flows stay paused until you switch live
                </span>
              </div>

              <div className="p-5 sm:p-7">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${scenario.id}-${activeStep}`}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                  >
                    {activeStep === 0 ? (
                      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
                        <div className="rounded-xl border border-[#D7D8DC] bg-[#F4F4F5] p-3">
                          <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-semibold text-[#5A5D66]">
                            <span className="inline-flex items-center gap-1.5 text-[#131417]">
                              <Users className="size-3.5" aria-hidden="true" />
                              Shared team inbox
                            </span>
                            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[#7A4600]">
                              {scenario.unreadInboxCount} open
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {scenario.inboxQueue.map((row, idx) => (
                              <div
                                key={row.name}
                                className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5 text-xs ${
                                  idx === 0
                                    ? "border-[#D7D8DC] border-l-[3px] border-l-[#F5B700] bg-white"
                                    : "border-transparent bg-white/70"
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#131417]">{row.name}</p>
                                  <p className="truncate text-[#5A5D66]">{row.preview}</p>
                                </div>
                                <div className="shrink-0 text-right">
                                  <span className="desper-tabular block text-[10.5px] text-[#5A5D66]">
                                    {row.time}
                                  </span>
                                  <span className="mt-1 inline-block rounded bg-[#E9EAEC] px-1.5 py-0.5 text-[10px] font-medium text-[#131417]">
                                    {row.badge}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9EAEC] px-3 py-1 text-[11.5px] font-medium text-[#131417]">
                            Source: {scenario.source}
                          </span>
                          <div className="rounded-2xl rounded-bl-md border border-[#D7D8DC] bg-[#F4F4F5] p-4 text-[15px] leading-[1.55] text-[#131417]">
                            &ldquo;{scenario.incomingText}&rdquo;
                            <p className="mt-2 text-xs text-[#5A5D66]">
                              {scenario.customer} · {scenario.incomingTime} · Incoming chat is free from Meta
                            </p>
                          </div>
                          <p className="text-[14.5px] leading-[1.6] text-[#46494F]">
                            Every customer message lands in one team inbox instead of personal
                            phones—tagged with where they came from so nobody asks the same
                            question twice.
                          </p>
                        </div>
                      </div>
                    ) : activeStep === 1 ? (
                      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                        <div className="space-y-3 rounded-xl border border-[#D7D8DC] bg-[#F4F4F5] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#131417]">
                              Keyword trigger: <span className="font-normal text-[#46494F]">{scenario.keywordHint}</span>
                            </span>
                            <span className="rounded-full bg-[#1E2024] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#F5B700]">
                              Draft-safe
                            </span>
                          </div>
                          <p className="text-xs text-[#5A5D66]">
                            Tap a customer reply button to preview the route:
                          </p>
                          <div className="grid gap-2 sm:grid-cols-3">
                            {scenario.branches.map((branch, idx) => {
                              const picked = idx === selectedBranchIdx;
                              return (
                                <button
                                  key={branch.label}
                                  type="button"
                                  onClick={() => setSelectedBranchIdx(idx)}
                                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-[border-color,background-color,transform] active:scale-[0.96] ${
                                    picked
                                      ? "border-[#131417] bg-[#F5B700] text-[#131417]"
                                      : "border-[#D7D8DC] bg-white text-[#131417] hover:bg-[#E9EAEC]"
                                  }`}
                                >
                                  {branch.label}
                                </button>
                              );
                            })}
                          </div>
                          <div className="flex items-center gap-2.5 rounded-xl border border-[#D7D8DC] bg-white px-4 py-3 text-xs">
                            <ArrowRight className="size-3.5 shrink-0 text-[#7A4600]" aria-hidden="true" />
                            <span>
                              <strong className="font-semibold text-[#131417]">
                                {selectedBranch.routeTo}
                              </strong>
                              <span className="text-[#46494F]"> · {selectedBranch.note}</span>
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className="text-xs font-semibold tracking-[0.04em] text-[#7A4600] uppercase">
                            Clear ownership
                          </p>
                          <h3 className="text-xl font-medium tracking-[-0.025em] text-[#131417]">
                            Assigned to {scenario.owner}
                          </h3>
                          <p className="text-[14.5px] leading-[1.6] text-[#46494F]">
                            Templates install as safe Drafts—nothing sends live automatically
                            until you review the buttons and turn it on. Optional AI drafting
                            uses your own key so you stay in control.
                          </p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 font-medium text-[#7A4600]">
                              Tag: {scenario.tag}
                            </span>
                            <span className="rounded-full bg-[#E9EAEC] px-2.5 py-1 font-medium text-[#131417]">
                              Private notes included
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : activeStep === 2 ? (
                      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
                        <div className="rounded-xl border border-[#D7D8DC] bg-[#F4F4F5] p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-[#131417]">
                                {scenario.slotHeading}
                              </p>
                              <p className="text-xs text-[#5A5D66]">{scenario.slotSubtitle}</p>
                            </div>
                            <span className="desper-tabular rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#131417] ring-1 ring-[#D7D8DC]">
                              {scenario.bookingCode}
                            </span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {scenario.slots.map((slot, idx) => {
                              const picked = idx === selectedSlotIdx;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => setSelectedSlotIdx(idx)}
                                  className={`desper-tabular rounded-full px-4 py-2 text-xs font-semibold transition-[background-color,color,transform] active:scale-[0.96] ${
                                    picked
                                      ? "bg-[#F5B700] text-[#131417]"
                                      : "border border-[#D7D8DC] bg-white text-[#131417] hover:bg-[#E9EAEC]"
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-4 rounded-xl border border-[#D7D8DC] border-l-[3px] border-l-[#F5B700] bg-white px-4 py-3 text-xs text-[#131417]">
                            <p className="flex items-center justify-between font-medium">
                              <span>
                                Confirmed: {scenario.customer} · {selectedSlot}
                              </span>
                              <CheckCheck className="size-3.5 text-[#7A4600]" aria-hidden="true" />
                            </p>
                            <p className="mt-1 text-[#5A5D66]">{scenario.waitlistNote}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-start gap-3 rounded-xl border border-[#D7D8DC] bg-white p-3.5">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#7A4600]">
                              <Bell className="size-4" strokeWidth={1.7} aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-sm font-medium text-[#131417]">
                                {scenario.reminder1Prefix} {selectedSlot}
                              </p>
                              <p className="text-xs text-[#5A5D66]">
                                Helps cut down forgotten visits without manual calls.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3 rounded-xl border border-[#D7D8DC] bg-white p-3.5">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E9EAEC] text-[#131417]">
                              <Check className="size-4" strokeWidth={1.8} aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-sm font-medium text-[#131417]">
                                {scenario.reminder2}
                              </p>
                              <p className="text-xs text-[#5A5D66]">
                                Patients can reschedule or cancel directly inside WhatsApp.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                        <div className="space-y-4">
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            {scenario.stages.map((st) => (
                              <div
                                key={st.name}
                                className={`rounded-xl border p-3.5 ${
                                  st.active
                                    ? "border-[#D7D8DC] border-t-[3px] border-t-[#F5B700] bg-[#F4F4F5]"
                                    : "border-[#D7D8DC] bg-white"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-medium text-[#46494F]">{st.name}</span>
                                  <span className="desper-tabular rounded-full bg-white px-2 py-0.5 font-semibold text-[#131417] ring-1 ring-[#D7D8DC]">
                                    {st.count}
                                  </span>
                                </div>
                                {st.value ? (
                                  <p className="desper-tabular mt-2.5 text-sm font-semibold text-[#131417]">
                                    {scenario.customer} · {st.value}
                                  </p>
                                ) : (
                                  <p className="mt-2.5 text-xs text-[#5A5D66]">Linked to chats</p>
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="flex items-start gap-3 rounded-xl border border-[#D7D8DC] bg-[#F4F4F5] p-3.5 text-xs">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#1E2024] text-[#F5B700]">
                              <ShieldCheck className="size-4" strokeWidth={1.7} aria-hidden="true" />
                            </span>
                            <div>
                              <p className="font-semibold text-[#131417]">
                                Pre-send safety score: {scenario.safetyScore}/100
                              </p>
                              <p className="mt-0.5 text-[#46494F]">{scenario.safetySummary}</p>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-[#D7D8DC] bg-[#E9EAEC] p-5">
                          <p className="text-xs font-semibold text-[#131417]">
                            {scenario.reportTitle}
                          </p>
                          <div className="mt-4 grid grid-cols-3 gap-2.5">
                            {scenario.reportMetrics.map((m) => (
                              <div
                                key={m.label}
                                className="rounded-lg bg-white p-3 text-center ring-1 ring-[#D7D8DC]"
                              >
                                <p className="desper-tabular text-2xl font-semibold text-[#131417]">
                                  {m.value}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#5A5D66]">{m.label}</p>
                              </div>
                            ))}
                          </div>
                          <p className="mt-3 text-[11.5px] leading-relaxed text-[#46494F]">
                            Every record exports to spreadsheet in one click. Your customer
                            list stays yours even if you cancel.
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
