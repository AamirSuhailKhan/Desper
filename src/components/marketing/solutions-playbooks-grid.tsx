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
            className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-[#DCE0E8] bg-[#F5F6F8] p-6 text-left transition-[border-color,background-color,transform] hover:border-[#9DA4B0] hover:bg-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium tracking-wide text-[#5C606B] uppercase">
                  {pb.vertical}
                </p>
                <span className="rounded-full bg-[#E8ECF2] px-2.5 py-0.5 text-[10.5px] font-medium text-[#141518]">
                  Template
                </span>
              </div>
              <h3 className="mt-2 text-lg font-medium tracking-[-0.015em] text-[#141518]">
                {pb.name}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#52555E]">
                {pb.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#DCE0E8] pt-3.5 text-xs">
              <span className="text-[#5C606B]">
                {pb.stages.length} stages · {pb.quickReplies.length} replies · Draft flow
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#141518]">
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
        <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden border-[#DCE0E8] bg-white p-0 text-[#141518] sm:max-w-2xl">
          {selected ? (
            <>
              <DialogHeader className="shrink-0 border-b border-[#DCE0E8] px-6 pt-6 pb-4 text-left">
                <p className="text-xs font-medium text-[#5C606B]">
                  {selected.vertical} · 1-click workspace template
                </p>
                <DialogTitle
                  tabIndex={-1}
                  className="mt-1.5 text-2xl font-medium tracking-[-0.03em] text-[#141518] outline-none"
                >
                  {selected.name}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-[#52555E]">
                  {selected.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5 text-sm">
                <section className="rounded-xl border border-[#DCE0E8] bg-[#F5F6F8] p-4">
                  <p className="text-xs font-semibold text-[#141518]">
                    {selected.pipelineName} ({selected.stages.length} stages)
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.stages.map((st, idx) => (
                      <span
                        key={st.name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE0E8] bg-white px-2.5 py-1 text-xs font-medium text-[#141518]"
                      >
                        <span className="text-[10px] font-semibold text-[#5C606B]">
                          {idx + 1}.
                        </span>
                        <span>{st.name}</span>
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#141518]">
                    <Tag className="size-3.5" aria-hidden="true" />
                    <span>Ready-made tags ({selected.tags.length})</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {selected.tags.map((tg) => (
                      <span
                        key={tg.name}
                        className="rounded-full bg-[#E8ECF2] px-2.5 py-1 text-xs font-medium text-[#141518]"
                      >
                        {tg.name}
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#141518]">
                    <MessageSquare className="size-3.5" aria-hidden="true" />
                    <span>Sample WhatsApp replies ({selected.quickReplies.length})</span>
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {selected.quickReplies.map((qr) => (
                      <div
                        key={qr.title}
                        className="rounded-xl border border-[#DCE0E8] bg-[#F5F6F8] p-3"
                      >
                        <p className="text-xs font-semibold text-[#141518]">{qr.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#52555E]">
                          &ldquo;{qr.contentText}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-xl border border-[#DCE0E8] border-l-[3px] border-l-[#FACC15] bg-[#E8ECF2] p-4 text-[#141518]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#141518]">
                    <Workflow className="size-3.5" aria-hidden="true" />
                    <span>{selected.draftFlow.name}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52555E]">
                    {selected.draftFlow.description}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#52555E]">
                    <Check className="size-3 text-[#141518]" aria-hidden="true" />
                    <span>Installed as a safe Draft — never sends live messages until you activate it.</span>
                  </p>
                </section>
              </div>

              <DialogFooter className="shrink-0 flex-wrap gap-2 border-t border-[#DCE0E8] bg-[#F5F6F8] px-6 py-4 sm:justify-between">
                <button
                  type="button"
                  onClick={closeTemplate}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#D4DAE4] bg-white px-5 text-xs font-medium text-[#141518] hover:bg-[#E8ECF2]"
                >
                  Close
                </button>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/demo"
                    onClick={closeTemplate}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-[#D4DAE4] bg-white px-4 text-xs font-medium text-[#141518] hover:bg-[#E8ECF2]"
                  >
                    See live tour
                  </Link>
                  <Link
                    href={`/signup?template=${encodeURIComponent(selected.slug)}`}
                    onClick={closeTemplate}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#FACC15] px-5 text-xs font-semibold text-[#141518] hover:bg-[#EAB308]"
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
