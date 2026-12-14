#!/usr/bin/env node
/**
 * brand-harness — Zero-dependency, model-agnostic deterministic brand validator.
 * Works the same no matter which AI (or human) produced the content.
 *
 * Dynamically reads:
 *   1. Approved HEX palette & governance rules from brand/tokens/tokens.json
 *   2. Forbidden copy terms from the `## Blocklist` section of brand/context/voice-and-tone.md
 *
 * Modes:
 *   node validators/check-brand.mjs [paths...]   Validate target file(s) or project workspace
 *   node validators/check-brand.mjs --self-check Verify harness integrity, schemas, blocklist, skills, WCAG contrast & adapter sync
 *   node validators/check-brand.mjs --stdin [--as html]  Validate text piped/pasted from any chat AI
 *   node validators/check-brand.mjs --staged     Validate staged git files (pre-commit hook)
 *   node validators/check-brand.mjs --hook       Agent hook mode, Claude Code PostToolUse-compatible
 *                                                (reads {"tool_input":{"file_path"}} JSON from stdin, exits 2 on violations)
 *
 * Flags:
 *   --strict   Treat warnings as errors (non-zero exit code)
 *   --json     Emit machine-readable JSON output
 *   --help     Show usage help
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
// The active brand folder. Default: brand/. Override with --brand <dir> to validate
// against another brand (e.g. examples/divulgabh/brand) with the same harness.
let BRAND_DIR = path.join(REPO_ROOT, 'brand');
let TOKENS_PATH = path.join(BRAND_DIR, 'tokens', 'tokens.json');
let VOICE_PATH = path.join(BRAND_DIR, 'context', 'voice-and-tone.md');

function relBrand(sub) {
  return path.relative(REPO_ROOT, path.join(BRAND_DIR, sub)).split(path.sep).join('/');
}

function setBrandDir(dir) {
  BRAND_DIR = path.resolve(dir);
  TOKENS_PATH = path.join(BRAND_DIR, 'tokens', 'tokens.json');
  VOICE_PATH = path.join(BRAND_DIR, 'context', 'voice-and-tone.md');
}

const BRAND_REQUIRED_FILES = [
  'DESIGN.md',
  'tokens/tokens.json',
  'context/brand-context.md',
  'context/voice-and-tone.md',
  'context/facts.md',
];

const STYLE_UI_EXTENSIONS = new Set([
  '.css',
  '.scss',
  '.sass',
  '.less',
  '.html',
  '.htm',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
  '.svg',
  '.js',
  '.ts',
  '.mjs',
]);

const COPY_MARKUP_EXTENSIONS = new Set([
  '.md',
  '.mdx',
  '.txt',
  '.html',
  '.htm',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
]);

const ALWAYS_SKIP_DIRS = new Set(['.git', 'node_modules']);

const DEFAULT_SKIP_DIRS = new Set([
  '.git',
  'node_modules',
  'brand',
  'skills',
  'scripts',
  'exports',
  'examples',
  'docs',
  '.claude',
  '.cursor',
  '.github',
  '.githooks',
  'validators',
  'dist',
  'build',
  'coverage',
]);

const ROOT_HARNESS_FILES = new Set([
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  'README.md',
  'LICENSE',
  'package.json',
  'package-lock.json',
  '.gitignore',
]);

const REQUIRED_HARNESS_FILES = [
  'AGENTS.md',
  'README.md',
  'LICENSE',
  'package.json',
  'scripts/sync-adapters.mjs',
  'skills/brand-architect/SKILL.md',
  'skills/on-brand-ui/SKILL.md',
  'skills/on-brand-copy/SKILL.md',
  'skills/brand-guardian/SKILL.md',
];

function listSkillFiles() {
  const skillsDir = path.join(REPO_ROOT, 'skills');
  if (!fs.existsSync(skillsDir)) return [];
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => `skills/${d.name}/SKILL.md`)
    .sort();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeHex6(rawHex) {
  const clean = rawHex.replace(/^#/, '').toUpperCase();
  if (clean.length === 3) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`;
  }
  if (clean.length === 6) {
    return `#${clean}`;
  }
  if (clean.length === 8) {
    return `#${clean.slice(0, 6)}`;
  }
  return null;
}

function isValidHexColor(value) {
  return typeof value === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value.trim());
}

function hexToRgb(hex6) {
  const clean = hex6.replace(/^#/, '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function relativeLuminance(hex6) {
  const { r, g, b } = hexToRgb(hex6);
  const toLinear = (channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Recursively collects all color tokens ($value) under tokens.colors.
 * Returns Map<"#RRGGBB", string[]> where values are token paths (preferring semantic).
 */
