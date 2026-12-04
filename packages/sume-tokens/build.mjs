// Build dos tokens do Sumé: resolve as referências com Style Dictionary e gera
// CSS (web), JS/TS (React) e Dart (Flutter) para as três escalas (large, default, small).
import StyleDictionary from 'style-dictionary';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const DART_LIB = join(ROOT, 'flutter', 'lib');
const SCALES = ['default', 'large', 'small'];
const PREFIX = 'sume';
const HEADER = 'Gerado automaticamente por packages/sume-tokens/build.mjs — não edite à mão.';

// ---------- 1. Resolver tokens por escala ----------
async function resolve(scale) {
  const sd = new StyleDictionary({
    source: [
      join(ROOT, 'tokens/primitives/**/*.json'),
      join(ROOT, `tokens/modes/${scale}.json`),
      join(ROOT, 'tokens/text-styles.json'),
    ],
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: { raw: { transforms: [] } },
  });
  const tree = await sd.exportPlatform('raw');
  const flat = [];
  (function walk(node, path) {
    if (node && typeof node === 'object' && '$value' in node) {
      flat.push({ path, type: node.$type, value: node.$value });
      return;
    }
    for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) walk(v, [...path, k]);
  })(tree, []);
  return flat;
}

const byScale = {};
for (const s of SCALES) byScale[s] = await resolve(s);
const key = (t) => t.path.join('.');
const defaults = new Map(byScale.default.map((t) => [key(t), t]));
const scaleDependent = new Set();
for (const s of SCALES) for (const t of byScale[s]) {
  if (JSON.stringify(t.value) !== JSON.stringify(defaults.get(key(t))?.value)) scaleDependent.add(key(t));
}

// ---------- helpers ----------
const px = (v) => (typeof v === 'number' ? v : parseFloat(v));
const cssFamily = (arr) => (Array.isArray(arr) ? arr : [arr]).map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
const cssLineHeight = (v) => (typeof v === 'number' ? String(v) : v);
const cssShadow = (s) => `${s.offsetX} ${s.offsetY} ${s.blur} ${s.spread} ${s.color}`;

function cssValue(t) {
  switch (t.type) {
    case 'fontFamily': return cssFamily(t.value);
    case 'shadow': return cssShadow(t.value);
    default: return String(t.value);
  }
}
const cssVar = (path) => `--${PREFIX}-${path.join('-')}`;

// ---------- 2. CSS ----------
function cssDecls(tokens, onlyKeys) {
  const out = [];
  for (const t of tokens) {
    if (onlyKeys && !onlyKeys.has(key(t))) continue;
    if (t.type === 'typography') {
      const v = t.value;
      out.push(`  ${cssVar([...t.path, 'font-family'])}: ${cssFamily(v.fontFamily)};`);
      out.push(`  ${cssVar([...t.path, 'font-weight'])}: ${v.fontWeight};`);
      out.push(`  ${cssVar([...t.path, 'font-size'])}: ${v.fontSize};`);
      out.push(`  ${cssVar([...t.path, 'line-height'])}: ${cssLineHeight(v.lineHeight)};`);
      out.push(`  ${cssVar([...t.path, 'letter-spacing'])}: ${v.letterSpacing};`);
    } else {
      out.push(`  ${cssVar(t.path)}: ${cssValue(t)};`);
    }
  }
  return out.join('\n');
}

async function buildCss() {
  let css = `/* ${HEADER} */\n\n:root,\n[data-sume-scale="default"] {\n${cssDecls(byScale.default)}\n}\n`;
  for (const s of SCALES.filter((x) => x !== 'default')) {
    css += `\n[data-sume-scale="${s}"] {\n${cssDecls(byScale[s], scaleDependent)}\n}\n`;
  }
  let classes = `/* ${HEADER} */\n/* Classes utilitárias de texto. Requer sume.css. */\n`;
  for (const t of byScale.default.filter((x) => x.type === 'typography')) {
    const p = t.path;
    classes += `\n.${PREFIX}-${p.join('-')} {\n` +
      ['font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing']
        .map((prop) => `  ${prop}: var(${cssVar([...p, prop])});`).join('\n') + '\n}\n';
  }
  await mkdir(join(DIST, 'css'), { recursive: true });
  await writeFile(join(DIST, 'css', 'sume.css'), css);
  await writeFile(join(DIST, 'css', 'sume-text.css'), classes);
}

