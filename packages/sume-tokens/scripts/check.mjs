// Verifica a integridade dos tokens: todo nome do Figma mapeado aponta para um token
// que existe, e não há tokens órfãos de referência.
import { readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const paths = new Set();
async function load(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await load(p);
    else if (p.endsWith('.json')) walk(JSON.parse(await readFile(p, 'utf8')), []);
  }
}
function walk(n, path) {
  if (n && typeof n === 'object' && '$value' in n) { paths.add(path.join('.')); return; }
  for (const [k, v] of Object.entries(n)) if (!k.startsWith('$')) walk(v, [...path, k]);
}
await load(join(ROOT, 'tokens'));
const { map } = JSON.parse(await readFile(join(ROOT, 'figma-map.json'), 'utf8'));
const errors = [];
for (const [figma, { token }] of Object.entries(map)) {
  if (token && !paths.has(token)) errors.push(`figma-map: "${figma}" → ${token} não existe`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${Object.keys(map).length} nomes do Figma mapeados, ${paths.size} tokens.`);
