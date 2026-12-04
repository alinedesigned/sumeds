# @sasi/sume-tokens

Design tokens do **Sumé**, a base de todos os design systems da SASI. O Sumé guarda **só tokens**: os componentes ficam nos DS filhos (Admin, Monitoring e App).

```
tokens/
  primitives/   color, dimension (spacing, size, radius, border-width, opacity), typography, shadow
  modes/        large.json · default.json · small.json  → tokens que mudam com a escala (type.*, component.*)
  text-styles.json   estilos de texto compostos (text.web.*, text.mobile.*)
figma-map.json  nome no Figma → token no código
```

Formato: [W3C Design Tokens (DTCG)](https://www.designtokens.org/), com `$type` e `$value`. As referências usam `{grupo.token}`.

## Build

```bash
npm install        # na raiz do monorepo
npm run build      # gera dist/ e flutter/lib/
npm run check      # valida o figma-map.json contra os tokens
```

| Saída | Arquivo | Para quem |
|---|---|---|
| CSS custom properties | `dist/css/sume.css` | Web (Admin, Monitoring) |
| Classes de texto | `dist/css/sume-text.css` | Web |
| JS + TypeScript | `dist/js/index.js`, `index.d.ts` | React |
| Dart | `flutter/lib/sume_tokens.dart` | Flutter (App) |

## Uso

### CSS

```css
@import '@sasi/sume-tokens/css';
@import '@sasi/sume-tokens/css/text';

.card {
  padding: var(--sume-component-card-padding);
  border-radius: var(--sume-component-card-radius);
  background: var(--sume-color-gray-10);
  box-shadow: var(--sume-shadow-light-level-1);
}
```

```html
<!-- escala: default (sem atributo), large ou small, em qualquer nível da árvore -->
<body data-sume-scale="large">
  <h1 class="sume-text-mobile-noto-sans-headline-large">Olá</h1>
</body>
```

### React / TypeScript

```ts
import { tokens, tokensByScale } from '@sasi/sume-tokens';

tokens.color.primary['500'];                     // '#005bff'
tokensByScale.large.component.button.filled.height; // '56px'
tokens.text.web.inter.h4;                         // { fontFamily, fontWeight, fontSize, lineHeight, letterSpacing }
```

### Flutter

```yaml
# pubspec.yaml do app
dependencies:
  sume_tokens:
    git:
      url: https://github.com/alinedesigned/sumeds
      path: packages/sume-tokens/flutter
```

```dart
import 'package:sume_tokens/sume_tokens.dart';

Container(
  padding: EdgeInsets.all(SumeSpacing.s16),
  decoration: BoxDecoration(
    color: SumeColor.primary500,
    borderRadius: BorderRadius.circular(SumeRadius.r8),
    boxShadow: [SumeShadow.lightLevel1],
  ),
  child: Text('Olá', style: SumeScale.regular.textMobileNotoSansLabelMedium),
);
```

Os tokens que mudam com a escala ficam em `SumeScale.large`, `SumeScale.regular` e `SumeScale.small`. Todo o resto é constante estática.

## Como atualizar a partir do Figma

1. Edite o JSON em `tokens/`. Ele é a fonte de verdade a partir de agora.
2. Se o nome no Figma mudou, atualize `figma-map.json`.
3. Rode `npm run build && npm run check` e faça o commit dos arquivos gerados junto.

Para ver o que mudou na migração e o que ainda depende de decisão, leia [MIGRATION.md](./MIGRATION.md).
