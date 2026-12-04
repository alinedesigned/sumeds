# @sasi/admin

SASI Admin Design System (**Pajé**), construído sobre o [Sumé](../sume-tokens).

Por enquanto este pacote contém o **tema**: 70 tokens semânticos de cor para 3 marcas (SASI, Distributor e Client), cada uma em claro (Guaraci) e escuro (Jaci). Todos os tokens apontam para o Sumé. Os componentes React entram na fase 2 (veja [MIGRATION.md](./MIGRATION.md)).

## Uso

```css
@import '@sasi/sume-tokens/css';
@import '@sasi/admin/css/theme';

.panel {
  background: var(--sasi-surface-secondary);
  color: var(--sasi-text-primary);
  border: 1px solid var(--sasi-border-gray-subtle);
}
.panel button { background: var(--sasi-bg-brand); color: var(--sasi-text-on-color); }
.panel button:hover { background: var(--sasi-bg-brand-hover); }
```

```html
<!-- sem atributos = SASI claro; os dois atributos vão no MESMO elemento -->
<html data-sasi-brand="distributor" data-sasi-theme="dark">
```

```ts
import { theme, themes } from '@sasi/admin';

theme.bg.brand;                  // 'var(--sasi-bg-brand)': segue a marca e o tema ativos
themes.client.dark.text.brand;   // '#54b9af': valor fixo, útil para gráficos e canvas
```

## Grupos de tokens

`text` · `icon` · `border` · `surface` · `bg` · `input` · `illustration`

| Sufixo | Significado |
|---|---|
| `brand` | Cor da marca: Primary (SASI), Violet (Distributor) ou Teal (Client) |
| `on-color` | Texto ou ícone sobre fundo colorido |
| `-hover` / `-active` | Estados de interação |
| `-subtle` / `-alpha` | Versões suaves e translúcidas |

## Build

Na raiz do monorepo, rode `npm run build`. O Sumé é gerado primeiro e o Admin depois.
