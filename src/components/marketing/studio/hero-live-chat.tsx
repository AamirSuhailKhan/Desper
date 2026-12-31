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
        text: "Please! Tie them with yellow ribbon if possible.",
        time: "10:19 AM",
      },
      {
        id: "a4",
        sender: "team",
        author: "Rohan",
        text: "Quote shared: ₹6,500 incl. yellow ribbon. Friday 3 PM pickup saved.",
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
        title: "Yellow ribbon wrap",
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
 * Strictly cool bright palette (White, Light Grey, Light Silver, Brand Yellow).
 * Pauses gently on hover; respects prefers-reduced-motion.
 */
export function HeroLiveChatOverlay() {
  const reducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(wrapperRef, { amount: 0.2 });

  const [scenarioIdx, setScenarioIdx] = useState(0);
  // visibleCount = 1..4 messages shown; typing = true right before the next message lands
  const [visibleCount, setVisibleCount] = useState(2);
  const [typingNext, setTypingNext] = useState<"customer" | "team" | null>(null);
  const [paused, setPaused] = useState(false);

  const scenario = SCENARIOS[scenarioIdx];
  const displayedCount = reducedMotion ? scenario.messages.length : visibleCount;
  const activeNote =
    scenario.notesByStep[Math.max(0, Math.min(displayedCount - 1, scenario.notesByStep.length - 1))];

  const visibleMessages = useMemo(() => {
    const all = scenario.messages.slice(0, displayedCount);
    // Keep at most 3 bubbles visible so the overlay never crowds the portrait above
    return all.slice(-3);
  }, [scenario.messages, displayedCount]);

  useEffect(() => {
    if (reducedMotion || !isInView || paused) return;

    const total = scenario.messages.length;
    let timer: number;

    if (typingNext !== null) {
      // Typing finishes -> append next message
      timer = window.setTimeout(() => {
        setTypingNext(null);
        setVisibleCount((c) => Math.min(total, c + 1));
      }, 950);
    } else if (visibleCount < total) {
      // Brief reading pause -> start typing next message
      const nextSender = scenario.messages[visibleCount].sender;
      timer = window.setTimeout(() => {
        setTypingNext(nextSender);
      }, 1500);
    } else {
      // Hold completed thread -> smoothly start next customer conversation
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
      <div className="pointer-events-auto w-full overflow-hidden rounded-[22px] border border-[#DCE0E8] bg-white/96 text-[#141518] shadow-[0_20px_48px_-16px_rgba(20,21,24,0.22)] backdrop-blur-md sm:max-w-[368px]">
        {/* Compact live thread header */}
        <div className="flex items-center justify-between border-b border-[#DCE0E8] bg-[#F5F6F8]/95 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#E8ECF2] text-[11px] font-semibold text-[#141518]">
              {scenario.initials}
            </span>
            <div className="leading-tight">
              <p className="text-[13px] font-semibold text-[#141518]">{scenario.customer}</p>
              <p className="flex items-center gap-1.5 text-[11px] text-[#52555E]">
                <span className="size-1.5 rounded-full bg-[#FACC15] ring-1 ring-[#A16207]/45" aria-hidden="true" />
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
                  idx === scenarioIdx ? "w-5 bg-[#FACC15]" : "w-1.5 bg-[#D4DAE4] hover:bg-[#9DA4B0]"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Animated message stream */}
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
                      ? "ml-auto rounded-br-md border border-[#DCE0E8] bg-[#E8ECF2] text-[#141518]"
                      : "mr-auto rounded-bl-md border border-[#DCE0E8] bg-[#F5F6F8] text-[#141518]"
                  }`}
                >
                  <p>{msg.text}</p>
                  <div
                    className={`mt-1 flex items-center gap-1 text-[10px] text-[#5C606B] ${
                      isTeam ? "justify-end" : "justify-start"
                    }`}
                  >
                    <span>{isTeam ? `${msg.author} · ${msg.time}` : msg.time}</span>
                    {isTeam ? (
                      <CheckCheck className="size-3.5 shrink-0 text-[#854D0E]" aria-hidden="true" />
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
                    ? "ml-auto rounded-br-md border border-[#DCE0E8] bg-[#E8ECF2]"
                    : "mr-auto rounded-bl-md border border-[#DCE0E8] bg-[#F5F6F8]"
                }`}
              >
                <span className="desper-typing-dot size-1.5 rounded-full bg-[#141518]" />
                <span className="desper-typing-dot size-1.5 rounded-full bg-[#141518]" />
                <span className="desper-typing-dot size-1.5 rounded-full bg-[#141518]" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Synced Live Order / Booking Note Card */}
      <div className="pointer-events-auto hidden w-full max-w-[276px] overflow-hidden rounded-[20px] border border-[#DCE0E8] bg-white/96 p-4 text-[#141518] shadow-[0_20px_48px_-16px_rgba(20,21,24,0.2)] backdrop-blur-md md:block">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${scenario.id}-${activeNote.tag}-${activeNote.title}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#52555E]">
                <PackageCheck className="size-3.5 text-[#141518]" aria-hidden="true" />
                <span>{activeNote.eyebrow}</span>
              </span>
              <span className="rounded-full bg-[#FACC15] px-2 py-0.5 text-[10px] font-semibold text-[#141518]">
                {activeNote.tag}
              </span>
            </div>
            <p className="mt-2 text-[15px] font-semibold tracking-[-0.015em] text-[#141518]">
              {activeNote.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#52555E]">{activeNote.detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
