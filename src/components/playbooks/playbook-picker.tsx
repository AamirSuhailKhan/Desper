"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Layers, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PLAYBOOK_DEFINITIONS, type PlaybookSlug } from "@/lib/playbooks/definitions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface InstallRow {
  id: string;
  playbook_slug: string;
  installed_at: string;
}

export function PlaybookPicker() {
  const { accountId, accountRole } = useAuth();
  const isAdmin = accountRole === "owner" || accountRole === "admin";
  const [installs, setInstalls] = useState<InstallRow[]>([]);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [previewSlug, setPreviewSlug] = useState<PlaybookSlug | null>(null);
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "installed" | "booking">("all");

  const bookingSlugs = new Set<PlaybookSlug>([
    "clinic-appointments",
    "spas-salons",
    "automotive-dealers",
    "restaurants-food",
  ]);
  const visiblePlaybooks = PLAYBOOK_DEFINITIONS.filter((pb) => {
    if (filterMode === "installed" && !installs.some((i) => i.playbook_slug === pb.slug)) {
      return false;
    }
    if (filterMode === "booking" && !bookingSlugs.has(pb.slug)) {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      pb.name.toLowerCase().includes(q) ||
      pb.vertical.toLowerCase().includes(q) ||
      pb.summary.toLowerCase().includes(q)
    );
  });

  const loadInstalls = useCallback(async () => {
    if (!accountId) return;
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("playbook_installs")
        .select("id, playbook_slug, installed_at")
        .eq("account_id", accountId);
      setInstalls((data ?? []) as InstallRow[]);
    } catch {
      // Table pending migration 074; fail softly.
    }
  }, [accountId]);

  useEffect(() => {
    void loadInstalls();
  }, [loadInstalls]);

  async function handleInstall(slug: PlaybookSlug) {
    setBusySlug(slug);
    try {
      const res = await fetch("/api/playbooks/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playbookSlug: slug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Failed to install playbook");
        return;
      }
      if (data.status === "already_installed") {
        toast.info("This playbook is already installed.");
      } else if (data.warning) {
        toast.warning(data.warning);
      } else {
        toast.success("Playbook installed (Flow saved safely as Draft).");
      }
      await loadInstalls();
    } finally {
      setBusySlug(null);
    }
  }

  async function handleRollback(installId: string, slug: string) {
    setBusySlug(slug);
    try {
      const res = await fetch(`/api/playbooks/${encodeURIComponent(installId)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Rollback blocked");
        return;
      }
      toast.success("Playbook rolled back cleanly.");
      await loadInstalls();
    } finally {
      setBusySlug(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search industry (e.g. Travel, Salon, Auto, Decor)..."
          aria-label="Search industry playbooks"
          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-foreground placeholder:text-text-tertiary focus:border-primary focus:outline-none sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              { id: "all", label: `All (${PLAYBOOK_DEFINITIONS.length})` },
              { id: "booking", label: "Slot Booking Ready" },
              { id: "installed", label: `Installed (${installs.length})` },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterMode(pill.id)}
              className={`rounded-full border px-3 py-1 font-medium transition-colors ${
                filterMode === pill.id
                  ? "border-primary bg-primary-soft text-foreground"
                  : "border-border bg-surface text-text-secondary hover:text-foreground"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {visiblePlaybooks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-xs text-text-secondary">
          No playbooks match your search.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visiblePlaybooks.map((pb) => {
        const installed = installs.find((i) => i.playbook_slug === pb.slug);
        const isPreview = previewSlug === pb.slug;
        const busy = busySlug === pb.slug;

        return (
          <div
            key={pb.slug}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant={installed ? "default" : "outline"} className="mb-1.5">
                    {installed ? "Installed" : pb.vertical}
                  </Badge>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {pb.name}
                  </h3>
                </div>
                {installed ? (
                  <CheckCircle2 className="size-5 shrink-0 text-status-good" aria-hidden="true" />
                ) : (
                  <Layers className="size-5 shrink-0 text-primary" aria-hidden="true" />
                )}
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">{pb.summary}</p>
              <ul className="space-y-1 text-[11px] text-text-secondary">
                <li>• {pb.stages.length}-stage pipeline ({pb.pipelineName})</li>
                <li>• {pb.tags.length} tags ({pb.tags.map((t) => t.name).slice(0, 4).join(", ")})</li>
                <li>• {pb.quickReplies.length} single-bubble Quick Replies</li>
                <li>• 1 Draft Flow (never auto-sends live)</li>
              </ul>

              {isPreview && (
                <div className="rounded-lg border border-border bg-surface-muted/60 p-3 text-[11px] space-y-1.5">
                  <p className="font-semibold text-foreground">Pipeline Stages</p>
                  <p className="text-text-secondary">
                    {pb.stages.map((s) => s.name).join(" → ")}
                  </p>
                  <p className="font-semibold text-foreground pt-1">Sample Quick Reply</p>
                  <p className="italic text-text-secondary">&ldquo;{pb.quickReplies[0].contentText}&rdquo;</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewSlug(isPreview ? null : pb.slug)}
              >
                {isPreview ? "Hide Preview" : "Preview"}
              </Button>

              {installed ? (
                isAdmin ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => void handleRollback(installed.id, pb.slug)}
                    className="gap-1.5 border-danger/30 text-danger hover:bg-danger/10"
                  >
                    {busy ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
                    <span>Rollback</span>
                  </Button>
                ) : null
              ) : isAdmin ? (
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={() => void handleInstall(pb.slug)}
                  className="gap-1.5"
                >
                  {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                  <span>1-Click Install</span>
                </Button>
              ) : (
                <span className="self-center text-[11px] text-text-tertiary">Admin required</span>
              )}
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
