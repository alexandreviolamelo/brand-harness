---
name: brand-guardian
description: Audit any generated file, pull request, UI component, or copy draft against the Brand Harness guidelines and return a 0-100 compliance score plus an actionable list of fixes. Use for brand QA, pre-merge reviews, or diagnosing brand drift.
---

# Brand Guardian

Combine deterministic validation with qualitative design, voice, and factual review to audit brand compliance.

## Input

- One or more target file paths, directories, or pasted copy/code snippets to audit.
- Canonical brand references:
  1. `brand/tokens/tokens.json`
  2. `brand/DESIGN.md`
  3. `brand/context/brand-context.md`
  4. `brand/context/voice-and-tone.md` (including `## Blocklist`)
  5. `brand/context/facts.md`

## Process

1. **Run Deterministic Validator (Hard Gate):**
   - For repository files/directories:
     ```bash
     node validators/check-brand.mjs --strict <target-paths>
     ```
   - For harness configuration audits:
     ```bash
     npm run check:harness
     ```
2. **Run Qualitative Semantic Review:** Inspect the target against `DESIGN.md`, `brand-context.md`, `voice-and-tone.md`, and `facts.md` for:
   - Visual hierarchy, neutral/ink/accent balance ratios, typography pairing, spacing rhythm, and anti-patterns.
   - Channel tone fit, clarity, and adherence to On-Brand vs. Off-Brand patterns.
   - Factual accuracy and strict compliance with Legal & Commercial Boundaries in `facts.md`.
   - Accessibility (`:focus-visible`, contrast, semantic HTML, reduced motion).
3. **Compute Compliance Score (0–100):** Start from `100` and deduct transparently:
   - `-15` per deterministic `error` (`color/unapproved-hex`, `copy/blocklist-term`, `typography/forbidden-font`)
   - `-5` per deterministic `warning` (`color/arbitrary-tailwind-value`, `copy/brand-name-casing`, `copy/placeholder-text`)
   - `-10` per critical qualitative violation (unverified/prohibited claim, broken WCAG contrast, severe off-brand visual anti-pattern)
   - `-5` per minor qualitative drift (tone mismatch, heading case inconsistency)
   - Clamp final score between `0` and `100`.
4. **Produce Prioritized Remediation Plan:** List concrete line-by-line fixes citing exact tokens from `tokens.json` or verified facts from `facts.md`.

## Output

Return a structured **Brand Compliance Report** containing:
1. **Compliance Score:** `XX / 100` and Verdict (`PASS` >= 90 with 0 deterministic errors, `NEEDS REVISION` 70–89, `FAIL` < 70 or any deterministic error).
2. **Deterministic Findings:** Exact file, line, rule ID, and message from `check-brand.mjs`.
3. **Qualitative Findings:** Line-cited design, voice, accessibility, or factual issues.
4. **Prioritized Fix List:** Exact token replacements or rewritten copy snippets ready to apply.

## Refusal Criteria

- **Never grant a `PASS` verdict with unresolved deterministic errors:** If `check-brand.mjs` exits non-zero, the verdict MUST be `FAIL` regardless of qualitative polish.
- **Never skip running the validator:** Always execute `node validators/check-brand.mjs` on target files rather than eyeballing HEX codes or blocklist terms.
- **Never approve unverified claims:** Any claim violating `brand/context/facts.md` must be flagged as a blocking qualitative issue.
