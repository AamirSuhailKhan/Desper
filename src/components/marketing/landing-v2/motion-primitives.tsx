"use client";

import { useEffect, useState } from "react";
import { animate, useMotionValue } from "motion/react";

import { useReducedMotion } from "@/lib/motion";

/** Unified restrained decelerate curve + shared-element spring for landing-v2. */
export const LV2_EASE = [0.2, 0, 0, 1] as const;
export const LV2_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
};

/** 3-dot WhatsApp typing indicator used during the 900ms pre-reply beat. */
export function TypingDots({ label = "Typing reply" }: { label?: string }) {
  return (
    <span
      role="status"
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-2xl rounded-tr-sm border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 py-2.5"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{ animationDelay: `${i * 150}ms` }}
          className="lv2-typing-dot size-1.5 rounded-full bg-[#5E626A]"
        />
      ))}
    </span>
  );
}

/**
 * Smooth rolling integer counter using tabular-nums and motion/react's animate().
 * Renders the exact target value immediately on first paint (SSR hydration-safe)
 * and under prefers-reduced-motion.
 */
export function RollingNumber({
  value,
  prefix = "",
  locale = "en-IN",
  className,
}: {
  value: number;
  prefix?: string;
  locale?: string;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const mv = useMotionValue(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reducedMotion) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, {
      duration: 0.32,
      ease: LV2_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reducedMotion, mv]);

  const shown = reducedMotion ? value : display;

  return (
    <span className={className}>
      {prefix}
      {shown.toLocaleString(locale)}
    </span>
  );
}
