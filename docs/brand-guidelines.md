# Desper Brand Guidelines (Yellow · Light Silver · White · Charcoal)

> *Note: "Desper" branding and visual identity are established provisionally pending formal trademark and domain clearance.*

## 1. Logo System (`src/components/brand/zest-logo.tsx`)
Geometric **folded-ribbon D** hexagonal mark in Primary Yellow (`#FFD426`) and Charcoal (`#17181A`), with a subtle `#D4AC0D` hairline stroke on light surfaces for crisp edge definition against Light Silver (`#E4E7EB`) and White (`#FFFFFF`).

- Variants: `mark`, `wordmark`, `horizontal`, `compact`
- Tones:
  - `default`: Yellow (`#FFD426`) front facets + Charcoal (`#17181A`) fold facets & ink
  - `inverse`: Yellow (`#FFD426`) front facets + White (`#FFFFFF`) fold facets & ink
  - `mono`: Monochrome Charcoal / Neutral Grey
- Favicon: [icon.tsx](file:///c:/Users/aamir/OneDrive/Desktop/BriefDock/wacrm-main/src/app/icon.tsx) (white tile with folded-ribbon D mark)
- Social Sharing Graphic: [opengraph-image.tsx](file:///c:/Users/aamir/OneDrive/Desktop/BriefDock/wacrm-main/src/app/opengraph-image.tsx)

## 2. Core Surface & Ink Tokens
- **Primary Yellow:** `#FFD426` (hover `#F2C313`, soft `#FFF5CC`) — paired with `#17181A` ink (`12.43:1` WCAG AAA)
- **Light Silver:** `#E4E7EB` (floating rectangular `rounded-xl` navbar, editorial footer, highlight cards) — `#17181A` ink (`14.32:1` WCAG AAA)
- **Canvas Light Grey / White:** `#F4F5F6` / `#FFFFFF`
- **Primary Ink:** `#17181A` | **Secondary Ink:** `#62666D` (`4.65:1` on `#E4E7EB`, AA pass) | **Muted Border:** `#DADCE0`

## 3. Attribution & Compatibility
- Customer-facing branding reads from `src/lib/brand.ts` (`BRAND.name = "Desper"`).
- Backward-compatible API key prefixes (`wacrm_live_`), webhook HMAC headers (`X-Wacrm-Signature`), and internal component filenames (`zest-logo.tsx`, `zest-navbar.tsx`, `zest-footer.tsx`) are preserved to avoid unnecessary churn.
- Original upstream MIT License (`LICENSE`, `Copyright (c) 2026 Arnas Donauskas`) remains intact alongside `Copyright (c) 2026 Desper`.
