"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, Layers, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PLAYBOOK_DEFINITIONS, type PlaybookSlug } from "@/lib/playbooks/definitions";
import {
  DEFAULT_BUSINESS_FOCUS,
  readBusinessFocus,
  writeBusinessFocus,
  type BusinessFocusState,
} from "@/lib/workspace/business-focus";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface InstallRow {
  id: string;
  playbook_slug: string;
  installed_at: string;
}

const BOOKING_SLUGS = new Set<PlaybookSlug>([
  "clinic-appointments",
  "spas-salons",
  "automotive-dealers",
  "restaurants-food",
]);

export function PlaybookPicker() {
  const { accountId, accountRole } = useAuth();
  const isAdmin = accountRole === "owner" || accountRole === "admin";
  const [installs, setInstalls] = useState<InstallRow[]>([]);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [previewSlug, setPreviewSlug] = useState<PlaybookSlug | null>(null);
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "installed" | "booking">("all");
  const [focus, setFocus] = useState<BusinessFocusState>(DEFAULT_BUSINESS_FOCUS);
  const [showOtherIndustries, setShowOtherIndustries] = useState(false);

  useEffect(() => {
    setFocus(readBusinessFocus(accountId));
  }, [accountId]);

  const loadInstalls = useCallback(async () => {
    if (!accountId) return;
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("playbook_installs")
        .select("id, playbook_slug, installed_at")
        .eq("account_id", accountId)
        .order("installed_at", { ascending: true });
      const rows = (data ?? []) as InstallRow[];
      setInstalls(rows);

      // Auto-focus workspace when exactly one playbook is installed and no preference exists yet.
      if (rows.length > 0) {
        const current = readBusinessFocus(accountId);
        if (!current.slug) {
          const match = PLAYBOOK_DEFINITIONS.find((p) => p.slug === rows[0].playbook_slug);
          if (match) {
            const next: BusinessFocusState = { slug: match.slug, showAllTools: false };
            setFocus(next);
            writeBusinessFocus(accountId, next);
          }
        }
      }
    } catch {
      // Table pending migration or transient error; fail softly.
    }
  }, [accountId]);

  useEffect(() => {
    void loadInstalls();
  }, [loadInstalls]);

  function applyFocus(nextSlug: PlaybookSlug | null) {
    const next: BusinessFocusState = { slug: nextSlug, showAllTools: false };
    setFocus(next);
    setShowOtherIndustries(false);
    writeBusinessFocus(accountId, next);
    if (nextSlug) {
      const label = PLAYBOOK_DEFINITIONS.find((p) => p.slug === nextSlug)?.vertical ?? nextSlug;
      toast.success(`Workspace focused on ${label}. Sidebar updated.`);
    } else {
      toast.info("Showing all business templates and tools.");
    }
  }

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
        toast.success("Playbook installed (Flow saved safely as Draft). Workspace focused.");
      }
      const next: BusinessFocusState = { slug, showAllTools: false };
      setFocus(next);
      setShowOtherIndustries(false);
      writeBusinessFocus(accountId, next);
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
      if (focus.slug === slug) {
        const remaining = installs.filter((i) => i.id !== installId);
        const fallback =
          remaining.length > 0
            ? (PLAYBOOK_DEFINITIONS.find((p) => p.slug === remaining[0].playbook_slug)?.slug ?? null)
            : null;
        const next: BusinessFocusState = { slug: fallback, showAllTools: false };
        setFocus(next);
        writeBusinessFocus(accountId, next);
      }
      await loadInstalls();
    } finally {
      setBusySlug(null);
    }
  }

  const focusedPlaybook = focus.slug
    ? PLAYBOOK_DEFINITIONS.find((pb) => pb.slug === focus.slug) ?? null
    : null;
  const isFocusedView = Boolean(focusedPlaybook) && !showOtherIndustries && !query.trim();

  const visiblePlaybooks = isFocusedView && focusedPlaybook
    ? [focusedPlaybook]
    : PLAYBOOK_DEFINITIONS.filter((pb) => {
        if (filterMode === "installed" && !installs.some((i) => i.playbook_slug === pb.slug)) {
          return false;
        }
        if (filterMode === "booking" && !BOOKING_SLUGS.has(pb.slug)) {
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

  return (
    <div className="space-y-5">
      {/* Workspace Business Type Focus Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-foreground">
            {focusedPlaybook
              ? `Workspace focused on: ${focusedPlaybook.vertical}`
              : "Pick your business type to hide unrelated tools"}
          </p>
          <p className="text-[11px] text-text-secondary">
            {focusedPlaybook
              ? "Your sidebar and this page only highlight features relevant to your business."
              : "For example, choosing Hospital / Clinic keeps Appointments front-and-center and hides unrelated industry templates."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Workspace business type"
            value={focus.slug ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              applyFocus(val ? (val as PlaybookSlug) : null);
            }}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">All businesses (no filter)</option>
            {PLAYBOOK_DEFINITIONS.map((pb) => (
              <option key={pb.slug} value={pb.slug}>
                {pb.vertical}
              </option>
            ))}
          </select>

          {focusedPlaybook ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowOtherIndustries((v) => !v)}
              className="gap-1.5 text-xs"
            >
              <Eye className="size-3.5" aria-hidden="true" />
              <span>
                {showOtherIndustries
                  ? "Show only my business"
                  : `Show other industries (${PLAYBOOK_DEFINITIONS.length - 1})`}
              </span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Search & filter bar (only when browsing multiple templates) */}
      {!isFocusedView ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search industry (e.g. Clinic, Real Estate, Salon)..."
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
      ) : null}

      {visiblePlaybooks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-xs text-text-secondary">
          No playbooks match your search.
        </div>
      ) : null}

      <div
        className={
          isFocusedView
            ? "grid max-w-xl gap-4"
            : "grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3"
        }
      >
        {visiblePlaybooks.map((pb) => {
          const installed = installs.find((i) => i.playbook_slug === pb.slug);
          const isPreview = previewSlug === pb.slug;
          const busy = busySlug === pb.slug;

          return (
            <div
              key={pb.slug}
              className="flex flex-col justify-between space-y-4 rounded-2xl border border-border bg-surface p-5"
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
                    <CheckCircle2
                      className="size-5 shrink-0 text-status-good"
                      aria-hidden="true"
                    />
                  ) : (
                    <Layers className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                </div>
                <p className="text-xs leading-relaxed text-text-secondary">{pb.summary}</p>
                <ul className="space-y-1 text-[11px] text-text-secondary">
                  <li>
                    • {pb.stages.length}-stage pipeline ({pb.pipelineName})
                  </li>
                  <li>
                    • {pb.tags.length} tags ({pb.tags.map((t) => t.name).slice(0, 4).join(", ")})
                  </li>
                  <li>• {pb.quickReplies.length} single-bubble Quick Replies</li>
                  <li>• 1 Draft Flow (never auto-sends live)</li>
                </ul>

                {isPreview && (
                  <div className="space-y-1.5 rounded-lg border border-border bg-surface-muted/60 p-3 text-[11px]">
                    <p className="font-semibold text-foreground">Pipeline Stages</p>
                    <p className="text-text-secondary">
                      {pb.stages.map((s) => s.name).join(" → ")}
                    </p>
                    <p className="pt-1 font-semibold text-foreground">Sample Quick Reply</p>
                    <p className="italic text-text-secondary">
                      &ldquo;{pb.quickReplies[0].contentText}&rdquo;
                    </p>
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
                      {busy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="size-3.5" />
                      )}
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
                    {busy ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="size-3.5" />
                    )}
                    <span>1-Click Install</span>
                  </Button>
                ) : (
                  <span className="self-center text-[11px] text-text-tertiary">
                    Admin required
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
