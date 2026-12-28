import type { ContactReferralSource } from '@/lib/contacts/referral-source';

export interface AttributionContact {
  id: string;
  referral_source: ContactReferralSource | null;
  referral_received_at: string | null;
  created_at: string;
}

export interface AttributionDeal {
  id: string;
  contact_id: string;
  value: number | string | null;
  currency: string | null;
  status: string | null;
  created_at: string;
}

export interface AttributionAppointment {
  id: string;
  contact_id: string | null;
  status: string | null;
  created_at: string;
}

export interface AttributionSourceRow {
  key: string;
  label: string;
  sourceType: 'ad' | 'organic';
  sourceId: string | null;
  sourceUrl: string | null;
  leads: number;
  bookedAppointments: number;
  completedAppointments: number;
  noShows: number;
  openDeals: number;
  wonDeals: number;
  lostDeals: number;
  wonValueByCurrency: Record<string, number>;
  pipelineValueByCurrency: Record<string, number>;
  leadToBookingPct: number;
  leadToWonPct: number;
}

export interface AttributionReport {
  days: number;
  generatedAt: string;
  totals: {
    leads: number;
    adLeads: number;
    organicLeads: number;
    bookedAppointments: number;
    completedAppointments: number;
    noShows: number;
    wonDeals: number;
    openDeals: number;
    wonValueByCurrency: Record<string, number>;
    pipelineValueByCurrency: Record<string, number>;
  };
  sources: AttributionSourceRow[];
  appointmentsAvailable: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function normalizeCurrency(raw: string | null | undefined): string {
  const code = (raw ?? 'INR').trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : 'INR';
}

function addCurrencyAmount(
  bucket: Record<string, number>,
  currency: string,
  amount: number,
) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  bucket[currency] = Math.round(((bucket[currency] ?? 0) + amount) * 100) / 100;
}