function collectApprovedColors(colorSection, prefix = 'colors', map = new Map()) {
  if (!colorSection || typeof colorSection !== 'object') {
    return map;
  }

  for (const [key, val] of Object.entries(colorSection)) {
    if (key.startsWith('$')) continue;
    const currentPath = `${prefix}.${key}`;
    if (val && typeof val === 'object') {
      if (typeof val.$value === 'string' && isValidHexColor(val.$value)) {
        const hex6 = normalizeHex6(val.$value);
        if (hex6) {
          const existing = map.get(hex6) || [];
          existing.push(currentPath);
          map.set(hex6, existing);
        }
      } else {
        collectApprovedColors(val, currentPath, map);
      }
    }
  }

  return map;
}

function findNearestBrandColor(hex6, approvedColors) {
  const target = hexToRgb(hex6);
  let bestHex = null;
  let bestToken = null;
  let bestDist = Infinity;

  for (const [candidateHex, tokenPaths] of approvedColors.entries()) {
    const c = hexToRgb(candidateHex);
    const dist = Math.sqrt(
      Math.pow(target.r - c.r, 2) +
      Math.pow(target.g - c.g, 2) +
      Math.pow(target.b - c.b, 2)
    );
    if (dist < bestDist) {
      bestDist = dist;
      bestHex = candidateHex;
      bestToken =
        tokenPaths.find((t) => t.startsWith('colors.semantic.')) || tokenPaths[0];
    }
  }

  if (!bestHex) return null;
  return { hex: bestHex, token: bestToken };
}

function loadTokens() {
  if (!fs.existsSync(TOKENS_PATH)) {
    throw new Error(`Brand tokens file not found at ${TOKENS_PATH}`);
  }
  const raw = fs.readFileSync(TOKENS_PATH, 'utf8');
  return JSON.parse(raw);
}

/**
 * Dynamically parses forbidden terms from the `## Blocklist` section
 * of brand/context/voice-and-tone.md.
 */
function loadBlocklist() {
  if (!fs.existsSync(VOICE_PATH)) {
    throw new Error(`Voice & tone guidelines not found at ${VOICE_PATH}`);
  }
  const content = fs.readFileSync(VOICE_PATH, 'utf8');
  const lines = content.split(/\r?\n/);

  let inBlocklist = false;
  const terms = [];

  for (const line of lines) {
    if (/^##\s+Blocklist\b/i.test(line)) {
      inBlocklist = true;
      continue;
    }
    if (inBlocklist && /^##\s+/.test(line)) {
      break;
    }
    if (inBlocklist) {
      const match = line.match(/^\s*[-*]\s+(.+)$/);
      if (match) {
        const cleaned = match[1]
          .split(/\s+[—–-]\s+|\s*:\s+/)[0]
          .replace(/^`+|`+$/g, '')
          .trim();
        if (cleaned.length > 0) {
          terms.push(cleaned);
        }
      }
    }
  }

  return terms;
}

function isHarnessOrIgnoredPath(absolutePath) {
  const rel = path.relative(REPO_ROOT, absolutePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return false;
  }
  const parts = rel.split(path.sep);
  if (parts.length === 1 && ROOT_HARNESS_FILES.has(parts[0])) {
    return true;
  }
  return parts.some((part) => DEFAULT_SKIP_DIRS.has(part));
}

function isAuditableFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return STYLE_UI_EXTENSIONS.has(ext) || COPY_MARKUP_EXTENSIONS.has(ext);
}

