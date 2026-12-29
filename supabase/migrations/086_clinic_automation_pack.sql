-- ============================================================
-- 086_clinic_automation_pack.sql
--
-- Additive migration extending `084_appointments.sql` with:
--   1. Dual 24h + 1h reminders (`reminder_1h_sent_at`)
--   2. Smart Waitlist with atomic first-YES-wins backfill
--      (`appointment_waitlist` + `claim_waitlist_slot` RPC)
--   3. Daily 8:00 AM Clinic Owner Report settings
--   4. In-chat WhatsApp booking/reschedule/cancel session state
--      (`appointment_chat_sessions`)
--
-- Does NOT touch migrations 001-085.
-- ============================================================

-- 1. Dual 24h + 1h reminder support on appointments
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS reminder_1h_sent_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_appointments_reminder_1h_scan
  ON public.appointments (status, slot_start)
  WHERE status IN ('confirmed', 'rescheduled') AND reminder_1h_sent_at IS NULL;

-- 2. In-chat WhatsApp booking & Daily Owner Report settings
ALTER TABLE public.appointment_settings
  ADD COLUMN IF NOT EXISTS whatsapp_booking_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS daily_report_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS daily_report_hour SMALLINT NOT NULL DEFAULT 8
    CHECK (daily_report_hour BETWEEN 0 AND 23),
  ADD COLUMN IF NOT EXISTS daily_report_email TEXT,
  ADD COLUMN IF NOT EXISTS daily_report_whatsapp_phone TEXT,
  ADD COLUMN IF NOT EXISTS last_daily_report_date DATE;

-- 3. Smart Waitlist (auto-backfills cancelled slots, first-YES-wins)
CREATE TABLE IF NOT EXISTS public.appointment_waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES public.appointment_providers(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL CHECK (char_length(trim(patient_name)) BETWEEN 2 AND 120),
  patient_phone TEXT NOT NULL CHECK (char_length(trim(patient_phone)) BETWEEN 8 AND 20),
  preferred_date DATE,
  reason TEXT CHECK (reason IS NULL OR char_length(reason) <= 300),
  status TEXT NOT NULL DEFAULT 'waiting'
    CHECK (status IN ('waiting', 'offered', 'booked', 'slot_taken', 'expired', 'cancelled')),
  offered_provider_id UUID REFERENCES public.appointment_providers(id) ON DELETE SET NULL,
  offered_slot_start TIMESTAMPTZ,
  offered_slot_end TIMESTAMPTZ,
  offered_at TIMESTAMPTZ,
  booked_appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointment_waitlist_account_status
  ON public.appointment_waitlist (account_id, status, created_at);

CREATE INDEX IF NOT EXISTS idx_appointment_waitlist_phone_status
  ON public.appointment_waitlist (account_id, patient_phone, status);

CREATE INDEX IF NOT EXISTS idx_appointment_waitlist_offered_slot
  ON public.appointment_waitlist (offered_provider_id, offered_slot_start)
  WHERE status = 'offered';

ALTER TABLE public.appointment_waitlist ENABLE ROW LEVEL SECURITY;

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.appointment_waitlist FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointment_waitlist TO authenticated;
GRANT ALL ON public.appointment_waitlist TO service_role;

DROP POLICY IF EXISTS appointment_waitlist_select ON public.appointment_waitlist;
DROP POLICY IF EXISTS appointment_waitlist_insert ON public.appointment_waitlist;
DROP POLICY IF EXISTS appointment_waitlist_update ON public.appointment_waitlist;
DROP POLICY IF EXISTS appointment_waitlist_delete ON public.appointment_waitlist;

CREATE POLICY appointment_waitlist_select ON public.appointment_waitlist
  FOR SELECT USING (is_account_member(account_id));
CREATE POLICY appointment_waitlist_insert ON public.appointment_waitlist
  FOR INSERT WITH CHECK (is_account_member(account_id, 'agent'));
CREATE POLICY appointment_waitlist_update ON public.appointment_waitlist
  FOR UPDATE USING (is_account_member(account_id, 'agent'))
  WITH CHECK (is_account_member(account_id, 'agent'));
CREATE POLICY appointment_waitlist_delete ON public.appointment_waitlist
  FOR DELETE USING (is_account_member(account_id, 'admin'));

-- 4. Server-only WhatsApp conversational booking session state
CREATE TABLE IF NOT EXISTS public.appointment_chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  phone_number_id TEXT,
  step TEXT NOT NULL DEFAULT 'idle'
    CHECK (step IN (
      'idle',
      'ask_name',
      'ask_reason_date',
      'choose_provider',
      'choose_slot',
      'reschedule_slot'
    )),
  draft_name TEXT,
  draft_reason TEXT,
  draft_date DATE,
  selected_provider_id UUID REFERENCES public.appointment_providers(id) ON DELETE SET NULL,
  selected_appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  offered_slots JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (account_id, contact_id)
);

