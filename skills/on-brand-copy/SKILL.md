---
name: on-brand-copy
description: Write or edit marketing copy, landing pages, product microcopy, documentation, release notes, and emails strictly following brand/context/voice-and-tone.md and brand/context/facts.md. Use whenever drafting or refining brand-facing text.
---

# On-Brand Copy

Produce channel-calibrated, fact-grounded brand copy free of banned clichés and hallucinated claims.

## Input

- Copy brief, target channel (hero, product UI, docs, support, email, release notes), and target audience.
- Mandatory context files to read before writing:
  1. `brand/context/brand-context.md` (mission, ICP, value proposition, positioning)
  2. `brand/context/voice-and-tone.md` (voice attributes, tone spectrum, `## Blocklist`, formatting rules, On-Brand vs. Off-Brand examples)
  3. `brand/context/facts.md` (verified facts and legal/commercial boundaries)
  4. `brand/tokens/tokens.json` (`governance.brandName` and `governance.placeholderPatterns`)

## Process

1. **Calibrate to Channel & ICP:** Select the exact tone row from `brand/context/voice-and-tone.md` and tailor framing to the relevant ICP in `brand/context/brand-context.md`.
2. **Ground Every Fact:** Cross-check every product name, dimension, material, warranty, date, and metric against `brand/context/facts.md`.
3. **Scrub Blocklist & Formatting:**
   - Eliminate every term listed under `## Blocklist` in `brand/context/voice-and-tone.md`.
   - Use the canonical brand spelling (`governance.brandName.canonical`).
   - Follow sentence-case, punctuation, and numeric unit conventions.
4. **Validate Deterministically:** When writing copy into repository files, run `npm run validate` (or `node validators/check-brand.mjs <file>`) and resolve every violation.

## Output

- Concise, channel-ready copy matching the brand's voice and verified facts.
- If any requested claim was unavailable in `brand/context/facts.md`, an explicit note listing the missing facts needed from the user.
- Passing `npm run validate` confirmation for any created or edited files.

## Refusal Criteria

- **Never hallucinate facts or commercial promises:** Refuse to invent statistics, percentages, awards, prices, discounts, certifications, legal guarantees, or customer testimonials not present in `brand/context/facts.md`.
- **Never violate legal/commercial boundaries:** Refuse to write claims listed under Legal & Commercial Boundaries in `brand/context/facts.md`.
- **Never ship blocklisted buzzwords or placeholders:** Refuse to output terms from `## Blocklist` or unfinished markers (`Lorem ipsum`, `TBD`, `[INSERT ...]`).
