import { describe, expect, it, vi } from "vitest";
import { sendAppointmentWhatsAppNotice } from "./messaging";

const mockSendText = vi.fn().mockResolvedValue({ messageId: "wamid.1" });
const mockSendTemplate = vi.fn().mockResolvedValue({ messageId: "wamid.2" });

vi.mock("@/lib/whatsapp/meta-api", () => ({
  sendTextMessage: (...args: unknown[]) => mockSendText(...args),
  sendTemplateMessage: (...args: unknown[]) => mockSendTemplate(...args),
}));

vi.mock("@/lib/whatsapp/encryption", () => ({
  decrypt: (v: string) => `dec:${v}`,
}));

vi.mock("@/lib/whatsapp/config-selector", () => ({
  queryAccountWhatsAppConfig: async (_db: unknown, accountId: string) =>
    accountId === "acc-no-wa"
      ? { data: null }
      : { data: { phone_number_id: "pn-1", access_token: "enc-tok" } },
}));

function fakeAdmin(consentStatus: string | null) {
  return {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: consentStatus ? { consent_status: consentStatus } : null,
            }),
          }),
        }),
      }),
    }),
  } as unknown as Parameters<typeof sendAppointmentWhatsAppNotice>[0]["admin"];
}

describe("sendAppointmentWhatsAppNotice", () => {
  it("skips opted-out (STOP) patients strictly", async () => {
    const res = await sendAppointmentWhatsAppNotice({
      admin: fakeAdmin("opted_out"),
      accountId: "acc-1",
      contactId: "c-1",
      patientName: "Ravi",
      patientPhone: "919876543210",
      providerName: "Dr. Asha",
      clinicName: "City Care",
      bookingCode: "APT-ABC123",
      slotStartIso: "2026-12-28T04:30:00.000Z",
      timezone: "Asia/Kolkata",
      kind: "reminder",
    });
    expect(res).toEqual({ sent: false, skippedReason: "opted_out" });
    expect(mockSendText).not.toHaveBeenCalled();
  });

  it("fails open cleanly when WhatsApp is not connected", async () => {
    const res = await sendAppointmentWhatsAppNotice({
      admin: fakeAdmin("opted_in"),
      accountId: "acc-no-wa",
      contactId: "c-1",
      patientName: "Ravi",
      patientPhone: "919876543210",
      providerName: "Dr. Asha",
      clinicName: "City Care",
      bookingCode: "APT-ABC123",
      slotStartIso: "2026-12-28T04:30:00.000Z",
      timezone: "Asia/Kolkata",
      kind: "confirmation",
    });
    expect(res).toEqual({ sent: false, skippedReason: "no_whatsapp_config" });
  });

  it("uses Meta template when configured for reminders", async () => {
    const res = await sendAppointmentWhatsAppNotice({
      admin: fakeAdmin("opted_in"),
      accountId: "acc-1",
      contactId: "c-1",
      patientName: "Ravi",
      patientPhone: "919876543210",
      providerName: "Dr. Asha",
      clinicName: "City Care",
      bookingCode: "APT-ABC123",
      slotStartIso: "2026-12-28T04:30:00.000Z",
      timezone: "Asia/Kolkata",
      templateName: "apt_reminder",
      templateLanguage: "en",
      kind: "reminder",
    });
    expect(res).toEqual({ sent: true });
    expect(mockSendTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        templateName: "apt_reminder",
        language: "en",
        accountId: "acc-1",
      }),
    );
  });
});
