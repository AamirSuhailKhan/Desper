import { NextResponse } from "next/server";
import { getCurrentAccount, requireRole, toErrorResponse } from "@/lib/auth/account";
import {
  AppointmentSettingsSchema,
  DEFAULT_EMERGENCY_DISCLAIMER,
  sanitizeClinicSlug,
} from "@/lib/appointments/slots";

export async function GET() {
  try {
    const ctx = await getCurrentAccount();
    let { data, error } = await ctx.supabase
      .from("appointment_settings")
      .select(
        "account_id, public_slug, clinic_name, timezone, booking_enabled, reminder_hours_before, confirmation_template_name, reminder_template_name, template_language, disclaimer, whatsapp_booking_enabled, daily_report_enabled, daily_report_hour, daily_report_email, daily_report_whatsapp_phone, updated_at",
      )
      .eq("account_id", ctx.accountId)
      .maybeSingle();

    // Graceful fallback before migration 086 is pushed remotely.
    if (error && /column .* does not exist/i.test(error.message)) {
      const legacy = await ctx.supabase
        .from("appointment_settings")
        .select(
          "account_id, public_slug, clinic_name, timezone, booking_enabled, reminder_hours_before, confirmation_template_name, reminder_template_name, template_language, disclaimer, updated_at",
        )
        .eq("account_id", ctx.accountId)
        .maybeSingle();
      data = legacy.data
        ? {
            ...legacy.data,
            whatsapp_booking_enabled: true,
            daily_report_enabled: true,
            daily_report_hour: 8,
            daily_report_email: null,
            daily_report_whatsapp_phone: null,
          }
        : null;
      error = legacy.error;
    }

    if (error) {
      console.error("[appointment settings GET] failed:", error.message);
      return NextResponse.json({ error: "Failed to load booking settings" }, { status: 500 });
    }

    return NextResponse.json({
      settings: data ?? {
        public_slug: sanitizeClinicSlug(ctx.account?.name || "my-clinic") || `clinic-${ctx.accountId.slice(0, 6)}`,
        clinic_name: ctx.account?.name || "My Clinic",
        timezone: "Asia/Kolkata",
        booking_enabled: true,
        reminder_hours_before: 24,
        confirmation_template_name: null,
        reminder_template_name: null,
        template_language: "en",
        disclaimer: DEFAULT_EMERGENCY_DISCLAIMER,
        whatsapp_booking_enabled: true,
        daily_report_enabled: true,
        daily_report_hour: 8,
        daily_report_email: null,
        daily_report_whatsapp_phone: null,
      },
      configured: Boolean(data),
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PUT(request: Request) {
  try {
    const ctx = await requireRole("admin");
    const raw = await request.json().catch(() => null);
    const parsed = AppointmentSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking settings" },
        { status: 400 },
      );
    }

    const { data, error } = await ctx.supabase
      .from("appointment_settings")
      .upsert(
        {
          account_id: ctx.accountId,
          public_slug: parsed.data.publicSlug,
          clinic_name: parsed.data.clinicName,
          timezone: parsed.data.timezone,
          booking_enabled: parsed.data.bookingEnabled,
          reminder_hours_before: parsed.data.reminderHoursBefore,
          confirmation_template_name: parsed.data.confirmationTemplateName || null,
          reminder_template_name: parsed.data.reminderTemplateName || null,
          template_language: parsed.data.templateLanguage,
          disclaimer: parsed.data.disclaimer,
          whatsapp_booking_enabled: parsed.data.whatsappBookingEnabled,
          daily_report_enabled: parsed.data.dailyReportEnabled,
          daily_report_hour: parsed.data.dailyReportHour,
          daily_report_email: parsed.data.dailyReportEmail?.trim() || null,
          daily_report_whatsapp_phone: parsed.data.dailyReportWhatsappPhone?.trim() || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "account_id" },
      )
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "That booking URL slug is already taken by another workspace." },
          { status: 409 },
        );
      }
      console.error("[appointment settings PUT] failed:", error.message);
      return NextResponse.json({ error: "Failed to save booking settings" }, { status: 500 });
    }

    return NextResponse.json({ settings: data });
  } catch (err) {
    return toErrorResponse(err);
  }
}
