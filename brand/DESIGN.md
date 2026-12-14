# Vela Studio — Design System Specification

> **Example Brand Notice:** **Vela Studio** is a clean fictional example brand included so `brand-harness` works immediately out of the box. To replace it with your own brand, ask any AI assistant to run the `brand-architect` skill (see `skills/brand-architect/SKILL.md`) or edit `brand/tokens/tokens.json`, `brand/DESIGN.md`, and `brand/context/*.md` directly, then run `npm run check:harness`.

All machine-readable values live in `brand/tokens/tokens.json` using W3C Design Tokens (`$value`, `$type`). When a conflict exists between prose and `tokens.json`, **`tokens.json` is the canonical source of truth**.

---

## 1. Visual Hierarchy & Design Philosophy

Vela Studio's visual language reflects the physical objects we design: calm, architectural, tactile, and built to endure.

1. **Warm Minimalism:** Favor warm natural neutrals (`colors.neutral.alabaster`, `colors.neutral.stone`, `colors.neutral.sand`) over sterile pure-white or cold blue-gray defaults.
2. **Tactile Utility:** Every border, shadow, and interactive state should feel physically grounded—crisp 1px hairlines, restrained corner radii, and subtle elevation.
3. **Editorial Restraint:** Let typography scale, proportion, and generous whitespace establish hierarchy before reaching for color or borders.
4. **Clarity Over Spectacle:** Interfaces must remain calm enough to work inside for hours without visual fatigue.

---

## 2. Color System & Contrast Rules

Always reference semantic tokens from `brand/tokens/tokens.json` via CSS custom properties (e.g., `var(--color-canvas)`) or mapped theme variables. Never hardcode arbitrary hex values.

### Token Map (`colors.brand`, `colors.neutral`, `colors.semantic`)

| Semantic Token (`colors.semantic.*`) | Base Token | Hex | Role |
| --- | --- | --- | --- |
| `canvas` | `colors.neutral.alabaster` | `#F7F5F0` | Primary page background |
| `surface` | `colors.neutral.stone` | `#EDE9E0` | Cards, panels, alternating bands |
| `surfaceElevated` | `colors.neutral.pure` | `#FFFFFF` | Inputs, modals, elevated cards |
| `border` | `colors.neutral.sand` | `#D8D3C8` | 1px hairlines and structural dividers |
| `ink` | `colors.neutral.obsidian` | `#161614` | Primary headings and body copy |
| `inkMuted` | `colors.neutral.slate` | `#57554F` | Captions, metadata, secondary labels |
| `accent` | `colors.brand.terracotta` | `#B84723` | Primary CTA, active indicators, key links |
| `accentHover` | `colors.brand.terracottaDeep` | `#963718` | Hover and pressed state for accent |
| `accentSubtle` | `colors.brand.clay` | `#F4E4DD` | Tinted tags, selected rows, callout surfaces |
| `success` | — | `#2E6B4E` | Verified, in-stock, confirmation states |
| `warning` | — | `#9A6312` | Lead-time notices and caution banners |
| `danger` | — | `#B5322A` | Validation errors and destructive actions |
| `darkCanvas` | `colors.neutral.charcoal` | `#121210` | Dark-surface editorial sections / dark mode |
| `darkSurface` | `colors.neutral.basalt` | `#1E1D1A` | Elevated dark cards |
| `darkInk` | `colors.neutral.chalk` | `#F5F3EE` | Primary text on dark surfaces |

### Visual Balance Ratios
- **70% Warm Neutrals** (`canvas`, `surface`, `surfaceElevated`, `border`)
- **20% Architectural Ink** (`ink`, `inkMuted`)
- **≤ 10% Brand Accent** (`accent`, `accentHover`, `accentSubtle`)

### Mandatory Contrast Rules (WCAG 2.1 AA)
- **Normal text:** minimum `4.5:1` contrast ratio.
- **Large text (`>= 24px` or `>= 18.66px` bold) & UI controls:** minimum `3.0:1`.
- All six core semantic pairs (`ink`/`canvas`, `ink`/`surface`, `inkMuted`/`canvas`, `accent`/`canvas`, `surfaceElevated`/`accent`, `darkInk`/`darkCanvas`) are verified deterministically by `npm run check:harness`.

---

## 3. Typography Pairing & Scale

