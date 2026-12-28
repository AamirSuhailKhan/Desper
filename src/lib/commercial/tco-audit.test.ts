import { describe, expect, it } from 'vitest';
import {
  buildAuditShareUrl,
  buildAuditSignupUrl,
  buildAuditWhatsAppPitch,
  normalizeAuditRefCode,
  sanitizeAuditClientName,
} from './tco-audit';

describe('tco-audit', () => {
  it('sanitizes client names and validates partner referral codes', () => {
    expect(sanitizeAuditClientName('  <b>SmileCare</b>   Dental  ')).toBe('bSmileCare/b Dental');
    expect(sanitizeAuditClientName('x'.repeat(80)).length).toBe(48);
    expect(normalizeAuditRefCode(' zest-12ab34-cd56 ')).toBe('ZEST-12AB34-CD56');
    expect(normalizeAuditRefCode('bad code!')).toBe('');
  });

  it('builds shareable audit and signup URLs preserving valid ref codes', () => {
    const shareUrl = buildAuditShareUrl('https://desper.in/', {
      seats: 5,
      wabas: 2,
      mkt: 10000,
      util: 5000,
      svc: 2500,
      chatbot: true,
      cycle: 'annual',
      vendor: 'WATI',
      client: 'SmileCare',
      refCode: 'zest-abc123-ef99',
    });
    expect(shareUrl).toContain('https://desper.in/calculator?');
    expect(shareUrl).toContain('vendor=wati');
    expect(shareUrl).toContain('client=SmileCare');
    expect(shareUrl).toContain('ref=ZEST-ABC123-EF99');

    expect(buildAuditSignupUrl('growth', 'zest-abc123-ef99')).toBe(
      '/signup?plan=growth&ref=ZEST-ABC123-EF99',
    );
    expect(buildAuditSignupUrl('growth', 'invalid!')).toBe('/signup?plan=growth');
  });

  it('formats a clean 4-line WhatsApp pitch with the audit URL', () => {
    const pitch = buildAuditWhatsAppPitch({
      clientName: 'SmileCare',
      vendorName: 'WATI',
      vendorMonthlyInr: 7200,
      desperMonthlyInr: 1900,
      annualSavingsInr: 63600,
      planName: 'Desper Growth',
      shareUrl: 'https://desper.in/calculator?vendor=wati',
    });
    expect(pitch).toContain('Hi SmileCare team,');
    expect(pitch).toContain('WATI:');
    expect(pitch).toContain('https://desper.in/calculator?vendor=wati');
    expect(pitch.split('\n')).toHaveLength(4);
  });
});
