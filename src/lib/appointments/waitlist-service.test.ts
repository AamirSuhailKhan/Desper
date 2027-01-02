import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

const h = vi.hoisted(() => ({
  sendTemplateMessage: vi.fn(),
  sendTextMessage: vi.fn(),
}));

vi.mock("@/lib/whatsapp/config-selector", () => ({
  queryAccountWhatsAppConfig: async () => ({
    data: { phone_number_id: "123456", access_token: "enc-token" },
  }),
}));

vi.mock("@/lib/whatsapp/encryption", () => ({
  decrypt: () => "plain-token",
}));

vi.mock("@/lib/whatsapp/meta-api", () => ({
  sendTemplateMessage: h.sendTemplateMessage,
  sendTextMessage: h.sendTextMessage,
}));

import { notifyWaitlistForFreedSlot } from "./waitlist-service";

function makeAdmin() {
  const waitingRow = {
    id: "w-1",
    provider_id: "doc-1",
    contact_id: "c-1",
    patient_name: "Riya",
    patient_phone: "+919876543210",
    preferred_date: null,
    status: "waiting",
  };
  return {
    from: (table: string) => {
      if (table === "appointment_waitlist") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: () => ({
                  limit: async () => ({ data: [waitingRow], error: null }),
                }),
              }),
            }),
          }),
          update: () => ({
            eq: () => ({
              eq: () => ({
                eq: () => ({
                  select: () => ({
                    maybeSingle: async () => ({ data: { id: "w-1" }, error: null }),
                  }),
                }),
              }),
            }),
          }),
        };
      }
      if (table === "appointment_settings") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: { clinic_name: "Sunrise Clinic", timezone: "Asia/Kolkata" },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "appointment_providers") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: { name: "Dr. Anita" },
                  error: null,
                }),
              }),
            }),
          }),
        };
      }
      if (table === "contacts") {
        return {
          select: () => ({
            eq: () => ({
              in: async () => ({
                data: [{ id: "c-1", consent_status: "opted_in" }],
                error: null,
              }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  } as unknown as SupabaseClient;
}

describe("notifyWaitlistForFreedSlot template fallback", () => {
  const futureStart = new Date(Date.now() + 4 * 60 * 60_000).toISOString();
  const futureEnd = new Date(Date.now() + 4.5 * 60 * 60_000).toISOString();

  beforeEach(() => {
    h.sendTemplateMessage.mockReset().mockResolvedValue({});
    h.sendTextMessage.mockReset().mockResolvedValue({});
    delete process.env.WAITLIST_WHATSAPP_TEMPLATE_NAME;
    delete process.env.WAITLIST_WHATSAPP_TEMPLATE_LANGUAGE;
  });

  afterEach(() => {
    delete process.env.WAITLIST_WHATSAPP_TEMPLATE_NAME;
    delete process.env.WAITLIST_WHATSAPP_TEMPLATE_LANGUAGE;
  });

  it("uses approved Utility template when WAITLIST_WHATSAPP_TEMPLATE_NAME is set", async () => {
    process.env.WAITLIST_WHATSAPP_TEMPLATE_NAME = "clinic_waitlist_slot_open";
    process.env.WAITLIST_WHATSAPP_TEMPLATE_LANGUAGE = "en";

    const res = await notifyWaitlistForFreedSlot(makeAdmin(), {
      accountId: "acc-1",
      providerId: "doc-1",
      slotStartIso: futureStart,
      slotEndIso: futureEnd,
    });

    expect(res).toEqual({ matched: 1, notified: 1, skippedOptedOut: 0 });
    expect(h.sendTemplateMessage).toHaveBeenCalledTimes(1);
    expect(h.sendTemplateMessage.mock.calls[0][0]).toMatchObject({
      templateName: "clinic_waitlist_slot_open",
      language: "en",
      to: "919876543210",
    });
    expect(h.sendTextMessage).not.toHaveBeenCalled();
  });

  it("falls back to free-form text when no template env var is configured", async () => {
    const res = await notifyWaitlistForFreedSlot(makeAdmin(), {
      accountId: "acc-1",
      providerId: "doc-1",
      slotStartIso: futureStart,
      slotEndIso: futureEnd,
    });

    expect(res).toEqual({ matched: 1, notified: 1, skippedOptedOut: 0 });
    expect(h.sendTextMessage).toHaveBeenCalledTimes(1);
    expect(h.sendTemplateMessage).not.toHaveBeenCalled();
  });
});
