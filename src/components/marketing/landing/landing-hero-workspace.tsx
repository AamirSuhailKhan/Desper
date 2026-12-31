"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCheck,
  Pause,
  Play,
  RotateCcw,
  Send,
  Tag,
} from "lucide-react";

import { useLandingSession } from "@/hooks/use-landing-session";
import { resolveLandingAuthCta } from "@/lib/landing/helpers";
import { EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface DemoMessage {
  id: string;
  sender: "customer" | "team";
  text: string;
  time: string;
}

interface WorkspaceScenario {
  id: string;
  initials: string;
  name: string;
  businessType: string;
  preview: string;
  time: string;
  phoneDisplay: string;
  owner: string;
  interest: string;
  source: string;
  dealValue: string;
  tags: readonly string[];
  customerMessage: DemoMessage;
  teamReply: DemoMessage;
  followUpNote: string;
  finalStageIdx: number;
}

const STAGE_STEPS = [
  { id: 0, label: "Customer messages" },
  { id: 1, label: "Appears in inbox" },
  { id: 2, label: "Teammate replies" },
  { id: 3, label: "Details saved" },
  { id: 4, label: "Sale moves forward" },
] as const;

const DEAL_STAGES = ["New enquiry", "Qualified", "Visit booked", "Proposal", "Won"] as const;

const WORKSPACE_SCENARIOS: readonly WorkspaceScenario[] = [
  {
    id: "rohan",
    initials: "RK",
    name: "Rohan Kulkarni",
    businessType: "Real Estate",
    preview: "Is the 3BHK flat open Saturday?",
    time: "10:14 AM",
    phoneDisplay: "+91 98••• ••412",
    owner: "Ananya Sharma",
    interest: "3BHK · Saturday morning",
    source: "Property ad on WhatsApp",
    dealValue: "₹1,45,00,000",
    tags: ["3BHK", "Whitefield", "Site visit"],
    customerMessage: {
      id: "rk-1",
      sender: "customer",
      text: "Hi, is the 3BHK sample flat open this Saturday around 11 AM?",
      time: "10:14 AM",
    },
    teamReply: {
      id: "rk-2",
      sender: "team",
      text: "Yes Rohan! Saturday 11 AM is open. I have reserved your slot and will share directions on Friday evening.",
      time: "10:15 AM",
    },
    followUpNote: "Reminder set for Friday 6 PM — share location pin.",
    finalStageIdx: 2,
  },
  {
    id: "priya",
    initials: "PN",
    name: "Priya Nair",
    businessType: "Hospital Desk",
    preview: "Need an evening dental checkup",
    time: "11:02 AM",
    phoneDisplay: "+91 99••• ••809",
    owner: "Vikram Patel",
    interest: "Dental checkup · Evening",
    source: "Clinic booking link",
    dealValue: "₹1,500",
    tags: ["OPD", "Evening slot", "Returning"],
    customerMessage: {
      id: "pn-1",
      sender: "customer",
      text: "Hello, can I book a dental consultation with Dr. Asha today after 5 PM?",
      time: "11:02 AM",
    },
    teamReply: {
      id: "pn-2",
      sender: "team",
      text: "Certainly Priya! 5:30 PM is open with Dr. Asha. Confirmed under Booking ID APT-4K9M.",
      time: "11:03 AM",
    },
    followUpNote: "Automatic reminder scheduled before the evening visit.",
    finalStageIdx: 2,
  },
  {
    id: "meera",
    initials: "MK",
    name: "Meera Krishnan",
    businessType: "Coaching",
    preview: "Evening batch fee & demo seat?",
    time: "12:20 PM",
    phoneDisplay: "+91 97••• ••224",
    owner: "Maya Rao",
    interest: "Evening foundation batch",
    source: "Parent enquiry",
    dealValue: "₹68,000",
    tags: ["Foundation", "Demo seat", "Parent"],
    customerMessage: {
      id: "mk-1",
      sender: "customer",
      text: "Could you share evening batch timings and book a free demo class for my daughter?",
      time: "12:20 PM",
    },
    teamReply: {
      id: "mk-2",
      sender: "team",
      text: "Evening batches run 6–8 PM Mon–Fri. I have reserved a free demo class this Wednesday.",
      time: "12:21 PM",
    },
    followUpNote: "Follow-up task added for Thursday morning after demo.",
    finalStageIdx: 2,
  },
];

function formatCurrentTime(): string {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  const period = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${period}`;
}

export function LandingHeroWorkspace() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const authCta = resolveLandingAuthCta(isAuthenticated);

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [step, setStep] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [draft, setDraft] = useState("");
  const [customReplies, setCustomReplies] = useState<Record<string, DemoMessage[]>>({});
  const replyCounter = useRef(0);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = workspaceRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView || reducedMotion) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev < STAGE_STEPS.length - 1) return prev + 1;
        setScenarioIdx((idx) => (idx + 1) % WORKSPACE_SCENARIOS.length);
        return 0;
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, [playing, inView, reducedMotion]);

  const active = WORKSPACE_SCENARIOS[scenarioIdx];
  const extras = customReplies[active.id] ?? [];
  const dealStageIdx = step >= 4 ? active.finalStageIdx : step >= 3 ? 1 : 0;
  const livePipelineSummary =
    step >= 4
      ? active.id === "rohan"
        ? "Visit booked · ₹1,45,00,000"
        : active.id === "priya"
          ? "Slot reserved · ₹1,500"
          : "Demo booked · ₹68,000"
      : step >= 2
        ? "Reply delivered"
        : "New message arrived";

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setStep(4);
    setPlaying(false);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    replyCounter.current += 1;
    const msg: DemoMessage = {
      id: `custom-${active.id}-${replyCounter.current}`,
      sender: "team",
      text,
      time: formatCurrentTime(),
    };
    setCustomReplies((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), msg],
    }));
    setDraft("");
    setStep(4);
    setPlaying(false);
  };

  return (
    <section
      aria-label="Desper overview and interactive workspace"
      className="relative overflow-x-clip bg-[#FFFFFF] pt-14 pb-16 sm:pt-20 sm:pb-24"
    >
      {/* Subtle architectural dot grid & soft light-silver radial glow behind hero headline */}
      <div
        aria-hidden="true"
        className="zl-hero-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Centered Editorial Hero */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASING.emphasizedOut }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F8F9FB] to-[#EAECEF] px-3.5 py-1 text-xs font-medium text-[#52525B] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
            <span>Official WhatsApp Business workspace</span>
          </span>

          <h1 className="mt-6 font-display text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-[#18181B] sm:text-6xl lg:text-[64px]">
            More conversations.
            <br />
            More customers.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#52525B] sm:text-lg">
            Reply faster on WhatsApp, book appointments, send safe follow-ups, and track every
            customer in one simple place.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={authCta.primaryHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FACC15] px-6 text-sm font-semibold text-[#18181B] transition-[background-color,transform] duration-150 hover:bg-[#EAB308] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
            >
              <span>{isAuthenticated ? "Open dashboard" : "Start 14-day free trial"}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] px-6 text-sm font-medium text-[#18181B] transition-[background-color,transform] duration-150 hover:bg-[#F4F5F7] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
            >
              <span>Explore live tour</span>
            </Link>
          </div>

          <p className="mt-4 text-xs text-[#52525B]">
            14-day free trial · No credit card · 0% extra message fee · Easy setup
          </p>
        </motion.div>

        {/* Elevated Light Silver Outer Bezel wrapping the Shared Inbox */}
        <motion.div
          id="platform"
          ref={workspaceRef}
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: EASING.emphasizedOut }}
          className="zl-bezel mt-12 scroll-mt-24 rounded-[20px] p-2 sm:mt-14 sm:p-3"
        >
          <div className="overflow-hidden rounded-[14px] border border-[#E2E5EC] bg-[#FFFFFF]">
            {/* App Chrome Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5EC] bg-gradient-to-b from-[#F8F9FB] to-[#EAECEF] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-[#DCE0E8]" />
                  <span className="size-2.5 rounded-full bg-[#DCE0E8]" />
                  <span className="size-2.5 rounded-full bg-[#DCE0E8]" />
                </div>
                <span className="text-xs font-semibold text-[#18181B]">Desper Shared Inbox</span>
                <span className="hidden items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#FFFFFF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#52525B] sm:inline-flex">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full bg-[#FACC15]",
                      playing && inView && !reducedMotion && "animate-pulse",
                    )}
                  />
                  <span>Live demo · Fictional data</span>
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`${active.id}-${step >= 4 ? "done" : step >= 2 ? "replied" : "new"}`}
                    initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    className="hidden items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#FFFFFF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#18181B] tabular-nums lg:inline-flex"
                  >
                    <span className="size-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
                    <span>{livePipelineSummary}</span>
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause workspace demo" : "Play workspace demo"}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE0E8] bg-[#FFFFFF] px-3 text-[11px] font-medium text-[#18181B] transition-colors hover:bg-[#F4F5F7]"
                >
                  {playing ? (
                    <>
                      <Pause className="size-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="size-3" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setPlaying(true);
                  }}
                  aria-label="Replay workspace demo from step 1"
                  className="inline-flex size-8 items-center justify-center rounded-md border border-[#DCE0E8] bg-[#FFFFFF] text-[#18181B] transition-colors hover:bg-[#F4F5F7]"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 5-Stage Interactive Progress Strip */}
            <div className="relative border-b border-[#E2E5EC] bg-[#FFFFFF]">
              <div className="flex gap-1 overflow-x-auto px-3 py-2.5 pr-8 sm:px-5 sm:pr-5">
                {STAGE_STEPS.map((st) => {
                  const reached = step >= st.id;
                  const current = step === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setStep(st.id);
                        setPlaying(false);
                      }}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                        current
                          ? "border-[#DCE0E8] bg-[#E6E9EF] font-semibold text-[#18181B]"
                          : reached
                            ? "border-transparent text-[#18181B] hover:bg-[#F4F5F7]"
                            : "border-transparent text-[#52525B] hover:bg-[#F4F5F7]",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-4 items-center justify-center rounded-full text-[10px] font-semibold",
                          current
                            ? "bg-[#FACC15] text-[#18181B]"
                            : reached
                              ? "bg-[#E6E9EF] text-[#18181B]"
                              : "bg-[#F4F5F7] text-[#52525B]",
                        )}
                      >
                        {reached && !current ? <Check className="size-2.5" /> : st.id + 1}
                      </span>
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#FFFFFF] to-transparent sm:hidden"
              />
            </div>

            {/* 3-Pane Realistic Workspace Body */}
            <div className="grid divide-y divide-[#E2E5EC] lg:grid-cols-[270px_1fr_280px] lg:divide-x lg:divide-y-0">
              {/* Pane 1: Conversation List */}
              <div className="bg-[#F8F9FB] p-3.5">
                <div className="mb-2.5 flex items-center justify-between px-1.5">
                  <span className="text-xs font-semibold text-[#18181B]">Conversations</span>
                  <span className="rounded-md bg-[#E6E9EF] px-2 py-0.5 text-[10px] font-medium text-[#18181B]">
                    {WORKSPACE_SCENARIOS.length} open
                  </span>
                </div>
                <div className="space-y-1.5">
                  {WORKSPACE_SCENARIOS.map((item, idx) => {
                    const selected = idx === scenarioIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectScenario(idx)}
                        className={cn(
                          "flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition-colors",
                          selected
                            ? "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
                            : "border-transparent hover:bg-[#EAECEF]/70",
                        )}
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F8F9FB] to-[#E6E9EF] text-[11px] font-semibold text-[#18181B]">
                          {item.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-[#18181B]">
                              {item.name}
                            </span>
                            <span className="shrink-0 text-[10px] text-[#52525B]">{item.time}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[#52525B]">{item.preview}</p>
                          <span className="mt-1 inline-block rounded border border-[#E2E5EC] bg-[#F4F5F7] px-1.5 py-0.5 text-[9.5px] font-medium text-[#52525B]">
                            {item.businessType}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pane 2: Active Conversation Thread */}
              <div className="flex min-h-[360px] flex-col justify-between bg-[#F4F5F7]/70">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] bg-[#FFFFFF] px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-full border border-[#DCE0E8] bg-[#E6E9EF] text-[11px] font-semibold text-[#18181B]">
                      {active.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">{active.name}</p>
                      <p className="text-[11px] text-[#52525B]">WhatsApp conversation · Example</p>
                    </div>
                  </div>
                  {step >= 1 ? (
                    <span className="rounded-full border border-[#DCE0E8] bg-[#F8F9FB] px-2.5 py-0.5 text-[10.5px] font-medium text-[#18181B]">
                      Assigned: {active.owner}
                    </span>
                  ) : null}
                </div>

                <div className="flex-1 space-y-3 p-5">
                  <AnimatePresence mode="popLayout">
                    <motion.div
                      key={active.customerMessage.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: EASING.emphasizedOut }}
                      className="max-w-[82%] rounded-2xl rounded-tl-sm border border-[#E2E5EC] bg-[#FFFFFF] px-4 py-3 text-sm leading-relaxed text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
                    >
                      <p>{active.customerMessage.text}</p>
                      <p className="mt-1 text-[10px] text-[#52525B] tabular-nums">
                        {active.customerMessage.time}
                      </p>
                    </motion.div>

                    {step >= 1 ? (
                      <motion.p
                        key={`${active.id}-notice`}
                        initial={reducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.25 }}
                        className="text-center text-[11px] text-[#52525B]"
                      >
                        Appeared in Desper shared inbox · Assigned to {active.owner}
                      </motion.p>
                    ) : null}

                    {step >= 2 ? (
                      <motion.div
                        key={active.teamReply.id}
                        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: EASING.emphasizedOut }}
                        className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm border border-[#DCE0E8] border-r-[3px] border-r-[#FACC15] bg-[#FFFFFF] px-4 py-3 text-sm leading-relaxed text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
                      >
                        <p>{active.teamReply.text}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#52525B] tabular-nums">
                          <span>
                            {active.owner} · {active.teamReply.time}
                          </span>
                          <CheckCheck className="size-3.5 text-[#EAB308]" aria-hidden="true" />
                        </p>
                      </motion.div>
                    ) : null}

                    {extras.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm border border-[#DCE0E8] bg-gradient-to-b from-[#F8F9FB] to-[#E6E9EF] px-4 py-3 text-sm leading-relaxed text-[#18181B]"
                      >
                        <p>{msg.text}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#52525B] tabular-nums">
                          <span>You · {msg.time}</span>
                          <CheckCheck className="size-3.5 text-[#EAB308]" aria-hidden="true" />
                        </p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="flex items-center gap-2 border-t border-[#E2E5EC] bg-[#FFFFFF] px-4 py-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onFocus={() => setPlaying(false)}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Try replying to ${active.name}...`}
                    aria-label={`Try replying to ${active.name}`}
                    className="h-9 flex-1 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 text-xs text-[#18181B] placeholder:text-[#52525B] focus:border-[#18181B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FACC15] px-3.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#EAB308]"
                  >
                    <span>Send</span>
                    <Send className="size-3" aria-hidden="true" />
                  </button>
                </form>
              </div>

              {/* Pane 3: Customer Profile & Sales Progress */}
              <div className="space-y-5 bg-[#FFFFFF] p-5">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-[#52525B] uppercase">
                    Customer details
                  </p>
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#52525B]">Phone</span>
                      <span className="font-medium text-[#18181B] tabular-nums">
                        {active.phoneDisplay}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#52525B]">Source</span>
                      <span className="text-right font-medium text-[#18181B]">
                        {step >= 3 ? active.source : "Saving..."}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#52525B]">Interest</span>
                      <span className="text-right font-medium text-[#18181B]">
                        {step >= 3 ? active.interest : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E2E5EC] pt-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#52525B] uppercase">
                    <Tag className="size-3" aria-hidden="true" />
                    <span>Tags</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {active.tags.map((tg) => (
                      <span
                        key={tg}
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[11px] font-medium transition-opacity",
                          step >= 3
                            ? "border-[#DCE0E8] bg-[#F4F5F7] text-[#18181B] opacity-100"
                            : "border-[#E2E5EC] bg-[#F8F9FB] text-[#52525B] opacity-45",
                        )}
                      >
                        {tg}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#E2E5EC] pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[11px] font-semibold tracking-wide text-[#52525B] uppercase">
                      Sale progress
                    </p>
                    <span className="font-display text-base font-semibold text-[#18181B] tabular-nums">
                      {active.dealValue}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#18181B]">
                    {DEAL_STAGES[dealStageIdx]}
                  </p>
                  <div className="mt-2 grid grid-cols-5 gap-1">
                    {DEAL_STAGES.map((st, idx) => (
                      <span
                        key={st}
                        title={st}
                        className={cn(
                          "h-1.5 rounded-full transition-colors",
                          idx <= dealStageIdx ? "bg-[#FACC15]" : "bg-[#E6E9EF]",
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-3 rounded-lg border border-[#E2E5EC] bg-[#F4F5F7] p-2.5 text-[11px] leading-snug text-[#52525B]">
                    {step >= 4 ? active.followUpNote : "Follow-up task ready once reply is sent."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