function collectFiles(targets, explicitTargets) {
  const collected = [];

  const walk = (targetPath, isExplicitRoot) => {
    if (!fs.existsSync(targetPath)) return;
    const stat = fs.statSync(targetPath);

    if (stat.isFile()) {
      if (isAuditableFile(targetPath)) {
        collected.push(targetPath);
      }
      return;
    }

    if (stat.isDirectory()) {
      const entries = fs.readdirSync(targetPath, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(targetPath, entry.name);
        if (entry.isDirectory()) {
          if (ALWAYS_SKIP_DIRS.has(entry.name)) continue;
          if (!isExplicitRoot && DEFAULT_SKIP_DIRS.has(entry.name)) continue;
          walk(fullPath, isExplicitRoot);
        } else if (entry.isFile()) {
          if (!isExplicitRoot && isHarnessOrIgnoredPath(fullPath)) continue;
          if (isAuditableFile(fullPath)) {
            collected.push(fullPath);
          }
        }
      }
    }
  };

  for (const t of targets) {
    walk(path.resolve(t), explicitTargets);
  }

  return collected;
}

function isInsideUrlOrReference(line, matchIndex) {
  const before = line.slice(0, matchIndex);
  if (/(?:url\(\s*['"]?|href=\s*['"]|xlink:href=\s*['"]|id=\s*['"]|for=\s*['"])$/i.test(before)) {
    return true;
  }
  const tokenBefore = before.match(/[^\s"'`<>()]+$/)?.[0] || '';
  if (/^https?:\/\//i.test(tokenBefore) || tokenBefore.includes('://')) {
    return true;
  }
  return false;
}

function isInsideUrlOrPathSegment(line, startIndex, endIndex) {
  const prevChar = startIndex > 0 ? line[startIndex - 1] : '';
  const nextChar = endIndex < line.length ? line[endIndex] : '';
  if (/[/.@]/.test(prevChar) || /[/.@]/.test(nextChar)) {
    return true;
  }
  const left = line.slice(0, startIndex).match(/[^\s"'`<>()]*$/)?.[0] || '';
  const right = line.slice(endIndex).match(/^[^\s"'`<>()]*/)?.[0] || '';
  const surroundingToken = `${left}${line.slice(startIndex, endIndex)}${right}`;
  if (/https?:\/\//i.test(surroundingToken) || surroundingToken.includes('@')) {
    return true;
  }
  return false;
}

function validateFile(filePath, tokens, approvedColors, blocklistTerms) {
  const content = fs.readFileSync(filePath, 'utf8');
  const ext = path.extname(filePath).toLowerCase();
  return validateContent(content, filePath, ext, tokens, approvedColors, blocklistTerms);
}

function validateContent(content, filePath, ext, tokens, approvedColors, blocklistTerms) {
  const isStyleUi = STYLE_UI_EXTENSIONS.has(ext);
  const isCopyMarkup = COPY_MARKUP_EXTENSIONS.has(ext);
  const isMarkdown = ext === '.md' || ext === '.mdx';
  const governance = tokens.governance || {};

  const lines = content.split(/\r?\n/);
  const findings = [];

  let inFencedCodeBlock = false;
  let ignoreNextLine = false;

  const hexRegex = /(?<![a-zA-Z0-9_-])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F_-])/g;
  const tailwindArbitraryHexRegex =
    /(?:^|[\s"'`])(?:[a-z0-9-]+:)*(?:bg|text|border|fill|stroke|ring|outline|decoration|accent|caret|shadow|from|via|to)-\[#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\]/g;

  const forbiddenFonts = Array.isArray(governance.forbiddenFonts)
    ? governance.forbiddenFonts
    : [];
  const approvedFonts = Array.isArray(governance.approvedFonts)
    ? governance.approvedFonts.slice(0, 3)
    : [];
  const disallowedBrandVariants = Array.isArray(governance.brandName?.disallowedVariants)
    ? governance.brandName.disallowedVariants
    : [];
  const canonicalBrandName = governance.brandName?.canonical || tokens.$metadata?.brand || 'Brand';
  const placeholderPatterns = Array.isArray(governance.placeholderPatterns)
    ? governance.placeholderPatterns
    : [];

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const line = lines[i];

    // Track fenced code blocks in Markdown files
    if (isMarkdown && /^\s*(?:```|~~~)/.test(line)) {
      inFencedCodeBlock = !inFencedCodeBlock;
      ignoreNextLine = false;
      continue;
    }

    // Inline escape hatches
    if (line.includes('brand-check-ignore-next-line')) {
      ignoreNextLine = true;
      continue;
    }
    if (ignoreNextLine) {
      ignoreNextLine = false;
      continue;
    }
    if (line.includes('brand-check-ignore')) {
      continue;
    }

    // 1. Style & UI checks
    if (isStyleUi) {
      // 1a. Unapproved HEX colors (against brand/tokens/tokens.json)
      hexRegex.lastIndex = 0;
      let match;
      while ((match = hexRegex.exec(line)) !== null) {
        if (isInsideUrlOrReference(line, match.index)) continue;
        const rawHex = `#${match[1]}`;
        const hex6 = normalizeHex6(rawHex);
        if (hex6 && !approvedColors.has(hex6)) {
          const nearest = findNearestBrandColor(hex6, approvedColors);
          const suggestion = nearest
            ? `Use an approved token from ${relBrand('tokens/tokens.json')} (nearest: ${nearest.token} ${nearest.hex}).`
            : `Use an approved color token from ${relBrand('tokens/tokens.json')}.`;
          findings.push({
            file: filePath,
            line: lineNumber,
            rule: 'color/unapproved-hex',
            severity: 'error',
            message: `Unapproved HEX color "${rawHex}" is not in ${relBrand('tokens/tokens.json')}.`,
            suggestion,
          });
        }
      }

      // 1b. Raw Tailwind arbitrary hex utilities
      if (ext !== '.css' && ext !== '.scss' && ext !== '.sass' && ext !== '.less') {
        tailwindArbitraryHexRegex.lastIndex = 0;
        let twMatch;
        while ((twMatch = tailwindArbitraryHexRegex.exec(line)) !== null) {
          const fullUtility = twMatch[0].trim().replace(/^["'`]/, '');
          findings.push({
            file: filePath,
            line: lineNumber,
            rule: 'color/arbitrary-tailwind-value',
            severity: 'warning',
            message: `Raw Tailwind arbitrary color "${fullUtility}" bypasses semantic tokens.`,
            suggestion: `Map ${relBrand('tokens/tokens.json')} to CSS custom properties or Tailwind theme tokens instead.`,
          });
        }
      }

      // 1c. Forbidden font families
      if (forbiddenFonts.length > 0) {
        const fontDeclarations = [];
        const cssFontMatches = line.matchAll(/font-family\s*:\s*([^;\n}]+)/gi);
        for (const fm of cssFontMatches) fontDeclarations.push(fm[1]);

        const jsxFontMatches = line.matchAll(/fontFamily\s*:\s*['"`]([^'"`]+)['"`]/g);
        for (const fm of jsxFontMatches) fontDeclarations.push(fm[1]);

        const twFontMatches = line.matchAll(/font-\[([^\]]+)\]/g);
        for (const fm of twFontMatches) fontDeclarations.push(fm[1]);

        for (const decl of fontDeclarations) {
          for (const forbidden of forbiddenFonts) {
            const fontPattern = new RegExp(
              `(?:^|[\\s,'"\`])${escapeRegex(forbidden)}(?=$|[\\s,'"\`])`,
              'i'
            );
            if (fontPattern.test(decl)) {
              findings.push({
                file: filePath,
                line: lineNumber,
                rule: 'typography/forbidden-font',
                severity: 'error',
                message: `Forbidden off-brand font "${forbidden}" declared.`,
                suggestion: approvedFonts.length
                  ? `Use approved brand font tokens: ${approvedFonts.join(', ')}.`
                  : `Use an approved font family from ${relBrand('tokens/tokens.json')}.`,
              });
            }
          }
        }
      }
    }

    // 2. Copy & Markup checks (skip Markdown fenced code blocks)
    if (isCopyMarkup && !inFencedCodeBlock) {
      // 2a. Blocklist terms dynamically parsed from brand/context/voice-and-tone.md
      for (const term of blocklistTerms) {
        const phraseRegex = new RegExp(
          `(?<![a-zA-Z0-9-])${escapeRegex(term)}(?![a-zA-Z0-9-])`,
          'gi'
        );
        if (phraseRegex.test(line)) {
          findings.push({
            file: filePath,
            line: lineNumber,
            rule: 'copy/blocklist-term',
            severity: 'error',
            message: `Blocklisted term "${term}" detected (from ${relBrand('context/voice-and-tone.md')} ## Blocklist).`,
            suggestion: `Rewrite with concrete, grounded language per ${relBrand('context/voice-and-tone.md')}.`,
          });
        }
      }

      // 2b. Brand name casing / spelling
      for (const variant of disallowedBrandVariants) {
        const variantRegex = new RegExp(
          `(?<![a-zA-Z0-9_])${escapeRegex(variant)}(?![a-zA-Z0-9_])`,
          'g'
        );
        let vm;
        while ((vm = variantRegex.exec(line)) !== null) {
          if (isInsideUrlOrPathSegment(line, vm.index, vm.index + vm[0].length)) {
            continue;
          }
          findings.push({
            file: filePath,
            line: lineNumber,
            rule: 'copy/brand-name-casing',
            severity: 'warning',
            message: `Non-canonical brand name "${vm[0]}" found.`,
            suggestion: `Use the canonical spelling "${canonicalBrandName}".`,
          });
        }
      }

      // 2c. Unfinished placeholder markers
      for (const pattern of placeholderPatterns) {
        let placeholderRegex;
        if (/^lorem ipsum$/i.test(pattern)) {
          placeholderRegex = /\blorem\s+ipsum\b/i;
        } else if (pattern.startsWith('[')) {
          placeholderRegex = new RegExp(escapeRegex(pattern), 'g');
        } else {
          placeholderRegex = new RegExp(
            `(?<![a-zA-Z0-9_])${escapeRegex(pattern)}(?![a-zA-Z0-9_])`,
            'g'
          );
        }
        if (placeholderRegex.test(line)) {
          findings.push({
            file: filePath,
            line: lineNumber,
            rule: 'copy/placeholder-text',
            severity: 'warning',
            message: `Placeholder text "${pattern}" found.`,
            suggestion: 'Replace placeholder copy with verified content grounded in brand/context/facts.md.',
          });
        }
      }
    }
  }

  return findings;
}

async function runSelfCheck(jsonMode) {
  const checks = [];
  let passed = true;

  const record = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    if (!ok) passed = false;
  };

  // 1. Required harness files (and the active brand's files) exist and are non-empty
  const brandRel = path.relative(REPO_ROOT, BRAND_DIR) || '.';
  const requiredFiles = [
    ...REQUIRED_HARNESS_FILES,
    ...BRAND_REQUIRED_FILES.map((f) => path.join(brandRel, f)),
  ];
  for (const relPath of requiredFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    const exists = fs.existsSync(absPath);
    const nonEmpty = exists && fs.readFileSync(absPath, 'utf8').trim().length > 0;
    record(
      `file:${relPath}`,
      nonEmpty,
      nonEmpty ? 'present' : exists ? 'file is empty' : 'missing'
    );
  }

  // 2. Optional Claude Code adapter: validate .claude/settings.json only when present
  const settingsPath = path.join(REPO_ROOT, '.claude', 'settings.json');
  if (fs.existsSync(settingsPath)) try {
    const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    const hasPostToolUse = Array.isArray(settings?.hooks?.PostToolUse) && settings.hooks.PostToolUse.length > 0;
    record(
      'json:.claude/settings.json',
      hasPostToolUse,
      hasPostToolUse ? 'valid JSON with PostToolUse hook' : 'missing hooks.PostToolUse'
    );
  } catch (err) {
    record('json:.claude/settings.json', false, `invalid JSON: ${err.message}`);
  }

  // 3. Validate SKILL.md YAML frontmatter
  for (const relPath of listSkillFiles()) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      record(`skill:${relPath}`, false, 'skill folder without SKILL.md');
      continue;
    }
    const text = fs.readFileSync(absPath, 'utf8');
    const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const fm = fmMatch ? fmMatch[1] : '';
    const hasName = /^name:\s*\S+/m.test(fm);
    const hasDesc = /^description:\s*\S+/m.test(fm);
    record(
      `skill:${relPath}`,
      hasName && hasDesc,
      hasName && hasDesc ? 'valid YAML frontmatter (name + description)' : 'missing frontmatter name or description'
    );
  }

  // 4. Validate voice-and-tone.md ## Blocklist parsing
  try {
    const blocklist = loadBlocklist();
    record(
      'voice:blocklist',
      blocklist.length > 0,
      blocklist.length > 0
        ? `${blocklist.length} blocklist term(s) parsed from ${relBrand('context/voice-and-tone.md')}`
        : 'no terms found under ## Blocklist'
    );
  } catch (err) {
    record('voice:blocklist', false, err.message);
  }

  // 5. Validate brand/tokens/tokens.json W3C structure & hex colors
  let tokens = null;
  try {
    tokens = loadTokens();
    const requiredSections = ['colors', 'typography', 'spacing', 'radii', 'governance'];
    const missingSections = requiredSections.filter((s) => !tokens[s]);
    const missingColorGroups = ['brand', 'neutral', 'semantic'].filter((g) => !tokens.colors?.[g]);
    const missingTypeGroups = ['fontFamilies', 'fontSizes', 'weights'].filter((g) => !tokens.typography?.[g]);
    const structureOk =
      missingSections.length === 0 &&
      missingColorGroups.length === 0 &&
      missingTypeGroups.length === 0;

    record(
      'tokens:structure',
      structureOk,
      structureOk
        ? `valid W3C tokens for "${tokens.$metadata?.brand || 'Unknown Brand'}"`
        : `missing: ${[...missingSections, ...missingColorGroups.map((g) => `colors.${g}`), ...missingTypeGroups.map((g) => `typography.${g}`)].join(', ')}`
    );

    const invalidHexes = [];
    const inspectColors = (obj, prefix = 'colors') => {
      for (const [k, v] of Object.entries(obj || {})) {
        if (k.startsWith('$')) continue;
        if (v && typeof v === 'object') {
          if ('$value' in v) {
            if (!isValidHexColor(v.$value)) {
              invalidHexes.push(`${prefix}.${k}=${v.$value}`);
            }
          } else {
            inspectColors(v, `${prefix}.${k}`);
          }
        }
      }
    };
    inspectColors(tokens.colors);
    record(
      'tokens:colors',
      invalidHexes.length === 0,
      invalidHexes.length === 0
        ? `${collectApprovedColors(tokens.colors).size} unique valid HEX colors`
        : `invalid hex values: ${invalidHexes.join(', ')}`
    );

    // 6. WCAG contrast ratio checks
    const pairs = tokens.governance?.contrastPairs || [];
    for (const pair of pairs) {
      const fgVal = tokens.colors?.semantic?.[pair.fg]?.$value;
      const bgVal = tokens.colors?.semantic?.[pair.bg]?.$value;
      if (!fgVal || !bgVal) {
        record(
          `wcag:${pair.name}`,
          false,
          `unresolved semantic token(s): fg="${pair.fg}", bg="${pair.bg}"`
        );
        continue;
      }
      const ratio = contrastRatio(normalizeHex6(fgVal), normalizeHex6(bgVal));
      const ok = ratio >= pair.minRatio;
      record(
        `wcag:${pair.name}`,
        ok,
        `${ratio.toFixed(2)}:1 (min ${pair.minRatio}:1) [${fgVal} on ${bgVal}]`
      );
    }
  } catch (err) {
    record('tokens:json', false, `failed to parse tokens.json: ${err.message}`);
  }

  // 7. Generated AI-tool adapters are in sync with AGENTS.md + skills/
  try {
    const { checkAdapters } = await import(
      pathToFileURL(path.join(REPO_ROOT, 'scripts', 'sync-adapters.mjs')).href
    );
    const problems = checkAdapters();
    record(
      'adapters:sync',
      problems.length === 0,
      problems.length === 0
        ? 'GEMINI.md, Copilot, Cursor, Windsurf, Claude skills & exports/brand-prompt.md match AGENTS.md + skills/'
        : `${problems.map((p) => `${p.path} (${p.status})`).join(', ')} — run \`npm run sync\``
    );
  } catch (err) {
    record('adapters:sync', false, `could not run scripts/sync-adapters.mjs: ${err.message}`);
  }

  if (jsonMode) {
    console.log(JSON.stringify({ mode: 'self-check', passed, checks }, null, 2));
  } else {
    console.log(`\nBrand Harness Self-Check (${tokens?.$metadata?.brand || 'Unknown'})\n`);
    for (const c of checks) {
      const badge = c.ok ? 'PASS' : 'FAIL';
      console.log(`  [${badge}] ${c.name} — ${c.detail}`);
    }
    const failedCount = checks.filter((c) => !c.ok).length;
    console.log(
      `\nResult: ${passed ? 'ALL CHECKS PASSED' : `${failedCount} CHECK(S) FAILED`} (${checks.length} total)\n`
    );
  }

  process.exit(passed ? 0 : 1);
}

async function readStdin() {
  if (process.stdin.isTTY) return '';
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function formatFindings(findings, cwd) {
  const lines = [];
  for (const f of findings) {
    const rel = path.relative(cwd, f.file) || f.file;
    const label = f.severity === 'error' ? 'ERROR' : 'WARN ';
    lines.push(`  [${label}] ${rel}:${f.line} (${f.rule})`);
    lines.push(`          ${f.message}`);
    if (f.suggestion) {
      lines.push(`          Fix: ${f.suggestion}`);
    }
  }
  return lines.join('\n');
}

async function runHookMode(strictMode) {
  let rawInput = '';
  try {
    rawInput = await readStdin();
  } catch {
    process.exit(0);
  }

  if (!rawInput.trim()) {
    process.exit(0);
  }

  let payload;
  try {
    payload = JSON.parse(rawInput);
  } catch {
    process.exit(0);
  }

  const rawPath = payload?.tool_input?.file_path || payload?.tool_input?.path;
  if (!rawPath || typeof rawPath !== 'string') {
    process.exit(0);
  }

  const baseCwd = payload?.cwd || process.cwd();
  const targetPath = path.isAbsolute(rawPath)
    ? rawPath
    : path.resolve(baseCwd, rawPath);

  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
    process.exit(0);
  }
  if (isHarnessOrIgnoredPath(targetPath) || !isAuditableFile(targetPath)) {
    process.exit(0);
  }

  let tokens;
  let blocklistTerms;
  try {
    tokens = loadTokens();
    blocklistTerms = loadBlocklist();
  } catch {
    process.exit(0);
  }

  const approvedColors = collectApprovedColors(tokens.colors);
  const findings = validateFile(targetPath, tokens, approvedColors, blocklistTerms);
  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warning');

  const blocking = strictMode ? findings : errors;
  if (blocking.length > 0) {
    const brandName = tokens.$metadata?.brand || 'Brand';
    process.stderr.write(
      `\n[brand-harness] Brand compliance check failed for ${brandName} (${errors.length} error(s), ${warnings.length} warning(s)):\n\n` +
        `${formatFindings(findings, baseCwd)}\n\n` +
        `Please fix these violations using ${relBrand('tokens/tokens.json')} and ${relBrand('context/voice-and-tone.md')}.\n`
    );
    // Exit code 2 is the blocking-feedback convention for agent hooks (e.g. Claude Code PostToolUse):
    // stderr is fed back to the agent so it can self-correct.
    process.exit(2);
  }

  process.exit(0);
}

function printHelp() {
  console.log(`
brand-harness — Model-Agnostic Deterministic Brand Validator (v0.2.0)

Usage:
  node validators/check-brand.mjs [paths...] [options]

Options:
  --self-check   Validate harness files, W3C tokens, Blocklist, SKILL.md frontmatter, WCAG contrast & adapter sync
  --stdin        Validate text from stdin (output pasted from ChatGPT, Gemini, Claude, Copilot, …)
  --brand <dir>  Validate against another brand folder (default: brand/), e.g. examples/divulgabh/brand
  --as <type>    File type for --stdin content: html (default), css, md, tsx, jsx, vue, svg, txt
  --staged       Validate files staged in git (used by the pre-commit hook)
  --hook         Agent hook mode, Claude Code PostToolUse-compatible (JSON on stdin, exits 2 on violations)
  --strict       Treat warnings as errors
  --json         Output machine-readable JSON
  -h, --help     Show this help message

Examples:
  npm run check:harness
  npm run validate
  node validators/check-brand.mjs src/Hero.tsx
  node validators/check-brand.mjs src/ --strict
  pbpaste | node validators/check-brand.mjs --stdin --as html
  node validators/check-brand.mjs --stdin --as md < chatgpt-email.md
  node validators/check-brand.mjs --brand examples/divulgabh/brand docs/
`);
}

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set();
  const positional = [];

  let stdinType = 'html';
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--brand') {
      setBrandDir(args[++i] || 'brand');
    } else if (arg.startsWith('--brand=')) {
      setBrandDir(arg.slice(8));
    } else if (arg === '--as') {
      stdinType = args[++i] || stdinType;
    } else if (arg.startsWith('--as=')) {
      stdinType = arg.slice(5);
    } else if (arg.startsWith('-')) {
      flags.add(arg);
    } else {
      positional.push(arg);
    }
  }

  if (flags.has('--help') || flags.has('-h')) {
    printHelp();
    process.exit(0);
  }

  const strictMode = flags.has('--strict');
  const jsonMode = flags.has('--json');

  if (flags.has('--self-check')) {
    await runSelfCheck(jsonMode);
    return;
  }

  if (flags.has('--hook')) {
    await runHookMode(strictMode);
    return;
  }

  const tokens = loadTokens();
  const blocklistTerms = loadBlocklist();
  const approvedColors = collectApprovedColors(tokens.colors);

  let files = [];
  const allFindings = [];

  if (flags.has('--stdin')) {
    const ext = `.${stdinType.replace(/^\./, '').toLowerCase()}`;
    if (!STYLE_UI_EXTENSIONS.has(ext) && !COPY_MARKUP_EXTENSIONS.has(ext)) {
      process.stderr.write(`[brand-harness] Unsupported --as type "${stdinType}".\n`);
      process.exit(1);
    }
    const content = await readStdin();
    const label = `<stdin>${ext}`;
    files = [label];
    allFindings.push(...validateContent(content, label, ext, tokens, approvedColors, blocklistTerms));
  } else {
    if (flags.has('--staged')) {
      let staged = '';
      try {
        staged = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
          cwd: REPO_ROOT,
          encoding: 'utf8',
        });
      } catch (err) {
        process.stderr.write(`[brand-harness] Could not read staged files: ${err.message}\n`);
        process.exit(1);
      }
      files = staged
        .split(/\r?\n/)
        .filter(Boolean)
        .map((rel) => path.join(REPO_ROOT, rel))
        .filter((abs) => fs.existsSync(abs) && !isHarnessOrIgnoredPath(abs) && isAuditableFile(abs));
    } else {
      const explicitTargets = positional.length > 0;
      const targets = explicitTargets ? positional : [REPO_ROOT];
      files = collectFiles(targets, explicitTargets);
    }
    for (const file of files) {
      allFindings.push(...validateFile(file, tokens, approvedColors, blocklistTerms));
    }
  }

  const errors = allFindings.filter((f) => f.severity === 'error');
  const warnings = allFindings.filter((f) => f.severity === 'warning');
  const failed = errors.length > 0 || (strictMode && warnings.length > 0);

  if (jsonMode) {
    console.log(
      JSON.stringify(
        {
          brand: tokens.$metadata?.brand || 'Unknown',
          filesScanned: files.length,
          errors: errors.length,
          warnings: warnings.length,
          passed: !failed,
          findings: allFindings,
        },
        null,
        2
      )
    );
  } else {
    const brandName = tokens.$metadata?.brand || 'Brand';
    if (allFindings.length === 0) {
      console.log(
        `[PASS] ${brandName} brand validation passed (${files.length} file(s) scanned, 0 violations).`
      );
    } else {
      console.log(
        `\n[${failed ? 'FAIL' : 'WARN'}] ${brandName} brand validation: ${errors.length} error(s), ${warnings.length} warning(s) across ${files.length} file(s).\n`
      );
      console.log(formatFindings(allFindings, process.cwd()));
      console.log('');
    }
  }

  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  process.stderr.write(`[brand-harness] Fatal error: ${err.message}\n`);
  process.exit(1);
});
