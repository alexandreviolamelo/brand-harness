# Exemplo real: DivulgaBH

[Português](#português) · [English](#english)

---

## Português

O **DivulgaBH** é um guia local de Belo Horizonte e região: notícias, negócios, eventos, vagas, classificados e cupons, no site [www.divulgabh.com.br](https://www.divulgabh.com.br) e no app. Esta pasta mostra o que o **brand-harness** produz para uma marca real, a partir do Design System v2 dela.

> A Vela Studio, na raiz do repositório, é uma marca fictícia para testes. O DivulgaBH é o caso real: os mesmos scripts, as mesmas skills e o mesmo validador, apontados para outra pasta de marca.

### Antes: a marca existia, mas não era executável

A auditoria de interface do DivulgaBH (dezembro de 2026, contagens reproduzíveis no código) deu **11 de 20** e encontrou:

| Achado | Número |
|---|---|
| Textos cinza com contraste de 2,56:1 (mínimo é 4,5:1) | 214 |
| Usos de cor crua (`slate-*`) contra cerca de 20% de adoção de token | 6.790 |
| Formatos diferentes de canto no botão principal | 4 |
| Telas com gradiente roxo decorativo | 9 |
| Textos de 9 a 11 px | 178 |
| `outline-none` (foco invisível) contra 121 anéis de foco | 310 |
| Famílias de cor para "perigo", "sucesso" e "alerta" | 2 cada |

As regras da marca estavam espalhadas em apresentações, documentos, pastas de logo e arquivos de instrução diferentes para cada IA. Cada ferramenta recebia uma versão. Nada conferia se o que saía estava dentro da marca.

### Depois: o que o harness gerou

| Arquivo | O que é | Quem usa |
|---|---|---|
| [`brand/tokens/tokens.json`](brand/tokens/tokens.json) | 44 cores, escala tipográfica, espaços, cantos, sombras e movimento no padrão W3C Design Tokens. Os valores OKLCH do DS v2 foram convertidos para HEX | Código, validador, IAs |
| [`brand/DESIGN.md`](brand/DESIGN.md) | Quando usar cada token: princípios, papéis de cor no claro e no escuro, componentes base, movimento, logo, mascote e anti-padrões | Pessoas e IAs |
| [`brand/context/`](brand/context/) | Quem é a marca, voz do mascote Bê com regras de "BH-ês", tom por canal, **blocklist** e fatos que podem ser afirmados | IAs que escrevem texto |
| [`AGENTS.md`](AGENTS.md) | Regras da marca para qualquer IA de código (Codex, Copilot, Cursor, Gemini, Claude) | Agentes de IA |
| [`exports/brand-prompt.md`](exports/brand-prompt.md) | **Gerado.** A marca inteira num arquivo só, para enviar a um Projeto do ChatGPT, GPT personalizado, Gem do Gemini ou Projeto do Claude | IAs de chat |
| [`exports/tokens.css`](exports/tokens.css) | **Gerado.** Todos os tokens como variáveis CSS, prontos para usar no site | Desenvolvedores |
| [`brand/assets/`](brand/assets/) | Logo (azul, branca e ícone) e 6 estados do mascote Bê | Interface |

E a garantia de que nada sai do padrão, para qualquer IA:

- **Contraste conferido:** 12 pares WCAG AA calculados a partir dos tokens. Os valores batem com a tabela do DS v2 (17,92:1, 7,23:1, 3,64:1…).
- **Validação determinística:** a mesma regra para todo arquivo e todo texto colado de um chat. Exemplo com uma peça fora da marca:

```text
$ echo '<a style="color:#7C3AED;font-family:Impact">Clique aqui: solução inovadora</a>' \
  | node validators/check-brand.mjs --brand examples/divulgabh/brand --stdin

[FAIL] DivulgaBH brand validation: 4 error(s), 0 warning(s) across 1 file(s).

  [ERROR] <stdin>.html:1 (color/unapproved-hex)
          Unapproved HEX color "#7C3AED" is not in examples/divulgabh/brand/tokens/tokens.json.
          Fix: Use an approved token from examples/divulgabh/brand/tokens/tokens.json (nearest: colors.semantic.accent #2E3EE2).
  [ERROR] <stdin>.html:1 (typography/forbidden-font)
          Forbidden off-brand font "Impact" declared.
          Fix: Use approved brand font tokens: Inter Variable, Inter, -apple-system.
  [ERROR] <stdin>.html:1 (copy/blocklist-term)
          Blocklisted term "Clique aqui" detected (from examples/divulgabh/brand/context/voice-and-tone.md ## Blocklist).
          Fix: Rewrite with concrete, grounded language per examples/divulgabh/brand/context/voice-and-tone.md.
  [ERROR] <stdin>.html:1 (copy/blocklist-term)
          Blocklisted term "Solução inovadora" detected (from examples/divulgabh/brand/context/voice-and-tone.md ## Blocklist).
          Fix: Rewrite with concrete, grounded language per examples/divulgabh/brand/context/voice-and-tone.md.
```

O roxo que a auditoria encontrou em 9 telas agora é barrado, e o validador sugere o azul da marca no lugar.

### Como usar este exemplo

Na raiz do repositório:

```bash
# Conferir a marca: arquivos, tokens, blocklist e contraste
node validators/check-brand.mjs --self-check --brand examples/divulgabh/brand

# Validar um arquivo ou texto de qualquer IA
node validators/check-brand.mjs --brand examples/divulgabh/brand caminho/arquivo.html
pbpaste | node validators/check-brand.mjs --brand examples/divulgabh/brand --stdin --as md

# Regenerar exports/ depois de mudar a marca
npm run sync
```

Para ChatGPT, Gemini ou Claude na web: envie [`exports/brand-prompt.md`](exports/brand-prompt.md) como arquivo de conhecimento do projeto e peça a peça normalmente.

### Página pública

A página do projeto, [alexandreviolamelo.github.io/brand-harness](https://alexandreviolamelo.github.io/brand-harness/), foi construída com estes tokens e passa no validador da marca DivulgaBH. Ela é o próprio exemplo em uso.

### Direitos

O código do brand-harness é MIT. **Marca, logo, nome e o mascote Bê são do DivulgaBH** e estão aqui só como exemplo. Não use em outro projeto sem autorização.

---

## English

**DivulgaBH** is a local guide to Belo Horizonte, Brazil (news, businesses, events, jobs, classifieds and coupons). This folder shows what **brand-harness** produces for a real brand, starting from its Design System v2.

- **Before:** an interface audit scored 11/20: 214 low-contrast texts, 6,790 raw color usages, 4 different button radii, decorative purple gradients on 9 screens. Brand rules were scattered across decks, docs and a different instruction file for each AI.
- **After:** W3C tokens (44 colors, type scale, spacing, radii, shadows, motion), `DESIGN.md` usage rules, voice and blocklist, verified facts, an `AGENTS.md` for any coding agent, a generated single-file bundle for chat AIs, generated CSS variables, 12 WCAG AA contrast pairs checked automatically, and a deterministic validator that blocks off-brand colors, fonts and phrases from any AI and suggests the nearest brand token.

Run `node validators/check-brand.mjs --self-check --brand examples/divulgabh/brand` from the repository root.

The DivulgaBH name, logo and the Bê mascot belong to DivulgaBH and are included only as an example.
