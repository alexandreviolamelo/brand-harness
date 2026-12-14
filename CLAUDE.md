# CLAUDE.md — Claude Code adapter

The rules for this repository live in `AGENTS.md`, shared by every AI tool. Claude Code loads them through the import below.

@AGENTS.md

## Claude Code specifics

- Skills are mirrored into `.claude/skills/` by `npm run sync`, so they also work as native Claude Code skills. Edit them in `skills/`, never in `.claude/skills/`.
- `.claude/settings.json` registers a `PostToolUse` hook that runs `node validators/check-brand.mjs --hook` after `Write`, `Edit`, or `MultiEdit`. A violation exits with code `2` and the feedback goes back to Claude for self-correction.
