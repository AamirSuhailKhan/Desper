"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  MessageSquare,
  Tag,
  Workflow,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PlaybookDefinition } from "@/lib/playbooks/definitions";

export function SolutionsPlaybooksGrid({
  playbooks,
  enableQuerySync = true,
}: {
  playbooks: readonly PlaybookDefinition[];
  enableQuerySync?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [localSlug, setLocalSlug] = useState<string | null>(null);

  const querySlug = enableQuerySync ? searchParams?.get("template") : null;
  const activeSlug = localSlug ?? querySlug;
  const selected = activeSlug
    ? (playbooks.find((pb) => pb.slug === activeSlug) ?? null)
    : null;

  const openTemplate = (slug: string) => setLocalSlug(slug);
  const closeTemplate = () => {
    setLocalSlug(null);
    if (querySlug) {
      router.replace("/solutions", { scroll: false });
    }
  };

  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {playbooks.map((pb) => (
          <button
            key={pb.slug}
            type="button"
            onClick={() => openTemplate(pb.slug)}
            className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-[#D7D8DC] bg-[#F4F4F5] p-6 text-left transition-[border-color,background-color,transform] hover:border-[#9698A0] hover:bg-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#131417] focus-visible:outline-none"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium tracking-wide text-[#5A5D66] uppercase">
                  {pb.vertical}
                </p>
                <span className="rounded-full bg-[#E9EAEC] px-2.5 py-0.5 text-[10.5px] font-medium text-[#131417]">
                  Template
                </span>
              </div>
              <h3 className="mt-2 text-lg font-medium tracking-[-0.015em] text-[#131417]">
                {pb.name}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#46494F]">
                {pb.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#D7D8DC] pt-3.5 text-xs">
              <span className="text-[#5A5D66]">
                {pb.stages.length} stages · {pb.quickReplies.length} replies · Draft flow
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#131417]">
                <span>Preview</span>
                <ArrowRight
                  className="size-3 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>
        ))}
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) closeTemplate();
        }}
      >
        <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden border-[#D7D8DC] bg-white p-0 text-[#131417] sm:max-w-2xl">
          {selected ? (
            <>
              <DialogHeader className="shrink-0 border-b border-[#D7D8DC] px-6 pt-6 pb-4 text-left">
                <p className="text-xs font-medium text-[#5A5D66]">
                  {selected.vertical} · 1-click workspace template
                </p>
                <DialogTitle
                  tabIndex={-1}
                  className="mt-1.5 text-2xl font-medium tracking-[-0.03em] text-[#131417] outline-none"
                >
                  {selected.name}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-[#46494F]">
                  {selected.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5 text-sm">
                <section className="rounded-xl border border-[#D7D8DC] bg-[#F4F4F5] p-4">
                  <p className="text-xs font-semibold text-[#131417]">
                    {selected.pipelineName} ({selected.stages.length} stages)
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.stages.map((st, idx) => (
                      <span
                        key={st.name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D7D8DC] bg-white px-2.5 py-1 text-xs font-medium text-[#131417]"
                      >
                        <span className="text-[10px] font-semibold text-[#5A5D66]">
                          {idx + 1}.
                        </span>
                        <span>{st.name}</span>
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#131417]">
                    <Tag className="size-3.5" aria-hidden="true" />
                    <span>Ready-made tags ({selected.tags.length})</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {selected.tags.map((tg) => (
                      <span
                        key={tg.name}
                        className="rounded-full bg-[#E9EAEC] px-2.5 py-1 text-xs font-medium text-[#131417]"
                      >
                        {tg.name}
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#131417]">
                    <MessageSquare className="size-3.5" aria-hidden="true" />
                    <span>Sample WhatsApp replies ({selected.quickReplies.length})</span>
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {selected.quickReplies.map((qr) => (
                      <div
                        key={qr.title}
                        className="rounded-xl border border-[#D7D8DC] bg-[#F4F4F5] p-3"
                      >
                        <p className="text-xs font-semibold text-[#131417]">{qr.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#46494F]">
                          &ldquo;{qr.contentText}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-xl border border-[#D7D8DC] border-l-[3px] border-l-[#F5B700] bg-[#E9EAEC] p-4 text-[#131417]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#131417]">
                    <Workflow className="size-3.5" aria-hidden="true" />
                    <span>{selected.draftFlow.name}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#46494F]">
                    {selected.draftFlow.description}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#46494F]">
                    <Check className="size-3 text-[#131417]" aria-hidden="true" />
                    <span>Installed as a safe Draft — never sends live messages until you activate it.</span>
                  </p>
                </section>
              </div>

              <DialogFooter className="shrink-0 flex-wrap gap-2 border-t border-[#D7D8DC] bg-[#F4F4F5] px-6 py-4 sm:justify-between">
                <button
                  type="button"
                  onClick={closeTemplate}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#C8CAD0] bg-white px-5 text-xs font-medium text-[#131417] hover:bg-[#E9EAEC]"
                >
                  Close
                </button>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/demo"
                    onClick={closeTemplate}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-[#C8CAD0] bg-white px-4 text-xs font-medium text-[#131417] hover:bg-[#E9EAEC]"
                  >
                    See live tour
                  </Link>
                  <Link
                    href="/signup"
                    onClick={closeTemplate}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#F5B700] px-5 text-xs font-semibold text-[#131417] hover:bg-[#DE9F00]"
                  >
                    <span>Start free &amp; install</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
