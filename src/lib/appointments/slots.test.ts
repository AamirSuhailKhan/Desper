import { describe, expect, it } from "vitest";
import {
  generateAvailableSlots,
  generateBookingCode,
  isValidDateStr,
  normalizeBookingPhone,
  ProviderSchema,
  PublicBookSchema,
  sanitizeClinicSlug,
  zonedWallTimeToUtc,
} from "./slots";

describe("appointment slots & schemas", () => {
  it("generates IST slots respecting break window and duration", () => {
    const slots = generateAvailableSlots({
      dateStr: "2026-12-28", // Monday
      timeZone: "Asia/Kolkata",
      provider: {
        slotDurationMinutes: 30,
        workingDays: [1, 2, 3, 4, 5],
        dayStartTime: "09:00",
        dayEndTime: "14:00",
        breakStartTime: "12:00",
        breakEndTime: "13:00",
      },
      bookedStartsIso: [],
      now: new Date("2026-12-27T00:00:00Z"),
    });

    // 09:00..12:00 (6 slots) + 13:00..14:00 (2 slots) = 8
    expect(slots).toHaveLength(8);
    expect(slots[0].startIso).toBe("2026-12-28T03:30:00.000Z"); // 09:00 IST
    expect(slots[6].startIso).toBe("2026-12-28T07:30:00.000Z"); // 13:00 IST
  });

  it("excludes non-working days, booked slots, and past slots", () => {
    // 2026-12-27 is Sunday (weekday 0)
    const sundaySlots = generateAvailableSlots({
      dateStr: "2026-12-27",
      timeZone: "Asia/Kolkata",
      provider: {
        slotDurationMinutes: 30,
        workingDays: [1, 2, 3, 4, 5, 6],
        dayStartTime: "09:00",
        dayEndTime: "12:00",
      },
      bookedStartsIso: [],
      now: new Date("2026-12-26T00:00:00Z"),
    });
    expect(sundaySlots).toEqual([]);

    const booked = zonedWallTimeToUtc("2026-12-28", 10 * 60, "Asia/Kolkata").toISOString();
    const mondaySlots = generateAvailableSlots({
      dateStr: "2026-12-28",
      timeZone: "Asia/Kolkata",
      provider: {
        slotDurationMinutes: 30,
        workingDays: [1],
        dayStartTime: "09:30",
        dayEndTime: "11:00",
      },
      bookedStartsIso: [booked],
      now: zonedWallTimeToUtc("2026-12-28", 9 * 60 + 25, "Asia/Kolkata"),
      minLeadMinutes: 15,
    });
    // 09:30 is past (+15m lead), 10:00 is booked -> only 10:30 remains
    expect(mondaySlots).toHaveLength(1);
    expect(mondaySlots[0].startIso).toBe(
      zonedWallTimeToUtc("2026-12-28", 10 * 60 + 30, "Asia/Kolkata").toISOString(),
    );
  });

  it("normalizes Indian 10-digit and E.164 phone numbers safely", () => {
    expect(normalizeBookingPhone("9876543210")).toBe("919876543210");
    expect(normalizeBookingPhone("+91 98765-43210")).toBe("919876543210");
    expect(normalizeBookingPhone("+14155551212")).toBe("14155551212");
    expect(normalizeBookingPhone("12345")).toBeNull();
  });

  it("validates dates, slugs, booking codes, and DPDP consent", () => {
    expect(isValidDateStr("2026-02-28")).toBe(true);
    expect(isValidDateStr("2026-02-30")).toBe(false);
    expect(sanitizeClinicSlug("City Care Hospital!!")).toBe("city-care-hospital");
    expect(generateBookingCode()).toMatch(/^APT-[A-Z2-9]{6}$/);

    const bad = PublicBookSchema.safeParse({
      providerId: "11111111-1111-4111-8111-111111111111",
      patientName: "Ravi Kumar",
      patientPhone: "+919876543210",
      slotStart: "2026-12-28T04:30:00.000Z",
      consentAccepted: false,
    });
    expect(bad.success).toBe(false);

    const badHours = ProviderSchema.safeParse({
      name: "Dr. Meera",
      department: "Dental",
      slotDurationMinutes: 30,
      workingDays: [1],
      dayStartTime: "17:00",
      dayEndTime: "09:00",
    });
    expect(badHours.success).toBe(false);
  });
});
