"use client";

import { cn } from "@/lib/utils";

/**
 * Clean global public surface — zero repetitive dot patterns, zero floating
 * particles. Uses a calm Light Grey (#F4F5F6) base with a subtle top silver sheen.
 */
export function ZestGlobalBackground({
  subtle = false,
  className,
}: {
  subtle?: boolean;
  className?: string;
}) {
  return (
    <div
      data-testid="zest-global-background"
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0",
        subtle ? "bg-[#F4F5F7]" : "bg-[#FCFCFD]",
        className,
      )}
    />
  );
}
