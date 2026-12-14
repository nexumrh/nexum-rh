// Monta o HTML publicado a partir das partes: junta o modelo com os .js, minificando cada parte.
// Uso: node ferramentas/montar.mjs src/rh index.html            (grava index.html)
//      node ferramentas/montar.mjs src/rh index.html --conferir (só compara, não grava)
import fs from 'fs'; import path from 'path';
import { minify, MIN, RE_PARTE } from './comum.mjs';
const [, , pasta, alvo, op] = process.argv;
if (!pasta || !alvo) { console.error('uso: node montar.mjs <pasta> <arquivo.html> [--conferir]'); process.exit(2); }
const modelo = fs.readdirSync(pasta).find(f => f.endsWith('.modelo.html'));
const tpl = fs.readFileSync(path.join(pasta, modelo), 'utf8');
let out = '', fim = 0;
for (const m of tpl.matchAll(RE_PARTE)) {
  const rel = m[2];
  const txt = rel.endsWith('/') ? fs.readdirSync(path.join(pasta, rel)).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(pasta, rel, f), 'utf8')).join('\n') : fs.readFileSync(path.join(pasta, rel), 'utf8');
  let code;
  if (rel.endsWith('.cru.js')) code = txt.replace(/\n$/, '');
  else { try { code = await minify(txt, MIN); } catch (e) { console.error(`erro de sintaxe em ${rel}: ${e.message} (linha ${e.line})`); process.exit(1); } }
  if (code.includes('</script')) { console.error(`${rel} tem "</script" dentro do código`); process.exit(1); }
  out += tpl.slice(fim, m.index) + `<script>${m[1]}${code}${m[3]}</script>`; fim = m.index + m[0].length;
}
out += tpl.slice(fim);
if (op === '--conferir') {
  const atual = fs.readFileSync(alvo, 'utf8');
  if (atual === out) { console.log(`${alvo} está igual às partes`); process.exit(0); }
  let k = 0; while (atual[k] === out[k]) k++;
  console.log(`${alvo} difere das partes a partir do byte ${k}:\n  publicado: ${JSON.stringify(atual.slice(k - 40, k + 60))}\n  partes:    ${JSON.stringify(out.slice(k - 40, k + 60))}\nSe alguém mexeu direto no ${alvo}, rode dividir.mjs de novo; se mexeu nas partes, rode montar.mjs sem --conferir.`);
  process.exit(1);
}
fs.writeFileSync(alvo, out); console.log(`${alvo} montado (${out.length} bytes)`);
