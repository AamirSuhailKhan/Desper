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
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {playbooks.map((pb) => (
          <button
            key={pb.slug}
            type="button"
            onClick={() => openTemplate(pb.slug)}
            className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-[#DDE0E4] bg-white p-5 text-left transition-[border-color,background-color,box-shadow,transform] hover:border-[#17181A] hover:shadow-[0_12px_28px_-18px_rgba(23,24,26,0.2)] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wide text-[#62666D] uppercase">
                  {pb.vertical}
                </p>
                <span className="rounded bg-[#FFF4C2] px-2 py-0.5 text-[10px] font-semibold text-[#17181A]">
                  Template
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-[#17181A]">
                {pb.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#62666D]">
                {pb.summary}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3 text-[11px]">
              <span className="text-[#62666D]">
                {pb.stages.length} stages · {pb.quickReplies.length} replies ·
                Draft flow
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#17181A]">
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
        <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden border-[#DDE0E4] bg-white p-0 text-[#17181A] sm:max-w-2xl">
          {selected ? (
            <>
              <DialogHeader className="shrink-0 border-b border-[#E5E7EB] px-6 pt-6 pb-4 text-left">
                <span className="inline-flex w-fit items-center rounded-full bg-[#FFF4C2] px-3 py-1 text-[11px] font-semibold text-[#17181A]">
                  {selected.vertical} · 1-click workspace template
                </span>
                <DialogTitle
                  tabIndex={-1}
                  className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#17181A] outline-none"
                >
                  {selected.name}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-[#62666D]">
                  {selected.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm">
                {/* 1. Pipeline stages */}
                <section className="rounded-xl border border-[#DDE0E4] bg-[#F4F5F7] p-4">
                  <p className="text-xs font-semibold tracking-wide text-[#17181A] uppercase">
                    {selected.pipelineName} ({selected.stages.length} stages)
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.stages.map((st, idx) => (
                      <span
                        key={st.name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E4] bg-white px-2.5 py-1 text-xs font-medium text-[#17181A]"
                      >
                        <span className="text-[10px] font-bold text-[#62666D]">
                          {idx + 1}.
                        </span>
                        <span>{st.name}</span>
                      </span>
                    ))}
                  </div>
                </section>

                {/* 2. Tags */}
                <section>
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#17181A] uppercase">
                    <Tag className="size-3.5" aria-hidden="true" />
                    <span>Ready-made tags ({selected.tags.length})</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {selected.tags.map((tg) => (
                      <span
                        key={tg.name}
                        className="rounded-md border border-[#DDE0E4] bg-[#FCFCFD] px-2.5 py-1 text-xs font-medium text-[#17181A]"
                      >
                        {tg.name}
                      </span>
                    ))}
                  </div>
                </section>

                {/* 3. Quick replies */}
                <section>
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#17181A] uppercase">
                    <MessageSquare className="size-3.5" aria-hidden="true" />
                    <span>
                      Sample WhatsApp replies ({selected.quickReplies.length})
                    </span>
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {selected.quickReplies.map((qr) => (
                      <div
                        key={qr.title}
                        className="rounded-xl border border-[#DDE0E4] bg-[#FCFCFD] p-3"
                      >
                        <p className="text-xs font-semibold text-[#17181A]">
                          {qr.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#62666D]">
                          &ldquo;{qr.contentText}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 4. Draft flow */}
                <section className="rounded-xl border border-[#FFD426] bg-[#FFF4C2]/55 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#17181A] uppercase">
                    <Workflow className="size-3.5" aria-hidden="true" />
                    <span>{selected.draftFlow.name}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#17181A]">
                    {selected.draftFlow.description}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#62666D]">
                    <Check className="size-3 text-[#17181A]" aria-hidden="true" />
                    <span>
                      Installed as a safe Draft — never sends live messages
                      until you turn it on.
                    </span>
                  </p>
                </section>
              </div>

              <DialogFooter className="shrink-0 flex-wrap gap-2 border-t border-[#E5E7EB] bg-[#FCFCFD] px-6 py-4 sm:justify-between">
                <button
                  type="button"
                  onClick={closeTemplate}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DDE0E4] bg-white px-4 text-xs font-semibold text-[#17181A] hover:bg-[#F4F5F7]"
                >
                  Close
                </button>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/demo"
                    onClick={closeTemplate}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DDE0E4] bg-[#F4F5F7] px-4 text-xs font-semibold text-[#17181A] hover:bg-[#E5E7EB]"
                  >
                    See live tour
                  </Link>
                  <Link
                    href="/signup"
                    onClick={closeTemplate}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#FFD426] px-5 text-xs font-semibold text-[#17181A] hover:bg-[#F2C313]"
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
