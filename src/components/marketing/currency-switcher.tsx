"use client";

import { useRouter } from "next/navigation";
import {
  CURRENCY_COOKIE_MAX_AGE_SECONDS,
  CURRENCY_COOKIE_NAME,
  type SupportedCurrency,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

function writeCurrencyCookie(next: SupportedCurrency): void {
  if (typeof document === "undefined") return;
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${CURRENCY_COOKIE_NAME}=${next}; Path=/; Max-Age=${CURRENCY_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

export function CurrencySwitcher({
  currency,
  onChange,
  className,
}: {
  currency: SupportedCurrency;
  onChange: (next: SupportedCurrency) => void;
  className?: string;
}) {
  const router = useRouter();

  function selectCurrency(next: SupportedCurrency) {
    if (next === currency) return;
    writeCurrencyCookie(next);
    onChange(next);
    router.refresh();
  }

  return (
    <div
      role="group"
      aria-label="Display currency"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-[#DADCE0] bg-[#F4F5F6] p-0.5 text-[11px] font-semibold",
        className,
      )}
    >
      {(
        [
          { code: "INR", label: "INR ₹" },
          { code: "USD", label: "USD $" },
        ] as const
      ).map((option) => {
        const active = currency === option.code;
        return (
          <button
            key={option.code}
            type="button"
            aria-pressed={active}
            onClick={() => selectCurrency(option.code)}
            className={cn(
              "rounded-full px-2.5 py-1 transition-colors focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
              active
                ? "bg-white text-[#17181A] shadow-xs"
                : "text-[#62666D] hover:text-[#17181A]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
