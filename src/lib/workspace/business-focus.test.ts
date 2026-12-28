import { describe, expect, it } from "vitest";
import {
  getBusinessFocusLabel,
  isBookingFirstPlaybook,
  shouldShowSidebarLink,
} from "./business-focus";

describe("workspace business focus helpers", () => {
  it("shows every sidebar item when no business focus is chosen or showAllTools is enabled", () => {
    expect(shouldShowSidebarLink("/pipelines", { slug: null, showAllTools: false })).toBe(true);
    expect(shouldShowSidebarLink("/appointments", { slug: null, showAllTools: false })).toBe(true);
    expect(
      shouldShowSidebarLink("/pipelines", { slug: "clinic-appointments", showAllTools: true }),
    ).toBe(true);
  });

  it("hides unrelated Sales pipeline tab for clinics, salons, restaurants, and auto", () => {
    for (const slug of [
      "clinic-appointments",
      "spas-salons",
      "restaurants-food",
      "automotive-dealers",
    ] as const) {
      expect(isBookingFirstPlaybook(slug)).toBe(true);
      expect(shouldShowSidebarLink("/appointments", { slug, showAllTools: false })).toBe(true);
      expect(shouldShowSidebarLink("/pipelines", { slug, showAllTools: false })).toBe(false);
      expect(shouldShowSidebarLink("/inbox", { slug, showAllTools: false })).toBe(true);
    }
  });

  it("hides unrelated Appointments tab for sales-first verticals like real estate and coaching", () => {
    for (const slug of [
      "real-estate-closer",
      "coaching-admissions",
      "agency-client-leads",
      "travel-tourism",
    ] as const) {
      expect(isBookingFirstPlaybook(slug)).toBe(false);
      expect(shouldShowSidebarLink("/pipelines", { slug, showAllTools: false })).toBe(true);
      expect(shouldShowSidebarLink("/appointments", { slug, showAllTools: false })).toBe(false);
    }
  });

  it("resolves human-friendly vertical label for focused sidebar pill", () => {
    expect(getBusinessFocusLabel("clinic-appointments")).toBe("Hospital / Clinic");
    expect(getBusinessFocusLabel("real-estate-closer")).toBe("Real Estate Agency");
    expect(getBusinessFocusLabel(null)).toBeNull();
  });
});
