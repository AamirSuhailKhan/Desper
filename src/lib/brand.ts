/**
 * Single source of truth for Desper product branding & centralized palette tokens.
 *
 * Provisional identity — trademark and domain clearance have not been
 * completed. Underlying MIT open-source notices (Arnas Donauskas) remain preserved.
 */
export const BRAND = {
  name: "Desper",
  shortName: "D",
  tagline: "More customers. Less busywork.",
  titleTemplate: "%s — Desper",
  themeColorLight: "#F4F5F7",
  themeColorDark: "#17181A",
  yellow: "#FFD426",
  yellowHover: "#F2C313",
  softYellow: "#FFF4C2",
  silver: "#E5E7EB",
  lightGrey: "#F4F5F7",
  white: "#FCFCFD",
  primaryText: "#17181A",
  secondaryText: "#62666D",
  border: "#DDE0E4",
  darkSurface: "#17181A",
} as const;

export const BRAND_NAME = BRAND.name;
