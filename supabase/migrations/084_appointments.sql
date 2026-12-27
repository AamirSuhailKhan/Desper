-- ============================================================
-- 084_appointments.sql
--
-- Hospital, clinic & service appointment scheduling with
-- tenant-scoped RLS and Postgres-level double-booking protection.
--
-- Notes:
--   - Does NOT touch migrations 001-083.
--   - Designed for appointment scheduling & WhatsApp reminders only
--     (not EMR / clinical records).
--   - Double-booking is blocked atomically by the partial unique
--     index `appointments_active_slot_unique`.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.appointment_settings (
  account_id UUID PRIMARY KEY REFERENCES public.accounts(id) ON DELETE CASCADE,
  public_slug TEXT NOT NULL UNIQUE
    CHECK (public_slug ~ '^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$'),
  clinic_name TEXT NOT NULL CHECK (char_length(trim(clinic_name)) BETWEEN 2 AND 120),
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  booking_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  reminder_hours_before INTEGER NOT NULL DEFAULT 24
    CHECK (reminder_hours_before BETWEEN 1 AND 72),
  confirmation_template_name TEXT,
  reminder_template_name TEXT,
  template_language TEXT NOT NULL DEFAULT 'en',
  disclaimer TEXT NOT NULL DEFAULT 'For medical emergencies, call emergency services immediately — do not wait for WhatsApp confirmation.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.appointment_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 100),
  department TEXT NOT NULL DEFAULT 'General OPD'
    CHECK (char_length(trim(department)) BETWEEN 2 AND 80),
  slot_duration_minutes INTEGER NOT NULL DEFAULT 30
    CHECK (slot_duration_minutes IN (10, 15, 20, 30, 45, 60)),
  fee_inr NUMERIC(10, 2) CHECK (fee_inr IS NULL OR fee_inr >= 0),
  working_days SMALLINT[] NOT NULL DEFAULT '{1,2,3,4,5,6}'::smallint[],
  day_start_time TIME NOT NULL DEFAULT '09:00',
  day_end_time TIME NOT NULL DEFAULT '17:00',
  break_start_time TIME,
  break_end_time TIME,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (day_end_time > day_start_time),
  CHECK (
    (break_start_time IS NULL AND break_end_time IS NULL)
    OR (break_start_time IS NOT NULL AND break_end_time IS NOT NULL AND break_end_time > break_start_time)
  )
);

CREATE INDEX IF NOT EXISTS idx_appointment_providers_account_active
  ON public.appointment_providers (account_id, is_active);

CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES public.appointment_providers(id) ON DELETE RESTRICT,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL CHECK (char_length(trim(patient_name)) BETWEEN 2 AND 120),
  patient_phone TEXT NOT NULL CHECK (char_length(trim(patient_phone)) BETWEEN 8 AND 20),
  reason TEXT CHECK (reason IS NULL OR char_length(reason) <= 300),
  source TEXT NOT NULL DEFAULT 'dashboard'
    CHECK (source IN ('dashboard', 'public_link', 'whatsapp')),
  slot_start TIMESTAMPTZ NOT NULL,
  slot_end TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed'
    CHECK (status IN ('pending', 'confirmed', 'rescheduled', 'completed', 'cancelled', 'no_show')),
  booking_code TEXT NOT NULL,
  confirmation_sent_at TIMESTAMPTZ,
  reminder_sent_at TIMESTAMPTZ,
  dpdp_consent_at TIMESTAMPTZ,
  notes TEXT CHECK (notes IS NULL OR char_length(notes) <= 500),
  created_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (slot_end > slot_start)
);

-- Race-proof double-booking prevention: two concurrent bookings for the same
-- doctor + start time cannot both succeed while the slot is active.
CREATE UNIQUE INDEX IF NOT EXISTS appointments_active_slot_unique
  ON public.appointments (provider_id, slot_start)
  WHERE status IN ('pending', 'confirmed', 'rescheduled');

CREATE INDEX IF NOT EXISTS idx_appointments_account_slot
  ON public.appointments (account_id, slot_start);

