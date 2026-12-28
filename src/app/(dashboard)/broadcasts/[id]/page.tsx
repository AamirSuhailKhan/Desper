'use client';

import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { createClient } from '@/lib/supabase/client';
import { fetchAllPages } from '@/lib/supabase/paged-query';
import { Broadcast, BroadcastRecipient, RecipientStatus, Tag } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { NumberTicker } from '@/components/ui/number-ticker';
import { Skeleton } from '@/components/dashboard/skeleton';
import { StatusPill } from '@/components/broadcasts/status-badge';
import { computeSegmentedProgress } from '@/lib/broadcasts/wizard-helpers';
import {
  buildRecipientsCsv,
  COHORT_META,
  computeCohortCounts,
  diagnoseBroadcastFailures,
  matchesCohort,
  SMART_COHORTS,
  suggestCohortTagName,
  type SmartCohort,
} from '@/lib/broadcasts/detail-helpers';
import { EASING, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowLeft,
  Loader2,
  Users,
  Send,
  CheckCheck,
  Eye,
  AlertCircle,
  MessageCircle,
  Filter,
  Download,
  ChevronDown,
  ChevronUp,
  Trash2,
  PlayCircle,
  RotateCcw,
  Tag as TagIcon,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getBroadcastStatus,
  getRecipientStatus,
} from '@/lib/broadcast-status';
import { isBroadcastDeliveryInFlight } from '@/lib/whatsapp/broadcast-delivery-lease';
import { useTranslations } from 'next-intl';

