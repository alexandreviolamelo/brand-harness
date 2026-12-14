# Vela Studio — Voice & Tone Guidelines

> **Example Brand Notice:** **Vela Studio** is a fictional example brand included so `brand-harness` works immediately out of the box. Replace this file with your own brand voice guidelines manually or via the `brand-architect` skill (`skills/brand-architect/SKILL.md`) with any AI assistant.

---

## 1. Voice Attributes

Vela Studio's voice remains consistent across every touchpoint:

1. **Calm & Observant:** Speak with the unhurried clarity of an architect walking someone through a well-lit room.
2. **Technically Grounded:** Prefer concrete materials, measurements, and mechanisms over vague adjectives.
3. **Quietly Confident:** Let craft and verifiable facts earn trust. Never shout, beg for clicks, or overpromise.
4. **Concise Over Ornate:** Cut filler words. Short, well-paced sentences respect the reader's attention.

---

## 2. Tone Spectrum by Channel

| Channel | Tone Calibration | Guidance |
| --- | --- | --- |
| **Website Hero & Campaigns** | Editorial, poised, warm | Lead with tangible outcomes (quiet, light, proportion). Keep headlines under 10 words. |
| **Product UI & Microcopy** | Direct, neutral, helpful | Action-oriented labels ("Save configuration", "Download spec sheet"). Never cute or apologetic. |
| **Technical Specs & Docs** | Precise, structured, factual | Use exact units (`mm`, `kg`, `K`, `CRI`). Group details into scannable tables. |
| **Customer Support** | Empathetic, transparent, practical | Acknowledge the issue plainly, state exact next steps and realistic timelines. |
| **Release Notes & Studio Journal** | Thoughtful, behind-the-scenes | Share *why* a material or detail changed rather than hype announcements. |

---

## Blocklist

The following clichés and off-brand buzzwords are strictly forbidden. This section is parsed dynamically by `validators/check-brand.mjs`:

- synergy
- revolutionary
- game-changer
- game-changing
- best-in-class
- disruptive
- cutting-edge
- world-class
- leverage
- seamless
- unlock the power of
- delve into
- elevate your

---

## 3. Formatting & Punctuation Rules

- **Canonical brand name:** Always write **`Vela Studio`** (Title Case, two words, space-separated). Never `VELA STUDIO`, `VelaStudio`, `vela studio`, or `Vela-Studio` in prose or UI copy.
- **Capitalization:** Use **sentence case** for headings, navigation items, and button labels.
- **Punctuation:** Use the Oxford comma. Avoid exclamation marks in product UI and never stack punctuation (`!!`, `?!`).
- **Numbers & units:** Use numerals for measurements, dimensions, and counts (`1400 mm`, `10-year warranty`, `3000K`).

---

## 4. On-Brand vs. Off-Brand Examples

| Context | Off-Brand | On-Brand | Why It Works |
| --- | --- | --- | --- |
| **Hero Headline** | Elevate your workspace with our revolutionary, game-changing smart desk! | Quiet tools for focused work. | Removes hype clichés; leads with calm, tangible value. |
| **Product Description** | Our world-class, cutting-edge Sera Task Lamp leverages seamless synergy to unlock the power of productivity. | The Sera Task Lamp pairs a counterbalanced anodized-aluminum arm with 3000K high-CRI optics and a machined rotary dimmer. | Replaces empty superlatives with verified materials and optical specs from `facts.md`. |
| **UI Error State** | Oops! Something went wrong!! Please try again later :( | We could not save your configuration. Check your connection and try again. | Calm, direct, and actionable without cutesy phrasing. |
| **Sustainability Note** | 100% eco-friendly, net-zero furniture for a better tomorrow! | Built with FSC-certified European oak, minimum 75% recycled aluminum, and replaceable parts stocked for 10 years. | Grounded in verifiable facts; avoids prohibited unverified claims. |
