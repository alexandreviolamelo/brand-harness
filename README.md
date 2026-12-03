# claude-brand-harness

[English](#english) · [Português (Brasil)](#português-brasil)

---

## English

> **Static brand PDFs die in Notion. Make your brand executable.**

`claude-brand-harness` is a zero-dependency, open-source starter kit that turns static brand guidelines into an **executable Brand Harness** for [Claude Code](https://docs.anthropic.com/en/docs/claude-code) — combining W3C design tokens, modular Agent Skills, automatic `PostToolUse` hooks, and deterministic Node.js validation.

It ships out of the box with a clean fictional example brand (**Vela Studio**) so you can test every skill, hook, and validation rule immediately, then swap in your own brand in minutes.

### Architecture

```mermaid
flowchart LR
    subgraph Brand["/brand (Single Source of Truth)"]
        T["tokens/tokens.json\n(W3C Tokens)"]
        D["DESIGN.md\n(Visual Spec)"]
        C["context/*.md\n(Voice, Blocklist & Facts)"]
    end

    subgraph Claude["Claude Code Runtime"]
        S[".claude/skills/*\n(4 Modular Skills)"]
        A["Claude Agent\n(Write / Edit)"]
        H[".claude/settings.json\n(PostToolUse Hook)"]
    end

    V["validators/check-brand.mjs\n(Zero-Dependency ESM)"]
    OK(["Pass · Exit 0"])
    FIX(["Violation · Exit 2\nExact Line + Nearest Token"])

    T --> S
    D --> S
    C --> S
    S --> A
    A --> H
    H --> V
    T -. "Allowed HEX Palette" .-> V
    C -. "## Blocklist Terms" .-> V
    V --> OK
    V --> FIX
    FIX -. "Self-Correct" .-> A
```

### Quickstart (3 Steps)

**Requirement:** Node.js `>= 18.0.0` (zero external npm dependencies).

1. **Clone the repository:**
   ```bash
   git clone https://github.com/alexandreviolamelo/claude-brand-harness.git
   cd claude-brand-harness
   ```
2. **Verify the harness & validator:**
   ```bash
   npm run check:harness
   npm run validate
   ```
3. **Launch Claude Code and test a skill:**
   ```bash
   claude
   ```
   Try asking:
   - *"Use `on-brand-ui` to build a hero section for the Lumen Desk System."*
   - *"Use `on-brand-copy` to draft a product launch email for the Sera Task Lamp."*
   - *"Use `brand-architect` to replace Vela Studio with my own brand."*

### Included Skills (`.claude/skills/`)

| Skill | Purpose | Key Sources |
| --- | --- | --- |
| **`brand-architect`** | Interviews you (or reads a PDF/website/Figma export) to populate `/brand` automatically | User inputs + `tokens.json` schema |
| **`on-brand-ui`** | Generates HTML/CSS/React strictly using W3C tokens from `brand/tokens/tokens.json` | `tokens.json`, `DESIGN.md` |
| **`on-brand-copy`** | Writes channel-calibrated copy grounded in verified facts and free of blocklisted clichés | `voice-and-tone.md`, `facts.md`, `brand-context.md` |
| **`brand-guardian`** | Audits any file with `check-brand.mjs` + qualitative review, returning a **0–100 compliance score** and fixes | `check-brand.mjs` + full `/brand/` |

### Deterministic Validator & `PostToolUse` Hook

`validators/check-brand.mjs` dynamically loads every approved `#HEX` color from `brand/tokens/tokens.json` (`colors.brand`, `colors.neutral`, `colors.semantic`) and every banned term from the `## Blocklist` section of `brand/context/voice-and-tone.md`.

```bash
npm run validate                                # Validate project workspace
node validators/check-brand.mjs path/to/file    # Validate a specific file or directory
npm run validate:strict                         # Fail on warnings too (recommended for CI)
npm run check:harness                           # Verify files, W3C tokens, Blocklist & WCAG AA contrast
```

- **Fail-fast errors (`process.exit(1)` in CLI, `process.exit(2)` in `--hook`):**
  - `color/unapproved-hex` — flags any `#HEX` outside `tokens.json` and suggests the **nearest approved brand token** by RGB distance.
  - `copy/blocklist-term` — flags any term listed under `## Blocklist` in `voice-and-tone.md`.
  - `typography/forbidden-font` — flags off-brand fonts declared in CSS, JSX, or Tailwind.
- **Inline escape hatch:** Add `brand-check-ignore-next-line` (or `brand-check-ignore` on the same line) for deliberate third-party exceptions.

### Replacing Vela Studio With Your Own Brand

- **Guided (recommended):** Run Claude Code and invoke `brand-architect` with your brand book, URL, or Figma tokens.
- **Manual:** Update `brand/tokens/tokens.json`, `brand/DESIGN.md`, `brand/context/*.md`, place SVG logos in `brand/assets/logos/`, and run `npm run check:harness`.

### Repository Structure

```text
claude-brand-harness/
├── CLAUDE.md                        # Global Brand Harness rules for Claude Code
├── README.md                        # Bilingual docs (English + Português Brasil)
├── LICENSE                          # MIT License
├── package.json                     # Zero-dependency ESM scripts (`npm run validate`)
├── .gitignore
├── .claude/
│   ├── settings.json                # PostToolUse hook for Write|Edit|MultiEdit
│   └── skills/
│       ├── brand-architect/SKILL.md
│       ├── on-brand-ui/SKILL.md
│       ├── on-brand-copy/SKILL.md
│       └── brand-guardian/SKILL.md
├── brand/
│   ├── DESIGN.md
│   ├── tokens/tokens.json           # W3C Design Tokens ($value, $type)
│   ├── context/
│   │   ├── brand-context.md
│   │   ├── voice-and-tone.md        # Includes machine-parsed ## Blocklist
│   │   └── facts.md
│   └── assets/logos/.gitkeep
└── validators/
    └── check-brand.mjs              # Zero-dependency Node.js ESM validator
```

### Contributing

Contributions, issues, and feature ideas are welcome!
1. Fork the repository and create a feature branch.
2. Keep `validators/check-brand.mjs` strictly zero-dependency (native Node.js ESM).
3. Run `npm run check:harness` and `npm run validate` before opening a Pull Request.

Licensed under the [MIT License](./LICENSE).

---

## Português (Brasil)

> **Manuais de marca em PDF morrem no Notion. Torne sua marca executável.**

`claude-brand-harness` é um starter kit open-source, **zero dependências**, que transforma manuais de marca estáticos em um **Brand Harness executável** para o [Claude Code](https://docs.anthropic.com/en/docs/claude-code) — unindo design tokens no padrão W3C, Agent Skills modulares, hooks automáticos `PostToolUse` e validação determinística em Node.js nativo.

O repositório já vem configurado com uma marca fictícia limpa de exemplo (**Vela Studio**) para funcionar imediatamente out-of-the-box, permitindo substituir pelos dados da sua própria marca em poucos minutos.

### Arquitetura

```mermaid
flowchart LR
    subgraph Brand["/brand (Fonte Única de Verdade)"]
        T["tokens/tokens.json\n(Tokens W3C)"]
        D["DESIGN.md\n(Especificação Visual)"]
        C["context/*.md\n(Voz, Blocklist e Fatos)"]
    end

    subgraph Claude["Execução no Claude Code"]
        S[".claude/skills/*\n(4 Skills Modulares)"]
        A["Agente Claude\n(Write / Edit)"]
        H[".claude/settings.json\n(Hook PostToolUse)"]
    end

    V["validators/check-brand.mjs\n(ESM Zero Dependências)"]
    OK(["Aprovado · Exit 0"])
    FIX(["Violação · Exit 2\nLinha Exata + Token Mais Próximo"])

    T --> S
    D --> S
    C --> S
    S --> A
    A --> H
    H --> V
    T -. "Paleta HEX Aprovada" .-> V
    C -. "Termos da ## Blocklist" .-> V
    V --> OK
    V --> FIX
    FIX -. "Autocorreção" .-> A
```

### Quickstart (3 Passos)

**Requisito:** Node.js `>= 18.0.0` (nenhum pacote npm externo necessário).

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/alexandreviolamelo/claude-brand-harness.git
   cd claude-brand-harness
   ```
2. **Valide a integridade do Harness e o validador:**
   ```bash
   npm run check:harness
   npm run validate
   ```
3. **Inicie o Claude Code e teste uma skill:**
   ```bash
   claude
   ```
   Experimente pedir:
   - *"Use a skill `on-brand-ui` para criar uma seção hero do Lumen Desk System."*
   - *"Use a skill `on-brand-copy` para escrever um e-mail de lançamento da Sera Task Lamp."*
   - *"Use a skill `brand-architect` para substituir a Vela Studio pela minha marca."*

### Skills Incluídas (`.claude/skills/`)

| Skill | Objetivo | Fontes Principais |
| --- | --- | --- |
| **`brand-architect`** | Entrevista você (ou lê um PDF/site/Figma) para popular automaticamente toda a pasta `/brand` | Inputs do usuário + schema `tokens.json` |
| **`on-brand-ui`** | Gera HTML/CSS/React usando estritamente os tokens W3C de `brand/tokens/tokens.json` | `tokens.json`, `DESIGN.md` |
| **`on-brand-copy`** | Escreve copys calibradas por canal, baseadas em fatos verificáveis e sem clichês proibidos | `voice-and-tone.md`, `facts.md`, `brand-context.md` |
| **`brand-guardian`** | Audita qualquer arquivo com `check-brand.mjs` + revisão qualitativa, retornando um **score de conformidade (0–100)** e correções | `check-brand.mjs` + toda a pasta `/brand/` |

### Validador Determinístico e Hook `PostToolUse`

O script `validators/check-brand.mjs` lê dinamicamente todas as cores `#HEX` permitidas em `brand/tokens/tokens.json` (`colors.brand`, `colors.neutral`, `colors.semantic`) e todos os termos proibidos da seção `## Blocklist` de `brand/context/voice-and-tone.md`.

```bash
npm run validate                                # Valida os arquivos do projeto
node validators/check-brand.mjs caminho/arquivo # Valida um arquivo ou diretório específico
npm run validate:strict                         # Falha também em avisos (ideal para CI)
npm run check:harness                           # Verifica arquivos, tokens W3C, Blocklist e contraste WCAG AA
```

- **Erros bloqueantes (`process.exit(1)` na CLI, `process.exit(2)` no `--hook`):**
  - `color/unapproved-hex` — detecta qualquer `#HEX` fora de `tokens.json` e sugere o **token de marca mais próximo** por distância RGB.
  - `copy/blocklist-term` — detecta qualquer termo listado na seção `## Blocklist` de `voice-and-tone.md`.
  - `typography/forbidden-font` — detecta fontes proibidas declaradas em CSS, JSX ou Tailwind.
- **Escape inline:** Use `brand-check-ignore-next-line` (ou `brand-check-ignore` na mesma linha) para exceções justificadas (como cores de logos de parceiros).

### Como Substituir a Vela Studio pela Sua Própria Marca

- **Modo guiado (recomendado):** Abra o Claude Code e acione a skill `brand-architect` enviando seu manual de marca, site ou tokens do Figma.
- **Modo manual:** Edite `brand/tokens/tokens.json`, `brand/DESIGN.md`, `brand/context/*.md`, adicione seus logos em `brand/assets/logos/` e rode `npm run check:harness`.

### Como Contribuir

Contribuições, issues e sugestões de melhoria são muito bem-vindas!
1. Faça um fork do repositório e crie uma branch para sua alteração.
2. Mantenha `validators/check-brand.mjs` estritamente livre de dependências externas (Node.js ESM nativo).
3. Execute `npm run check:harness` e `npm run validate` antes de abrir um Pull Request.

Distribuído sob a [Licença MIT](./LICENSE).