interface StatCardProps {
  label: string;
  value: number;
  total: number;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ label, value, total, icon, color }: StatCardProps) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-soft-1">
      <div className="flex items-center justify-between">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
          {icon}
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">{pct}%</span>
      </div>
      <p className="mt-3 text-2xl font-bold text-foreground tabular-nums">
        <NumberTicker value={value} fromZero duration={0.6} />
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function SegmentedDeliveryBar({ broadcast }: { broadcast: Broadcast }) {
  const t = useTranslations('Broadcasts.detail');
  const reducedMotion = useReducedMotion();
  const segmented = computeSegmentedProgress({
    total: broadcast.total_recipients,
    sent: broadcast.sent_count,
    delivered: broadcast.delivered_count,
    read: broadcast.read_count,
    failed: broadcast.failed_count,
  });

  const segments = [
    {
      key: 'read',
      label: t('stats.read'),
      count: broadcast.read_count,
      pct: segmented.percentages.read,
      barClass: 'bg-primary',
      dotClass: 'bg-primary',
    },
    {
      key: 'delivered',
      label: t('stats.delivered'),
      count: broadcast.delivered_count,
      pct: segmented.percentages.delivered,
      barClass: 'bg-sky-500',
      dotClass: 'bg-sky-500',
    },
    {
      key: 'sent',
      label: t('stats.sent'),
      count: broadcast.sent_count,
      pct: segmented.percentages.sent,
      barClass: 'bg-blue-500',
      dotClass: 'bg-blue-500',
    },
    {
      key: 'failed',
      label: t('stats.failed'),
      count: broadcast.failed_count,
      pct: segmented.percentages.failed,
      barClass: 'bg-status-critical',
      dotClass: 'bg-status-critical',
    },
  ] as const;

  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: EASING.standard };

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-soft-1">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-foreground">{t('funnel')}</h3>
        <span className="text-xs tabular-nums text-muted-foreground">
          {segmented.ariaValueNow.toLocaleString()} / {segmented.total.toLocaleString()}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={t('funnel')}
        aria-valuemin={0}
        aria-valuemax={Math.max(1, segmented.total)}
        aria-valuenow={segmented.ariaValueNow}
        className="flex h-3 w-full overflow-hidden rounded-full bg-muted"
      >
        {segments.map((seg) => (
          <motion.div
            key={seg.key}
            initial={false}
            animate={{ width: `${seg.pct}%` }}
            transition={transition}
            className={cn('h-full shrink-0', seg.barClass)}
            title={`${seg.label}: ${seg.count.toLocaleString()}`}
          />
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-2">
            <span
              className={cn('size-2.5 shrink-0 rounded-full', seg.dotClass)}
              aria-hidden="true"
            />
            <span className="text-muted-foreground">{seg.label}</span>
            <NumberTicker
              value={seg.count}
              duration={0.5}
              className="font-semibold text-foreground tabular-nums"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const RECIPIENT_STATUSES: readonly RecipientStatus[] = [
  'pending',
  'sent',
  'delivered',
  'read',
  'replied',
  'failed',
];

function downloadBlob(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function BroadcastDetailPage() {
  const params = useParams();
  const router = useRouter();
  const t = useTranslations('Broadcasts.detail');
  const tStatus = useTranslations('Broadcasts.status');
  const broadcastId = params.id as string;

  const [broadcast, setBroadcast] = useState<Broadcast | null>(null);
  const [recipients, setRecipients] = useState<BroadcastRecipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<RecipientStatus | 'all'>(
    'all',
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deliveryInFlight, setDeliveryInFlight] = useState(false);
  const [resumingScope, setResumingScope] = useState<
    'pending' | 'failed' | null
  >(null);
  const [expandedErrors, setExpandedErrors] = useState<Record<string, boolean>>(
    {},
  );
  const [tagDialogCohort, setTagDialogCohort] = useState<SmartCohort | null>(null);
  const [tagMode, setTagMode] = useState<'new' | 'existing'>('new');
  const [newTagName, setNewTagName] = useState('');
  const [existingTags, setExistingTags] = useState<Pick<Tag, 'id' | 'name' | 'color'>[]>([]);
  const [selectedExistingTagId, setSelectedExistingTagId] = useState('');
  const [loadingTags, setLoadingTags] = useState(false);
  const [tagging, setTagging] = useState(false);
  const [lastTaggedResult, setLastTaggedResult] = useState<{
    cohort: SmartCohort;
    tagId: string;
    tagName: string;
    taggedCount: number;
    alreadyTaggedCount: number;
    skippedOptedOut: number;
  } | null>(null);

  function toggleErrorRow(id: string) {
    setExpandedErrors((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const fetchData = useCallback(async () => {
    try {
      const supabase = createClient();

      const { data: bc, error: bcError } = await supabase
        .from('broadcasts')
        .select('*')
        .eq('id', broadcastId)
        .single();

      if (bcError) throw bcError;
      setBroadcast(bc);
      setDeliveryInFlight(await isBroadcastDeliveryInFlight(supabase, broadcastId));

      const recs = await fetchAllPages<BroadcastRecipient>((from, to) =>
        supabase
          .from('broadcast_recipients')
          .select('*, contact:contacts(*)')
          .eq('broadcast_id', broadcastId)
          .order('created_at', { ascending: false })
          .order('id')
          .range(from, to),
      );
      setRecipients(recs);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('notFound'));
    } finally {
      setLoading(false);
    }
  }, [broadcastId, t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredRecipients = useMemo(
    () =>
      statusFilter === 'all'
        ? recipients
        : recipients.filter((r) => r.status === statusFilter),
    [recipients, statusFilter],
  );

  const cohortCounts = useMemo(
    () => computeCohortCounts(recipients),
    [recipients],
  );

  const failureGroups = useMemo(
    () => diagnoseBroadcastFailures(recipients),
    [recipients],
  );

  function exportCsvFor(rowsToExport: BroadcastRecipient[], suffix?: string) {
    if (!broadcast) return;
    const header = [
      t('table.contact'),
      t('table.phone'),
      t('table.status'),
      t('table.sent'),
      t('table.delivered'),
      t('table.read'),
      t('table.error'),
    ];
    const csv = buildRecipientsCsv(header, rowsToExport);
    const safeName = broadcast.name.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase();
    const part = suffix ? `-${suffix}` : '';
    downloadBlob(`broadcast-${safeName}${part}-${broadcastId.slice(0, 8)}.csv`, csv);
  }

  function handleExport() {
    exportCsvFor(
      filteredRecipients,
      statusFilter !== 'all' ? statusFilter : undefined,
    );
  }

  async function openTagDialog(cohort: SmartCohort) {
    setTagDialogCohort(cohort);
    setTagMode('new');
    setNewTagName(
      broadcast ? suggestCohortTagName(broadcast.name, cohort) : `retarget-${cohort}`,
    );
    setSelectedExistingTagId('');
    setLoadingTags(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from('tags')
        .select('id, name, color')
        .order('name');
      setExistingTags(data ?? []);
    } catch {
      setExistingTags([]);
    } finally {
      setLoadingTags(false);
    }
  }

  async function handleConfirmTagCohort() {
    if (!tagDialogCohort) return;
    const body =
      tagMode === 'existing'
        ? { cohort: tagDialogCohort, tagId: selectedExistingTagId, skipOptedOut: true }
        : { cohort: tagDialogCohort, tagName: newTagName.trim(), skipOptedOut: true };

    if (tagMode === 'existing' && !selectedExistingTagId) {
      toast.error('Select an existing tag first.');
      return;
    }
    if (tagMode === 'new' && !newTagName.trim()) {
      toast.error('Enter a tag name first.');
      return;
    }

    setTagging(true);
    try {
      const res = await fetch(
        `/api/whatsapp/broadcast/${broadcastId}/tag-recipients`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(payload?.error || `Could not tag recipients (HTTP ${res.status})`);
        return;
      }
      if (!payload?.tag) {
        toast.info(
          payload?.skippedOptedOut > 0
            ? `No eligible contacts to tag (${payload.skippedOptedOut} opted out skipped).`
            : 'No eligible contacts in this cohort.',
        );
        setTagDialogCohort(null);
        return;
      }

      setLastTaggedResult({
        cohort: tagDialogCohort,
        tagId: payload.tag.id,
        tagName: payload.tag.name,
        taggedCount: payload.taggedCount ?? 0,
        alreadyTaggedCount: payload.alreadyTaggedCount ?? 0,
        skippedOptedOut: payload.skippedOptedOut ?? 0,
      });
      toast.success(
        `Tagged ${payload.eligibleCount} contact${payload.eligibleCount === 1 ? '' : 's'} with "${payload.tag.name}".`,
      );
      setTagDialogCohort(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not tag recipients.');
    } finally {
      setTagging(false);
    }
  }

  /**
   * Hand the leftovers to the server (issue #472).
   *
   * The wizard's send loop lives in the tab that started the campaign,
   * so navigating away strands the rest as 'pending' with the broadcast
   * stuck 'sending'. This is the recovery, and the same call retries
   * failed recipients.
   */
  async function handleResume(scope: 'pending' | 'failed') {
    setResumingScope(scope);
    try {
      const res = await fetch(`/api/whatsapp/broadcast/${broadcastId}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope }),
      });
      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          t('toastResumeFailed', {
            error: payload?.error || `HTTP ${res.status}`,
          }),
        );
        return;
      }

      toast.success(
        payload.remaining > 0
          ? t('toastResumeStartedCapped', {
            count: payload.resuming,
            remaining: payload.remaining,
          })
          : t('toastResumeStarted', { count: payload.resuming }),
      );
      // Delivery runs server-side after the 202, so the counts here are
      // a snapshot — reload to pick up the first of it.
      await fetchData();
    } catch (err) {
      toast.error(
        t('toastResumeFailed', {
          error: err instanceof Error ? err.message : t('unknownError'),
        }),
      );
    } finally {
      setResumingScope(null);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    const supabase = createClient();
    // broadcast_recipients cascades on broadcasts.id (migration 001), so a
    // single delete is sufficient — the aggregate trigger in migration 003
    // is defined on broadcast_recipients but fires only on its own row
    // changes, not on a cascaded drop of the parent row.
    const { error: delErr } = await supabase
      .from('broadcasts')
      .delete()
      .eq('id', broadcastId);
    setDeleting(false);
    if (delErr) {
      toast.error(t('toastFailedDelete', { error: delErr.message }));
      return;
    }
    toast.success(t('toastDeleted'));
    router.push('/broadcasts');
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-10 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !broadcast) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <p className="text-sm text-red-400">{error ?? t('notFound')}</p>
        <Button variant="outline" onClick={() => router.push('/broadcasts')}>
          {t('backToBroadcasts')}
        </Button>
      </div>
    );
  }

  const status = getBroadcastStatus(broadcast.status);

  const pendingCount = recipients.filter((r) => r.status === 'pending').length;
  const retryableCount = recipients.filter((r) => r.status === 'failed').length;
  // A campaign whose tab went away sits in 'sending' with recipients
  // still pending and nothing left to move them. Name that state rather
  // than leaving a permanently pulsing "sending" badge.
  const isStalled = broadcast.status === 'sending' && pendingCount > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/broadcasts')}
            aria-label={t('backToBroadcasts')}
            className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 border-border"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{broadcast.name}</h1>
              <StatusPill status={status} label={tStatus(status.label)} />
            </div>
            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
              <span>{t('template', { name: broadcast.template_name })}</span>
              <span>-</span>
              <span>
                {t('createdAt', { date: new Date(broadcast.created_at).toLocaleDateString() })}
              </span>
            </div>
          </div>
        </div>

        {/* Delete — inline-confirm pattern matches the pipeline-settings
            "Delete Pipeline" flow. Mid-send broadcasts can't be deleted
            because orphaning in-flight Meta messages would leave the
            funnel inconsistent. */}
        {confirmDelete ? (
          <div className="flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-sm">
            <span className="text-red-300">{t('deletePrompt')}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
              className="h-7 border-border bg-transparent text-muted-foreground hover:bg-muted"
            >
              {t('cancel')}
            </Button>
            <Button
              size="sm"
              onClick={handleDelete}
              disabled={deleting}
              className="h-7 bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? t('deleting') : t('confirm')}
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            disabled={broadcast.status === 'sending'}
            onClick={() => setConfirmDelete(true)}
            title={
              broadcast.status === 'sending'
                ? t('cannotDeleteSending')
                : t('deleteHover')
            }
            className="border-red-500/30 bg-transparent text-red-400 hover:bg-red-500/10 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t('delete')}
          </Button>
        )}
      </div>

      {/* Resume / retry (issue #472). Only rendered when there is
          actually something outstanding. */}
      {!deliveryInFlight && (pendingCount > 0 || retryableCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
          <div className="text-sm">
            <p className="font-medium text-foreground">
              {isStalled ? t('resumeStalledTitle') : t('resumeTitle')}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              {isStalled
                ? t('resumeStalledHint', { count: pendingCount })
                : t('resumeHint', { count: retryableCount })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pendingCount > 0 && (
              <Button
                size="sm"
                onClick={() => handleResume('pending')}
                disabled={resumingScope !== null}
              >
                {resumingScope === 'pending' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <PlayCircle className="h-3.5 w-3.5" />
                )}
                {t('resumePending', { count: pendingCount })}
              </Button>
            )}
            {retryableCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleResume('failed')}
                disabled={resumingScope !== null}
                className="border-border text-muted-foreground hover:bg-muted"
              >
                {resumingScope === 'failed' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                {t('retryFailed', { count: retryableCount })}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Stats — 6 cards: Total / Sent / Delivered / Read / Replied / Failed */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label={t('stats.totalRecipients')}
          value={broadcast.total_recipients}
          total={broadcast.total_recipients}
          icon={<Users className="h-4 w-4" />}
          color="bg-muted text-muted-foreground"
        />
        <StatCard
          label={t('stats.sent')}
          value={broadcast.sent_count}
          total={broadcast.total_recipients}
          icon={<Send className="h-4 w-4" />}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          label={t('stats.delivered')}
          value={broadcast.delivered_count}
          total={broadcast.total_recipients}
          icon={<CheckCheck className="h-4 w-4" />}
          color="bg-sky-500/10 text-sky-700 dark:text-sky-300"
        />
        <StatCard
          label={t('stats.read')}
          value={broadcast.read_count}
          total={broadcast.total_recipients}
          icon={<Eye className="h-4 w-4" />}
          color="bg-blue-500/10 text-blue-700 dark:text-blue-300"
        />
        <StatCard
          label={t('stats.replied')}
          value={broadcast.replied_count}
          total={broadcast.total_recipients}
          icon={<MessageCircle className="h-4 w-4" />}
          color="bg-amber-500/15 text-amber-800 dark:text-amber-300"
        />
        <StatCard
          label={t('stats.failed')}
          value={broadcast.failed_count}
          total={broadcast.total_recipients}
          icon={<AlertCircle className="h-4 w-4" />}
          color="bg-red-500/10 text-red-400"
        />
      </div>

      <SegmentedDeliveryBar broadcast={broadcast} />

      {/* Smart Retargeting Cohorts — included free on every Desper plan */}
      {recipients.length > 0 && (
        <section
          aria-label="Follow-up cohorts"
          className="rounded-xl border border-border bg-card p-4 shadow-soft-1 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Follow-up cohorts
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Group contacts by how they responded and follow up in one click. Included on every plan, with opted-out contacts skipped automatically.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
              Opt-outs protected
            </span>
          </div>

          {lastTaggedResult && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2.5 text-xs">
              <div className="text-foreground">
                <span className="font-semibold">&ldquo;{lastTaggedResult.tagName}&rdquo;</span>{' '}
                ready — {lastTaggedResult.taggedCount} newly tagged
                {lastTaggedResult.alreadyTaggedCount > 0
                  ? `, ${lastTaggedResult.alreadyTaggedCount} already tagged`
                  : ''}
                {lastTaggedResult.skippedOptedOut > 0
                  ? `, ${lastTaggedResult.skippedOptedOut} opted-out skipped`
                  : ''}
                .
              </div>
              <Button
                size="sm"
                onClick={() =>
                  router.push(
                    `/broadcasts/new?tagId=${encodeURIComponent(lastTaggedResult.tagId)}`,
                  )
                }
                className="h-8 shrink-0"
              >
                Send follow-up broadcast
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SMART_COHORTS.map((cohortKey) => {
              const meta = COHORT_META[cohortKey];
              const stat = cohortCounts[cohortKey];
              return (
                <div
                  key={cohortKey}
                  className={cn(
                    'flex flex-col justify-between rounded-lg border p-3 transition-colors',
                    meta.recommended && stat.eligible > 0
                      ? 'border-primary/40 bg-primary/5'
                      : 'border-border bg-muted/30',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <span
                          className="size-2 rounded-full shrink-0"
                          style={{ backgroundColor: meta.color }}
                          aria-hidden="true"
                        />
                        {meta.label}
                      </span>
                      <span className="text-sm font-bold tabular-nums text-foreground">
                        {stat.total.toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
                      {meta.hint}
                    </p>
                    {stat.optedOut > 0 && (
                      <p className="mt-1 text-[11px] font-medium text-warning">
                        {stat.optedOut} opted-out skipped
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={meta.recommended && stat.eligible > 0 ? 'default' : 'outline'}
                      disabled={stat.eligible === 0}
                      onClick={() => openTagDialog(cohortKey)}
                      className="h-8 flex-1 text-xs"
                    >
                      <TagIcon className="size-3" aria-hidden="true" />
                      Tag
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={stat.total === 0}
                      onClick={() =>
                        exportCsvFor(
                          recipients.filter((r) => matchesCohort(r, cohortKey)),
                          meta.tagSuffix,
                        )
                      }
                      aria-label={`Export ${meta.label} CSV`}
                      title={`Export ${meta.label} CSV`}
                      className="h-8 px-2"
                    >
                      <Download className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Plain-English Delivery Failure Diagnosis */}
      {failureGroups.length > 0 && (
        <section
          aria-label="Why messages failed"
          className="rounded-xl border border-red-500/25 bg-card p-4 shadow-soft-1 space-y-3"
        >
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Why messages failed
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Meta delivery codes translated into plain actions so you only retry what can actually go through.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {failureGroups.map((group) => (
              <div
                key={group.key}
                className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-muted/30 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground">
                    {group.title}
                    {group.code !== null && (
                      <span className="ml-1.5 font-mono text-[10px] font-normal text-muted-foreground">
                        #{group.code}
                      </span>
                    )}
                  </p>
                  <span className="shrink-0 rounded-full bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-status-critical">
                    {group.count}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {group.action}
                </p>
                <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {group.retryable ? 'Safe to retry later' : 'Fix before re-sending'}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recipients Table */}
      <div className="rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h2 className="text-sm font-medium text-foreground">
            {statusFilter !== 'all'
              ? t('recipientsHeader', { filtered: filteredRecipients.length, total: recipients.length })
              : t('recipientsHeaderAll', { total: recipients.length })}
          </h2>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border text-muted-foreground hover:bg-muted"
                  />
                }
              >
                <Filter className="h-3.5 w-3.5" />
                {statusFilter === 'all'
                  ? t('allStatuses')
                  : tStatus(getRecipientStatus(statusFilter).label)}
                <ChevronDown className="h-3 w-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="border-border bg-popover">
                <DropdownMenuItem
                  onClick={() => setStatusFilter('all')}
                  className={
                    statusFilter === 'all' ? 'text-primary' : 'text-popover-foreground'
                  }
                >
                  {t('allStatuses')}
                </DropdownMenuItem>
                {RECIPIENT_STATUSES.map((s) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={
                      statusFilter === s
                        ? 'text-primary'
                        : 'text-popover-foreground'
                    }
                  >
                    {tStatus(getRecipientStatus(s).label)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={recipients.length === 0}
              className="border-border text-muted-foreground hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" />
              {t('exportCsv')}
            </Button>
          </div>
        </div>

        {filteredRecipients.length === 0 ? (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              {recipients.length === 0
                ? t('noRecipients')
                : t('noRecipientsFilter')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">{t('table.contact')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('table.phone')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('table.status')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('table.sent')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('table.delivered')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('table.read')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('table.error')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecipients.map((recipient) => {
                  const rStatus = getRecipientStatus(recipient.status);
                  const hasError = Boolean(recipient.error_message);
                  const isExpanded = Boolean(expandedErrors[recipient.id]);
                  return (
                    <Fragment key={recipient.id}>
                      <TableRow className="border-border">
                        <TableCell className="font-medium text-foreground">
                          {recipient.contact?.name ?? t('unknownContact')}
                        </TableCell>
                        <TableCell className="text-muted-foreground tabular-nums">
                          {recipient.contact?.phone ?? '-'}
                        </TableCell>
                        <TableCell>
                          <StatusPill
                            status={rStatus}
                            label={tStatus(rStatus.label)}
                          />
                        </TableCell>
                        <TableCell className="text-muted-foreground tabular-nums">
                          {recipient.sent_at
                            ? new Date(recipient.sent_at).toLocaleString()
                            : '-'}
                        </TableCell>
                        <TableCell className="text-muted-foreground tabular-nums">
                          {recipient.delivered_at
                            ? new Date(recipient.delivered_at).toLocaleString()
                            : '-'}
                        </TableCell>
                        <TableCell className="text-muted-foreground tabular-nums">
                          {recipient.read_at
                            ? new Date(recipient.read_at).toLocaleString()
                            : '-'}
                        </TableCell>
                        <TableCell className="max-w-xs text-xs text-status-critical">
                          {hasError ? (
                            <button
                              type="button"
                              onClick={() => toggleErrorRow(recipient.id)}
                              aria-expanded={isExpanded}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-1.5 text-left hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                              <span className="max-w-[200px] truncate">
                                {recipient.error_message}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="size-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
                              )}
                            </button>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                      </TableRow>
                      {hasError && (
                        <TableRow
                          className={
                            isExpanded
                              ? 'border-border bg-red-500/5 hover:bg-red-500/5'
                              : 'border-0 hover:bg-transparent'
                          }
                        >
                          <TableCell colSpan={7} className="p-0">
                            <div
                              className={cn(
                                'grid transition-[grid-template-rows] duration-200 ease-out',
                                isExpanded
                                  ? 'grid-rows-[1fr]'
                                  : 'grid-rows-[0fr]',
                              )}
                            >
                              <div className="overflow-hidden">
                                <div className="flex items-start gap-2 px-4 py-2.5 text-xs text-status-critical">
                                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                                  <span className="whitespace-pre-wrap break-words font-mono">
                                    {recipient.error_message}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Tag Cohort Dialog */}
      <Dialog
        open={tagDialogCohort !== null}
        onOpenChange={(open) => {
          if (!open) setTagDialogCohort(null);
        }}
      >
        <DialogContent className="bg-popover border-border sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-popover-foreground">
              Tag {tagDialogCohort ? COHORT_META[tagDialogCohort].label : ''} contacts
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {tagDialogCohort
                ? `${cohortCounts[tagDialogCohort].eligible} eligible contact${
                    cohortCounts[tagDialogCohort].eligible === 1 ? '' : 's'
                  }${
                    cohortCounts[tagDialogCohort].optedOut > 0
                      ? ` (${cohortCounts[tagDialogCohort].optedOut} opted-out will be skipped automatically).`
                      : '.'
                  }`
                : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={tagMode === 'new' ? 'default' : 'outline'}
                onClick={() => setTagMode('new')}
                className="flex-1"
              >
                Create new tag
              </Button>
              <Button
                type="button"
                size="sm"
                variant={tagMode === 'existing' ? 'default' : 'outline'}
                onClick={() => setTagMode('existing')}
                className="flex-1"
              >
                Use existing tag
              </Button>
            </div>

            {tagMode === 'new' ? (
              <div className="space-y-1.5">
                <Label htmlFor="cohort-tag-name">Tag name</Label>
                <Input
                  id="cohort-tag-name"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  maxLength={48}
                  placeholder="e.g. diwali-read"
                />
                <p className="text-[11px] text-muted-foreground">
                  Reuses the tag if it already exists. Creating a brand-new tag requires an admin account.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="cohort-existing-tag">Choose tag</Label>
                {loadingTags ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin" />
                    Loading tags...
                  </div>
                ) : existingTags.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No tags yet. Switch to Create new tag.
                  </p>
                ) : (
                  <select
                    id="cohort-existing-tag"
                    value={selectedExistingTagId}
                    onChange={(e) => setSelectedExistingTagId(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-muted px-2.5 text-sm text-foreground outline-none focus:border-primary"
                  >
                    <option value="">Select a tag...</option>
                    {existingTags.map((tg) => (
                      <option key={tg.id} value={tg.id}>
                        {tg.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="bg-popover border-border">
            <Button
              variant="outline"
              onClick={() => setTagDialogCohort(null)}
              disabled={tagging}
            >
              {t('cancel')}
            </Button>
            <Button onClick={handleConfirmTagCohort} disabled={tagging}>
              {tagging && <Loader2 className="size-3.5 animate-spin" />}
              Tag contacts
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
