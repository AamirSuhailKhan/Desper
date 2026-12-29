import type { SupabaseClient } from "@supabase/supabase-js";
import { queryAccountWhatsAppConfig } from "@/lib/whatsapp/config-selector";
import { decrypt } from "@/lib/whatsapp/encryption";
import {
  sendInteractiveButtons,
  sendTemplateMessage,
  sendTextMessage,
} from "@/lib/whatsapp/meta-api";
import { isOptedOutContact } from "@/lib/whatsapp/opt-out";
import { formatAppointmentDateTime } from "@/lib/appointments/slots";

interface NotifyAppointmentParams {
  admin: SupabaseClient;
  accountId: string;
  contactId: string | null;
  patientName: string;
  patientPhone: string;
  providerName: string;
  clinicName: string;
  bookingCode: string;
  slotStartIso: string;
  timezone: string;
  appointmentId?: string | null;
  templateName?: string | null;
  templateLanguage?: string;
  bookingUrl?: string | null;
  kind: "confirmation" | "reminder" | "reminder_1h" | "recovery";
}

export interface NotifyResult {
  sent: boolean;
  skippedReason?: "opted_out" | "no_whatsapp_config" | "send_failed";
}

/**
 * Sends a WhatsApp appointment confirmation or reminder via the workspace's
 * own Meta Cloud API connection.
 *
 * Safety invariants:
 * - Always respects DPDP / STOP opt-out (`consent_status === 'opted_out'`).
 * - Never throws on missing WhatsApp config — booking still succeeds cleanly.
 * - Uses configured Meta-approved Utility template when provided; otherwise
 *   sends a concise single-bubble text message (for open 24h windows).
 */
export async function sendAppointmentWhatsAppNotice(
  params: NotifyAppointmentParams,
): Promise<NotifyResult> {
  if (params.contactId) {
    const { data: contact } = await params.admin
      .from("contacts")
      .select("consent_status")
      .eq("id", params.contactId)
      .eq("account_id", params.accountId)
      .maybeSingle();
    if (isOptedOutContact(contact)) {
      return { sent: false, skippedReason: "opted_out" };
    }
  }

  const { data: cfg } = await queryAccountWhatsAppConfig<{
    phone_number_id: string;
    access_token: string;
  }>(params.admin, params.accountId, {
    columns: "phone_number_id, access_token",
  });

  if (!cfg?.phone_number_id || !cfg?.access_token) {
    return { sent: false, skippedReason: "no_whatsapp_config" };
  }

  try {
    const accessToken = decrypt(cfg.access_token);
    const when = formatAppointmentDateTime(
      new Date(params.slotStartIso),
      params.timezone,
    );

    if (params.templateName && params.kind !== "recovery" && params.kind !== "reminder_1h") {
      await sendTemplateMessage({
        phoneNumberId: cfg.phone_number_id,
        accessToken,
        to: params.patientPhone,
        accountId: params.accountId,
        templateName: params.templateName,
        language: params.templateLanguage || "en",
        params: [
          params.patientName,
          params.providerName,
          when,
          params.bookingCode,
        ],
      });
    } else if (params.kind === "recovery") {
      const linkLine = params.bookingUrl
        ? `\nBook a new slot here: ${params.bookingUrl}`
        : "";
      const text =
        `Hi ${params.patientName}, we missed you at ${params.clinicName} (${params.providerName}, ${when}).` +
        `${linkLine}\nReply STOP anytime to pause messages.`;
      await sendTextMessage({
        phoneNumberId: cfg.phone_number_id,
        accessToken,
        to: params.patientPhone,
        text,
      });
    } else if (params.appointmentId) {
      const bodyText =
        params.kind === "reminder_1h"
          ? `Reminder: your appointment with ${params.providerName} at ${params.clinicName} starts in about 1 hour (${when}).\nBooking ID: ${params.bookingCode}`
          : params.kind === "reminder"
            ? `Reminder: your appointment with ${params.providerName} at ${params.clinicName} is scheduled for ${when}.\nBooking ID: ${params.bookingCode}`
            : `Appointment confirmed!\nPatient: ${params.patientName}\nDoctor: ${params.providerName}\nWhen: ${when}\nBooking ID: ${params.bookingCode}`;

      const buttons =
        params.kind === "confirmation"
          ? [
              { id: `apt_act:reschedule:${params.appointmentId}`, title: "Reschedule" },
              { id: `apt_act:cancel:${params.appointmentId}`, title: "Cancel" },
            ]
          : [
              { id: `apt_act:confirm:${params.appointmentId}`, title: "Confirm" },
              { id: `apt_act:reschedule:${params.appointmentId}`, title: "Reschedule" },
            ];

      try {
        await sendInteractiveButtons({
          phoneNumberId: cfg.phone_number_id,
          accessToken,
          to: params.patientPhone,
          bodyText,
          footerText: "Reply STOP to opt out",
          buttons,
        });
      } catch {
        // Fallback to plain text if interactive buttons fail (e.g. template/window rules).
        await sendTextMessage({
          phoneNumberId: cfg.phone_number_id,
          accessToken,
          to: params.patientPhone,
          text: `${bodyText}\nReply STOP anytime to pause messages.`,
        });
      }
    } else {
      const heading =
        params.kind === "reminder_1h"
          ? `Reminder: Your appointment at ${params.clinicName} starts in about 1 hour.`
          : params.kind === "reminder"
            ? `Reminder: Your appointment at ${params.clinicName} is coming up.`
            : `Appointment confirmed at ${params.clinicName}!`;
      const text = `${heading}\nDoctor: ${params.providerName}\nWhen: ${when}\nBooking ID: ${params.bookingCode}\nReply STOP anytime to pause messages.`;
      await sendTextMessage({
        phoneNumberId: cfg.phone_number_id,
        accessToken,
        to: params.patientPhone,
        text,
      });
    }

    return { sent: true };
  } catch (err) {
    console.warn("[appointments/messaging] WhatsApp send failed:", err);
    return { sent: false, skippedReason: "send_failed" };
  }
}
