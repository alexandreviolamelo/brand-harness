# AGENTS.md: DivulgaBH (exemplo real do brand-harness)

Regras para qualquer IA (Codex, ChatGPT, Copilot, Cursor, Gemini, Claude…) que criar interface ou texto para a marca **DivulgaBH**, um guia local de Belo Horizonte e região.

## Regras inegociáveis

1. **Cores, fontes, espaços e cantos só de `brand/tokens/tokens.json`.** Um acento só: o azul da logo #2E3EE2. Nada de gradiente decorativo.
2. **Fatos só de `brand/context/facts.md`.** Não prometa alcance, vendas, preço nem prazo. O que não estiver lá, pergunte.
3. **Nenhum termo da `## Blocklist` de `brand/context/voice-and-tone.md`.**
4. **Leia antes de escrever:** `brand/tokens/tokens.json` e `brand/DESIGN.md` antes de interface; `brand/context/*.md` antes de texto.
5. **Valide sempre:**
   ```bash
   node validators/check-brand.mjs --brand examples/divulgabh/brand <arquivo>
   ```
   Para texto colado de um chat: `--stdin --as html` (ou `--as md`).

## Ordem de prioridade

1. `brand/tokens/tokens.json`: valores (Design System v2).
2. `brand/DESIGN.md`: quando usar cada valor, componentes e anti-padrões.
3. `brand/context/facts.md`: o que pode ser afirmado.
4. `brand/context/voice-and-tone.md`: voz do Bê, BH-ês, tom por canal e blocklist.
5. `brand/context/brand-context.md`: quem é a marca e para quem fala.

## Skills

As mesmas quatro skills do harness valem aqui (`skills/` na raiz do repositório): `on-brand-ui` para interface, `on-brand-copy` para texto, `brand-guardian` para auditoria e `brand-architect` para atualizar a marca.

## Checklist rápido de interface

- Botão e campo com canto de 12 px, cartão com 16 px, pílula só em chip, filtro e badge.
- Alvo de toque de 44 px. Foco visível (anel de 2 px no azul).
- Texto nunca abaixo de 12 px. Títulos em caixa de frase.
- Status com ícone ou texto, nunca só cor.
- Estados vazio, erro e carregando com o mascote Bê.
