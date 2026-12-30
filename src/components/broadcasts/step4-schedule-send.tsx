'use client';

import { useEffect, useMemo, useState } from 'react';
import { countAudience, type AudienceConfig } from '@/lib/broadcast-audience';
import { phoneCountryOptions } from '@/lib/contacts/phone-country';
import {
  evaluateBanShield,
  type RecentBroadcastSummary,
} from '@/lib/whatsapp/ban-shield';
import { computeBroadcastEstimate } from '@/lib/whatsapp/cost-guard';
import type { MessagingLimit, QualityRating } from '@/lib/whatsapp/phone-health';
import { createClient } from '@/lib/supabase/client';
import { MessageTemplate } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberTicker } from '@/components/ui/number-ticker';
import { TRANSITION, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Send,
  Loader2,
  Users,
  Save,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

interface Step4Props {
  name: string;
  onNameChange: (name: string) => void;
  template: MessageTemplate;
  audience: AudienceConfig;
  onSend: (riskAcknowledged?: boolean) => void;
  onSaveDraft?: () => void;
  onBack: () => void;
  isProcessing: boolean;
  progress: number;
}

export function Step4ScheduleSend({
  name,
  onNameChange,
  template,
  audience,
  onSend,
  onSaveDraft,
  onBack,
  isProcessing,
  progress,
}: Step4Props) {
  const t = useTranslations('Broadcasts.wizard');
  const locale = useLocale();
  const reducedMotion = useReducedMotion();
  const [showConfirm, setShowConfirm] = useState(false);
  const [riskAck, setRiskAck] = useState(false);
  const [estimatedReach, setEstimatedReach] = useState<number>(0);
  const [loadingReach, setLoadingReach] = useState(true);
  const [loadingShield, setLoadingShield] = useState(true);
  const [healthQuality, setHealthQuality] = useState<QualityRating>('UNKNOWN');
  const [healthLimit, setHealthLimit] = useState<MessagingLimit | null>(null);
  const [recentBroadcasts, setRecentBroadcasts] = useState<RecentBroadcastSummary[]>([]);
  const [optedOutCount, setOptedOutCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function calculateReach() {
      setLoadingReach(true);
      try {
        const reach = (await countAudience(createClient(), audience)) ?? 0;
        if (!cancelled) setEstimatedReach(reach);
      } catch {
        if (!cancelled) setEstimatedReach(0);
      } finally {
        if (!cancelled) setLoadingReach(false);
      }
    }

    void calculateReach();
    return () => {
      cancelled = true;
    };
  }, [audience]);

  useEffect(() => {
    let cancelled = false;
    async function loadShieldInputs() {
      setLoadingShield(true);
      const supabase = createClient();
      const cutoff48h = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

      const [healthRes, recentRes, optedOutRes] = await Promise.allSettled([
        fetch('/api/whatsapp/health', { cache: 'no-store' }).then((r) =>
          r.ok ? r.json() : null,
        ),
        supabase
          .from('broadcasts')
          .select('name, status, total_recipients, created_at, audience_filter')
          .neq('status', 'draft')
          .gte('created_at', cutoff48h)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('contacts')
          .select('id', { count: 'exact', head: true })
          .eq('consent_status', 'opted_out'),
      ]);

      if (cancelled) return;

      if (healthRes.status === 'fulfilled' && healthRes.value) {
        const q = healthRes.value.quality;
        if (q === 'GREEN' || q === 'YELLOW' || q === 'RED' || q === 'UNKNOWN') {
          setHealthQuality(q);
        }
        setHealthLimit(healthRes.value.limit ?? null);
      }
      if (recentRes.status === 'fulfilled' && !recentRes.value.error) {
        setRecentBroadcasts(
          (recentRes.value.data ?? []) as RecentBroadcastSummary[],
        );
      }
      if (optedOutRes.status === 'fulfilled' && !optedOutRes.value.error) {
        setOptedOutCount(optedOutRes.value.count ?? 0);
      }
      setLoadingShield(false);
    }

    void loadShieldInputs();
    return () => {
      cancelled = true;
    };
  }, []);

  const banShield = useMemo(
    () =>
      evaluateBanShield({
        quality: healthQuality,
        limit: healthLimit,
        estimatedReach,
        templateCategory: template.category ?? 'Marketing',
        templateBody: template.body_text ?? '',
        templateHeader:
          template.header_type === 'text' ? template.header_content : null,
        audience,
        recentBroadcasts,
        optedOutExcludedCount: optedOutCount,
      }),
    [
      healthQuality,
      healthLimit,
      estimatedReach,
      template.category,
      template.body_text,
      template.header_type,
      template.header_content,
      audience,
      recentBroadcasts,
      optedOutCount,
    ],
  );

  const audienceLabel =
    audience.type === 'all'
      ? t('scheduleSend.audienceAll')
      : audience.type === 'tags'
        ? t('scheduleSend.audienceTags')
        : audience.type === 'csv'
          ? t('scheduleSend.audienceCsv')
          : t('scheduleSend.audienceField');

  const countryLabel = audience.countryCode
    ? phoneCountryOptions(locale).find(
        (option) => option.callingCode === audience.countryCode,
      )?.label
    : undefined;

  const costEstimate = computeBroadcastEstimate({
    recipientCount: estimatedReach,
    category: template.category ?? 'Marketing',
    callingCode: audience.countryCode ?? '+91',
  });
  const moneySymbol = costEstimate.currency === 'INR' ? '₹' : '$';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">{t('scheduleSend.title')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('scheduleSend.subtitle')}
        </p>
      </div>

      {/* Broadcast Name */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">{t('scheduleSend.broadcastName')}</label>
        <Input
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder={t('scheduleSend.broadcastNamePlaceholder')}
          className="border-border bg-muted text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {/* Summary Card */}
      <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
        <p className="text-sm font-medium text-foreground">{t('scheduleSend.summary')}</p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">{t('scheduleSend.template')}</p>
            <p className="text-foreground">{template.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t('scheduleSend.audience')}</p>
            <p className="text-foreground">{audienceLabel}</p>
            {countryLabel && (
              <p className="text-xs text-muted-foreground">{countryLabel}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t('scheduleSend.estimatedReach')}</p>
            <div className="flex items-center gap-1.5">
              {loadingReach ? (
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
              ) : (
                <>
                  <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <NumberTicker
                    value={estimatedReach}
                    duration={0.5}
                    className="font-medium text-foreground tabular-nums"
                  />
                </>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t('scheduleSend.language')}</p>
            <p className="text-foreground">{template.language ?? 'en_US'}</p>
          </div>
        </div>
      </div>

      {/* Oct-2026 Broadcast Cost Estimator */}
      <div className="rounded-xl border border-primary/25 bg-primary-soft/30 p-4 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-foreground">
            Estimated Meta Direct Cost ({template.category} · {costEstimate.rateCard.iso2})
          </p>
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {moneySymbol}{costEstimate.totalWithGst.toFixed(2)}
            {costEstimate.currency === 'INR' ? ' incl. 18% GST' : ''}
          </span>
        </div>
        <div className="grid gap-1 text-text-secondary sm:grid-cols-3 tabular-nums">
          <span>
            Meta Direct: {moneySymbol}{costEstimate.subtotal.toFixed(2)} ({moneySymbol}{costEstimate.unitRate}/msg)
          </span>
          <span>
            +18% GST est.: {moneySymbol}{costEstimate.gstAmount.toFixed(2)}
          </span>
          <span className="font-medium text-status-good">
            Saves ~{moneySymbol}{costEstimate.illustrativeSavings.toFixed(2)} vs +25% BSP*
          </span>
        </div>
        <p className="text-[11px] text-text-secondary">
          Post-Oct 1, 2026: Utility templates are billed by Meta even inside a 24h window. *Illustrative comparison vs a +25% markup BSP; Desper charges 0% markup.
        </p>
      </div>

      {/* WhatsApp Number Ban Shield — pre-send safety gate */}
      <div
        role="region"
        aria-label="WhatsApp Number Ban Shield"
        className={cn(
          'rounded-xl border p-4 space-y-3 text-xs',
          banShield.level === 'high_risk'
            ? 'border-red-500/40 bg-red-500/5'
            : banShield.level === 'caution'
              ? 'border-warning/40 bg-warning/10'
              : 'border-status-good/30 bg-status-good/5',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {banShield.level === 'high_risk' ? (
              <ShieldAlert className="size-4 shrink-0 text-status-critical" aria-hidden="true" />
            ) : banShield.level === 'caution' ? (
              <AlertTriangle className="size-4 shrink-0 text-warning" aria-hidden="true" />
            ) : (
              <ShieldCheck className="size-4 shrink-0 text-status-good" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold text-foreground">
                Number Ban Shield · {loadingShield ? 'Checking…' : banShield.verdict}
              </p>
            </div>
          </div>
          {!loadingShield && (
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums',
                banShield.level === 'high_risk'
                  ? 'bg-red-500/15 text-status-critical'
                  : banShield.level === 'caution'
                    ? 'bg-warning/20 text-foreground'
                    : 'bg-status-good/15 text-status-good',
              )}
            >
              {banShield.score}/100
            </span>
          )}
        </div>

        {loadingShield ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            <span>Checking live Meta quality rating, 24h cap, and 48h audience fatigue…</span>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {banShield.checks.map((check) => (
              <li
                key={check.id}
                className="flex items-start gap-2 rounded-md border border-border/60 bg-background/60 px-2.5 py-2"
              >
                {check.status === 'risk' ? (
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-status-critical" aria-hidden="true" />
                ) : check.status === 'warn' ? (
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-status-good" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{check.title}</p>
                  <p className="text-[11px] leading-snug text-muted-foreground">
                    {check.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="text-[11px] text-muted-foreground">
          Why Desper shows this: flat-fee pricing means our revenue never depends on pushing more broadcasts through your number.
        </p>
      </div>

      {/* Processing overlay */}
      {isProcessing && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <p className="text-sm font-medium text-foreground">{t('scheduleSend.sending')}</p>
            </div>
            <span className="text-xs font-medium text-primary">{progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-1.5 w-full origin-left rounded-full bg-primary transition-transform"
              style={{
                transform: `scaleX(${Math.max(0, Math.min(1, progress / 100))})`,
                transitionDuration: reducedMotion ? '0ms' : `${TRANSITION.base.duration * 1000}ms`,
              }}
            />
          </div>
        </div>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={isProcessing}
          className="min-h-11 sm:min-h-9 border-border text-muted-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('back')}
        </Button>

        <div className="flex items-center gap-2">
          {onSaveDraft && (
            <Button
              variant="outline"
              onClick={onSaveDraft}
              disabled={!name.trim() || isProcessing}
              className="min-h-11 sm:min-h-9 border-border text-muted-foreground hover:bg-muted disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {t('scheduleSend.saveDraft')}
            </Button>
          )}

          <Dialog
            open={showConfirm}
            onOpenChange={(open) => {
              setShowConfirm(open);
              if (!open) setRiskAck(false);
            }}
          >
          <DialogTrigger
            render={
              <Button
                disabled={!name.trim() || isProcessing}
                className="min-h-11 sm:min-h-9 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              />
            }
          >
            <Send className="h-4 w-4" />
            {t('scheduleSend.sendNow')}
          </DialogTrigger>
          <DialogContent className="border-border bg-popover sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-popover-foreground">{t('scheduleSend.confirmTitle')}</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                {t.rich('scheduleSend.confirmDesc', {
                  count: estimatedReach,
                  template: template.name,
                  b: (chunks) => (
                    <span className="font-medium text-popover-foreground">{chunks}</span>
                  ),
                })}
              </DialogDescription>
            </DialogHeader>
            {banShield.requiresAck && (
              <div className="space-y-2.5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs">
                <p className="font-semibold text-status-critical">
                  Ban Shield flagged high risk ({banShield.score}/100)
                </p>
                <label className="flex cursor-pointer items-start gap-2 text-foreground">
                  <input
                    type="checkbox"
                    checked={riskAck}
                    onChange={(e) => setRiskAck(e.target.checked)}
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span>
                    I understand this send could lower my WhatsApp number quality rating or hit Meta limits, and I still want to proceed.
                  </span>
                </label>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowConfirm(false);
                  setRiskAck(false);
                }}
                className="border-border text-muted-foreground"
              >
                {t('cancel')}
              </Button>
              <Button
                disabled={banShield.requiresAck && !riskAck}
                onClick={() => {
                  const acked = banShield.requiresAck && riskAck;
                  setShowConfirm(false);
                  setRiskAck(false);
                  onSend(acked);
                }}
                className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {t('scheduleSend.sendNow')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>
    </div>
  );
}
