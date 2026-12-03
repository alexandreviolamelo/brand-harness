---
name: brand-architect
description: Interview the user or ingest a brand PDF, website, or Figma token export to automatically populate the entire /brand directory (tokens.json, DESIGN.md, brand-context.md, voice-and-tone.md with Blocklist, and facts.md). Use when replacing the Vela Studio example brand or initializing a brand harness.
---

# Brand Architect

Transform static or fragmented brand materials into an executable Brand Harness inside `/brand`.

## Input

Accepts one or more of the following from the user:
- A brand manual (PDF, Notion export, Markdown, or slides).
- A live website URL or existing CSS/Tailwind/Figma token JSON.
- Direct answers to a structured discovery interview.

Always inspect the current `/brand` schema first:
1. `brand/tokens/tokens.json`
2. `brand/DESIGN.md`
3. `brand/context/brand-context.md`, `brand/context/voice-and-tone.md`, `brand/context/facts.md`

## Process

1. **Discover & Interview:** Extract existing visual, verbal, and factual details from any provided source material. Ask concise, grouped follow-up questions for missing fundamentals:
   - **Identity & ICP:** Canonical brand name, disallowed spelling variants, mission, ICP, value proposition, positioning.
   - **Design Tokens:** Brand, neutral, and semantic `#HEX` colors; display/body/mono font families; font sizes, weights, spacing, and radii; forbidden fonts.
   - **Voice & Blocklist:** Voice attributes, channel tone rules, banned clichés for `## Blocklist`, and On-Brand vs. Off-Brand examples.
   - **Verified Facts & Legal Limits:** Concrete product specs, founding facts, warranties, and prohibited claims.
2. **Populate `brand/tokens/tokens.json`:** Write valid W3C Design Tokens (`$value`, `$type`) with `colors` (`brand`, `neutral`, `semantic`), `typography` (`fontFamilies`, `fontSizes`, `weights`), `spacing`, `radii`, and `governance` (including `contrastPairs`). Set `$metadata.mode` to `"production"`.
3. **Populate Brand Docs:** Rewrite `brand/DESIGN.md`, `brand/context/brand-context.md`, `brand/context/voice-and-tone.md` (with a machine-parseable `## Blocklist` bullet list and On-Brand vs. Off-Brand table), and `brand/context/facts.md` (removing the Vela Studio example notice).
4. **Asset Guidance:** Instruct the user where to place official SVG/PNG logos inside `brand/assets/logos/`.
5. **Verify Harness Integrity:** Run `npm run check:harness` (`node validators/check-brand.mjs --self-check`) and fix any schema, blocklist, or WCAG AA contrast failure before finishing.

## Output

- Complete, synchronized `/brand` directory tailored to the user's brand.
- Passing `npm run check:harness` output confirming valid W3C tokens, parsed `## Blocklist`, valid `SKILL.md` frontmatter, and WCAG AA contrast compliance.
- A brief summary listing any optional assets still pending (such as SVG logos in `brand/assets/logos/`).

## Refusal Criteria

- **Never fabricate brand identity:** Refuse to invent company facts, legal guarantees, pricing, certifications, or primary brand HEX colors without user confirmation or source material.
- **Never weaken accessibility gates:** Refuse to lower WCAG AA `minRatio` below `4.5:1` for normal text pairs; refine the foreground/background token values instead.
- **Never skip verification:** Do not declare onboarding complete while `npm run check:harness` exits non-zero.
