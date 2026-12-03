# CLAUDE.md — Brand Harness Constitution

This repository runs **`claude-brand-harness`**, an executable brand system for Claude Code that turns static brand guidelines into W3C design tokens, modular Agent Skills, automatic `PostToolUse` hooks, and deterministic Node.js validation.

> **Example Brand Active:** `/brand` currently ships with **Vela Studio** (a fictional industrial design studio) so the harness works immediately out of the box. To switch to your own brand, run the `brand-architect` skill or replace the files in `/brand` and run `npm run check:harness`.

---

## Global Rules (Non-Negotiable)

1. **Never invent HEX colors, fonts, or design values:** Every color, font family, spacing step, and radius MUST come from `brand/tokens/tokens.json`. Never hardcode off-brand `#HEX` values or fonts listed in `governance.forbiddenFonts`.
2. **Never invent commercial, legal, or factual promises:** Every product spec, metric, warranty, certification, price, or claim MUST be grounded in `brand/context/facts.md`. Respect all Legal & Commercial Boundaries.
3. **Never use blocklisted clichés:** Every term under `## Blocklist` in `brand/context/voice-and-tone.md` is strictly forbidden in generated copy and UI.
4. **Read `/brand` before writing:** Always read `brand/tokens/tokens.json` and `brand/DESIGN.md` before writing UI/CSS/React, and `brand/context/*.md` before writing copy.
5. **Always validate outputs:** After generating or editing any UI, code, or copy file, ALWAYS run:
   ```bash
   npm run validate
   ```
   (or target a specific file with `node validators/check-brand.mjs <file-path>`). Do not finish while validation fails.

---

## Source of Truth Hierarchy

Resolve conflicts strictly in this order:
1. `brand/tokens/tokens.json` — Canonical W3C Design Tokens (`colors`, `typography`, `spacing`, `radii`) and governance metadata.
2. `brand/DESIGN.md` — Visual hierarchy, contrast rules, logo usage, component patterns, and anti-patterns.
3. `brand/context/facts.md` — Verifiable brand facts and legal/commercial boundaries.
4. `brand/context/voice-and-tone.md` — Voice attributes, channel tone matrix, `## Blocklist`, and On-Brand vs. Off-Brand examples.
5. `brand/context/brand-context.md` — Mission, ICP, value proposition, and positioning.

---

## Skill Routing Map (`.claude/skills/`)

Load the matching skill automatically based on the user's request:

| When the user asks to... | Load Skill | Key References |
| --- | --- | --- |
| Replace Vela Studio, onboard a new brand, or ingest a brand PDF/site | `brand-architect` | Entire `/brand/` directory + `npm run check:harness` |
| Generate or style HTML, CSS, Tailwind, React, or SVG UI | `on-brand-ui` | `brand/tokens/tokens.json`, `brand/DESIGN.md` |
| Write or edit landing pages, microcopy, docs, emails, or announcements | `on-brand-copy` | `brand/context/voice-and-tone.md`, `facts.md`, `brand-context.md` |
| Audit a file, PR, component, or draft for brand compliance | `brand-guardian` | `node validators/check-brand.mjs` + full `/brand/` |

---

## Automated Validation & Hooks

- **`PostToolUse` Hook (`.claude/settings.json`):** Automatically runs `node validators/check-brand.mjs --hook` after `Write`, `Edit`, or `MultiEdit`. Any off-brand HEX color, blocklisted term, or forbidden font exits with code `2` and feeds exact remediation feedback back to Claude for immediate self-correction.
- **CLI Scripts (`package.json`):**
  - `npm run validate` — Run deterministic brand validation across project files.
  - `npm run validate:strict` — Fail on both errors and warnings (ideal for CI).
  - `npm run check:harness` — Verify harness files, W3C token schema, `## Blocklist` parsing, `SKILL.md` frontmatter, and WCAG AA contrast ratios.
