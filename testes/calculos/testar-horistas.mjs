// Testes de horistas e do DSR de um sexto: as contas do index.html com o módulo modulos/rh-dsr-horista-20dez.js.
// Uso: node testes/calculos/testar-horistas.mjs index.html
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const carregar = async (n, alt) => { try { return await import(n); } catch { return await import(alt); } };
const acorn = await carregar('acorn', '/opt/node-tools/node_modules/acorn/dist/acorn.mjs');
const walk = await carregar('acorn-walk', '/opt/node-tools/node_modules/acorn-walk/dist/walk.mjs');
const aqui = path.dirname(fileURLToPath(import.meta.url)), raizRepo = path.resolve(aqui, '../..');
const arq = process.argv[2] || path.join(raizRepo, 'index.html');
const html = fs.readFileSync(arq, 'utf8');
const re = /<script>([\s\S]*?)<\/script>/g; let m; const decl = new Map();
while ((m = re.exec(html))) {
  const src = m[1]; let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' }); } catch { continue; }
  for (const n of ast.body) {
    const add = (nome, no, texto) => { if (!decl.has(nome)) decl.set(nome, { no, texto }); };
    if (n.type === 'FunctionDeclaration') add(n.id.name, n, src.slice(n.start, n.end));
    if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => d.id.type === 'Identifier' && add(d.id.name, d, `var ${src.slice(d.start, d.end)};`));
  }
}
const RAIZ = ['pontoDoMes', 'valoresPonto', 'linhasHolerite', 'folhaItem', 'regDia', 'emFolga', 'TIPOS_OCORR', 'inicioControle', 'hoje', 'feriado', 'turnoMin', 'turnoDia', 'escalaDoDia', 'escalaDe', 'divisorEscala', 'divisorColab', 'noturnoMin', 'horasTrab', 'atrasoMin', 'hm', 'iso', 'addD', 'addM', 'pd', 'num', 'r2', 'LEI5X2', 'T', 'comTab'];
const pegar = new Set(); const fila = [...RAIZ];
while (fila.length) { const n = fila.shift(); if (pegar.has(n) || !decl.has(n)) continue; pegar.add(n); walk.full(decl.get(n).no, (nd) => { if (nd.type === 'Identifier' && decl.has(nd.name) && !pegar.has(nd.name)) fila.push(nd.name); }); }
const faltam = RAIZ.filter((n) => !decl.has(n));
if (faltam.length) { console.log('Não achei no index.html:', faltam.join(', ')); process.exit(1); }
const codigo = 'var S={data:{config:{},folhas:[],ferias:[],ponto:[],ocorr:[],colab:[]}};\n' + [...decl.keys()].filter((n) => pegar.has(n) && n !== 'S').map((n) => decl.get(n).texto).join('\n')
  + '\nvar HOJE_T=Date.now();hoje=function(){var d=new Date(HOJE_T);d.setHours(0,0,0,0);return d};var esc=function(s){return String(s)};var toast=function(){};var save=function(){};';
const modulo = fs.readFileSync(path.join(raizRepo, 'modulos/rh-dsr-horista-20dez.js'), 'utf8');
const casos = JSON.parse(fs.readFileSync(path.join(aqui, 'casos-horistas.json'), 'utf8'));
let ok = 0, falhou = 0; const linhas = [];
for (const c of casos.casos) {
  const ctx = { console, Math, Date, JSON, Object, Array, Set, Map, String, Number, isNaN, isFinite, parseInt, parseFloat, self: {}, window: {} };
  vm.createContext(ctx); vm.runInContext(codigo, ctx); vm.runInContext(modulo, ctx);
  ctx.HOJE_T = new Date(c.hoje + 'T12:00').getTime();
  ctx.S.data.config = { escalas: Object.values(casos.escalas) };
  ctx.S.data.colab = [c.colab];
  const ponto = [];
  for (let d = new Date(c.periodo[0] + 'T12:00'); d <= new Date(c.periodo[1] + 'T12:00'); d.setDate(d.getDate() + 1)) {
    const s = ctx.iso(d), w = d.getDay();
    const mk = Object.prototype.hasOwnProperty.call(c.dias || {}, s) ? c.dias[s] : (w >= 1 && w <= 5 ? c.marcas : null);
    if (mk) ponto.push({ colabId: c.colab.id, data: s, marc: mk });
  }
  ctx.S.data.ponto = ponto;
  let r = {};
  try {
    const d = ctx.pontoDoMes(c.colab, c.comp), v = ctx.valoresPonto(c.colab, d, ctx.num(c.colab.salario), c.opcoes);
    r = { he50: v.he50, he100: v.he100, not: v.not, dsr: v.dsr, faltas: v.faltas, dsrFalta: v.dsrFalta, atraso: v.atraso, ...(v.horista || {}) };
    if (v.horista) {
      r.salario = ctx.r2(v.horista.valorNormal + v.horista.dsrValor + ctx.num(v.horista.ferValor));
      const item = { sal: r.salario, ponto: { ...v, dsrH: v.horista.dsrValor, ferH: v.horista.ferValor } };
      ctx.S.data.folhas = [{ comp: c.comp, itens: [item] }];
      r.bruto = ctx.folhaItem(item).bruto;
    }
  } catch (e) { r = { erro: e.message }; }
  const dif = Object.entries(c.esperado).filter(([k, v]) => Math.abs((+r[k] || 0) - v) > 0.005);
  if (dif.length) { falhou++; linhas.push(`ERRO  ${c.nome}\n      ${dif.map(([k, v]) => `${k}: esperado ${v}, deu ${r[k]}`).join('; ')}${r.erro ? ' (' + r.erro + ')' : ''}`); } else { ok++; linhas.push(`ok    ${c.nome}`); }
}
console.log('Horistas e DSR de um sexto\n' + linhas.join('\n') + `\n\n${ok} certos, ${falhou} errados`);
process.exit(falhou ? 1 : 0);
