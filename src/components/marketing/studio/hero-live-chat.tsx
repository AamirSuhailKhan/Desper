"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { CheckCheck, PackageCheck } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";

const EASE_OUT: [number, number, number, number] = [0.2, 0, 0, 1];

interface ChatMsg {
  id: string;
  sender: "customer" | "team";
  author: string;
  text: string;
  time: string;
}

interface NoteState {
  eyebrow: string;
  title: string;
  detail: string;
  tag: string;
}

interface ChatScenario {
  id: string;
  customer: string;
  initials: string;
  channel: string;
  messages: readonly ChatMsg[];
  notesByStep: readonly NoteState[];
}

const SCENARIOS: readonly ChatScenario[] = [
  {
    id: "neha",
    customer: "Neha Kapoor",
    initials: "NK",
    channel: "Sample · WhatsApp",
    messages: [
      {
        id: "n1",
        sender: "customer",
        author: "Neha Kapoor",
        text: "Hi! Is the ivory linen kurta available in Size M for express shipping?",
        time: "10:14 AM",
      },
      {
        id: "n2",
        sender: "team",
        author: "Priya",
        text: "Yes Neha! Size M is in stock and ships within 24 hours.",
        time: "10:14 AM",
      },
      {
        id: "n3",
        sender: "customer",
        author: "Neha Kapoor",
        text: "Great, please hold it! Can I pay on delivery?",
        time: "10:15 AM",
      },
      {
        id: "n4",
        sender: "team",
        author: "Priya",
        text: "Held for you. COD confirmed — dispatch update tomorrow morning.",
        time: "10:15 AM",
      },
    ],
    notesByStep: [
      {
        eyebrow: "New enquiry",
        title: "Linen Kurta · Size M",
        detail: "Assigned to Priya · Checking stock",
        tag: "Open",
      },
      {
        eyebrow: "Stock verified",
        title: "Linen Kurta · Size M",
        detail: "Ready for 24h express dispatch",
        tag: "Replied",
      },
      {
        eyebrow: "Customer confirmed",
        title: "COD requested · ₹2,499",
        detail: "Updating order note for Neha",
        tag: "Hold",
      },
      {
        eyebrow: "Order note saved",
        title: "Linen Kurta · ₹2,499",
        detail: "Assigned to Priya · Dispatch reminder set",
        tag: "Confirmed",
      },
    ],
  },
  {
    id: "aarav",
    customer: "Aarav Mehta",
    initials: "AM",
    channel: "Sample · WhatsApp",
    messages: [
      {
        id: "a1",
        sender: "customer",
        author: "Aarav Mehta",
        text: "Do you have 10 ivory gift boxes ready by Friday afternoon?",
        time: "10:18 AM",
      },
      {
        id: "a2",
        sender: "team",
        author: "Rohan",
        text: "Yes! We have 12 boxes ready. Want the bulk quote sent here?",
        time: "10:18 AM",
      },
      {
        id: "a3",
        sender: "customer",
        author: "Aarav Mehta",
        text: "Please! Tie them with gold ribbon if possible.",
        time: "10:19 AM",
      },
      {
        id: "a4",
        sender: "team",
        author: "Rohan",
        text: "Quote shared: ₹6,500 incl. gold ribbon. Friday 3 PM pickup saved.",
        time: "10:19 AM",
      },
    ],
    notesByStep: [
      {
        eyebrow: "Bulk enquiry",
        title: "10 Ivory Gift Boxes",
        detail: "Assigned to Rohan · Friday deadline",
        tag: "Open",
      },
      {
        eyebrow: "Inventory matched",
        title: "12 boxes available",
        detail: "Awaiting customer confirmation",
        tag: "Replied",
      },
      {
        eyebrow: "Custom request",
        title: "Gold ribbon wrap",
        detail: "Adding packaging note to quote",
        tag: "Quote",
      },
      {
        eyebrow: "Pickup scheduled",
        title: "Gift Boxes · ₹6,500",
        detail: "Friday 3:00 PM · Reminder queued",
        tag: "Booked",
      },
    ],
  },
];

/**
 * Live looping multi-turn WhatsApp conversation overlay for the Hero photo.
 * Platinum, Brushed Silver, Cavendish Gold & Graphite micro-accents.
 * Pauses gently on hover; respects prefers-reduced-motion.
 */