CREATE INDEX IF NOT EXISTS idx_appointments_reminder_scan
  ON public.appointments (status, slot_start)
  WHERE status IN ('confirmed', 'rescheduled') AND reminder_sent_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_account_code
  ON public.appointments (account_id, booking_code);

-- Row-Level Security (strictly scoped by account_id)
ALTER TABLE public.appointment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Public anon role has zero direct table access (public booking flows go
-- strictly through rate-limited server routes returning zero PII).
REVOKE SELECT, INSERT, UPDATE, DELETE ON public.appointment_settings FROM anon;
REVOKE SELECT, INSERT, UPDATE, DELETE ON public.appointment_providers FROM anon;
REVOKE SELECT, INSERT, UPDATE, DELETE ON public.appointments FROM anon;

GRANT SELECT, INSERT, UPDATE ON public.appointment_settings TO authenticated;
REVOKE DELETE ON public.appointment_settings FROM authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointment_providers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments TO authenticated;

GRANT ALL ON public.appointment_settings, public.appointment_providers, public.appointments TO service_role;

-- appointment_settings policies
DROP POLICY IF EXISTS appointment_settings_select ON public.appointment_settings;
CREATE POLICY appointment_settings_select
  ON public.appointment_settings
  FOR SELECT TO authenticated
  USING (is_account_member(account_id));

DROP POLICY IF EXISTS appointment_settings_insert ON public.appointment_settings;
CREATE POLICY appointment_settings_insert
  ON public.appointment_settings
  FOR INSERT TO authenticated
  WITH CHECK (is_account_member(account_id, 'admin'));

DROP POLICY IF EXISTS appointment_settings_update ON public.appointment_settings;
CREATE POLICY appointment_settings_update
  ON public.appointment_settings
  FOR UPDATE TO authenticated
  USING (is_account_member(account_id, 'admin'))
  WITH CHECK (is_account_member(account_id, 'admin'));

-- appointment_providers policies
DROP POLICY IF EXISTS appointment_providers_select ON public.appointment_providers;
CREATE POLICY appointment_providers_select
  ON public.appointment_providers
  FOR SELECT TO authenticated
  USING (is_account_member(account_id));

DROP POLICY IF EXISTS appointment_providers_insert ON public.appointment_providers;
CREATE POLICY appointment_providers_insert
  ON public.appointment_providers
  FOR INSERT TO authenticated
  WITH CHECK (is_account_member(account_id, 'admin'));

DROP POLICY IF EXISTS appointment_providers_update ON public.appointment_providers;
CREATE POLICY appointment_providers_update
  ON public.appointment_providers
  FOR UPDATE TO authenticated
  USING (is_account_member(account_id, 'admin'))
  WITH CHECK (is_account_member(account_id, 'admin'));

DROP POLICY IF EXISTS appointment_providers_delete ON public.appointment_providers;
CREATE POLICY appointment_providers_delete
  ON public.appointment_providers
  FOR DELETE TO authenticated
  USING (is_account_member(account_id, 'admin'));

-- appointments policies
DROP POLICY IF EXISTS appointments_select ON public.appointments;
CREATE POLICY appointments_select
  ON public.appointments
  FOR SELECT TO authenticated
  USING (is_account_member(account_id));

DROP POLICY IF EXISTS appointments_insert ON public.appointments;
CREATE POLICY appointments_insert
  ON public.appointments
  FOR INSERT TO authenticated
  WITH CHECK (is_account_member(account_id, 'agent'));

DROP POLICY IF EXISTS appointments_update ON public.appointments;
CREATE POLICY appointments_update
  ON public.appointments
  FOR UPDATE TO authenticated
  USING (is_account_member(account_id, 'agent'))
  WITH CHECK (is_account_member(account_id, 'agent'));

DROP POLICY IF EXISTS appointments_delete ON public.appointments;
CREATE POLICY appointments_delete
  ON public.appointments
  FOR DELETE TO authenticated
  USING (is_account_member(account_id, 'admin'));
