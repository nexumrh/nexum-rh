// Divide um HTML grande (index.html do RH) em partes legíveis: um modelo HTML e um arquivo .js por bloco <script>.
// Uso: node ferramentas/dividir.mjs index.html src/rh
// Cada bloco minificado vira um arquivo formatado (identado). Blocos escritos à mão ficam como estão (marcados "cru").
import fs from 'fs'; import path from 'path';
import { minify, MIN, BONITO, RE_SCRIPT, acorn } from './comum.mjs';
const LIMITE = 150000, PEDACO = 60000;
// Corta um bloco grande já formatado em pedaços, sempre entre comandos de nível de topo.
function pedacos(texto) {
  const ast = acorn.parse(texto, { ecmaVersion: 'latest', sourceType: 'script' });
  const cortes = [0]; let ini = 0;
  for (const n of ast.body) if (n.start - ini >= PEDACO) { cortes.push(n.start); ini = n.start; }
  cortes.push(texto.length);
  return cortes.slice(0, -1).map((c, i) => { const t = texto.slice(c, cortes[i + 1]); const nome = (t.match(/(?:function\s+|(?:const|let|var)\s+)([A-Za-z_$][\w$]*)/) || [])[1] || 'parte'; return { t: t.replace(/\s+$/, ''), nome }; });
}
const [, , arq, pasta] = process.argv;
if (!arq || !pasta) { console.error('uso: node dividir.mjs <arquivo.html> <pasta>'); process.exit(2); }
const html = fs.readFileSync(arq, 'utf8');
fs.rmSync(path.join(pasta, 'js'), { recursive: true, force: true });
fs.mkdirSync(path.join(pasta, 'js'), { recursive: true });
const blocos = [...html.matchAll(RE_SCRIPT)];
let saida = '', fim = 0, n = 0; const lista = [];
for (const m of blocos) {
  const bruto = m[1]; const lead = bruto.match(/^\s*/)[0]; const trail = bruto.match(/\s*$/)[0]; const src = bruto.trim();
  const nn = String(n).padStart(2, '0');
  const nome1 = (src.match(/(?:function\s+|(?:const|let|var)\s+)([A-Za-z_$][\w$]*)/) || [])[1] || 'bloco';
  let texto, cru = false;
  try {
    const bonito = await minify(src, BONITO);
    const volta = await minify(bonito, MIN);
    if (volta === src) texto = bonito;
    else {
      // aceita só se a diferença for de parênteses redundantes (mesmo código)
      const tira = (s) => s.replace(/[()]/g, '');
      if (tira(volta) === tira(src) && Math.abs(volta.length - src.length) < 20) texto = bonito; else { texto = src; cru = true; }
    }
  } catch { texto = src; cru = true; }
  let rel;
  if (!cru && texto.length > LIMITE) {
    rel = `js/${nn}-${nome1}/`; fs.mkdirSync(path.join(pasta, rel), { recursive: true });
    pedacos(texto).forEach((p, i) => fs.writeFileSync(path.join(pasta, rel, `${String(i + 1).padStart(3, '0')}-${p.nome}.js`), p.t + '\n'));
  } else {
    rel = `js/${nn}-${nome1}${cru ? '.cru' : ''}.js`;
    fs.writeFileSync(path.join(pasta, rel), texto + '\n');
  }
  saida += html.slice(fim, m.index) + `<script>${lead}/*@parte ${rel}*/${trail}</script>`;
  fim = m.index + m[0].length; lista.push(`${rel}  (${src.length} bytes${cru ? ', escrito à mão, fica como está' : ''})`); n++;
}
saida += html.slice(fim);
fs.writeFileSync(path.join(pasta, path.basename(arq).replace(/\.html$/, '.modelo.html')), saida);
fs.writeFileSync(path.join(pasta, 'PARTES.txt'), lista.join('\n') + '\n');
console.log(`${n} partes em ${pasta}`);
