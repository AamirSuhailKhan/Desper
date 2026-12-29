import { NextResponse } from 'next/server';
import { isUuid } from '@/lib/api/v1/pagination';
import { requireRole, toErrorResponse } from '@/lib/auth/account';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await requireRole('agent');
    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: 'Invalid waitlist id' }, { status: 400 });
    }

    const { error } = await ctx.supabase
      .from('appointment_waitlist')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('account_id', ctx.accountId);

    if (error) {
      console.error('[waitlist DELETE] failed:', error.message);
      return NextResponse.json({ error: 'Could not remove waitlist entry.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
