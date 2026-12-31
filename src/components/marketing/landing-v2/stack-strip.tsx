"use client";

import {
  CreditCard,
  FileSpreadsheet,
  KeyRound,
  Megaphone,
  MessageSquare,
  ShoppingBag,
  Webhook,
  Code2,
} from "lucide-react";

/**
 * Monochrome silver stack strip with smooth 90s linear CSS marquee (pauses on hover).
 * Every label reflects actual repository capabilities honestly (native vs bridge/planned).
 */
const STACK_ITEMS = [
  { label: "Official WhatsApp Cloud API", icon: MessageSquare, tag: undefined },
  { label: "Click-to-WhatsApp Ads", icon: Megaphone, tag: undefined },
  { label: "Razorpay Billing", icon: CreditCard, tag: undefined },
  { label: "REST API v1", icon: Code2, tag: undefined },
  { label: "Outgoing Webhooks", icon: Webhook, tag: undefined },
  { label: "CSV Import & Export", icon: FileSpreadsheet, tag: undefined },
  { label: "Optional AI Keys", icon: KeyRound, tag: undefined },
  { label: "Shopify", icon: ShoppingBag, tag: "Via webhook" },
  { label: "Google Sheets", icon: FileSpreadsheet, tag: "Via CSV" },
] as const;

export function StackMarqueeStrip() {
  return (
    <section
      aria-label="Supported tools and connections"
      className="overflow-hidden border-b border-[#DCE0E8] bg-[#FFFFFF] py-5"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <p className="mb-3 text-center text-[11px] font-medium tracking-wider text-[#5E626A] uppercase">
          Works with your stack
        </p>
      </div>

      <div className="lv2-marquee-wrap relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#FFFFFF] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#FFFFFF] to-transparent"
        />

        <div className="lv2-marquee-track gap-2.5 px-2.5">
          {[...STACK_ITEMS, ...STACK_ITEMS].map((item, idx) => {
            const Icon = item.icon;
            return (
              <span
                key={`${item.label}-${idx}`}
                aria-hidden={idx >= STACK_ITEMS.length ? true : undefined}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#EBEEF4] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#18181B]"
              >
                <Icon className="size-3.5 text-[#52525B]" aria-hidden="true" />
                <span>{item.label}</span>
                {item.tag ? (
                  <span className="rounded bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-normal text-[#5E626A]">
                    {item.tag}
                  </span>
                ) : null}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
