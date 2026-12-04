# SASI Admin (Pajé): migração Figma → código

Fonte: arquivo **❖ SASI Pajé (Sumé DS)** (`oykYG9oCr2Cogato7F8yzb`), exportado em 4 dez. 2026.
O mapeamento completo de cada variável do Figma para o token correspondente está em [`figma-map.json`](./figma-map.json).

## Fase 1: tema (concluída)

A coleção **✦ SASI Theme** tem 72 variáveis em 6 modos. No código, elas viraram 70 tokens em `tokens/themes/<marca>-<tema>.json`, e todos apontam para os tokens do Sumé.

| Modo no Figma | Código |
|---|---|
| SASI (Guaraci Light) / (Jaci Dark) | `sasi` · `light` / `dark` |
| Distributor (Guaraci Light) / (Jaci Dark) | `distributor` · `light` / `dark` |
| Client (Guaraci Light) / (Jaci Dark) | `client` · `light` / `dark` |

### Novos nomes

| Figma | Código | Por quê |
|---|---|---|
| `text-color/text-*` · `fill-icon/fill-*` · `border-color/border-*` | `text.*` · `icon.*` · `border.*` | O grupo já diz o tipo, não precisa repetir no nome |
| `bg/bg-surface-*` | `surface.*` | |
| `bg/bg-color/bg-*` | `bg.*` | |
| `*-primary-color`, `bg-primary`, `border-primary` | `*.brand` | Essas cores mudam com a marca. Já `text-primary` é preto/branco, e os dois "primary" se confundiam |
| `bg-tertiary-blue-*` | `bg.tertiary-brand-*` | Não é azul em Distributor (violeta) nem em Client (teal) |
| `*-pure` | `*.on-color`; em borda, `border.inverse` | |
| `*-alert` | `*.warning` | Alinha com `bg.warning` |
| `tanjiro` | `tangerine` | Erro de digitação |
| `bg-surface-blue/green/tanjiro/yellow` | `surface.accent-*` | Não eram alpha, mas estavam no grupo alpha |

### Correções

1. **`bg.secondary-hover`** nos temas escuros de Distributor e Client usava o valor do tema claro (gray-100 40%). Agora usa gray-800 40%, como no SASI escuro.
2. **`bg.brand-active`** no Client escuro era Teal-800, igual ao claro. Agora é Teal-100, seguindo o padrão das outras marcas.
3. **`text-pure`, `fill-pure` e `text-primary`** apontavam para `Sumé/Pure/White` (#fcfcfd), que vem de uma coleção antiga do Sumé ("Global Colors"). Agora apontam para `color.pure.white` (#fcfcfc).
4. **`Distributors` e `System users`** foram removidas: eram variáveis de texto com o valor "String value", sem uso.

### Pendente: precisa de decisão de design

- **`text.blue`** é azul em SASI e Client, mas violeta em Distributor. Ou o token vira `text.brand`, ou passa a ser azul em todas as marcas.
- **Positivo em dois tons:** `border.positive` e `surface.accent-green` usam **Teal**, enquanto texto, ícone e fundo positivos usam **Green**.
- **`surface.code`** é preto literal (8% no claro e 30% no escuro). Não existe um alias equivalente no Sumé.

## Fase 2: componentes (próxima)

Inventário da página **Components**: cerca de 70 conjuntos de componentes (botão com 84 variantes, campos de texto e telefone, tabela, sidebar, diálogos, toasts, tooltips, cards, tags de status e outros), mais 45 componentes avulsos, dos quais cerca de 25 são ícones no estilo Lucide.

Dependências antigas que os componentes ainda usam e que serão trocadas na migração:

| Uso no Figma | Ocorrências | Destino no código |
|---|---|---|
| `Primitives/Padding/*` | ~3.600 | `spacing.*` |
| `Radius/radius-500` | 282 | `radius.full` |
| `Font Size/2XL` (32, variável já removida do Sumé) | 2 | `font-size.32` |
| Estilos de texto `SumeWeb/Circular Std/*` (biblioteca antiga) | 192 | `text.web.circular.*`, com valores idênticos |
| Estilo de texto `NSSG/Body14` (fonte **Sora**, de outra biblioteca) | 21 | `text.web.circular.body-14.regular` (a confirmar) |
| Sombra `$shadow-level-1` (antiga, **8%**) | 6 | ⚠️ A atual `shadow.light.level-1` do Sumé tem **24%**, então o Admin ficaria mais escuro |
| Sombra `$shadow-level-2` (antiga) | 4 | `shadow.light.level-2`, com valores idênticos |
| Cores do Sumé usadas direto, sem passar pelo tema (Indigo 700/900, gray-300, Red-500) | ~110 | Precisam de tokens de tema, senão não mudam com a marca nem com o tema |
| Texto sem estilo (Circular, Inter, DM Mono, tamanhos 13, 14,5, 18, 36 e 60) | ~180 | Precisam ser normalizados para os estilos do Sumé |

⚠️ **Licença de fonte:** o Admin usa **Circular Std** (Lineto), uma fonte paga. Para usá-la na web é preciso uma licença de webfont própria, que é diferente da licença de desktop do Figma.