// ---------- 3. JS / TS ----------
function jsValue(t) {
  if (t.type === 'fontFamily') return cssFamily(t.value);
  if (t.type === 'shadow') return cssShadow(t.value);
  if (t.type === 'typography') {
    const v = t.value;
    return { fontFamily: cssFamily(v.fontFamily), fontWeight: v.fontWeight, fontSize: v.fontSize,
      lineHeight: cssLineHeight(v.lineHeight), letterSpacing: v.letterSpacing };
  }
  return t.value;
}
function nest(tokens, leaf) {
  const root = {};
  for (const t of tokens) {
    let n = root;
    t.path.slice(0, -1).forEach((p) => (n = n[p] ??= {}));
    n[t.path.at(-1)] = leaf(t);
  }
  return root;
}
function tsType(node, indent = '  ') {
  if (node === null || typeof node !== 'object') return typeof node;
  const isTypo = 'fontFamily' in node && 'fontSize' in node;
  if (isTypo) return '{ fontFamily: string; fontWeight: number; fontSize: string; lineHeight: string; letterSpacing: string }';
  const lines = Object.entries(node).map(([k, v]) => `${indent}readonly ${JSON.stringify(k)}: ${tsType(v, indent + '  ')};`);
  return `{\n${lines.join('\n')}\n${indent.slice(2)}}`;
}
async function buildJs() {
  const trees = Object.fromEntries(SCALES.map((s) => [s, nest(byScale[s], jsValue)]));
  await mkdir(join(DIST, 'js'), { recursive: true });
  const js = `// ${HEADER}\n` +
    SCALES.map((s) => `const ${s}Scale = ${JSON.stringify(trees[s], null, 2)};`).join('\n\n') +
    `\n\n/** Tokens na escala padrão. */\nexport const tokens = defaultScale;\n` +
    `/** Tokens por escala (equivalente aos modos Large / Default / Small do Figma). */\n` +
    `export const tokensByScale = { large: largeScale, default: defaultScale, small: smallScale };\n` +
    `export default tokens;\n`;
  const dts = `// ${HEADER}\nexport type SumeTokens = ${tsType(trees.default)};\n` +
    `export type SumeScale = 'large' | 'default' | 'small';\n` +
    `export declare const tokens: SumeTokens;\nexport declare const tokensByScale: Record<SumeScale, SumeTokens>;\nexport default tokens;\n`;
  await writeFile(join(DIST, 'js', 'index.js'), js);
  await writeFile(join(DIST, 'js', 'index.d.ts'), dts);
}

// ---------- 4. Dart / Flutter ----------
const camel = (parts) => {
  let s = '';
  for (const raw of parts) {
    const segs = raw.split('-').filter(Boolean);
    for (const seg of segs) {
      if (!s) { s = seg; continue; }
      // separa números consecutivos ("100" + "40" → "100_40") para não ficarem ambíguos
      s += /^\d/.test(seg) && /\d$/.test(s) ? `_${seg}` : seg[0].toUpperCase() + seg.slice(1);
    }
  }
  return s;
};
const DART_PREFIX = { spacing: 's', size: 'size', radius: 'r', 'border-width': 'w', opacity: 'o',
  'font-size': 'fs', 'line-height': 'lh', 'font-weight': 'w', 'letter-spacing': 'ls', 'font-family': '' };
