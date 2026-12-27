export type ConsentKeywordAction = "opt_out" | "opt_in";

const OPT_OUT_KEYWORDS = new Set([
  "stop",
  "stopall",
  "unsubscribe",
  "cancel",
  "end",
  "quit",
  "optout",
  "opt out",
]);

const OPT_IN_KEYWORDS = new Set([
  "start",
  "unstop",
  "subscribe",
  "optin",
  "opt in",
]);

/**
 * Classifies a standalone inbound WhatsApp text message as an explicit
 * DPDP / Meta opt-out (`STOP`) or opt-in (`START`) directive.
 *
 * Strips trailing punctuation (e.g. `"STOP."`, `"Stop!"`) and collapses
 * whitespace, while ignoring sentences that merely contain those words
 * (e.g. `"please do not stop sending quotes"` returns `null`).
 */
export function parseConsentKeyword(text: string | null | undefined): ConsentKeywordAction | null {
  if (!text) return null;
  const normalized = text
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized || normalized.length > 24) return null;
  if (OPT_OUT_KEYWORDS.has(normalized)) return "opt_out";
  if (OPT_IN_KEYWORDS.has(normalized)) return "opt_in";
  return null;
}

export function isOptedOutContact(
  contact: { consent_status?: string | null } | null | undefined,
): boolean {
  return contact?.consent_status === "opted_out";
}
