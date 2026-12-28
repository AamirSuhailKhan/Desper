import { formatInr } from './plans';
import { isValidReferralCode } from './referrals';

export interface AuditShareParams {
  seats: number;
  wabas: number;
  mkt: number;
  util: number;
  svc: number;
  chatbot: boolean;
  cycle: 'monthly' | 'annual';
  vendor?: string | null;
  client?: string | null;
  refCode?: string | null;
}

export function sanitizeAuditClientName(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
}

export function normalizeAuditRefCode(raw: string | null | undefined): string {
  if (!raw) return '';
  const upper = raw.trim().toUpperCase();
  return isValidReferralCode(upper) ? upper : '';
}

export function buildAuditShareUrl(
  origin: string,
  params: AuditShareParams,
): string {
  const qs = new URLSearchParams({
    seats: String(params.seats),
    wabas: String(params.wabas),
    mkt: String(params.mkt),
    util: String(params.util),
    svc: String(params.svc),
    bot: params.chatbot ? '1' : '0',
    cycle: params.cycle,
  });
  if (params.vendor?.trim()) qs.set('vendor', params.vendor.trim().toLowerCase());
  const client = sanitizeAuditClientName(params.client);
  if (client) qs.set('client', client);
  const ref = normalizeAuditRefCode(params.refCode);
  if (ref) qs.set('ref', ref);
  return `${origin.replace(/\/+$/, '')}/calculator?${qs.toString()}`;
}

export function buildAuditSignupUrl(
  planId: string,
  refCode?: string | null,
): string {
  const qs = new URLSearchParams({ plan: planId });
  const ref = normalizeAuditRefCode(refCode);
  if (ref) qs.set('ref', ref);
  return `/signup?${qs.toString()}`;
}

export function buildAuditWhatsAppPitch(input: {
  clientName?: string;
  vendorName: string;
  vendorMonthlyInr: number;
  desperMonthlyInr: number;
  annualSavingsInr: number;
  planName: string;
  shareUrl: string;
}): string {
  const cleanClient = sanitizeAuditClientName(input.clientName);
  const greeting = cleanClient ? `Hi ${cleanClient} team,` : 'Hi,';
  const savingsLine =
    input.annualSavingsInr > 0
      ? `Estimated annual leak vs ${input.vendorName}: ${formatInr(input.annualSavingsInr)}/yr.`
      : `Direct side-by-side comparison vs ${input.vendorName} (0% Meta markup on Desper).`;
  return [
    `${greeting} I ran a quick WhatsApp Cost Audit (Oct-2026 Meta India rates incl. 18% GST):`,
    `${input.vendorName}: ${formatInr(input.vendorMonthlyInr)}/mo vs ${input.planName}: ${formatInr(input.desperMonthlyInr)}/mo.`,
    savingsLine,
    `Full interactive breakdown: ${input.shareUrl}`,
  ].join('\n');
}
