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
      className="relative bg-[#FCFCFD] pt-14 pb-20 sm:pt-20 sm:pb-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Centered Cinematic Hero */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASING.emphasizedOut }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DDE0E4] bg-white px-3.5 py-1 text-xs font-medium text-[#62666D]">
            <span className="size-1.5 rounded-full bg-[#FFD426]" aria-hidden="true" />
            <span>Official WhatsApp Business workspace</span>
          </span>

          <h1 className="mt-6 font-display text-4xl leading-[1.04] font-bold tracking-[-0.045em] text-balance text-[#17181A] sm:text-6xl lg:text-[68px]">
            More conversations.
            <br />
            More customers.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#62666D] sm:text-lg">
            Manage customer chats, automate bookings, protect your WhatsApp number, and track sales
            from ads to orders in one{" "}
            <span className="whitespace-nowrap">zero-markup</span> workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={authCta.primaryHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FFD426] px-6 text-sm font-semibold text-[#17181A] transition-[background-color,transform] duration-150 hover:bg-[#F2C313] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              <span>{isAuthenticated ? "Open dashboard" : "Start 14-day free trial"}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#DDE0E4] bg-white px-6 text-sm font-semibold text-[#17181A] transition-[background-color,transform] duration-150 hover:bg-[#F4F5F7] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              <span>Explore live tour</span>
            </Link>
          </div>

          <p className="mt-4 text-xs text-[#62666D]">
            14-day free trial · No credit card required · 0% message markup · Built-in number safety
            checks
          </p>
        </motion.div>

        {/* Large Interactive Product Workspace */}
        <motion.div
          id="platform"
          ref={workspaceRef}
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: EASING.emphasizedOut }}
          className="mt-14 scroll-mt-24 overflow-hidden rounded-2xl border border-[#DDE0E4] bg-white shadow-[0_32px_80px_-42px_rgba(23,24,26,0.22)]"
        >
          {/* App Chrome Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDE0E4] bg-[#F4F5F7] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-[#DDE0E4]" />
                <span className="size-2.5 rounded-full bg-[#DDE0E4]" />
                <span className="size-2.5 rounded-full bg-[#DDE0E4]" />
              </div>
              <span className="text-xs font-semibold text-[#17181A]">Desper Shared Inbox</span>
              <span className="hidden items-center gap-1.5 rounded-full border border-[#DDE0E4] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#62666D] sm:inline-flex">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full bg-[#FFD426]",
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
                  className="hidden rounded-md bg-[#FFF4C2] px-2 py-0.5 text-[10.5px] font-semibold text-[#17181A] tabular-nums lg:inline-flex"
                >
                  {livePipelineSummary}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause workspace demo" : "Play workspace demo"}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DDE0E4] bg-white px-3 text-[11px] font-semibold text-[#17181A] transition-colors hover:bg-[#E5E7EB]/60"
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
                className="inline-flex size-8 items-center justify-center rounded-md border border-[#DDE0E4] bg-white text-[#17181A] transition-colors hover:bg-[#E5E7EB]/60"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 5-Stage Interactive Progress Strip */}
          <div className="relative border-b border-[#DDE0E4] bg-white">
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
                      "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                      current
                        ? "bg-[#FFF4C2] font-semibold text-[#17181A]"
                        : reached
                          ? "text-[#17181A] hover:bg-[#F4F5F7]"
                          : "text-[#62666D] hover:bg-[#F4F5F7]",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-4 items-center justify-center rounded-full text-[10px] font-bold",
                        current
                          ? "bg-[#FFD426] text-[#17181A]"
                          : reached
                            ? "bg-[#17181A] text-white"
                            : "bg-[#E5E7EB] text-[#62666D]",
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
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent sm:hidden"
            />
          </div>

          {/* 3-Pane Realistic Workspace Body */}
          <div className="grid divide-y divide-[#DDE0E4] lg:grid-cols-[260px_1fr_270px] lg:divide-x lg:divide-y-0">
            {/* Pane 1: Conversation List */}
            <div className="bg-[#FCFCFD] p-3.5">
              <div className="mb-2.5 flex items-center justify-between px-1.5">
                <span className="text-xs font-semibold text-[#17181A]">Conversations</span>
                <span className="rounded-md bg-[#E5E7EB] px-2 py-0.5 text-[10px] font-semibold text-[#17181A]">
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
                          ? "border-[#FFD426] bg-[#FFF4C2]/65"
                          : "border-transparent hover:bg-[#F4F5F7]",
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E5E7EB] text-[11px] font-bold text-[#17181A]">
                        {item.initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[#17181A]">
                            {item.name}
                          </span>
                          <span className="shrink-0 text-[10px] text-[#62666D]">{item.time}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#62666D]">{item.preview}</p>
                        <span className="mt-1 inline-block rounded bg-white px-1.5 py-0.5 text-[9.5px] font-medium text-[#62666D] border border-[#DDE0E4]">
                          {item.businessType}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pane 2: Active Conversation Thread */}
            <div className="flex min-h-[360px] flex-col justify-between bg-[#F4F5F7]/65">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE0E4] bg-white px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#17181A] text-[11px] font-bold text-white">
                    {active.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#17181A]">{active.name}</p>
                    <p className="text-[11px] text-[#62666D]">WhatsApp conversation · Example</p>
                  </div>
                </div>
                {step >= 1 ? (
                  <span className="rounded-full border border-[#DDE0E4] bg-[#F4F5F7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#17181A]">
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
                    className="max-w-[82%] rounded-2xl rounded-tl-sm border border-[#DDE0E4] bg-white px-4 py-3 text-sm leading-relaxed text-[#17181A]"
                  >
                    <p>{active.customerMessage.text}</p>
                    <p className="mt-1 text-[10px] text-[#62666D] tabular-nums">
                      {active.customerMessage.time}
                    </p>
                  </motion.div>

                  {step >= 1 ? (
                    <motion.p
                      key={`${active.id}-notice`}
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      className="text-center text-[11px] text-[#62666D]"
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
                      className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm border border-[#FFD426] bg-[#FFF4C2] px-4 py-3 text-sm leading-relaxed text-[#17181A]"
                    >
                      <p>{active.teamReply.text}</p>
                      <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#62666D] tabular-nums">
                        <span>
                          {active.owner} · {active.teamReply.time}
                        </span>
                        <CheckCheck className="size-3.5 text-[#17181A]" aria-hidden="true" />
                      </p>
                    </motion.div>
                  ) : null}

                  {extras.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm border border-[#17181A]/15 bg-[#17181A] px-4 py-3 text-sm leading-relaxed text-white"
                    >
                      <p>{msg.text}</p>
                      <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/70 tabular-nums">
                        <span>You · {msg.time}</span>
                        <CheckCheck className="size-3.5 text-[#FFD426]" aria-hidden="true" />
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <form
                onSubmit={handleSendReply}
                className="flex items-center gap-2 border-t border-[#DDE0E4] bg-white px-4 py-3"
              >
                <input
                  type="text"
                  value={draft}
                  onFocus={() => setPlaying(false)}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Try replying to ${active.name}...`}
                  aria-label={`Try replying to ${active.name}`}
                  className="h-9 flex-1 rounded-lg border border-[#DDE0E4] bg-[#FCFCFD] px-3 text-xs text-[#17181A] placeholder:text-[#62666D] focus:border-[#17181A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FFD426] px-3.5 text-xs font-semibold text-[#17181A] transition-colors hover:bg-[#F2C313]"
                >
                  <span>Send</span>
                  <Send className="size-3" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Pane 3: Customer Profile & Sales Progress */}
            <div className="space-y-5 bg-white p-5">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-[#62666D] uppercase">
                  Customer details
                </p>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#62666D]">Phone</span>
                    <span className="font-medium text-[#17181A] tabular-nums">
                      {active.phoneDisplay}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#62666D]">Source</span>
                    <span className="text-right font-medium text-[#17181A]">
                      {step >= 3 ? active.source : "Saving..."}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#62666D]">Interest</span>
                    <span className="text-right font-medium text-[#17181A]">
                      {step >= 3 ? active.interest : "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#DDE0E4] pt-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#62666D] uppercase">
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
                          ? "border-[#DDE0E4] bg-[#F4F5F7] text-[#17181A] opacity-100"
                          : "border-[#E5E7EB] bg-[#FCFCFD] text-[#62666D] opacity-40",
                      )}
                    >
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#DDE0E4] pt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[11px] font-semibold tracking-wide text-[#62666D] uppercase">
                    Sale progress
                  </p>
                  <span className="font-display text-base font-bold text-[#17181A] tabular-nums">
                    {active.dealValue}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-[#17181A]">
                  {DEAL_STAGES[dealStageIdx]}
                </p>
                <div className="mt-2 grid grid-cols-5 gap-1">
                  {DEAL_STAGES.map((st, idx) => (
                    <span
                      key={st}
                      title={st}
                      className={cn(
                        "h-1.5 rounded-full transition-colors",
                        idx <= dealStageIdx ? "bg-[#FFD426]" : "bg-[#E5E7EB]",
                      )}
                    />
                  ))}
                </div>
                <p className="mt-3 rounded-lg border border-[#DDE0E4] bg-[#F4F5F7] p-2.5 text-[11px] leading-snug text-[#62666D]">
                  {step >= 4 ? active.followUpNote : "Follow-up task ready once reply is sent."}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
