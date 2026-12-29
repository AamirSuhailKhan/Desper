import { NextResponse } from 'next/server';
import { getCurrentAccount, requireRole, toErrorResponse } from '@/lib/auth/account';
import { normalizeBookingPhone } from '@/lib/appointments/slots';
import { CreateWaitlistSchema } from '@/lib/appointments/waitlist';
import { checkRateLimit, RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET() {
  try {
    const ctx = await getCurrentAccount();
    const { data, error } = await ctx.supabase
      .from('appointment_waitlist')
      .select(
        'id, provider_id, patient_name, patient_phone, preferred_date, reason, status, offered_slot_start, created_at, appointment_providers(id, name, department)',
      )
      .eq('account_id', ctx.accountId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      if (/does not exist|relation/i.test(error.message)) {
        return NextResponse.json({ waitlist: [], migrationPending: true });
      }
      console.error('[waitlist GET] failed:', error.message);
      return NextResponse.json({ error: 'Failed to load waitlist' }, { status: 500 });
    }

    return NextResponse.json({ waitlist: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await requireRole('agent');
    const limit = checkRateLimit(
      `appointments-waitlist:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const raw = await request.json().catch(() => null);
    const parsed = CreateWaitlistSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid waitlist entry' },
        { status: 400 },
      );
    }

    const phone = normalizeBookingPhone(parsed.data.patientPhone);
    if (!phone) {
      return NextResponse.json(
        { error: 'Enter a valid WhatsApp phone number.' },
        { status: 400 },
      );
    }

    if (parsed.data.providerId) {
      const { data: prov } = await ctx.supabase
        .from('appointment_providers')
        .select('id')
        .eq('id', parsed.data.providerId)
        .eq('account_id', ctx.accountId)
        .maybeSingle();
      if (!prov) {
        return NextResponse.json({ error: 'Doctor not found.' }, { status: 404 });
      }
    }

    const digits = phone.replace(/^\+/, '');
    const { data: contact } = await ctx.supabase
      .from('contacts')
      .select('id')
      .eq('account_id', ctx.accountId)
      .eq('phone_normalized', digits)
      .maybeSingle();

    const { data, error } = await ctx.supabase
      .from('appointment_waitlist')
      .insert({
        account_id: ctx.accountId,
        provider_id: parsed.data.providerId ?? null,
        contact_id: contact?.id ?? null,
        patient_name: parsed.data.patientName,
        patient_phone: digits,
        preferred_date: parsed.data.preferredDate ?? null,
        reason: parsed.data.reason ?? null,
        status: 'waiting',
      })
      .select()
      .single();

    if (error) {
      console.error('[waitlist POST] failed:', error.message);
      return NextResponse.json({ error: 'Could not add patient to waitlist.' }, { status: 500 });
    }

    return NextResponse.json({ entry: data }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
