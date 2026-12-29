import { describe, expect, it } from 'vitest';
import {
  computeClinicDailyReport,
  renderDailyReportEmailHtml,
  renderDailyReportWhatsAppText,
} from './daily-report';

describe('appointments/daily-report', () => {
  it('computes booked, cancelled, upcoming, open slots, and hourly distribution', () => {
    const report = computeClinicDailyReport({
      clinicName: 'Sunrise Clinic',
      timezone: 'Asia/Kolkata',
      dateStr: '2026-12-30',
      now: new Date('2026-12-30T02:30:00Z'), // 8:00 AM IST
      providers: [
        {
          id: 'doc-1',
          name: 'Dr. Anita Sharma',
          slot_duration_minutes: 60,
          working_days: [0, 1, 2, 3, 4, 5, 6],
          day_start_time: '09:00',
          day_end_time: '13:00',
          break_start_time: '12:00',
          break_end_time: '13:00',
          is_active: true,
        },
      ],
      appointments: [
        { provider_id: 'doc-1', slot_start: '2026-12-30T03:30:00Z', status: 'confirmed' }, // 9 AM IST
        { provider_id: 'doc-1', slot_start: '2026-12-30T05:30:00Z', status: 'cancelled' }, // 11 AM IST
        { provider_id: 'doc-1', slot_start: '2026-12-31T03:30:00Z', status: 'confirmed' }, // tomorrow
      ],
      waitlistWaitingCount: 3,
    });

    expect(report.bookedCount).toBe(1);
    expect(report.cancelledCount).toBe(1);
    expect(report.upcomingCount).toBe(1);
    // 9, 10, 11 (12-13 is break); 9 AM is booked -> 2 open slots left (10 AM, 11 AM)
    expect(report.availableSlotsCount).toBe(2);
    expect(report.waitlistWaitingCount).toBe(3);
    expect(report.hourlyBreakdown.find((h) => h.hour === 9)?.count).toBe(1);

    const wa = renderDailyReportWhatsAppText(report);
    expect(wa).toContain('Booked: 1');
    expect(wa).toContain('9 AM: 1');

    const html = renderDailyReportEmailHtml({
      ...report,
      clinicName: '<script>Sunrise</script>',
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;Sunrise&lt;/script&gt;');
  });
});
