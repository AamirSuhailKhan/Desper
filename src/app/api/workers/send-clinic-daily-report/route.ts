import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import {
  computeClinicDailyReport,
  getLocalDateStr,
  getLocalHour,
  renderDailyReportEmailHtml,
  renderDailyReportWhatsAppText,
  type DailyReportAppointmentRow,
  type DailyReportProviderRow,
} from '@/lib/appointments/daily-report';
import { supabaseAdmin } from '@/lib/commercial/admin-client';
import { verifyCronBearerToken } from '@/lib/commercial/razorpay';
import { queryAccountWhatsAppConfig } from '@/lib/whatsapp/config-selector';
import { decrypt } from '@/lib/whatsapp/encryption';
import { sendTemplateMessage, sendTextMessage } from '@/lib/whatsapp/meta-api';

export const maxDuration = 60;

interface ClinicSettingsRow {
  account_id: string;
  clinic_name: string;
  timezone: string;
  daily_report_enabled: boolean;
  daily_report_hour: number;
  daily_report_email: string | null;
  daily_report_whatsapp_phone: string | null;
  last_daily_report_date: string | null;
}

export async function GET(request: Request) {
  return handleDailyReports(request);
}

export async function POST(request: Request) {
  return handleDailyReports(request);
}

async function handleDailyReports(request: Request) {
  const auth = verifyCronBearerToken(request);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 503 ? 'Cron not configured' : 'Unauthorized' },
      { status: auth.status },
    );
  }

  const admin = supabaseAdmin();
  const now = new Date();
  const force = new URL(request.url).searchParams.get('force') === '1';

  const { data: settingsRows, error } = await admin
    .from('appointment_settings')
    .select(
      'account_id, clinic_name, timezone, daily_report_enabled, daily_report_hour, daily_report_email, daily_report_whatsapp_phone, last_daily_report_date',
    )
    .eq('daily_report_enabled', true);

  if (error) {
    if (/column .* does not exist/i.test(error.message)) {
      return NextResponse.json({ checked: 0, sent: 0, migrationPending: true });
    }
    console.error('[workers/send-clinic-daily-report] scan failed:', error.message);
    return NextResponse.json({ error: 'Daily report scan failed' }, { status: 500 });
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'Desper <no-reply@desper.in>';
  const resend = resendKey ? new Resend(resendKey) : null;

  let sent = 0;
  let skipped = 0;

  for (const s of (settingsRows ?? []) as ClinicSettingsRow[]) {
    const tz = s.timezone || 'Asia/Kolkata';
    const localDate = getLocalDateStr(now, tz);
    const localHour = getLocalHour(now.toISOString(), tz);

    if (!force && (s.last_daily_report_date === localDate || localHour < (s.daily_report_hour ?? 8))) {
      skipped += 1;
      continue;
    }

    // Atomically claim today's daily report slot so concurrent cron hits never double-send.
    if (!force) {
      const { data: claimed } = await admin
        .from('appointment_settings')
        .update({ last_daily_report_date: localDate })
        .eq('account_id', s.account_id)
        .or(`last_daily_report_date.is.null,last_daily_report_date.neq.${localDate}`)
        .select('account_id')
        .maybeSingle();
      if (!claimed) {
        skipped += 1;
        continue;
      }
    }

    const windowStart = new Date(now.getTime() - 24 * 60 * 60_000).toISOString();
    const windowEnd = new Date(now.getTime() + 48 * 60 * 60_000).toISOString();

    const [providersRes, apptsRes, waitlistRes] = await Promise.all([
      admin
        .from('appointment_providers')
        .select(
          'id, name, slot_duration_minutes, working_days, day_start_time, day_end_time, break_start_time, break_end_time, is_active',
        )
        .eq('account_id', s.account_id),
      admin
        .from('appointments')
        .select('provider_id, slot_start, status')
        .eq('account_id', s.account_id)
        .gte('slot_start', windowStart)
        .lte('slot_start', windowEnd),
      admin
        .from('appointment_waitlist')
        .select('id', { count: 'exact', head: true })
        .eq('account_id', s.account_id)
        .eq('status', 'waiting'),
    ]);

    const report = computeClinicDailyReport({
      clinicName: s.clinic_name,
      timezone: tz,
      dateStr: localDate,
      now,
      providers: (providersRes.data ?? []) as DailyReportProviderRow[],
      appointments: (apptsRes.data ?? []) as DailyReportAppointmentRow[],
      waitlistWaitingCount: waitlistRes.error ? 0 : (waitlistRes.count ?? 0),
    });

    let deliveredAny = false;

    // 1. Optional WhatsApp owner summary (uses approved Utility template outside 24h when configured)
    if (s.daily_report_whatsapp_phone?.trim()) {
      const { data: cfg } = await queryAccountWhatsAppConfig<{
        phone_number_id: string;
        access_token: string;
      }>(admin, s.account_id, { columns: 'phone_number_id, access_token' });
      if (cfg?.phone_number_id && cfg?.access_token) {
        try {
          const to = s.daily_report_whatsapp_phone.replace(/\D+/g, '');
          const accessToken = decrypt(cfg.access_token);
          const templateName = process.env.CLINIC_DAILY_REPORT_WHATSAPP_TEMPLATE_NAME?.trim() || null;
          const templateLanguage = process.env.CLINIC_DAILY_REPORT_WHATSAPP_TEMPLATE_LANGUAGE?.trim() || 'en';
          if (templateName) {
            await sendTemplateMessage({
              phoneNumberId: cfg.phone_number_id,
              accessToken,
              to,
              accountId: s.account_id,
              templateName,
              language: templateLanguage,
              params: [
                report.clinicName,
                report.dateStr,
                String(report.bookedCount),
                String(report.availableSlotsCount),
              ],
            });
          } else {
            await sendTextMessage({
              phoneNumberId: cfg.phone_number_id,
              accessToken,
              to,
              text: renderDailyReportWhatsAppText(report),
            });
          }
          deliveredAny = true;
        } catch (err) {
          console.warn('[daily-report] WhatsApp send failed:', err);
        }
      }
    }

    // 2. Email summary via Resend
    let recipientEmail = s.daily_report_email?.trim() || null;
    if (!recipientEmail && resend) {
      const { data: acc } = await admin
        .from('accounts')
        .select('owner_user_id')
        .eq('id', s.account_id)
        .maybeSingle();
      if (acc?.owner_user_id) {
        const { data: profile } = await admin
          .from('profiles')
          .select('email')
          .eq('user_id', acc.owner_user_id)
          .maybeSingle();
        recipientEmail = profile?.email ?? null;
      }
    }

    if (resend && recipientEmail) {
      try {
        await resend.emails.send({
          from: fromEmail,
          to: [recipientEmail],
          subject: `${s.clinic_name} Daily Report — ${report.bookedCount} booked, ${report.availableSlotsCount} open`,
          html: renderDailyReportEmailHtml(report),
        });
        deliveredAny = true;
      } catch (err) {
        console.warn('[daily-report] email send failed:', err);
      }
    }

    if (deliveredAny) {
      if (force) {
        await admin
          .from('appointment_settings')
          .update({ last_daily_report_date: localDate })
          .eq('account_id', s.account_id);
      }
      sent += 1;
    } else {
      // Revert claim so the report retries once email/WhatsApp is reachable.
      if (!force) {
        await admin
          .from('appointment_settings')
          .update({ last_daily_report_date: s.last_daily_report_date })
          .eq('account_id', s.account_id)
          .eq('last_daily_report_date', localDate);
      }
      skipped += 1;
    }
  }

  return NextResponse.json({
    checked: (settingsRows ?? []).length,
    sent,
    skipped,
  });
}
