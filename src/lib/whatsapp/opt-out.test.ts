import { describe, expect, it } from "vitest";
import { isOptedOutContact, parseConsentKeyword } from "./opt-out";

describe("parseConsentKeyword", () => {
  it.each([
    "STOP",
    "stop",
    "Stop.",
    "  UNSUBSCRIBE!  ",
    "cancel",
    "end",
    "quit",
    "stopall",
    "opt out",
    "OPT   OUT",
    "optout",
  ])("classifies %j as opt_out", (input) => {
    expect(parseConsentKeyword(input)).toBe("opt_out");
  });

  it.each([
    "START",
    "start!",
    "unstop",
    "subscribe",
    "opt in",
    "optin",
  ])("classifies %j as opt_in", (input) => {
    expect(parseConsentKeyword(input)).toBe("opt_in");
  });

  it.each([
    "",
    "   ",
    null,
    undefined,
    "Please stop calling me after 6pm",
    "I want to start a subscription for 3 months",
    "Can we cancel tomorrow's visit?",
    "Hello!",
  ])("ignores non-standalone message %j", (input) => {
    expect(parseConsentKeyword(input)).toBeNull();
  });
});

describe("isOptedOutContact", () => {
  it("returns true only for explicit opted_out status", () => {
    expect(isOptedOutContact({ consent_status: "opted_out" })).toBe(true);
    expect(isOptedOutContact({ consent_status: "opted_in" })).toBe(false);
    expect(isOptedOutContact({ consent_status: "unknown" })).toBe(false);
    expect(isOptedOutContact({ consent_status: null })).toBe(false);
    expect(isOptedOutContact({})).toBe(false);
    expect(isOptedOutContact(null)).toBe(false);
  });
});
