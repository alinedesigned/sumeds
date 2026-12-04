# Migração Figma → código (dezembro de 2026)

Fonte: arquivo **❖ Sumé DS** (`smxsORypQEdEMPuSrCxhso`), exportado em 4 dez. 2026.
O mapeamento completo de cada nome do Figma para o token correspondente está em [`figma-map.json`](./figma-map.json): 429 entradas, cada uma com uma nota quando algo mudou.

## O que foi migrado

| Figma | Código | Qtd. |
|---|---|---|
| Coleção `02: Global Colors` | `color.<família>.<passo>` e `color.<família>.alpha.<passo>-<opacidade>` | 240 |
| Coleção `Primitives` | `spacing`, `size`, `radius`, `border-width`, `opacity`, `font-size`, `line-height` | 82 → 79, mais 10 primitivos novos de família, peso e letter-spacing |
| Coleção `Semantic tokens` (Large/Default/Small) | `component.*` em `tokens/modes/*.json` | 17 → 16 |
| Coleção `Typography` (Large/Regular/Small) | `type.*` em `tokens/modes/*.json` | 28 |
| 54 estilos de texto (5 famílias) | `text.web.*` e `text.mobile.*` (tipo `typography`) | 54 |
| 8 estilos de efeito | `shadow.light.level-N`, `shadow.dark.level-N` | 8 |

## Convenções adotadas

- **Nomes em kebab-case e minúsculos.** O prefixo duplicado `Sumé/Sumé/` saiu.
- **Escala de cor:** fica só o primeiro número (`gray-100 (800)` → `color.gray.100`). A escala invertida entre parênteses continua registrada no `figma-map.json`.
- **Modos → escalas:** `Large / Default (ou Regular) / Small` viraram `large / default / small` nas duas coleções. Antes, uma coleção dizia "Default" e a outra "Regular".
- **Primitivos novos para permitir referência:** `font-size` 11, 18, 56 e 72 e `line-height` 11, 36, 44 e 48 eram usados pela tipografia, mas não existiam como primitivos.

## Correções feitas

1. `Padding/*` foi unificado com `Spacing/*`, que tem valores idênticos.
2. `Opacity/Insense` virou `opacity.intense` (erro de digitação).
3. `Transparency` (0–100) foi normalizado para 0–1 e entrou em `opacity.0…100`.
4. `Radius/radius-500` e `Radius/full` viraram um só `radius.full`, porque o efeito visual é o mesmo (pílula).
5. `Frames/Number` e `Frames/Number 2` foram removidas: valiam 0 e não tinham uso.
6. `New group/fill-container-*` virou `size.fill-container.small|medium|large`.
7. `Card/card-radius` apontava para Spacing. Agora aponta para Radius, com os mesmos valores.
8. `button-icon-width` e `button-icon-height` eram sempre iguais e viraram `component.button.filled.icon-size`.
9. `Web/NotoArabic/Headline/H4` usava **Inter Bold**. Agora usa Noto Sans Arabic Bold, como H5 e H6.
10. Em `labelLarge` e `bodySmallline`, a altura de linha estava ligada a `Spacing/spacing-16`. Agora está ligada a `type.line-height.sm`, que também vale 16 nos modos default e small. No modo large passa a valer 24.
11. `bodySmallBold` estava sem altura de linha ligada. Agora usa `type.line-height.xs`.
12. Nomes ajustados: `Xss` → `2xs`, `Xs` → `xs`, `bodySmallline` → `body-small`, `padding-height/width` → `padding-y/x`.

## Pendente: precisa de decisão de design

- **O modo padrão no Figma é Large.** Nas coleções do Figma, o primeiro modo (Large) é o padrão. Por isso os estilos de texto do Figma mostram os valores de Large. No código, a escala padrão é `default`, como indica o nome. Se o produto deve nascer em Large, basta trocar a escala padrão no `build.mjs`.
- **`type.size.4xl` no modo large** vale 48, menos que `3xl` (72). Os valores foram mantidos.
- **`text.mobile.*.display-large`** tem font-size 72 com line-height 48 no modo large, e as linhas vão se sobrepor. Os valores foram mantidos.
- **`Web/Inter/BodyText12/Medium`** usa Inter Semi Bold (600), não Medium (500). Mantive 600, que é o que aparece no Figma.
- **Escopos das variáveis no Figma:** todas estão como `ALL_SCOPES`. Restringir os escopos (só GAP para spacing, só CORNER_RADIUS para radius e assim por diante) limpa os seletores dos designers.
- **Cores semânticas:** o Sumé só tem paleta (modo Light). Superfície, texto, borda e estados devem ficar nos DS filhos (Admin, Monitoring, App), apontando para `color.*` do Sumé.