export function HeroLiveChatOverlay() {
  const reducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(wrapperRef, { amount: 0.2 });

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2);
  const [typingNext, setTypingNext] = useState<"customer" | "team" | null>(null);
  const [paused, setPaused] = useState(false);

  const scenario = SCENARIOS[scenarioIdx];
  const displayedCount = reducedMotion ? scenario.messages.length : visibleCount;
  const activeNote =
    scenario.notesByStep[Math.max(0, Math.min(displayedCount - 1, scenario.notesByStep.length - 1))];

  const visibleMessages = useMemo(() => {
    const all = scenario.messages.slice(0, displayedCount);
    return all.slice(-3);
  }, [scenario.messages, displayedCount]);

  useEffect(() => {
    if (reducedMotion || !isInView || paused) return;

    const total = scenario.messages.length;
    let timer: number;

    if (typingNext !== null) {
      timer = window.setTimeout(() => {
        setTypingNext(null);
        setVisibleCount((c) => Math.min(total, c + 1));
      }, 950);
    } else if (visibleCount < total) {
      const nextSender = scenario.messages[visibleCount].sender;
      timer = window.setTimeout(() => {
        setTypingNext(nextSender);
      }, 1500);
    } else {
      timer = window.setTimeout(() => {
        setScenarioIdx((i) => (i + 1) % SCENARIOS.length);
        setVisibleCount(1);
        setTypingNext(null);
      }, 3200);
    }

    return () => window.clearTimeout(timer);
  }, [reducedMotion, isInView, paused, typingNext, visibleCount, scenario]);

  return (
    <div
      ref={wrapperRef}
      aria-live="off"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex flex-col gap-3 bg-white pt-3 pb-1 sm:pointer-events-none sm:absolute sm:inset-x-6 sm:bottom-6 sm:flex-row sm:items-end sm:justify-between sm:bg-transparent sm:p-0 lg:inset-x-8 lg:bottom-8"
    >
      {/* Left: Ongoing Multi-Message Live Chat Thread */}
      <div className="pointer-events-auto w-full overflow-hidden rounded-[22px] border border-[#D7D8DC] bg-white/96 text-[#131417] shadow-[0_22px_50px_-16px_rgba(19,20,23,0.24)] backdrop-blur-md sm:max-w-[372px]">
        <div className="flex items-center justify-between border-b border-[#E9EAEC] bg-[#F4F4F5]/95 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1E2024] text-[10.5px] font-semibold text-[#F5B700]">
              {scenario.initials}
            </span>
            <div className="leading-tight">
              <p className="text-[13px] font-semibold text-[#131417]">{scenario.customer}</p>
              <p className="flex items-center gap-1.5 text-[11px] text-[#46494F]">
                <span className="size-1.5 rounded-full bg-[#F5B700]" aria-hidden="true" />
                <span>{scenario.channel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {SCENARIOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Preview ${item.customer} conversation`}
                onClick={() => {
                  setScenarioIdx(idx);
                  setVisibleCount(2);
                  setTypingNext(null);
                }}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                  idx === scenarioIdx ? "w-5 bg-[#F5B700]" : "w-1.5 bg-[#C8CAD0] hover:bg-[#5A5D66]"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex min-h-[168px] flex-col justify-end gap-2 bg-white p-3.5">
          <AnimatePresence initial={false} mode="popLayout">
            {visibleMessages.map((msg) => {
              const isTeam = msg.sender === "team";
              return (
                <motion.div
                  key={msg.id}
                  layout
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-[12.5px] leading-[1.45] ${
                    isTeam
                      ? "ml-auto rounded-br-md border border-[#D7D8DC] bg-[#E9EAEC] text-[#131417]"
                      : "mr-auto rounded-bl-md border border-[#D7D8DC] bg-[#F4F4F5] text-[#131417]"
                  }`}
                >
                  <p>{msg.text}</p>
                  <div
                    className={`mt-1 flex items-center gap-1 text-[10px] text-[#5A5D66] ${
                      isTeam ? "justify-end" : "justify-start"
                    }`}
                  >
                    <span>{isTeam ? `${msg.author} · ${msg.time}` : msg.time}</span>
                    {isTeam ? (
                      <CheckCheck className="size-3.5 shrink-0 text-[#7A4600]" aria-hidden="true" />
                    ) : null}
                  </div>
                </motion.div>
              );
            })}

            {!reducedMotion && typingNext ? (
              <motion.div
                key={`typing-${scenario.id}-${visibleCount}`}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                aria-label={typingNext === "team" ? "Team member typing" : "Customer typing"}
                className={`inline-flex items-center gap-1 rounded-2xl px-3.5 py-2.5 ${
                  typingNext === "team"
                    ? "ml-auto rounded-br-md border border-[#D7D8DC] bg-[#E9EAEC]"
                    : "mr-auto rounded-bl-md border border-[#D7D8DC] bg-[#F4F4F5]"
                }`}
              >
                <span className="desper-typing-dot size-1.5 rounded-full bg-[#131417]" />
                <span className="desper-typing-dot size-1.5 rounded-full bg-[#131417]" />
                <span className="desper-typing-dot size-1.5 rounded-full bg-[#131417]" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Synced Live Order / Booking Note Card */}
      <div className="pointer-events-auto hidden w-full max-w-[278px] overflow-hidden rounded-[20px] border border-[#D7D8DC] bg-white/96 p-4 text-[#131417] shadow-[0_22px_50px_-16px_rgba(19,20,23,0.22)] backdrop-blur-md md:block">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${scenario.id}-${activeNote.tag}-${activeNote.title}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#46494F]">
                <PackageCheck className="size-3.5 text-[#7A4600]" aria-hidden="true" />
                <span>{activeNote.eyebrow}</span>
              </span>
              <span className="rounded-full bg-[#F5B700] px-2.5 py-0.5 text-[10px] font-semibold text-[#131417]">
                {activeNote.tag}
              </span>
            </div>
            <p className="mt-2 text-[15px] font-semibold tracking-[-0.015em] text-[#131417]">
              {activeNote.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#46494F]">{activeNote.detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
