// Build do tema do SASI Admin: 3 marcas × claro/escuro, sempre apontando para os tokens do Sumé.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokens as sume } from '@sasi/sume-tokens';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const BRANDS = ['sasi', 'distributor', 'client'];
const THEMES = ['light', 'dark'];
const HEADER = 'Gerado automaticamente por packages/admin/build.mjs — não edite à mão.';

const lookup = (path) => path.split('.').reduce((n, k) => n?.[k], sume);
function flatten(node, path = [], out = []) {
  if (node && typeof node === 'object' && '$value' in node) out.push({ path, raw: node.$value });
  else for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) flatten(v, [...path, k], out);
  return out;
}
const isRef = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v);
function resolve(raw) {
  if (!isRef(raw)) return raw;
  const v = lookup(raw.slice(1, -1));
  if (v === undefined) throw new Error(`Referência não encontrada no Sumé: ${raw}`);
  return v;
}
const cssRef = (raw) => (isRef(raw) ? `var(--sume-${raw.slice(1, -1).split('.').join('-')})` : raw);
const cssName = (path) => `--sasi-${path.slice(1).join('-')}`; // remove o prefixo "theme"

const data = {};
for (const b of BRANDS) for (const t of THEMES) {
  const file = JSON.parse(await readFile(join(ROOT, 'tokens/themes', `${b}-${t}.json`), 'utf8'));
  data[`${b}-${t}`] = flatten(file);
}

// ---------- CSS ----------
const selector = (b, t) => {
  const s = [];
  if (b === 'sasi' && t === 'light') s.push(':root');
  if (b === 'sasi') s.push(`[data-sasi-theme="${t}"]`);
  s.push(t === 'light' ? `[data-sasi-brand="${b}"]` : `[data-sasi-brand="${b}"][data-sasi-theme="dark"]`);
  return s.join(',\n');
};
let css = `/* ${HEADER} */\n/* Requer @sasi/sume-tokens/css. Use data-sasi-brand e data-sasi-theme no MESMO elemento. */\n`;
for (const b of BRANDS) for (const t of THEMES) {
  const decls = data[`${b}-${t}`].map((x) => `  ${cssName(x.path)}: ${cssRef(x.raw)};`).join('\n');
  css += `\n${selector(b, t)} {\n${t === 'dark' ? '  color-scheme: dark;\n' : '  color-scheme: light;\n'}${decls}\n}\n`;
}

// ---------- JS / TS ----------
function nest(list) {
  const root = {};
  for (const { path, raw } of list) {
    let n = root;
    path.slice(1, -1).forEach((p) => (n = n[p] ??= {}));
    n[path.at(-1)] = resolve(raw);
  }
  return root;
}
const themes = {};
for (const b of BRANDS) themes[b] = Object.fromEntries(THEMES.map((t) => [t, nest(data[`${b}-${t}`])]));
const cssVars = nest(data['sasi-light'].map((x) => ({ ...x, raw: `var(${cssName(x.path)})` })));
function tsType(node, indent = '  ') {
  if (typeof node !== 'object') return 'string';
  return `{\n${Object.entries(node).map(([k, v]) => `${indent}readonly ${JSON.stringify(k)}: ${tsType(v, indent + '  ')};`).join('\n')}\n${indent.slice(2)}}`;
}
const js = `// ${HEADER}\n/** Valores resolvidos (hex) por marca e tema. */\nexport const themes = ${JSON.stringify(themes, null, 2)};\n\n` +
  `/** Referências às variáveis CSS do tema — seguem data-sasi-brand / data-sasi-theme em tempo de execução. */\nexport const theme = ${JSON.stringify(cssVars, null, 2)};\n`;
const dts = `// ${HEADER}\nexport type SasiBrand = 'sasi' | 'distributor' | 'client';\nexport type SasiTheme = 'light' | 'dark';\n` +
  `export type SasiThemeTokens = ${tsType(themes.sasi.light)};\n` +
  `export declare const themes: Record<SasiBrand, Record<SasiTheme, SasiThemeTokens>>;\nexport declare const theme: SasiThemeTokens;\n`;

await rm(DIST, { recursive: true, force: true });
await mkdir(join(DIST, 'css'), { recursive: true });
await mkdir(join(DIST, 'js'), { recursive: true });
await writeFile(join(DIST, 'css', 'theme.css'), css);
await writeFile(join(DIST, 'js', 'index.js'), js);
await writeFile(join(DIST, 'js', 'index.d.ts'), dts);
console.log(`SASI Admin: ${data['sasi-light'].length} tokens de tema × ${BRANDS.length * THEMES.length} combinações.`);
