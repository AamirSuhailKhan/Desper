import { describe, expect, it } from "vitest";
import {
  hasUpcomingClinicAppointment,
  isStandaloneCancelKeyword,
} from "./inbound-handler";
import type { SupabaseClient } from "@supabase/supabase-js";

function makeFakeAdmin(opts: {
  providers: unknown[];
  whatsappBookingEnabled?: boolean;
  hasAppointment: boolean;
}) {
  return {
    from: (table: string) => {
      if (table === "appointment_providers") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                limit: async () => ({ data: opts.providers, error: null }),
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
                data:
                  opts.whatsappBookingEnabled === undefined
                    ? null
                    : { whatsapp_booking_enabled: opts.whatsappBookingEnabled },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "appointments") {
        return {
          select: () => ({
            eq: () => ({
              in: () => ({
                in: () => ({
                  gt: () => ({
                    limit: () => ({
                      maybeSingle: async () => ({
                        data: opts.hasAppointment ? { id: "apt-1" } : null,
                        error: null,
                      }),
                    }),
                  }),
                }),
              }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  } as unknown as SupabaseClient;
}

describe("clinic standalone CANCEL disambiguation", () => {
  it("matches standalone cancel with trailing punctuation only", () => {
    expect(isStandaloneCancelKeyword("CANCEL")).toBe(true);
    expect(isStandaloneCancelKeyword("  cancel.  ")).toBe(true);
    expect(isStandaloneCancelKeyword("Cancel!")).toBe(true);
    expect(isStandaloneCancelKeyword("STOP")).toBe(false);
    expect(isStandaloneCancelKeyword("cancel my appointment")).toBe(false);
    expect(isStandaloneCancelKeyword(null)).toBe(false);
  });

  it("returns true only when clinic is enabled and patient has an upcoming booking", async () => {
    await expect(
      hasUpcomingClinicAppointment(
        makeFakeAdmin({ providers: [{ id: "p1" }], whatsappBookingEnabled: true, hasAppointment: true }),
        { accountId: "acc-1", patientPhone: "+91 98765-43210" },
      ),
    ).resolves.toBe(true);

    await expect(
      hasUpcomingClinicAppointment(
        makeFakeAdmin({ providers: [], hasAppointment: true }),
        { accountId: "acc-1", patientPhone: "+919876543210" },
      ),
    ).resolves.toBe(false);

    await expect(
      hasUpcomingClinicAppointment(
        makeFakeAdmin({ providers: [{ id: "p1" }], whatsappBookingEnabled: false, hasAppointment: true }),
        { accountId: "acc-1", patientPhone: "+919876543210" },
      ),
    ).resolves.toBe(false);

    await expect(
      hasUpcomingClinicAppointment(
        makeFakeAdmin({ providers: [{ id: "p1" }], whatsappBookingEnabled: true, hasAppointment: false }),
        { accountId: "acc-1", patientPhone: "+919876543210" },
      ),
    ).resolves.toBe(false);
  });
});
