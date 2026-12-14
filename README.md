# brand-harness

[English](#english) · [Português (Brasil)](#português-brasil)

---

## English

> **Static brand PDFs die in Notion. Make your brand executable — for every AI.**
>
> 🌐 **Project page:** [alexandreviolamelo.github.io/brand-harness](https://alexandreviolamelo.github.io/brand-harness/) · 🧪 **Real case:** [`examples/divulgabh`](./examples/divulgabh)

`brand-harness` is a zero-dependency, open-source, **model-agnostic** starter kit that turns static brand guidelines into an **executable Brand Harness** that any AI can follow and that anyone can verify:

- **One set of rules for every AI** — [`AGENTS.md`](./AGENTS.md) is read natively by OpenAI Codex, GitHub Copilot, Cursor, Windsurf and most coding agents; adapters are generated for Gemini CLI, Claude Code and others.
- **Portable skills** — four plain-Markdown playbooks in [`skills/`](./skills) that any model can read and follow.
- **W3C design tokens** — [`brand/tokens/tokens.json`](./brand/tokens/tokens.json) is the single source for colors, fonts, spacing and radii.
- **Deterministic validation** — a zero-dependency Node.js validator gives the same verdict no matter which model (or human) wrote the file. Run it from the CLI, on pasted chat output, as a git pre-commit hook, in CI, or as an agent hook.

It ships with a clean fictional example brand (**Vela Studio**) so you can test everything immediately, then swap in your own brand in minutes.

### Architecture

```mermaid
flowchart LR
    subgraph Source["Single Source of Truth"]
        T["brand/tokens/tokens.json\n(W3C Tokens)"]
        D["brand/DESIGN.md\n(Visual Spec)"]
        C["brand/context/*.md\n(Voice, Blocklist & Facts)"]
        R["AGENTS.md + skills/\n(Rules & Playbooks)"]
    end

    SYNC["npm run sync"]

    subgraph AIs["Any AI"]
        CX["Codex · Copilot · Cursor\nWindsurf (AGENTS.md)"]
        GM["Gemini CLI (GEMINI.md)\nClaude Code (CLAUDE.md + skills)"]
        CH["ChatGPT · Gemini · Claude web\n(exports/brand-prompt.md)"]
    end

    V["validators/check-brand.mjs\n(Zero-Dependency, Deterministic)"]

    subgraph Gates["Verification Gates"]
        G1["CLI / --stdin"]
        G2["git pre-commit"]
        G3["GitHub Actions CI"]
        G4["Agent hooks"]
    end

    T --> R
    D --> R
    C --> R
    R --> SYNC
    SYNC --> CX
    SYNC --> GM
    SYNC --> CH
    CX --> Gates
    GM --> Gates
    CH --> Gates
    Gates --> V
    T -. "Allowed HEX palette & fonts" .-> V
    C -. "## Blocklist terms" .-> V
```

### Quickstart

**Requirement:** Node.js `>= 18.0.0` (no npm dependencies).

```bash
git clone https://github.com/alexandreviolamelo/brand-harness.git
cd brand-harness
npm run check:harness   # tokens, blocklist, skills, WCAG AA contrast, adapter sync
npm run validate        # brand validation of project files
npm run setup:hooks     # optional: block off-brand commits from any AI or human
```

Then open the folder in the AI tool you already use and try:
- *"Follow `skills/on-brand-ui/SKILL.md` and build a hero section for the Lumen Desk System."*
- *"Follow `skills/on-brand-copy/SKILL.md` and draft a launch email for the Sera Task Lamp."*
- *"Follow `skills/brand-architect/SKILL.md` and replace Vela Studio with my own brand."*

### Real Example: DivulgaBH

[`examples/divulgabh`](./examples/divulgabh) applies the harness to a real brand, DivulgaBH (a local guide to Belo Horizonte, Brazil), starting from its Design System v2. An interface audit had scored it **11/20** (214 low-contrast texts, 6,790 raw color usages, 4 button radii, purple gradients on 9 screens). The harness produced 44 W3C color tokens, a type scale, spacing, radii, motion, voice and blocklist, verified facts, an `AGENTS.md`, a chat bundle and CSS variables, with 12 WCAG AA pairs checked automatically. The [project page](https://alexandreviolamelo.github.io/brand-harness/) is built only with these tokens and passes the DivulgaBH validator.

```bash
node validators/check-brand.mjs --self-check --brand examples/divulgabh/brand
```

One harness, many brands: put any brand in `examples/<name>/brand/` (plus an `AGENTS.md`) and `npm run sync` generates its exports.

### Use It With Your AI

| Tool | How it picks up the brand | File |
| --- | --- | --- |
| **OpenAI Codex** (CLI, IDE, cloud) | Reads `AGENTS.md` automatically | [`AGENTS.md`](./AGENTS.md) |
| **ChatGPT** (Projects, Custom GPTs) | Upload or paste the portable bundle | [`exports/brand-prompt.md`](./exports/brand-prompt.md) |
| **GitHub Copilot** | Repository custom instructions (and `AGENTS.md`) | [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) |
| **Cursor** | Always-on project rule (and `AGENTS.md`) | [`.cursor/rules/brand-harness.mdc`](./.cursor/rules/brand-harness.mdc) |
| **Windsurf** | Workspace rules (and `AGENTS.md`) | [`.windsurfrules`](./.windsurfrules) |
| **Gemini CLI** | Project context file | [`GEMINI.md`](./GEMINI.md) |
| **Gemini / Claude on the web** | Upload the bundle to a Gem or Project | [`exports/brand-prompt.md`](./exports/brand-prompt.md) |
| **Claude Code** | `CLAUDE.md` imports `AGENTS.md`; native skills + `PostToolUse` hook | [`CLAUDE.md`](./CLAUDE.md), [`.claude/`](./.claude) |
| **Any other agent** (Aider, Zed, Jules, Devin, …) | Point it at `AGENTS.md` | [`AGENTS.md`](./AGENTS.md) |

Edit only `AGENTS.md`, `skills/` and `brand/`. Then run `npm run sync` to regenerate every tool-specific file. `npm run check:harness` (and CI) fails if any of them is stale.

### Included Skills (`skills/`)

| Skill | Purpose | Key Sources |
| --- | --- | --- |
| **`brand-architect`** | Interviews you (or reads a PDF/website/Figma export) to populate `/brand` | User inputs + `tokens.json` schema |
| **`on-brand-ui`** | Generates HTML/CSS/React strictly using W3C tokens | `tokens.json`, `DESIGN.md` |
| **`on-brand-copy`** | Writes channel-calibrated copy grounded in verified facts, free of blocklisted clichés | `voice-and-tone.md`, `facts.md`, `brand-context.md` |
| **`brand-guardian`** | Audits any file with the validator + qualitative review, returning a **0–100 compliance score** and fixes | `check-brand.mjs` + full `/brand/` |

### Verify Any AI's Output

`validators/check-brand.mjs` loads every approved `#HEX` color from `brand/tokens/tokens.json` and every banned term from the `## Blocklist` section of `brand/context/voice-and-tone.md`. The same input always gives the same result.

```bash
npm run validate                                              # Project files
node validators/check-brand.mjs path/to/file                  # One file or directory
npm run validate:strict                                       # Fail on warnings too (CI)
pbpaste | node validators/check-brand.mjs --stdin --as html   # Output pasted from any chat AI
node validators/check-brand.mjs --stdin --as md < email.md    # Copy drafts
npm run validate:staged                                       # Staged files (pre-commit)
node validators/check-brand.mjs --json                        # Machine-readable report
node validators/check-brand.mjs --brand examples/divulgabh/brand file.html  # Another brand
```

| Gate | When it runs | Works with |
| --- | --- | --- |
| CLI / `--stdin` | On demand | Any AI, including web chats |
| `.githooks/pre-commit` (`npm run setup:hooks`) | Every commit | Any AI or human |
| `.github/workflows/brand-check.yml` | Every push / pull request | Any AI or human |
| `--hook` (Claude Code `PostToolUse`-compatible JSON) | After every agent file edit | Agents with file-edit hooks |

Rules:
- **Errors** (exit `1`; exit `2` in `--hook`): `color/unapproved-hex` (with the **nearest approved token**), `copy/blocklist-term`, `typography/forbidden-font`.
- **Warnings:** `color/arbitrary-tailwind-value`, `copy/brand-name-casing`, `copy/placeholder-text`.
- **Inline escape hatch:** `brand-check-ignore-next-line` (or `brand-check-ignore` on the same line) for deliberate third-party exceptions.

### Replacing Vela Studio With Your Own Brand

- **Guided:** ask any AI to follow `skills/brand-architect/SKILL.md` with your brand book, URL, or Figma tokens.
- **Manual:** update `brand/tokens/tokens.json`, `brand/DESIGN.md`, `brand/context/*.md`, place SVG logos in `brand/assets/logos/`, then run `npm run sync` and `npm run check:harness`.

### Repository Structure

```text
brand-harness/
├── AGENTS.md                         # Canonical rules for every AI (source)
├── skills/                           # Portable Markdown skills (source)
│   ├── brand-architect/SKILL.md
│   ├── on-brand-ui/SKILL.md
│   ├── on-brand-copy/SKILL.md
│   └── brand-guardian/SKILL.md
├── brand/                            # Brand data (source)
│   ├── DESIGN.md
│   ├── tokens/tokens.json            # W3C Design Tokens ($value, $type)
│   ├── context/                      # brand-context, voice-and-tone (## Blocklist), facts
│   └── assets/logos/
├── validators/check-brand.mjs        # Zero-dependency deterministic validator
├── scripts/sync-adapters.mjs         # Generates every tool-specific file below
├── exports/brand-prompt.md           # Generated: single-file bundle for web chat AIs
├── exports/tokens.css                # Generated: CSS custom properties from the tokens
├── examples/divulgabh/               # Real brand case (DS v2): brand/, AGENTS.md, exports/
├── docs/index.html                   # Public project page (GitHub Pages), built with DivulgaBH tokens
├── GEMINI.md                         # Generated: Gemini CLI
├── .github/copilot-instructions.md   # Generated: GitHub Copilot
├── .cursor/rules/brand-harness.mdc   # Generated: Cursor
├── .windsurfrules                    # Generated: Windsurf
├── CLAUDE.md                         # Claude Code adapter (imports AGENTS.md)
├── .claude/                          # Claude Code: generated skills mirror + PostToolUse hook
├── .githooks/pre-commit              # Git gate for any AI or human
├── .github/workflows/brand-check.yml # CI gate
├── package.json                      # Zero-dependency scripts
└── LICENSE                           # MIT
```

### Contributing

Contributions, issues, and feature ideas are welcome. Adapters for more AI tools are especially welcome.
1. Fork the repository and create a feature branch.
2. Keep `validators/` and `scripts/` strictly zero-dependency (native Node.js ESM).
3. Edit sources only (`AGENTS.md`, `skills/`, `brand/`), run `npm run sync`, then `npm run check:harness` and `npm run validate` before opening a Pull Request.

Licensed under the [MIT License](./LICENSE).

---

## Português (Brasil)

> **Manuais de marca em PDF morrem no Notion. Torne sua marca executável — para qualquer IA.**
>
> 🌐 **Página do projeto:** [alexandreviolamelo.github.io/brand-harness](https://alexandreviolamelo.github.io/brand-harness/) · 🧪 **Caso real:** [`examples/divulgabh`](./examples/divulgabh)

`brand-harness` é um starter kit open-source, **zero dependências** e **agnóstico de modelo**, que transforma manuais de marca estáticos em um **Brand Harness executável** que qualquer IA consegue seguir e que qualquer pessoa consegue verificar:

- **Um único conjunto de regras para todas as IAs:** o [`AGENTS.md`](./AGENTS.md) é lido nativamente por OpenAI Codex, GitHub Copilot, Cursor, Windsurf e pela maioria dos agentes de código. Para Gemini CLI, Claude Code e outros, os adaptadores são gerados automaticamente.
- **Skills portáteis:** quatro roteiros em Markdown simples, em [`skills/`](./skills), que qualquer modelo consegue ler e seguir.
- **Design tokens W3C:** o [`brand/tokens/tokens.json`](./brand/tokens/tokens.json) é a fonte única de cores, fontes, espaçamentos e raios.
- **Validação determinística:** um validador em Node.js, sem dependências, dá o mesmo veredito seja qual for o modelo (ou a pessoa) que escreveu o arquivo. Ele roda na linha de comando, em texto colado de um chat, como trava de commit no git, no CI ou como hook de agente.

O repositório vem com uma marca fictícia de exemplo (**Vela Studio**) para você testar tudo na hora e depois trocar pela sua marca em poucos minutos.

### Quickstart

**Requisito:** Node.js `>= 18.0.0` (nenhuma dependência npm).

```bash
git clone https://github.com/alexandreviolamelo/brand-harness.git
cd brand-harness
npm run check:harness   # tokens, blocklist, skills, contraste WCAG AA, sincronia dos adaptadores
npm run validate        # validação de marca dos arquivos do projeto
npm run setup:hooks     # opcional: bloqueia commits fora da marca, venham de qualquer IA ou pessoa
```

Depois, abra a pasta na ferramenta de IA que você já usa e peça:
- *"Siga `skills/on-brand-ui/SKILL.md` e crie uma seção hero para o Lumen Desk System."*
- *"Siga `skills/on-brand-copy/SKILL.md` e escreva um e-mail de lançamento da Sera Task Lamp."*
- *"Siga `skills/brand-architect/SKILL.md` e substitua a Vela Studio pela minha marca."*

### Caso Real: DivulgaBH

A pasta [`examples/divulgabh`](./examples/divulgabh) aplica o harness a uma marca real, o DivulgaBH (guia local de Belo Horizonte), a partir do Design System v2 dela. A auditoria de interface tinha dado **11 de 20** (214 textos com contraste baixo, 6.790 usos de cor crua, 4 formatos de canto no botão, gradiente roxo em 9 telas). O harness gerou 44 tokens de cor W3C, escala tipográfica, espaços, cantos, movimento, voz e blocklist, fatos verificados, um `AGENTS.md`, o pacote para chat e as variáveis CSS, com 12 pares WCAG AA conferidos automaticamente. A [página do projeto](https://alexandreviolamelo.github.io/brand-harness/) foi feita só com esses tokens e passa no validador da marca DivulgaBH.

```bash
node validators/check-brand.mjs --self-check --brand examples/divulgabh/brand
```

Um harness, várias marcas: coloque qualquer marca em `examples/<nome>/brand/` (com um `AGENTS.md`) e o `npm run sync` gera os exports dela.

### Use Com a Sua IA

| Ferramenta | Como ela recebe a marca | Arquivo |
| --- | --- | --- |
| **OpenAI Codex** (CLI, IDE, nuvem) | Lê o `AGENTS.md` automaticamente | [`AGENTS.md`](./AGENTS.md) |
| **ChatGPT** (Projetos, GPTs personalizados) | Envie ou cole o pacote portátil | [`exports/brand-prompt.md`](./exports/brand-prompt.md) |
| **GitHub Copilot** | Instruções do repositório (e `AGENTS.md`) | [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) |
| **Cursor** | Regra de projeto sempre ativa (e `AGENTS.md`) | [`.cursor/rules/brand-harness.mdc`](./.cursor/rules/brand-harness.mdc) |
| **Windsurf** | Regras do workspace (e `AGENTS.md`) | [`.windsurfrules`](./.windsurfrules) |
| **Gemini CLI** | Arquivo de contexto do projeto | [`GEMINI.md`](./GEMINI.md) |
| **Gemini / Claude na web** | Envie o pacote para um Gem ou Projeto | [`exports/brand-prompt.md`](./exports/brand-prompt.md) |
| **Claude Code** | O `CLAUDE.md` importa o `AGENTS.md`; skills nativas + hook `PostToolUse` | [`CLAUDE.md`](./CLAUDE.md), [`.claude/`](./.claude) |
| **Qualquer outro agente** (Aider, Zed, Jules, Devin…) | Aponte para o `AGENTS.md` | [`AGENTS.md`](./AGENTS.md) |

Edite apenas `AGENTS.md`, `skills/` e `brand/`. Depois rode `npm run sync` para regenerar todos os arquivos específicos de cada ferramenta. O `npm run check:harness` (e o CI) falha se algum deles estiver desatualizado.

### Skills Incluídas (`skills/`)

| Skill | Objetivo | Fontes Principais |
| --- | --- | --- |
| **`brand-architect`** | Entrevista você (ou lê um PDF, site ou export do Figma) para preencher a pasta `/brand` | Respostas do usuário + schema do `tokens.json` |
| **`on-brand-ui`** | Gera HTML/CSS/React usando só os tokens W3C | `tokens.json`, `DESIGN.md` |
| **`on-brand-copy`** | Escreve textos calibrados por canal, baseados em fatos verificados e sem clichês proibidos | `voice-and-tone.md`, `facts.md`, `brand-context.md` |
| **`brand-guardian`** | Audita qualquer arquivo com o validador + revisão qualitativa e devolve um **score de 0 a 100** com as correções | `check-brand.mjs` + toda a pasta `/brand/` |

### Verifique a Saída de Qualquer IA

O `validators/check-brand.mjs` lê todas as cores `#HEX` aprovadas em `brand/tokens/tokens.json` e todos os termos proibidos da seção `## Blocklist` de `brand/context/voice-and-tone.md`. A mesma entrada sempre dá o mesmo resultado.

```bash
npm run validate                                              # Arquivos do projeto
node validators/check-brand.mjs caminho/arquivo               # Um arquivo ou pasta
npm run validate:strict                                       # Falha também em avisos (CI)
pbpaste | node validators/check-brand.mjs --stdin --as html   # Saída colada de qualquer chat de IA
node validators/check-brand.mjs --stdin --as md < email.md    # Textos
npm run validate:staged                                       # Arquivos preparados para commit
node validators/check-brand.mjs --json                        # Relatório em JSON
node validators/check-brand.mjs --brand examples/divulgabh/brand arquivo.html  # Outra marca
```

| Trava | Quando roda | Funciona com |
| --- | --- | --- |
| CLI / `--stdin` | Quando você quiser | Qualquer IA, inclusive chats na web |
| `.githooks/pre-commit` (`npm run setup:hooks`) | Em todo commit | Qualquer IA ou pessoa |
| `.github/workflows/brand-check.yml` | Em todo push / pull request | Qualquer IA ou pessoa |
| `--hook` (JSON compatível com o `PostToolUse` do Claude Code) | Depois de cada edição do agente | Agentes com hooks de edição |

Regras:
- **Erros** (exit `1`; exit `2` no `--hook`): `color/unapproved-hex` (com o **token aprovado mais próximo**), `copy/blocklist-term`, `typography/forbidden-font`.
- **Avisos:** `color/arbitrary-tailwind-value`, `copy/brand-name-casing`, `copy/placeholder-text`.
- **Exceção inline:** `brand-check-ignore-next-line` (ou `brand-check-ignore` na mesma linha) para exceções justificadas, como logos de parceiros.

### Como Substituir a Vela Studio Pela Sua Marca

- **Guiado:** peça a qualquer IA que siga `skills/brand-architect/SKILL.md`, enviando seu manual de marca, site ou tokens do Figma.
- **Manual:** edite `brand/tokens/tokens.json`, `brand/DESIGN.md`, `brand/context/*.md`, coloque os logos SVG em `brand/assets/logos/` e rode `npm run sync` e `npm run check:harness`.

### Como Contribuir

Contribuições, issues e ideias são bem-vindas, principalmente adaptadores para novas ferramentas de IA.
1. Faça um fork e crie uma branch para sua alteração.
2. Mantenha `validators/` e `scripts/` sem nenhuma dependência externa (Node.js ESM nativo).
3. Edite só as fontes (`AGENTS.md`, `skills/`, `brand/`), rode `npm run sync` e depois `npm run check:harness` e `npm run validate` antes de abrir o Pull Request.

Distribuído sob a [Licença MIT](./LICENSE).
