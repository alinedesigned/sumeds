# sumeds

Monorepo dos design systems da SASI.

```
Sumé (tokens) ──┬──▶ SASI Admin DS        (web · React)
                ├──▶ SASI Monitoring DS   (web · React)
                └──▶ SASI App DS          (mobile · Flutter)
```

| Pacote | Status | Conteúdo |
|---|---|---|
| [`packages/sume-tokens`](./packages/sume-tokens) | ✅ v0.1.0 | Tokens de cor, espaçamento, tamanho, raio, borda, opacidade, tipografia e sombra, com saída em CSS, TS e Dart |
| [`packages/admin`](./packages/admin) | 🟡 v0.1.0 (tema) | Tema por marca (SASI, Distributor e Client) × claro/escuro; componentes React na fase 2 |
| `packages/monitoring` | ⏳ | Componentes do SASI Monitoring |
| `packages/app` | ⏳ | Componentes do SASI App (Flutter) |

Regra da casa: **os DS filhos nunca declaram valor bruto.** Toda cor, espaçamento e fonte vem de `@sasi/sume-tokens`.

```bash
npm install
npm run build
npm run check
```
