"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, AlertTriangle } from "lucide-react";

import { ZestLogo } from "@/components/brand/zest-logo";
import { createFadeUpVariants, TRANSITION, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Unified Sunshine & Graphite split-card authentication shell.
 */
export function AuthScreen({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const variants = createFadeUpVariants(reducedMotion, 8);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F4F4F5] px-4 py-6 text-[#131417] sm:px-8 sm:py-10">
      <div className="relative z-10 grid w-full max-w-[460px] overflow-hidden rounded-[26px] border border-[#D7D8DC] bg-white shadow-[0_28px_64px_-24px_rgba(19,20,23,0.14)] lg:min-h-[640px] lg:max-w-[1040px] lg:grid-cols-[0.94fr_1.06fr]">
        {/* Left column: form */}
        <div className="flex flex-col justify-center bg-white px-7 py-8 sm:px-11 sm:py-10 lg:px-12 lg:py-11">
          <div className="mx-auto w-full max-w-[360px]">
            <Link
              href="/"
              aria-label="Go to Desper homepage"
              className="mb-7 inline-flex items-center rounded-lg focus-visible:ring-2 focus-visible:ring-[#131417] focus-visible:outline-none"
            >
              <ZestLogo size="md" />
            </Link>

            <motion.div variants={variants} initial="hidden" animate="visible">
              {children}
            </motion.div>
          </div>
        </div>

        {/* Right column: Brushed Silver visual panel */}
        <aside
          aria-hidden="true"
          className="relative hidden flex-col justify-between overflow-hidden border-l border-[#D7D8DC] bg-[#E9EAEC] p-10 text-[#131417] lg:flex"
        >
          <div className="relative z-10 space-y-3">
            <p className="text-xs font-semibold tracking-[0.08em] text-[#46494F] uppercase">
              Desper Workspace
            </p>
            <h2 className="text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-[#131417]">
              Good conversations.
              <br />
              Better business.
            </h2>
          </div>

          <div className="relative z-10 my-6 overflow-hidden rounded-2xl border border-[#D7D8DC]">
            <Image
              src="/images/editorial/team-desk-real.jpg"
              alt=""
              width={900}
              height={675}
              sizes="480px"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <p className="relative z-10 text-xs leading-relaxed text-[#46494F]">
            Built on Meta&apos;s WhatsApp Cloud API · 0% extra message markup · Full export
            and one-click cancel anytime.
          </p>
        </aside>
      </div>
    </div>
  );
}

/**
 * Inline form/auth feedback banner.
 */
export function InlineAlert({
  message,
  tone = "error",
  className,
}: {
  message: string | null | undefined;
  tone?: "error" | "warning";
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const isWarning = tone === "warning";
  const Icon = isWarning ? AlertTriangle : AlertCircle;

  return (
    <AnimatePresence initial={false}>
      {message ? (
        <motion.div
          key={message}
          role={isWarning ? "status" : "alert"}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={TRANSITION.fast}
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm",
            isWarning
              ? "border-[#F5B700] bg-[#F4F4F5] text-[#131417]"
              : "border-red-500/30 bg-red-500/10 text-red-700",
            className,
          )}
        >
          <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
