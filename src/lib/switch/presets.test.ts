import { describe, expect, it } from "vitest";
import { buildFailedRowsCsv, getSwitchPreset, normalizeSwitchPhone } from "./presets";

describe("Desper Switch presets & phone normalization", () => {
  it("normalizes Indian 10-digit and full E.164 phone numbers safely", () => {
    expect(normalizeSwitchPhone("98200 00101")).toBe("919820000101");
    expect(normalizeSwitchPhone("+91 (98200) 00101")).toBe("919820000101");
    expect(normalizeSwitchPhone("+14155550123")).toBe("14155550123");
    expect(normalizeSwitchPhone("abc")).toBeNull();
  });

  it("includes honest disclosures for WATI, Interakt, and AiSensy", () => {
    expect(getSwitchPreset("interakt").preflightChecklist.join(" ")).toContain("credit-line");
    expect(getSwitchPreset("wati").preflightChecklist.join(" ")).toContain("2FA");
    expect(getSwitchPreset("aisensy").preflightChecklist.join(" ")).toContain("promo-word");
  });

  it("supports Indian real estate portal CSV exports (99acres, MagicBricks, Housing.com)", () => {
    expect(getSwitchPreset("99acres").columnMap.phone).toContain("Buyer Mobile");
    expect(getSwitchPreset("magicbricks").columnMap.name).toContain("Lead Name");
    expect(getSwitchPreset("housing_com").columnMap.phone).toContain("Contact Phone");
  });

  it("neutralizes spreadsheet formula injection in failed-rows CSV output", () => {
    const csv = buildFailedRowsCsv([{ phone: "+9199", name: "=SUM(A1)", reason: "invalid" }]);
    expect(csv).toContain("\"'=SUM(A1)\"");
  });
});
