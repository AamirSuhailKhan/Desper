"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CalendarDays,
  Check,
  ShieldCheck,
  Users,
} from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  COMMAND_INBOX_ROWS,
  COMMAND_SALES_STAGES,
  COMMAND_SLOTS,
  COMMAND_TABS,
  type CommandTabDef,
} from "./data";
import { LV2_EASE, LV2_SPRING } from "./motion-primitives";

export function CommandStage() {
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<CommandTabDef["id"]>("inbox");
  const [inboxFilter, setInboxFilter] = useState<"All" | "Active" | "Follow-up">("All");
  const [selectedSlot, setSelectedSlot] = useState("10:30 AM");
  const [includePromoWords, setIncludePromoWords] = useState(false);
  const [includeColdList, setIncludeColdList] = useState(false);
  const [respectStop, setRespectStop] = useState(true);
  const [deals, setDeals] = useState([
    { id: "d1", title: "2BHK Garden Wing", value: "₹78,00,000", owner: "Ananya", col: 0 },
    { id: "d2", title: "Annual batch enquiry", value: "₹64,000", owner: "Maya", col: 0 },
    { id: "d3", title: "Whitefield 3BHK", value: "₹1,45,00,000", owner: "Ananya", col: 1 },
    { id: "d4", title: "Dental consult · OPD", value: "₹1,500", owner: "Vikram", col: 1 },
    { id: "d5", title: "Office Chairs (50)", value: "₹3,25,000", owner: "Priya", col: 2 },
  ]);

  const advanceDeal = (id: string) => {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, col: (d.col + 1) % 3 } : d)));
  };

  const applySafetyPreset = (preset: "safe" | "risky") => {
    if (preset === "safe") {
      setIncludePromoWords(false);
      setIncludeColdList(false);
      setRespectStop(true);
    } else {
      setIncludePromoWords(true);
      setIncludeColdList(true);
      setRespectStop(true);
    }
  };

  const visibleInboxRows =
    inboxFilter === "All"
      ? COMMAND_INBOX_ROWS
      : COMMAND_INBOX_ROWS.filter((r) => r.status === inboxFilter);

  const pickedSlot = COMMAND_SLOTS.find((s) => s.time === selectedSlot) ?? COMMAND_SLOTS[1];

  const safetyScore = Math.max(
    18,
    Math.min(
      100,
      94 - (includePromoWords ? 26 : 0) - (includeColdList ? 32 : 0) - (!respectStop ? 24 : 0),
    ),
  );
  const safetyStatus =
    safetyScore >= 80
      ? "Ready to send safely"
      : safetyScore >= 55
        ? "Review wording before sending"
        : "Paused for team review";

  return (
    <section
      id="capabilities"
      aria-label="Workspace capabilities"
      className="lv2-band scroll-mt-24 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-balance text-[#18181B] sm:text-5xl">
            Every tool your team needs to reply, book, and close.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#52525B]">
            Switch views below to test how Desper organizes chats, clinic schedules, broadcast
            safety checks, and sales boards in one place.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left (4 cols): 4 vertical hairline tabs with 3px yellow left indicator */}
          <div
            role="tablist"
            aria-label="Product capabilities"
            className="flex flex-col divide-y divide-[#DCE0E8] border-y border-[#DCE0E8] lg:col-span-4"
          >
            {COMMAND_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`cmd-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`cmd-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative flex-1 py-5 pr-4 pl-5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none sm:py-6",
                    !isSelected && "hover:bg-[#F4F5F7]/40",
                  )}
                >
                  {isSelected ? (
                    <>
                      <motion.span
                        layoutId="lv2-cmd-tab-bg"
                        transition={LV2_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#F4F5F7]/80"
                      />
                      <motion.span
                        layoutId="lv2-cmd-tab-bar"
                        transition={LV2_SPRING}
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                      />
                    </>
                  ) : null}
                  <p className="relative z-10 font-display text-lg font-medium tracking-[-0.02em] text-[#18181B]">
                    {tab.title}
                  </p>
                  <p className="relative z-10 mt-1.5 text-sm leading-relaxed text-[#52525B]">
                    {tab.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right (8 cols): One large Light Silver bezel live workspace canvas */}
          <div className="lg:col-span-8">
            <div className="lv2-bezel flex h-full flex-col rounded-[20px] p-2.5">
              <div className="flex flex-1 flex-col overflow-hidden rounded-[14px] border border-[#D4D9E2] bg-[#FFFFFF]">
                {/* Canvas Header */}
                <div className="flex items-center justify-between gap-3 border-b border-[#DCE0E8] bg-gradient-to-b from-[#F9FAFC] to-[#EBEEF4] px-5 py-3">
                  <span className="text-xs font-medium text-[#18181B]">
                    {COMMAND_TABS.find((t) => t.id === activeTab)?.title}
                  </span>
                  <span className="text-[11px] text-[#5E626A]">Interactive example</span>
                </div>

                {/* Canvas Body */}
                <div className="flex-1 p-5 sm:p-6">
                  <AnimatePresence mode="wait" initial={false}>
                    {activeTab === "inbox" ? (
                      <motion.div
                        key="inbox"
                        id="cmd-panel-inbox"
                        role="tabpanel"
                        aria-labelledby="cmd-tab-inbox"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: LV2_EASE }}
                        className="flex h-full flex-col"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs text-[#52525B]">
                            <Users className="size-4 text-[#18181B]" aria-hidden="true" />
                            <span>Shared queue · 1 connected WhatsApp number</span>
                          </div>
                          <div
                            role="group"
                            aria-label="Filter inbox queue"
                            className="inline-flex gap-0.5 rounded-lg border border-[#DCE0E8] bg-[#F4F5F7] p-0.5"
                          >
                            {(["All", "Active", "Follow-up"] as const).map((f) => {
                              const active = inboxFilter === f;
                              return (
                                <button
                                  key={f}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setInboxFilter(f)}
                                  className={cn(
                                    "relative rounded-md px-3 py-1 text-xs font-medium transition-colors",
                                    active
                                      ? "text-[#18181B]"
                                      : "text-[#52525B] hover:text-[#18181B]",
                                  )}
                                >
                                  {active ? (
                                    <motion.span
                                      layoutId="lv2-inbox-filter-pill"
                                      transition={LV2_SPRING}
                                      aria-hidden="true"
                                      className="absolute inset-0 rounded-md bg-[#FFFFFF] shadow-xs"
                                    />
                                  ) : null}
                                  <span className="relative z-10">{f}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-5 divide-y divide-[#DCE0E8] overflow-hidden rounded-xl border border-[#DCE0E8]">
                          {visibleInboxRows.map((row) => (
                            <div
                              key={row.name}
                              className="flex flex-col justify-between gap-2 bg-[#FFFFFF] px-4 py-3.5 sm:flex-row sm:items-center"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-medium text-[#18181B]">
                                    {row.name}
                                  </span>
                                  <span className="text-[11px] text-[#5E626A]">
                                    Owner: {row.owner}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate text-xs text-[#52525B]">
                                  {row.preview}
                                </p>
                                <p className="mt-1 text-[11px] text-[#5E626A]">{row.note}</p>
                              </div>
                              <div className="flex shrink-0 items-center gap-3">
                                <span className="lv2-tabular text-[11px] text-[#5E626A]">
                                  {row.time}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-0.5 text-[11px] font-medium text-[#18181B]">
                                  {row.status === "Follow-up" ? (
                                    <span
                                      aria-hidden="true"
                                      className="size-1.5 rounded-full bg-[#FACC15]"
                                    />
                                  ) : null}
                                  <span>{row.status}</span>
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}

                    {activeTab === "booking" ? (
                      <motion.div
                        key="booking"
                        id="cmd-panel-booking"
                        role="tabpanel"
                        aria-labelledby="cmd-tab-booking"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="flex h-full flex-col justify-between gap-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
                              <CalendarDays className="size-4" aria-hidden="true" />
                              <span>Dr. Asha Verma · Dental OPD</span>
                            </div>
                            <span className="lv2-tabular rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-2.5 py-0.5 text-[11px] font-medium text-[#52525B]">
                              Booking ref APT-4K9M
                            </span>
                          </div>

                          <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {COMMAND_SLOTS.map((slot) => {
                              const isPicked = selectedSlot === slot.time;
                              const isBooked = slot.state === "booked";
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={isBooked}
                                  aria-pressed={!isBooked && isPicked}
                                  onClick={() => setSelectedSlot(slot.time)}
                                  className={cn(
                                    "rounded-xl border p-4 text-left transition-colors",
                                    isBooked
                                      ? "cursor-not-allowed border-[#DCE0E8] bg-[#F4F5F7] text-[#5E626A]"
                                      : isPicked
                                        ? "border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#FFFFFF] shadow-xs"
                                        : "border-[#DCE0E8] bg-[#FFFFFF] hover:bg-[#F4F5F7]/60",
                                  )}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={cn(
                                        "lv2-tabular text-sm font-semibold",
                                        isBooked
                                          ? "text-[#5E626A] line-through"
                                          : "text-[#18181B]",
                                      )}
                                    >
                                      {slot.time}
                                    </span>
                                    <span className="rounded-md border border-[#DCE0E8] bg-[#F4F5F7] px-2 py-0.5 text-[10.5px] font-medium text-[#18181B]">
                                      {slot.state === "booked"
                                        ? "Booked"
                                        : slot.state === "waitlist"
                                          ? "Waitlist"
                                          : "Open"}
                                    </span>
                                  </div>
                                  <p className="mt-1.5 text-xs text-[#52525B]">{slot.note}</p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE0E8] bg-[#F4F5F7] px-4 py-3 text-xs">
                          <div className="flex items-center gap-2 text-[#18181B]">
                            <Bell className="size-3.5 text-[#52525B]" aria-hidden="true" />
                            <span>
                              Selected <strong>{pickedSlot.time}</strong> — {pickedSlot.note}
                            </span>
                          </div>
                          <span className="text-[#5E626A]">24h &amp; 1h alerts · 8 AM summary</span>
                        </div>
                      </motion.div>
                    ) : null}

                    {activeTab === "broadcasts" ? (
                      <motion.div
                        key="broadcasts"
                        id="cmd-panel-broadcasts"
                        role="tabpanel"
                        aria-labelledby="cmd-tab-broadcasts"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="flex h-full flex-col justify-between gap-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                              <p className="flex items-center gap-1.5 text-xs font-medium text-[#5E626A]">
                                <ShieldCheck className="size-3.5" aria-hidden="true" />
                                <span>Pre-send safety score</span>
                              </p>
                              <p className="lv2-tabular mt-1 font-display text-4xl font-medium tracking-[-0.03em] text-[#18181B]">
                                {safetyScore}
                                <span className="text-lg text-[#5E626A]">/100</span>
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="inline-flex rounded-lg border border-[#DCE0E8] bg-[#F4F5F7] p-0.5 text-[11px] font-medium">
                                <button
                                  type="button"
                                  aria-pressed={!includePromoWords && !includeColdList && respectStop}
                                  onClick={() => applySafetyPreset("safe")}
                                  className={cn(
                                    "rounded-md px-2.5 py-1 transition-colors",
                                    !includePromoWords && !includeColdList && respectStop
                                      ? "bg-[#FFFFFF] text-[#18181B] shadow-xs"
                                      : "text-[#52525B] hover:text-[#18181B]",
                                  )}
                                >
                                  Clean update
                                </button>
                                <button
                                  type="button"
                                  aria-pressed={includePromoWords && includeColdList}
                                  onClick={() => applySafetyPreset("risky")}
                                  className={cn(
                                    "rounded-md px-2.5 py-1 transition-colors",
                                    includePromoWords && includeColdList
                                      ? "bg-[#FFFFFF] text-[#18181B] shadow-xs"
                                      : "text-[#52525B] hover:text-[#18181B]",
                                  )}
                                >
                                  Risky cold blast
                                </button>
                              </div>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E8] bg-[#F4F5F7] px-3 py-1 text-xs font-medium text-[#18181B]">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    safetyScore >= 80 ? "bg-[#FACC15]" : "bg-[#5E626A]",
                                  )}
                                />
                                <span>{safetyStatus}</span>
                              </span>
                            </div>
                          </div>

                          {/* Thin progress bar */}
                          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E6E9EF]">
                            <div
                              style={{ width: `${safetyScore}%` }}
                              className="h-full rounded-full bg-[#FACC15] transition-[width] duration-200"
                            />
                          </div>

                          <div className="mt-6 divide-y divide-[#DCE0E8] rounded-xl border border-[#DCE0E8]">
                            {[
                              {
                                label: "Promotional wording inside utility draft",
                                checked: includePromoWords,
                                toggle: () => setIncludePromoWords((v) => !v),
                                effect: "-26 pts risk",
                              },
                              {
                                label: "Includes cold contacts (no reply in 90 days)",
                                checked: includeColdList,
                                toggle: () => setIncludeColdList((v) => !v),
                                effect: "-32 pts risk",
                              },
                              {
                                label: "Pause STOP & UNSUBSCRIBE opt-outs automatically",
                                checked: respectStop,
                                toggle: () => setRespectStop((v) => !v),
                                effect: "Protected",
                              },
                            ].map((rule) => (
                              <button
                                key={rule.label}
                                type="button"
                                aria-pressed={rule.checked}
                                onClick={rule.toggle}
                                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-xs transition-colors hover:bg-[#F4F5F7]/70"
                              >
                                <span className="flex items-center gap-3 text-[#18181B]">
                                  <span
                                    className={cn(
                                      "flex size-4 shrink-0 items-center justify-center rounded border",
                                      rule.checked
                                        ? "border-[#EAB308] bg-[#FACC15] text-[#18181B]"
                                        : "border-[#D4D9E2] bg-[#FFFFFF]",
                                    )}
                                  >
                                    {rule.checked ? <Check className="size-3" /> : null}
                                  </span>
                                  <span className="font-medium">{rule.label}</span>
                                </span>
                                <span className="lv2-tabular shrink-0 text-[11px] text-[#5E626A]">
                                  {rule.effect}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-[#5E626A]">
                          Free follow-up groups (read, unread, replied, failed) are included on every
                          plan at ₹0 extra.
                        </p>
                      </motion.div>
                    ) : null}

                    {activeTab === "pipeline" ? (
                      <motion.div
                        key="pipeline"
                        id="cmd-panel-pipeline"
                        role="tabpanel"
                        aria-labelledby="cmd-tab-pipeline"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: LV2_EASE }}
                      >
                        <p className="mb-3.5 text-xs text-[#5E626A]">
                          Click any deal card to move it to the next stage.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-3">
                          {COMMAND_SALES_STAGES.map((col, idx) => {
                            const colDeals = deals.filter((d) => d.col === idx);
                            return (
                              <div
                                key={col.stage}
                                className={cn(
                                  "relative overflow-hidden rounded-xl border bg-[#F4F5F7]/70 p-3.5",
                                  idx === 1 ? "border-[#DCE0E8]" : "border-[#DCE0E8]",
                                )}
                              >
                                {idx === 1 ? (
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 top-0 h-[2px] bg-[#FACC15]"
                                  />
                                ) : null}
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-semibold text-[#18181B]">{col.stage}</span>
                                  <span className="lv2-tabular rounded bg-[#E6E9EF] px-1.5 py-0.5 text-[10.5px] font-medium text-[#18181B]">
                                    {colDeals.length}
                                  </span>
                                </div>

                                <div className="mt-3 space-y-2">
                                  {colDeals.map((card) => (
                                    <motion.button
                                      key={card.id}
                                      layout={!reducedMotion}
                                      transition={LV2_SPRING}
                                      type="button"
                                      onClick={() => advanceDeal(card.id)}
                                      className="relative w-full overflow-hidden rounded-lg border border-[#DCE0E8] bg-[#FFFFFF] p-3 text-left transition-colors hover:border-[#B4BCC8] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
                                    >
                                      {idx === 1 ? (
                                        <span
                                          aria-hidden="true"
                                          className="absolute inset-y-0 left-0 w-[3px] bg-[#FACC15]"
                                        />
                                      ) : null}
                                      <p className="text-xs font-medium text-[#18181B]">
                                        {card.title}
                                      </p>
                                      <p className="lv2-tabular mt-1 text-xs font-semibold text-[#18181B]">
                                        {card.value}
                                      </p>
                                      <p className="mt-1 text-[10.5px] text-[#5E626A]">
                                        Owner: {card.owner}
                                      </p>
                                    </motion.button>
                                  ))}
                                  {colDeals.length === 0 ? (
                                    <p className="rounded-lg border border-dashed border-[#D4D9E2] px-3 py-4 text-center text-[11px] text-[#5E626A]">
                                      Click a card to move here
                                    </p>
                                  ) : null}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
