// Tira do index.html as funções de cálculo (e só o que elas usam) para testar fora do navegador.
import fs from 'fs';
// Precisa de acorn e acorn-walk (npm i acorn acorn-walk).
const carregar = async (n, alt) => { try { return await import(n); } catch { return await import(alt); } };
const acorn = await carregar('acorn', '/opt/node-tools/node_modules/acorn/dist/acorn.mjs');
const walk = await carregar('acorn-walk', '/opt/node-tools/node_modules/acorn-walk/dist/walk.mjs');
const [, , arq, saida] = process.argv;
const html = fs.readFileSync(arq, 'utf8');
const re = /<script>([\s\S]*?)<\/script>/g; let m; const decl = new Map();
while ((m = re.exec(html))) {
  const src = m[1]; const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });
  for (const n of ast.body) {
    const add = (nome, no, texto) => { if (!decl.has(nome)) decl.set(nome, { no, texto }); };
    if (n.type === 'FunctionDeclaration') add(n.id.name, n, src.slice(n.start, n.end));
    if (n.type === 'VariableDeclaration') n.declarations.forEach(d => d.id.type === 'Identifier' && add(d.id.name, d, `${n.kind === 'const' ? 'var' : n.kind} ${src.slice(d.start, d.end)};`));
  }
}
const RAIZ = ['TAB_PADRAO', 'T', 'r2', 'num', 'pd', 'iso', 'addD', 'addM', 'diffD', 'anosEntre', 'meses13', 'mesesFeriasProp', 'calcINSS', 'calcIRRF', 'folhaItem', 'calcFerias', 'calcResc', 'calc13', 'extratoBH', 'horasTrab', 'hm', 'LEI5X2', 'limiteSemanalMin', 'divisorEscala', 'escalaDoDia', 'divisorColab', 'avisosEscala', 'foraDa5x2', 'valoresPonto', 'turnoDia', 'prevMin', 'feriasInicioVedado', 'jornadaLegalH', 'salFamTab'];
const pegar = new Set(); const fila = [...RAIZ];
while (fila.length) {
  const n = fila.shift(); if (pegar.has(n) || !decl.has(n)) continue; pegar.add(n);
  walk.full(decl.get(n).no, nd => { if (nd.type === 'Identifier' && decl.has(nd.name) && !pegar.has(nd.name)) fila.push(nd.name); });
}
const ordem = [...decl.keys()].filter(n => pegar.has(n));
const faltam = RAIZ.filter(n => !decl.has(n));
fs.writeFileSync(saida, '// Gerado de index.html por extrair-calculos.mjs. Não editar à mão.\nvar S={data:{config:{},folhas:[],ferias:[]}};\n' + ordem.map(n => decl.get(n).texto).join('\n') + '\nmodule.exports={S,' + ordem.join(',') + '};\n');
console.log('funcoes', ordem.length, ordem.join(' '), 'faltam', faltam);
