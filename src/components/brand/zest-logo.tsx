import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

export interface ZestLogoProps {
  /** Lockup layout: standalone mark, wordmark only, compact badge, or horizontal lockup. */
  variant?: "mark" | "wordmark" | "horizontal" | "compact";
  /** Surface tone: default Charcoal + Brushed Silver mark, inverse for dark panels, or mono ink. */
  tone?: "default" | "mono" | "inverse";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const MARK_SIZE = {
  sm: "size-6",
  md: "size-7",
  lg: "size-9",
} as const;

const WORDMARK_SIZE = {
  sm: "text-[17px] leading-none",
  md: "text-[19px] leading-none",
  lg: "text-2xl leading-none",
} as const;

/**
 * Desper folded-ribbon D emblem:
 * Geometric hexagonal ribbon mark in Charcoal (#1F2937) and Brushed Silver (#94A3B8).
 */
export function ZestMark({
  className,
  tone = "default",
}: {
  className?: string;
  tone?: "default" | "mono" | "inverse";
}) {
  const frontFill =
    tone === "inverse"
      ? "fill-[#FFFFFF]"
      : tone === "mono"
        ? "fill-[#17181A] dark:fill-[#F4F5F6]"
        : "fill-[#1F2937] dark:fill-[#E5E7EB]";
  const frontStroke = undefined;
  const foldFill =
    tone === "inverse"
      ? "fill-[#94A3B8]"
      : tone === "mono"
        ? "fill-[#62666D] dark:fill-[#9CA3AF]"
        : "fill-[#94A3B8] dark:fill-[#64748B]";

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        shapeRendering="geometricPrecision"
        className="size-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Back/fold facets */}
        <polygon points="33,1 61,16 51.5,32 42,16" className={foldFill} />
        <polygon points="2,16 18,16 27,32 11,32" className={foldFill} />
        <polygon points="18.23,48 41.94,48 33,63 10,63" className={foldFill} />
        {/* Front facets */}
        <polygon
          points="10,1 33,1 42,16 2,16"
          className={frontFill}
          stroke={frontStroke}
          strokeWidth={frontStroke ? 0.45 : undefined}
          strokeLinejoin={frontStroke ? "round" : undefined}
        />
        <polygon
          points="11,32 27,32 10,63 2,48"
          className={frontFill}
          stroke={frontStroke}
          strokeWidth={frontStroke ? 0.45 : undefined}
          strokeLinejoin={frontStroke ? "round" : undefined}
        />
        <polygon
          points="51.5,32 61,16 61,48 33,63"
          className={frontFill}
          stroke={frontStroke}
          strokeWidth={frontStroke ? 0.45 : undefined}
          strokeLinejoin={frontStroke ? "round" : undefined}
        />
      </svg>
    </span>
  );
}

export function ZestLogo({
  variant = "horizontal",
  tone = "default",
  size = "md",
  className,
}: ZestLogoProps) {
  const textTone = tone === "inverse" ? "text-white" : "text-[#17181A] dark:text-[#F4F5F6]";

  if (variant === "mark") {
    return <ZestMark tone={tone} className={cn(MARK_SIZE[size], className)} />;
  }

  if (variant === "wordmark") {
    return (
      <span
        className={cn(
          "inline-flex items-baseline gap-1 font-display font-bold tracking-[-0.04em] select-none",
          WORDMARK_SIZE[size],
          textTone,
          className,
        )}
      >
        <span>{BRAND.name}</span>
        <span className="size-1.5 rounded-full bg-[#FFD426]" aria-hidden="true" />
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-2.5 py-1",
          tone === "inverse"
            ? "border-white/15 bg-white/10 text-white"
            : "border-[#DADCE0] bg-white text-[#17181A]",
          className,
        )}
      >
        <ZestMark tone={tone} className="size-5 rounded-[6px]" />
        <span className="font-display text-sm font-bold tracking-[-0.03em]">
          {BRAND.name}
        </span>
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <ZestMark tone={tone} className={MARK_SIZE[size]} />
      <span
        className={cn(
          "font-display font-bold tracking-[-0.04em]",
          WORDMARK_SIZE[size],
          textTone,
        )}
      >
        {BRAND.name}
      </span>
    </span>
  );
}
