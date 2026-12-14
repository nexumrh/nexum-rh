// Testes automáticos dos cálculos de folha, férias, 13º, rescisão e banco de horas.
// Uso: node testar-calculos.mjs <index.html>
import fs from 'fs'; import { execFileSync } from 'child_process'; import { createRequire } from 'module';
import path from 'path'; import os from 'os';
const aqui = path.dirname(new URL(import.meta.url).pathname);
const idx = process.argv[2] || path.join(aqui, '..', 'index.html');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'calc-')), 'calculos.cjs');
execFileSync('node', [path.join(aqui, 'extrair-calculos.mjs'), idx, tmp], { stdio: 'ignore' });
const C = createRequire(import.meta.url)(tmp);
const casos = JSON.parse(fs.readFileSync(path.join(aqui, 'casos-calculo.json'), 'utf8'));
let ok = 0, falhou = 0, conhecidas = 0; const linhas = [];
const perto = (a, b) => typeof b === 'number' ? Math.abs((+a || 0) - b) <= 0.011 : a === b;
function conferir(grupo, caso, obtido, esperado) {
  const dif = [];
  for (const [k, v] of Object.entries(esperado)) {
    if (k === 'linhas') { for (const [rot, val] of Object.entries(v)) { const l = obtido.__linhas.find(x => x[0] === rot); if (!l || !perto(l[1], val)) dif.push(`${rot}: esperado ${val}, saiu ${l ? l[1] : 'nada'}`); } continue; }
    if (!perto(obtido[k], v)) dif.push(`${k}: esperado ${v}, saiu ${obtido[k]}`);
  }
  if (!dif.length) { ok++; linhas.push(`OK    ${grupo}: ${caso.nome}`); }
  else if (caso.conhecida) { conhecidas++; linhas.push(`CONHECIDA ${grupo}: ${caso.nome} | ${dif.join('; ')}`); }
  else { falhou++; linhas.push(`FALHOU ${grupo}: ${caso.nome} | ${dif.join('; ')}`); }
}
for (const c of casos.inss) conferir('INSS', c, { v: C.calcINSS(c.salario) }, { v: c.esperado });
for (const c of casos.irrf) { const inss = C.calcINSS(c.salario); conferir('IRRF', c, { v: (C.calcIRRF.length >= 4 ? C.calcIRRF(c.salario, inss, c.dep, c.pensao || 0) : C.calcIRRF(c.salario - (c.pensao || 0), inss, c.dep)) }, { v: c.esperado }); }
for (const c of casos.folha) conferir('Folha', c, C.folhaItem(c.item), c.esperado);
for (const c of casos.ferias) conferir('Férias', c, C.calcFerias(c.colab, c.dias, c.abono, c.d13), c.esperado);
for (const c of casos.rescisao) { const r = C.calcResc(c.dados); r.__linhas = [...r.prov, ...r.desc, ...r.info]; conferir('Rescisão', c, r, c.esperado); }
for (const c of casos.decimo) { C.S.data = { config: {}, folhas: [], ferias: [] }; conferir('13º', c, C.calc13(c.colab, c.ano) || {}, c.esperado); }
for (const c of casos.bancoHoras) { const r = C.extratoBH('x', c.ponto, c.bh, null, null); conferir('Banco de horas', c, { saldo: r.saldo, lancamentos: r.ev.length }, c.esperado); }
console.log(linhas.join('\n'));
console.log(`\n${ok} certos, ${falhou} errados, ${conhecidas} diferenças já conhecidas (ver LEIA-ME)`);
process.exit(falhou ? 1 : 0);