| Role | Token Path | Font Stack | Weight (`typography.weights.*`) | Typical Sizes (`typography.fontSizes.*`) |
| --- | --- | --- | --- | --- |
| **Display** | `typography.fontFamilies.display` | `"Instrument Serif", Georgia, serif` | `regular` (`400`) | `2xl` (`30px`) – `4xl` (`56px`) |
| **Body / UI** | `typography.fontFamilies.body` | `"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif` | `regular` (`400`), `medium` (`500`), `semibold` (`600`) | `sm` (`14px`) – `xl` (`22px`) |
| **Technical** | `typography.fontFamilies.mono` | `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace` | `regular` (`400`), `medium` (`500`) | `xs` (`12px`) – `sm` (`14px`) |

### Typographic Rules
- Use **sentence case** for headings, navigation, and button labels.
- Reserve uppercase strictly for small mono eyebrows or spec labels (`xs` `12px`, `typography.letterSpacing.wide`).
- Keep body measure between **58 and 72 characters** (`max-width: 65ch`).
- Display serif headings use `weights.regular` (`400`), `lineHeights.tight` (`1.12`), and `letterSpacing.tight` (`-0.025em`).

---

## 4. Layout & Spatial Grid

- **Base unit:** `4px` (`spacing.1`). Use only values from `spacing` in `tokens.json` (`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`).
- **Max content width:** `1200px` centered with `spacing.6` (`24px`) mobile / `spacing.12` (`48px`) desktop horizontal gutters.
- **Section rhythm:** `spacing.16` (`64px`) to `spacing.24` (`96px`) between major sections.
- **Dividers:** Prefer `1px solid colors.semantic.border` hairlines over drop shadows.

---

## 5. Component Patterns

### Buttons
- **Primary:** Background `colors.semantic.accent` (`#B84723`), text `colors.semantic.surfaceElevated` (`#FFFFFF`), radius `radii.sm` (`4px`), padding `spacing.3` `spacing.5` (`12px 20px`), font `typography.fontFamilies.body` `weights.medium` (`500`) `fontSizes.sm` (`14px`). Hover shifts to `colors.semantic.accentHover` (`#963718`).
- **Secondary:** Background `transparent`, `1px solid colors.semantic.border`, text `colors.semantic.ink`, radius `radii.sm` (`4px`). Hover shifts background to `colors.semantic.surface`.
- **Focus state:** Mandatory `2px solid colors.semantic.accent` with `2px` offset (`outline-offset: 2px`) on `:focus-visible`.

### Cards & Surfaces
- Default card: Background `colors.semantic.surface` (`#EDE9E0`) or `colors.semantic.surfaceElevated` (`#FFFFFF`) with `1px solid colors.semantic.border` (`#D8D3C8`), radius `radii.md` (`8px`), padding `spacing.6` (`24px`).
- Avoid heavy shadows; default to `shadows.none`, using `shadows.sm` or `shadows.md` only for popovers/dialogs.

### Form Inputs
- Background `colors.semantic.surfaceElevated`, border `1px solid colors.semantic.border`, text `colors.semantic.ink`, placeholder `colors.semantic.inkMuted`, radius `radii.sm` (`4px`), minimum height `44px`.

### Spec Badges & Tags
- Background `colors.semantic.accentSubtle` with `colors.semantic.accent` text, or `colors.semantic.surface` with `colors.semantic.inkMuted` text; radius `radii.sm` (`4px`), `typography.fontFamilies.mono` `fontSizes.xs` (`12px`).

---

## 6. Logo Usage & Imagery

- Store official vector logos and marks in `brand/assets/logos/` (SVG preferred for web).
- **Clear space:** Maintain unobstructed padding around the Vela Studio wordmark equal to at least the cap-height of the letter `V`.
- **Color versions:** Use `colors.neutral.obsidian` (`#161614`) on light surfaces and `colors.neutral.chalk` (`#F5F3EE`) on dark surfaces. Never apply drop shadows, gradients, or outlines to the wordmark.
- **Photography direction:** Natural daylight, architectural shadows, tactile close-ups of oak grain, anodized aluminum, and wool felt.

---

## 7. Accessibility & Anti-Patterns

### Accessibility
- Respect `@media (prefers-reduced-motion: reduce)` by disabling non-essential transitions.
- Every interactive control requires keyboard accessibility, semantic HTML, and a visible `:focus-visible` outline.

### Explicit Anti-Patterns
Never introduce:
- Unapproved `#HEX` colors outside `brand/tokens/tokens.json`.
- Raw Tailwind arbitrary hex utilities (e.g., `bg-[#B84723]`) instead of semantic CSS variables or theme tokens.
- Neon, iridescent, or purple-blue generic gradients.
- Off-brand fonts listed in `governance.forbiddenFonts` (`Inter`, `Roboto`, `Arial`, `Comic Sans MS`, etc.).
- Oversized bubbly radii (`20px`+ cards) or heavy glowing drop shadows.