function dartIdent(group, rest) {
  let id = camel(rest);
  if (/^\d/.test(id)) id = (DART_PREFIX[group] ?? 'v') + id;
  if (['default', 'new', 'class', 'const'].includes(id)) id += 'Value';
  return id;
}
const dartColor = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 6) h += 'ff';
  return `Color(0x${(h.slice(6, 8) + h.slice(0, 6)).toUpperCase()})`;
};
const dartNum = (v) => { const n = px(v); return Number.isInteger(n) ? `${n}.0` : String(n); };
const dartWeight = (w) => `FontWeight.w${w}`;
function dartTextStyle(v) {
  const fam = Array.isArray(v.fontFamily) ? v.fontFamily : [v.fontFamily];
  const size = px(v.fontSize);
  const height = typeof v.lineHeight === 'number' ? v.lineHeight : px(v.lineHeight) / size;
  const fallback = fam.slice(1).filter((f) => !['system-ui', 'sans-serif'].includes(f));
  return `TextStyle(fontFamily: '${fam[0]}'${fallback.length ? `, fontFamilyFallback: [${fallback.map((f) => `'${f}'`).join(', ')}]` : ''}, ` +
    `fontWeight: ${dartWeight(v.fontWeight)}, fontSize: ${dartNum(size)}, height: ${+height.toFixed(4)}, letterSpacing: ${dartNum(v.letterSpacing)})`;
}
function dartValue(t) {
  switch (t.type) {
    case 'color': return ['Color', dartColor(t.value)];
    case 'dimension': case 'number': return ['double', dartNum(t.value)];
    case 'fontWeight': return ['FontWeight', dartWeight(t.value)];
    case 'fontFamily': return ['String', `'${(Array.isArray(t.value) ? t.value : [t.value])[0]}'`];
    case 'typography': return ['TextStyle', dartTextStyle(t.value)];
    case 'shadow': {
      const s = t.value;
      return ['BoxShadow', `BoxShadow(color: ${dartColor(s.color)}, offset: Offset(${dartNum(s.offsetX)}, ${dartNum(s.offsetY)}), blurRadius: ${dartNum(s.blur)}, spreadRadius: ${dartNum(s.spread)})`];
    }
    default: throw new Error(`tipo sem suporte em Dart: ${t.type} (${key(t)})`);
  }
}
const pascal = (s) => camel([s]).replace(/^./, (c) => c.toUpperCase());

async function buildDart() {
  const statics = byScale.default.filter((t) => !scaleDependent.has(key(t)));
  const groups = new Map();
  for (const t of statics) {
    // text.web.* vira SumeTextWeb; o resto agrupa pelo primeiro segmento
    const depth = t.path[0] === 'text' ? 2 : 1;
    const cls = 'Sume' + t.path.slice(0, depth).map(pascal).join('');
    if (!groups.has(cls)) groups.set(cls, []);
    groups.get(cls).push(t);
  }
  let out = `// ${HEADER}\n// ignore_for_file: constant_identifier_names\n\nimport 'package:flutter/painting.dart';\n`;
  for (const [cls, toks] of groups) {
    out += `\nabstract final class ${cls} {\n`;
    for (const t of toks) {
      const depth = t.path[0] === 'text' ? 2 : 1;
      const [type, val] = dartValue(t);
      out += `  static const ${type} ${dartIdent(t.path[0], t.path.slice(depth))} = ${val};\n`;
    }
    out += '}\n';
  }
  // escala: tokens que mudam entre Large / Default / Small
  const dep = byScale.default.filter((t) => scaleDependent.has(key(t)));
  const fields = dep.map((t) => ({ k: key(t), id: camel(t.path), type: dartValue(t)[0] }));
  out += `\n/// Tokens que variam com a escala (modos Large / Default / Small do Figma).\n`;
  out += `/// Use \`SumeScale.regular\`, \`SumeScale.large\` ou \`SumeScale.small\`.\nfinal class SumeScale {\n  const SumeScale._({\n`;
  out += fields.map((f) => `    required this.${f.id},`).join('\n') + '\n  });\n\n';
  out += fields.map((f) => `  final ${f.type} ${f.id};`).join('\n') + '\n';
  for (const s of SCALES) {
    const name = s === 'default' ? 'regular' : s;
    const map = new Map(byScale[s].map((t) => [key(t), t]));
    out += `\n  static const ${name} = SumeScale._(\n` +
      fields.map((f) => `    ${f.id}: ${dartValue(map.get(f.k))[1]},`).join('\n') + '\n  );\n';
  }
  out += '}\n';
  await mkdir(DART_LIB, { recursive: true });
  await writeFile(join(DART_LIB, 'sume_tokens.dart'), out);
}

await rm(DIST, { recursive: true, force: true });
await Promise.all([buildCss(), buildJs(), buildDart()]);
console.log(`Sumé tokens: ${byScale.default.length} tokens, ${scaleDependent.size} variam por escala.`);