function resolveSourceIdentity(referral: ContactReferralSource | null): {
  key: string;
  label: string;
  sourceType: 'ad' | 'organic';
  sourceId: string | null;
  sourceUrl: string | null;
} {
  if (!referral || typeof referral !== 'object') {
    return {
      key: 'organic',
      label: 'Direct / Organic',
      sourceType: 'organic',
      sourceId: null,
      sourceUrl: null,
    };
  }

  const sourceId = referral.source_id?.trim() || null;
  const headline = referral.headline?.trim() || null;
  const sourceUrl = referral.source_url?.trim() || null;

  if (sourceId) {
    return {
      key: `ctwa:${sourceId}`,
      label: headline || `Ad #${sourceId}`,
      sourceType: 'ad',
      sourceId,
      sourceUrl,
    };
  }
  if (headline) {
    return {
      key: `ctwa:headline:${headline.toLowerCase()}`,
      label: headline,
      sourceType: 'ad',
      sourceId: null,
      sourceUrl,
    };
  }
  return {
    key: 'ctwa:unspecified',
    label: 'Click-to-WhatsApp Ad',
    sourceType: 'ad',
    sourceId: null,
    sourceUrl,
  };
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function totalValueScore(map: Record<string, number>): number {
  let sum = 0;
  for (const val of Object.values(map)) sum += val;
  return sum;
}

/**
 * Pure Click-to-WhatsApp (CTWA) Ad → Appointments → Closed Revenue attribution.
 *
 * Cohort semantics: contacts whose first ad referral (or creation date for
 * organic contacts) falls within `days` (0 = all time). All deals and
 * appointments belonging to those contacts are attributed back to the source
 * even if they closed days later. Currencies are NEVER summed across codes.
 */
export function buildAttributionReport(input: {
  contacts: readonly AttributionContact[];
  deals: readonly AttributionDeal[];
  appointments: readonly AttributionAppointment[];
  appointmentsAvailable?: boolean;
  days: number;
  nowMs?: number;
}): AttributionReport {
  const nowMs = input.nowMs ?? Date.now();
  const days = [7, 30, 90, 0].includes(input.days) ? input.days : 30;
  const cutoffMs = days > 0 ? nowMs - days * DAY_MS : null;

  const contactSourceMap = new Map<string, string>();

  interface Bucket {
    row: AttributionSourceRow;
    contactsWithBooking: Set<string>;
    contactsWithWonDeal: Set<string>;
  }
  const buckets = new Map<string, Bucket>();

  function getOrCreateBucket(meta: ReturnType<typeof resolveSourceIdentity>): Bucket {
    const existing = buckets.get(meta.key);
    if (existing) {
      if (!existing.row.sourceUrl && meta.sourceUrl) {
        existing.row.sourceUrl = meta.sourceUrl;
      }
      return existing;
    }
    const created: Bucket = {
      row: {
        key: meta.key,
        label: meta.label,
        sourceType: meta.sourceType,
        sourceId: meta.sourceId,
        sourceUrl: meta.sourceUrl,
        leads: 0,
        bookedAppointments: 0,
        completedAppointments: 0,
        noShows: 0,
        openDeals: 0,
        wonDeals: 0,
        lostDeals: 0,
        wonValueByCurrency: {},
        pipelineValueByCurrency: {},
        leadToBookingPct: 0,
        leadToWonPct: 0,
      },
      contactsWithBooking: new Set(),
      contactsWithWonDeal: new Set(),
    };
    buckets.set(meta.key, created);
    return created;
  }

  for (const contact of input.contacts) {
    const anchorIso = contact.referral_received_at || contact.created_at;
    const anchorMs = Date.parse(anchorIso);
    if (cutoffMs !== null && (!Number.isFinite(anchorMs) || anchorMs < cutoffMs)) {
      continue;
    }
    const identity = resolveSourceIdentity(contact.referral_source);
    const bucket = getOrCreateBucket(identity);
    bucket.row.leads += 1;
    contactSourceMap.set(contact.id, identity.key);
  }

  for (const deal of input.deals) {
    const sourceKey = contactSourceMap.get(deal.contact_id);
    if (!sourceKey) continue;
    const bucket = buckets.get(sourceKey);
    if (!bucket) continue;

    const status = (deal.status ?? 'active').toLowerCase();
    const amount = Number(deal.value ?? 0);
    const currency = normalizeCurrency(deal.currency);

    if (status === 'won') {
      bucket.row.wonDeals += 1;
      bucket.contactsWithWonDeal.add(deal.contact_id);
      addCurrencyAmount(bucket.row.wonValueByCurrency, currency, amount);
    } else if (status === 'lost') {
      bucket.row.lostDeals += 1;
    } else {
      bucket.row.openDeals += 1;
      addCurrencyAmount(bucket.row.pipelineValueByCurrency, currency, amount);
    }
  }

  for (const appt of input.appointments) {
    if (!appt.contact_id) continue;
    const sourceKey = contactSourceMap.get(appt.contact_id);
    if (!sourceKey) continue;
    const bucket = buckets.get(sourceKey);
    if (!bucket) continue;

    const status = (appt.status ?? '').toLowerCase();
    if (status === 'cancelled') continue;

    bucket.row.bookedAppointments += 1;
    bucket.contactsWithBooking.add(appt.contact_id);
    if (status === 'completed') bucket.row.completedAppointments += 1;
    if (status === 'no_show') bucket.row.noShows += 1;
  }

  const totals: AttributionReport['totals'] = {
    leads: 0,
    adLeads: 0,
    organicLeads: 0,
    bookedAppointments: 0,
    completedAppointments: 0,
    noShows: 0,
    wonDeals: 0,
    openDeals: 0,
    wonValueByCurrency: {},
    pipelineValueByCurrency: {},
  };

  const sources: AttributionSourceRow[] = [];
  for (const bucket of buckets.values()) {
    const r = bucket.row;
    r.leadToBookingPct = pct(bucket.contactsWithBooking.size, r.leads);
    r.leadToWonPct = pct(bucket.contactsWithWonDeal.size, r.leads);
    sources.push(r);

    totals.leads += r.leads;
    if (r.sourceType === 'ad') totals.adLeads += r.leads;
    else totals.organicLeads += r.leads;
    totals.bookedAppointments += r.bookedAppointments;
    totals.completedAppointments += r.completedAppointments;
    totals.noShows += r.noShows;
    totals.wonDeals += r.wonDeals;
    totals.openDeals += r.openDeals;
    for (const [code, val] of Object.entries(r.wonValueByCurrency)) {
      addCurrencyAmount(totals.wonValueByCurrency, code, val);
    }
    for (const [code, val] of Object.entries(r.pipelineValueByCurrency)) {
      addCurrencyAmount(totals.pipelineValueByCurrency, code, val);
    }
  }

  // CTWA ads first (highest won deals -> revenue -> leads), organic last.
  sources.sort((a, b) => {
    if (a.sourceType !== b.sourceType) {
      return a.sourceType === 'ad' ? -1 : 1;
    }
    if (b.wonDeals !== a.wonDeals) return b.wonDeals - a.wonDeals;
    const revDiff = totalValueScore(b.wonValueByCurrency) - totalValueScore(a.wonValueByCurrency);
    if (revDiff !== 0) return revDiff;
    return b.leads - a.leads;
  });

  return {
    days,
    generatedAt: new Date(nowMs).toISOString(),
    totals,
    sources,
    appointmentsAvailable: input.appointmentsAvailable ?? true,
  };
}

export function formatCurrencyMap(map: Record<string, number>): string {
  const entries = Object.entries(map).filter(([, amount]) => amount > 0);
  if (entries.length === 0) return '—';
  return entries
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([code, amount]) => {
      try {
        const locale = code === 'INR' ? 'en-IN' : 'en-US';
        return new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: code,
          maximumFractionDigits: 0,
        }).format(amount);
      } catch {
        return `${code} ${Math.round(amount).toLocaleString('en-US')}`;
      }
    })
    .join(' + ');
}

function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function buildAttributionCsv(report: AttributionReport): string {
  const headers = [
    'Source',
    'Type',
    'Ad Source ID',
    'Leads',
    'Appointments Booked',
    'Appointments Completed',
    'No-Shows',
    'Open Deals',
    'Won Deals',
    'Lost Deals',
    'Won Revenue (by currency)',
    'Open Pipeline (by currency)',
    'Lead-to-Booking %',
    'Lead-to-Won %',
  ];

  const lines = [headers.map(csvCell).join(',')];
  for (const s of report.sources) {
    lines.push(
      [
        s.label,
        s.sourceType === 'ad' ? 'CTWA Ad' : 'Direct / Organic',
        s.sourceId ?? '',
        s.leads,
        s.bookedAppointments,
        s.completedAppointments,
        s.noShows,
        s.openDeals,
        s.wonDeals,
        s.lostDeals,
        formatCurrencyMap(s.wonValueByCurrency),
        formatCurrencyMap(s.pipelineValueByCurrency),
        `${s.leadToBookingPct}%`,
        `${s.leadToWonPct}%`,
      ]
        .map(csvCell)
        .join(','),
    );
  }
  return lines.join('\n');
}
