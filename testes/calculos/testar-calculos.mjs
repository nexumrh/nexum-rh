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
// os casos abaixo são de 2026: fixa o ano das tabelas para o teste não mudar de resultado com a data de hoje
C.S.tabRef = 2026;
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
// Escala 5x2: limite semanal, divisor, escala de cada dia, avisos e férias
if (casos.jornada5x2) {
  const J = casos.jornada5x2;
  const arg = v => typeof v === 'string' && v.startsWith('@esc:') ? JSON.parse(JSON.stringify(J.escalas[v.slice(5)])) : typeof v === 'string' && v.startsWith('@dia:') ? C.pd(v.slice(5)) : Array.isArray(v) ? v.map(arg) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, arg(x)])) : v;
  for (const c of J.casos) {
    C.S.data = { config: c.config || {}, folhas: [], ferias: [] };
    let r; try { r = C[c.fn](...arg(c.args)); } catch (e) { r = { erro: e.message }; }
    let o = Array.isArray(r) ? { qtd: r.length, texto: r.join(' | ') } : r && typeof r === 'object' ? { ...r } : { v: r };
    if (c.esperado.contem) o.contem = String(o.texto || '').includes(c.esperado.contem) ? c.esperado.contem : `(não achei) ${o.texto || JSON.stringify(r)}`;
    conferir('Escala 5x2', c, o, c.esperado);
  }
}
// Tabelas por ano: cada mês usa as tabelas do próprio ano (salário mínimo de 2027: Decreto 13.219/2026)
if (casos.tabelasPorAno) {
  for (const c of casos.tabelasPorAno) {
    const itens = {};
    C.S.data = { config: c.config || {}, folhas: (c.folhas || []).map((f) => ({ comp: f.comp, itens: f.itens.map((i) => (itens[i.id] = { ...i })) })), ferias: [] };
    C.S.tabRef = c.tabRef;
    let r; try { r = c.fn === 'folhaItem' ? C.folhaItem(itens[c.item]) : c.fn === 'T' ? C.T(...(c.args || [])) : C[c.fn](...(c.args || [])); } catch (e) { r = { erro: e.message }; }
    conferir('Tabelas por ano', c, r && typeof r === 'object' ? r : { v: r }, c.esperado);
  }
  C.S.tabRef = 2026;
}
console.log(linhas.join('\n'));
console.log(`\n${ok} certos, ${falhou} errados, ${conhecidas} diferenças já conhecidas (ver LEIA-ME)`);
process.exit(falhou ? 1 : 0);
