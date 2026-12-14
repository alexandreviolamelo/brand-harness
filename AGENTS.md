# AGENTS.md — Brand Harness Constitution

This repository runs **`brand-harness`**, a model-agnostic, executable brand system. It turns static brand guidelines into W3C design tokens, plain-Markdown skills, and a deterministic, zero-dependency Node.js validator that works the same no matter which AI (or human) wrote the file.

These rules apply to **every** AI coding agent or assistant working in this repository: OpenAI Codex, ChatGPT, GitHub Copilot, Cursor, Gemini CLI, Windsurf, Claude Code, Aider, or any other tool.

> **Example Brand Active:** `/brand` currently ships with **Vela Studio** (a fictional industrial design studio) so the harness works immediately out of the box. To switch to your own brand, follow `skills/brand-architect/SKILL.md` or replace the files in `/brand` and run `npm run check:harness`.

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

## Skill Routing Map (`skills/`)

Skills are plain Markdown files (`skills/<name>/SKILL.md`, with `name` and `description` frontmatter). Any agent can use them: when a request matches a row below, **read the matching `SKILL.md` first and follow its Input → Process → Output → Refusal Criteria**.

| When the user asks to... | Read Skill | Key References |
| --- | --- | --- |
| Replace Vela Studio, onboard a new brand, or ingest a brand PDF/site | `skills/brand-architect/SKILL.md` | Entire `/brand/` directory + `npm run check:harness` |
| Generate or style HTML, CSS, Tailwind, React, or SVG UI | `skills/on-brand-ui/SKILL.md` | `brand/tokens/tokens.json`, `brand/DESIGN.md` |
| Write or edit landing pages, microcopy, docs, emails, or announcements | `skills/on-brand-copy/SKILL.md` | `brand/context/voice-and-tone.md`, `facts.md`, `brand-context.md` |
| Audit a file, PR, component, or draft for brand compliance | `skills/brand-guardian/SKILL.md` | `node validators/check-brand.mjs` + full `/brand/` |

---

## Validation (Same Gate for Every AI)

The validator is deterministic: identical input always produces identical results, regardless of which model generated the content.

| Command | What it does |
| --- | --- |
| `npm run validate` | Validate project files (exit `1` on errors). |
| `npm run validate:strict` | Fail on errors **and** warnings (used in CI). |
| `node validators/check-brand.mjs <path>` | Validate one file or directory. |
| `node validators/check-brand.mjs --stdin --as html` | Validate text piped or pasted from any chat AI (`--as` accepts `html`, `css`, `md`, `tsx`, …). |
| `npm run validate:staged` | Validate only staged files (used by the git pre-commit hook). |
| `node validators/check-brand.mjs --brand examples/<name>/brand <path>` | Validate against another brand (e.g. the real DivulgaBH case in `examples/divulgabh`). |
| `npm run check:harness` | Verify harness files, W3C token schema, `## Blocklist` parsing, `SKILL.md` frontmatter, WCAG AA contrast, and that generated adapters are in sync. |

**If you cannot run shell commands** (for example, a web chat assistant), apply the rules above manually, list every `#HEX` color and font family you used, confirm each one exists in `brand/tokens/tokens.json`, and tell the user to run `npm run validate` (or `--stdin`) on your output.

---

## Editing These Instructions

`AGENTS.md` and `skills/` are the **only** sources to edit. Tool-specific files (`GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/brand-harness.mdc`, `.windsurfrules`, `.claude/skills/`, `exports/brand-prompt.md`) are generated by:

```bash
npm run sync
```

`npm run check:harness` fails if any generated file is out of date.
