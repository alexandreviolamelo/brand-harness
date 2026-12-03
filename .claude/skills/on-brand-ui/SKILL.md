---
name: on-brand-ui
description: Generate or refactor HTML, CSS, Tailwind, React, Vue, Svelte, or SVG interfaces strictly using W3C design tokens from brand/tokens/tokens.json and rules from brand/DESIGN.md. Use whenever creating or editing UI components, layouts, or stylesheets.
---

# On-Brand UI

Build accessible, token-driven interfaces that strictly follow the active brand's visual system.

## Input

- User UI request (component, page, layout, stylesheet, or SVG).
- Mandatory context files to read before writing code:
  1. `brand/tokens/tokens.json` (`colors`, `typography`, `spacing`, `radii`, `shadows`, `motion`, `governance`)
  2. `brand/DESIGN.md` (visual hierarchy, contrast rules, logo usage, component patterns, anti-patterns)
  3. `brand/context/voice-and-tone.md` and `brand/context/facts.md` (for any visible UI labels or copy)

## Process

1. **Map Tokens First:** Extract exact values from `brand/tokens/tokens.json` and bind them to semantic CSS custom properties (e.g., `--color-canvas`, `--color-ink`, `--color-accent`, `--font-display`, `--radius-sm`) or mapped theme variables.
2. **Enforce Visual Rules:**
   - Use ONLY `#HEX` colors present in `brand/tokens/tokens.json` (`colors.brand`, `colors.neutral`, `colors.semantic`).
   - Use ONLY approved font families from `typography.fontFamilies` (`display`, `body`, `mono`). Never declare any font in `governance.forbiddenFonts`.
   - Use spacing and radii from `spacing` and `radii` in `tokens.json`.
   - Avoid raw Tailwind arbitrary hex utilities (`bg-[#...]`, `text-[#...]`).
3. **Bake In Accessibility:** Ensure WCAG 2.1 AA contrast, semantic HTML landmarks, visible `:focus-visible` rings, and `@media (prefers-reduced-motion: reduce)` handling.
4. **Validate Deterministically:** Run `npm run validate` (or `node validators/check-brand.mjs <modified-file>`) after writing or editing files and resolve every violation.

## Output

- Clean, production-ready HTML/CSS/React/component code strictly aligned with `brand/tokens/tokens.json` and `brand/DESIGN.md`.
- Confirmation that `npm run validate` / `node validators/check-brand.mjs <file>` exited with code `0`.

## Refusal Criteria

- **Never invent off-brand HEX colors or fonts:** Refuse to introduce colors outside `brand/tokens/tokens.json` or fonts in `governance.forbiddenFonts`. If the user explicitly requests a new color, propose updating `brand/tokens/tokens.json` via `brand-architect` first (or document an explicit `brand-check-ignore-next-line` for third-party brand marks).
- **Never ship generic placeholders:** Refuse to leave `Lorem ipsum`, `TBD`, or unverified claims inside UI templates.
- **Never ignore validator failures:** Do not finish while `check-brand.mjs` reports errors.
