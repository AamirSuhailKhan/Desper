import { getPlaybookBySlug, type PlaybookSlug } from "@/lib/playbooks/definitions";

export const BUSINESS_FOCUS_EVENT = "desper:business-focus-change";

export interface BusinessFocusState {
  slug: PlaybookSlug | null;
  showAllTools: boolean;
}

export const DEFAULT_BUSINESS_FOCUS: BusinessFocusState = {
  slug: null,
  showAllTools: false,
};

/**
 * Workspaces that run primarily around live slot booking (`/appointments`).
 * When focused, unrelated sales pipeline clutter stays tucked behind "Show all tools".
 */
export const BOOKING_FIRST_PLAYBOOKS = new Set<PlaybookSlug>([
  "clinic-appointments",
  "spas-salons",
  "restaurants-food",
  "automotive-dealers",
]);

function storageKey(accountId: string): string {
  return `desper.business_focus.${accountId}`;
}

export function isBookingFirstPlaybook(slug: PlaybookSlug | null): boolean {
  return slug !== null && BOOKING_FIRST_PLAYBOOKS.has(slug);
}

/**
 * Decides whether a top-level sidebar link belongs in the focused workspace menu.
 * Always keeps Overview, Messages, Customers, Follow-ups, Campaigns, AI, Cost tracker, and Settings.
 */
export function shouldShowSidebarLink(href: string, focus: BusinessFocusState): boolean {
  if (!focus.slug || focus.showAllTools) return true;
  const cleanHref = href.split("?")[0];
  const bookingFirst = isBookingFirstPlaybook(focus.slug);

  if (bookingFirst && cleanHref === "/pipelines") return false;
  if (!bookingFirst && cleanHref === "/appointments") return false;
  return true;
}

export function getBusinessFocusLabel(slug: PlaybookSlug | null): string | null {
  if (!slug) return null;
  return getPlaybookBySlug(slug)?.vertical ?? null;
}

export function readBusinessFocus(accountId: string | null | undefined): BusinessFocusState {
  if (!accountId || typeof window === "undefined") return DEFAULT_BUSINESS_FOCUS;
  try {
    const raw = window.localStorage.getItem(storageKey(accountId));
    if (!raw) return DEFAULT_BUSINESS_FOCUS;
    const parsed = JSON.parse(raw) as Partial<BusinessFocusState>;
    const validSlug =
      typeof parsed.slug === "string" && getPlaybookBySlug(parsed.slug)
        ? (parsed.slug as PlaybookSlug)
        : null;
    return {
      slug: validSlug,
      showAllTools: Boolean(parsed.showAllTools),
    };
  } catch {
    return DEFAULT_BUSINESS_FOCUS;
  }
}

export function writeBusinessFocus(
  accountId: string | null | undefined,
  next: BusinessFocusState,
): void {
  if (!accountId || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(accountId), JSON.stringify(next));
    window.dispatchEvent(
      new CustomEvent(BUSINESS_FOCUS_EVENT, { detail: { accountId, state: next } }),
    );
  } catch {
    // Ignore storage quota/privacy mode failures safely.
  }
}
