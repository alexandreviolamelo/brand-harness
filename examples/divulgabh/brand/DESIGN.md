# DESIGN: DivulgaBH (Design System v2)

Regras visuais da marca. Todo valor vem de `tokens/tokens.json`. Este arquivo explica **quando** usar cada um.

## Princípios

1. **Um acento só.** O azul da logo (`brand.b500` #2E3EE2) é a única cor de ação. Nada de gradiente decorativo nem texto com gradiente.
2. **Neutros com o matiz da marca.** A rampa `neutral.*` tem um toque do azul (matiz 269). Ela substitui o cinza azulado e o cinza neutro que conviviam no claro e no escuro.
3. **Conteúdo primeiro.** Fotos reais, títulos fortes, espaço generoso. A interface recua para o conteúdo aparecer.
4. **Acessível por padrão.** Texto com contraste de 4,5:1 ou mais, borda de controle com 3:1 ou mais, alvo de toque de 44 px, foco sempre visível.

## Cor

| Papel | Token | Claro | Escuro |
|---|---|---|---|
| Página | `semantic.canvas` / `semantic.darkCanvas` | #FFFFFF | #0B0D12 |
| Faixa de seção, campo de busca | `semantic.surface` / `semantic.darkSurface` | #F5F6F8 | #101318 |
| Cartão | `semantic.canvas` / `semantic.darkCard` | #FFFFFF | #15171D |
| Texto principal | `semantic.ink` / `semantic.darkInk` | #15171D | #F5F6F8 |
| Texto secundário | `semantic.inkMuted` / `semantic.darkMuted` | #575B64 | #C8CAD1 |
| Texto sutil (placeholder, metadado) | `semantic.inkSubtle` / `semantic.darkSubtle` | #6F737D | #A1A4AC |
| Divisória, contorno de cartão | `semantic.border` / `semantic.darkBorder` | #DDDFE5 | #282B33 |
| Borda de campo e checkbox | `semantic.borderControl` | #83868F | — |
| Ação principal | `semantic.accent` / `semantic.darkAccent` | #2E3EE2 | #87A5FF |
| Fundo de seleção, chip ativo | `semantic.accentSoft` / `brand.darkPrimarySoft` | #F1F5FF | #1B2444 |

Estados (`state.*`) têm sempre três peças: texto (`*Fg`), fundo (`*Bg`) e sólido (`*Solid`), para sucesso, alerta, perigo e informação. **Status nunca é só cor:** ícone ou texto acompanham.

Regras:
- Nenhuma cor fora dos tokens. Se faltar uma, crie o token antes.
- `neutral.n400` só em elemento decorativo ou controle desabilitado (2,5:1).
- Verde do WhatsApp (`thirdParty.whatsappStrong`) só no botão "Chamar no WhatsApp".

## Tipografia

- **Inter** em web e app, com a pilha do sistema como fallback. Fontes em `governance.forbiddenFonts` são proibidas.
- Escala fixa: 12 · 13 · 14 · 16 · 18 · 20 · 24 · 28 · 34 · 40 px. **Nada abaixo de 12 px.**
- Pesos: 400 corpo, 500 botão/aba/rótulo, 600 título, 700 número e preço. 800 e 900 saíram do sistema.
- **Caixa de frase** em todo título e rótulo ("Formas de pagamento", não "Formas de Pagamento"). Caixa-alta com espaçamento largo não é usada.

## Espaço, forma e elevação

- Espaçamento na grade de 4 px (`spacing.*`). Gutter de 16 px no celular e 24 px no desktop; seção com 48 px no celular e 80 px no desktop.
- Cantos: 12 px em **todo** botão e campo, 16 px em cartão, 24 px em sheet e modal, pílula só em chip, filtro, badge, avatar e toggle. O formato diz o que é ação e o que é filtro.
- Sombra só em camada que flutua (menu, sheet, modal). Chrome fixo (header, barra inferior) não tem sombra. No escuro, a elevação vem da superfície mais clara e da borda.

## Componentes base

| Componente | Regra principal |
|---|---|
| Botão | Variantes `primary`, `secondary`, `ghost`, `soft`, `danger`. Um `primary` por tela ou bloco. Altura 44 px (36 só no admin desktop, 48 no CTA do celular). Carregando: spinner no lugar do ícone e rótulo mantido. |
| Campo | Rótulo sempre visível acima. Borda `borderControl`. Erro abaixo do campo, com ícone e texto que diz o que fazer, `aria-invalid` e `aria-describedby`. |
| Chip e filtro | Pílula. Ativo usa `accentSoft` com texto `accent` e ícone de check. |
| Cartão | Fundo `canvas`, borda `border`, canto 16 px. No máximo 2 metadados sobre a foto. |
| Estado vazio, erro e carregando | O mascote **Bê** aparece no estado (boas-vindas, buscando, pensando, sucesso, erro, dormindo). Carregamento usa skeleton, não spinner centralizado. |

## Movimento

- Hover e cor: 120 ms. Dropdown e toast: 180 ms. Modal: 240 ms. Sheet: 320 ms com curva de gaveta.
- Toque: `scale(0.97)` com transição de `transform`. Nada de bounce.
- Ação repetida o dia todo (troca de aba da barra inferior) não anima.
- `prefers-reduced-motion`: durações caem para 0 a 100 ms e o toque não escala.

## Logo e mascote

- Logo azul sobre fundo claro (`assets/logos/divulgabh-logo.svg`), versão branca sobre fundo escuro ou azul (`divulgabh-logo-branco.svg`). Não recolorir, não esticar, não aplicar sombra.
- O **Bê**, a capivara mascote, fala com o público e ilustra estados (`assets/mascote/`). Não redesenhar nem gerar variações sem aprovação do dono da marca.

## Anti-padrões (vistos na auditoria e proibidos)

- Gradiente roxo decorativo, texto com gradiente, brilho com blur.
- "Métrica-herói": número gigante com rótulo em caixa-alta espaçada.
- Selo redundante ("Evento" dentro da lista de eventos).
- `outline: none` sem anel de foco substituto.
- Texto cinza abaixo de 4,5:1.