ALTER TABLE public.appointment_chat_sessions ENABLE ROW LEVEL SECURITY;

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.appointment_chat_sessions FROM anon;
REVOKE SELECT, INSERT, UPDATE, DELETE ON public.appointment_chat_sessions FROM authenticated;
GRANT ALL ON public.appointment_chat_sessions TO service_role;

-- 5. Atomic first-YES-wins waitlist claim RPC (service_role only)
CREATE OR REPLACE FUNCTION public.claim_waitlist_slot(
  p_waitlist_id UUID,
  p_booking_code TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wait public.appointment_waitlist%ROWTYPE;
  v_appt_id UUID;
BEGIN
  SELECT * INTO v_wait
  FROM public.appointment_waitlist
  WHERE id = p_waitlist_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('outcome', 'not_found');
  END IF;

  IF v_wait.status <> 'offered'
     OR v_wait.offered_provider_id IS NULL
     OR v_wait.offered_slot_start IS NULL
     OR v_wait.offered_slot_end IS NULL THEN
    RETURN jsonb_build_object('outcome', 'not_offered');
  END IF;

  IF v_wait.offered_slot_start <= NOW() THEN
    UPDATE public.appointment_waitlist
    SET status = 'expired', updated_at = NOW()
    WHERE id = v_wait.id;
    RETURN jsonb_build_object('outcome', 'expired');
  END IF;

  BEGIN
    INSERT INTO public.appointments (
      account_id,
      provider_id,
      contact_id,
      patient_name,
      patient_phone,
      reason,
      source,
      slot_start,
      slot_end,
      status,
      booking_code,
      confirmation_sent_at
    ) VALUES (
      v_wait.account_id,
      v_wait.offered_provider_id,
      v_wait.contact_id,
      v_wait.patient_name,
      v_wait.patient_phone,
      v_wait.reason,
      'whatsapp',
      v_wait.offered_slot_start,
      v_wait.offered_slot_end,
      'confirmed',
      p_booking_code,
      NOW()
    )
    RETURNING id INTO v_appt_id;
  EXCEPTION WHEN unique_violation THEN
    UPDATE public.appointment_waitlist
    SET status = 'slot_taken', updated_at = NOW()
    WHERE id = v_wait.id;
    RETURN jsonb_build_object('outcome', 'slot_taken');
  END;

  UPDATE public.appointment_waitlist
  SET status = 'booked',
      booked_appointment_id = v_appt_id,
      updated_at = NOW()
  WHERE id = v_wait.id;

  -- Mark all competing offered entries for this exact slot as taken
  UPDATE public.appointment_waitlist
  SET status = 'slot_taken', updated_at = NOW()
  WHERE id <> v_wait.id
    AND account_id = v_wait.account_id
    AND offered_provider_id = v_wait.offered_provider_id
    AND offered_slot_start = v_wait.offered_slot_start
    AND status = 'offered';

  RETURN jsonb_build_object(
    'outcome', 'booked',
    'appointment_id', v_appt_id,
    'booking_code', p_booking_code,
    'provider_id', v_wait.offered_provider_id,
    'slot_start', v_wait.offered_slot_start,
    'slot_end', v_wait.offered_slot_end,
    'patient_name', v_wait.patient_name,
    'patient_phone', v_wait.patient_phone
  );
END;
$$;

REVOKE ALL ON FUNCTION public.claim_waitlist_slot(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_waitlist_slot(UUID, TEXT) FROM anon;
REVOKE ALL ON FUNCTION public.claim_waitlist_slot(UUID, TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.claim_waitlist_slot(UUID, TEXT) TO service_role;

-- 6. Keep redeem_invitation aligned with new account-scoped tables
CREATE OR REPLACE FUNCTION public.redeem_invitation(
  p_token_hash TEXT
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id UUID := auth.uid();
  v_inv account_invitations%ROWTYPE;
  v_old_account_id UUID;
  v_old_account_owner UUID;
  v_has_other_members BOOLEAN;
  v_has_data BOOLEAN;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_inv
  FROM account_invitations
  WHERE token_hash = p_token_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitation not found' USING ERRCODE = '22023';
  END IF;
  IF v_inv.accepted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Invitation has already been redeemed'
      USING ERRCODE = '22023';
  END IF;
  IF v_inv.expires_at <= NOW() THEN
    RAISE EXCEPTION 'Invitation has expired' USING ERRCODE = '22023';
  END IF;

  SELECT p.account_id, a.owner_user_id
  INTO v_old_account_id, v_old_account_owner
  FROM profiles p
  JOIN accounts a ON a.id = p.account_id
  WHERE p.user_id = v_caller_id
  FOR UPDATE OF p, a;

  IF v_old_account_id IS NULL THEN
    RAISE EXCEPTION 'Caller has no profile' USING ERRCODE = '42501';
  END IF;

  IF v_old_account_id = v_inv.account_id THEN
    RAISE EXCEPTION 'You are already a member of this account'
      USING ERRCODE = '23505';
  END IF;

  IF v_old_account_owner <> v_caller_id THEN
    RAISE EXCEPTION 'You are already in a shared account; sign up with a different email to join this one'
      USING ERRCODE = '23505';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE account_id = v_old_account_id
      AND user_id <> v_caller_id
  ) INTO v_has_other_members;

  IF v_has_other_members THEN
    RAISE EXCEPTION 'Your account has other members; remove them or transfer ownership before joining another account'
      USING ERRCODE = '23505';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM contacts WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM conversations WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM broadcasts WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM automations WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM automation_logs WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM automation_pending_executions WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM flows WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM flow_runs WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM pipelines WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM deals WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM message_templates WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM tags WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM custom_fields WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM contact_notes WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM whatsapp_config WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM api_keys WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM webhook_endpoints WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM quick_replies WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM notifications WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM ai_configs WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM ai_knowledge_documents WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM ai_knowledge_chunks WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM ai_usage_log WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM account_subscriptions WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM addon_orders WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM whatsapp_service_ledger WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM playbook_installs WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM sla_alert_rules WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM referral_codes WHERE referrer_account_id = v_old_account_id
    UNION ALL SELECT 1 FROM referral_attributions WHERE referred_account_id = v_old_account_id
    UNION ALL SELECT 1 FROM referral_commissions WHERE referrer_account_id = v_old_account_id
    UNION ALL SELECT 1 FROM migration_jobs WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM monthly_roi_receipts WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM appointment_settings WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM appointment_providers WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM appointments WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM appointment_waitlist WHERE account_id = v_old_account_id
    UNION ALL SELECT 1 FROM appointment_chat_sessions WHERE account_id = v_old_account_id
    LIMIT 1
  ) INTO v_has_data;

  IF v_has_data THEN
    RAISE EXCEPTION 'Your account already contains data; sign up with a different email to join this one'
      USING ERRCODE = '23505';
  END IF;

  UPDATE profiles
  SET account_id = v_inv.account_id,
      account_role = v_inv.role
  WHERE user_id = v_caller_id;

  UPDATE account_invitations
  SET accepted_at = NOW(),
      accepted_by_user_id = v_caller_id
  WHERE id = v_inv.id;

  DELETE FROM accounts WHERE id = v_old_account_id;

  RETURN v_inv.account_id;
END;
$$;

ALTER FUNCTION public.redeem_invitation(TEXT) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.redeem_invitation(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.redeem_invitation(TEXT) TO authenticated;
