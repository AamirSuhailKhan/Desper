"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, ExternalLink } from "lucide-react";

import { cn } from "@/lib/utils";
import { LV2_SPRING } from "./motion-primitives";

const VOLUME_PRESETS = [
  { id: "1400", label: "1,400 replies", replies: 1400, marketing: 200 },
  { id: "5000", label: "5,000 replies", replies: 5000, marketing: 1000 },
  { id: "20000", label: "20,000 replies", replies: 20000, marketing: 5000 },
] as const;

/**
 * Interactive zero-markup billing flow comparison embedded inside Band 6.
 * Strict Desper palette: #FACC15, #F4F5F7, #E6E9EF, #DCE0E8, #FFFFFF, #18181B, #52525B.
 * Uses published India base rates checked Dec 27, 2026 (₹0.1150 service, ₹0.8631 marketing, +18% GST).
 */
export function BillingFlowDiagram() {
  const [presetId, setPresetId] = useState<(typeof VOLUME_PRESETS)[number]["id"]>("5000");
  const preset = VOLUME_PRESETS.find((p) => p.id === presetId) ?? VOLUME_PRESETS[1];

  const billableService = Math.max(0, preset.replies - 1000);
  const rawMetaBase = billableService * 0.115 + preset.marketing * 0.8631;
  const rawMetaGst = Math.round(rawMetaBase * 1.18);
  const bspMarkupExample = Math.round(rawMetaBase * 0.2 * 1.18); // illustrative 20% markup example

  const desperTotal = 499 + rawMetaGst; // Starter flat ₹499 + direct Meta (excl. GST on software)
  const bspSoftware = 2699; // WATI Growth published quarterly INR rate (Dec 27, 2026)
  const bspTotal = bspSoftware + rawMetaGst + bspMarkupExample;

  return (
    <div className="mt-16 border-t border-[#DCE0E8] pt-14">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-[#18181B] sm:text-3xl">
            How your WhatsApp bill actually flows.
          </h3>
          <p className="mt-1.5 text-sm text-[#52525B]">
            Compare a traditional prepaid-wallet BSP (with an illustrative 20% markup) against
            Desper&apos;s flat fee and direct Meta billing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Choose monthly volume example"
            className="inline-flex rounded-full border border-[#DCE0E8] bg-[#F4F5F7] p-0.5 text-xs font-medium"
          >
            {VOLUME_PRESETS.map((p) => {
              const active = p.id === presetId;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPresetId(p.id)}
                  className={cn(
                    "relative rounded-full px-3 py-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                    active ? "font-semibold text-[#18181B]" : "text-[#52525B] hover:text-[#18181B]",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="lv2-diagram-vol-pill"
                      transition={LV2_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-xs"
                    />
                  ) : null}
                  <span className="relative z-10">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dual Architecture Flow Diagram */}
      <div className="lv2-bezel mt-6 rounded-[22px] p-2.5 sm:p-3">
        <div className="grid gap-3 md:grid-cols-2">
          {/* Traditional BSP Path */}
          <div className="flex flex-col justify-between rounded-[16px] border border-[#DCE0E8] bg-[#F4F5F7] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#52525B]">Traditional WhatsApp BSP</span>
                <span className="rounded-md border border-[#DCE0E8] bg-[#FFFFFF] px-2 py-0.5 text-[10.5px] font-medium text-[#52525B]">
                  Prepaid wallet + markup
                </span>
              </div>

              {/* Flow nodes */}
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] px-4 py-3 text-xs">
                  <span className="font-medium text-[#18181B]">Your Business</span>
                  <span className="lv2-tabular text-[#52525B]">
                    ₹{bspSoftware.toLocaleString("en-IN")}/mo plan*
                  </span>
                </div>

                <div className="flex justify-center" aria-hidden="true">
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                    <path
                      d="M12 1V16M12 16L7 11M12 16L17 11"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="rounded-xl border border-[#DCE0E8] bg-[#E6E9EF]/80 px-4 py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#18181B]">BSP Prepaid Wallet</span>
                    <span className="lv2-tabular font-semibold text-[#18181B]">
                      + ₹{bspMarkupExample.toLocaleString("en-IN")} markup
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#5E626A]">
                    Illustrative 20% margin added on top of Meta rates (incl. GST)
                  </p>
                </div>

                <div className="flex justify-center" aria-hidden="true">
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                    <path
                      d="M12 1V16M12 16L7 11M12 16L17 11"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] px-4 py-3 text-xs">
                  <span className="font-medium text-[#18181B]">Meta Cloud API</span>
                  <span className="lv2-tabular text-[#52525B]">
                    ₹{rawMetaGst.toLocaleString("en-IN")} base + GST
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#DCE0E8] pt-4">
              <span className="text-xs font-medium text-[#52525B]">Estimated total / mo</span>
              <span className="lv2-tabular font-display text-2xl font-medium text-[#18181B]">
                ₹{bspTotal.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Desper Zero-Markup Path */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[16px] border border-[#DCE0E8] bg-[#FFFFFF] p-5 sm:p-6">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[#FACC15]"
            />
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#18181B]">Desper Direct Billing</span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FACC15] px-2 py-0.5 text-[10.5px] font-semibold text-[#18181B]">
                  <Check className="size-3" aria-hidden="true" />
                  <span>0% markup</span>
                </span>
              </div>

              {/* Dual split flow nodes */}
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-[#DCE0E8] bg-[#F4F5F7] px-4 py-3 text-xs">
                  <span className="font-medium text-[#18181B]">Your Business</span>
                  <span className="text-[#52525B]">No prepaid wallet</span>
                </div>

                <div className="flex justify-around" aria-hidden="true">
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                    <path
                      d="M12 1V16M12 16L7 11M12 16L17 11"
                      stroke="#52525B"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                    <path
                      d="M12 1V16M12 16L7 11M12 16L17 11"
                      stroke="#EAB308"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#DCE0E8] bg-[#FFFFFF] px-3.5 py-3 text-xs">
                    <p className="font-medium text-[#18181B]">Desper Workspace</p>
                    <p className="lv2-tabular mt-1 text-base font-semibold text-[#18181B]">
                      ₹499/mo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5E626A]">Flat Starter fee</p>
                  </div>

                  <div className="relative overflow-hidden rounded-xl border border-[#DCE0E8] bg-[#F8F7F2] px-3.5 py-3 pl-4 text-xs">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                    />
                    <p className="font-medium text-[#18181B]">Meta Direct</p>
                    <p className="lv2-tabular mt-1 text-base font-semibold text-[#18181B]">
                      ₹{rawMetaGst.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5E626A]">Official rates + GST</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#DCE0E8] bg-[#F4F5F7] px-4 py-3 text-xs">
                  <span className="font-medium text-[#18181B]">Meta 1,000 free replies</span>
                  <span className="font-semibold text-[#18181B]">Applied automatically</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#DCE0E8] pt-4">
              <span className="text-xs font-medium text-[#18181B]">
                Estimated total / mo
                <span className="ml-1.5 text-[11px] font-normal text-[#5E626A]">
                  (Save ₹{Math.max(0, bspTotal - desperTotal).toLocaleString("en-IN")})
                </span>
              </span>
              <span className="lv2-tabular font-display text-2xl font-medium text-[#18181B]">
                ₹{desperTotal.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#5E626A]">
        <p>
          *Illustrative comparison using {preset.replies.toLocaleString("en-IN")} service replies +{" "}
          {preset.marketing.toLocaleString("en-IN")} marketing templates at Dec 27, 2026 published
          India Meta rates (₹0.1150 / ₹0.8631 + 18% GST), Starter ₹499 vs WATI Growth ₹2,699, and
          an illustrative 20% BSP markup (actual vendor markups vary by tier).
        </p>
        <a
          href="/diagrams/out/desper-billing.html"
          target="_blank"
          rel="noreferrer"
          className="lv2-link inline-flex shrink-0 items-center gap-1 font-medium text-[#18181B]"
        >
          <span>Open interactive diagram</span>
          <ExternalLink className="size-3" aria-hidden="true" />
          <span className="sr-only">(opens standalone Figure Studio viewer)</span>
        </a>
      </div>
    </div>
  );
}
