/* NEXUM RH · Salário mínimo de 2027 (27/12/2026)
   Decreto 13.219, de 23/12/2026 (DOU extra de 23/12/2026): R$ 1.743,00 por mês desde 01/01/2027,
   R$ 58,10 por dia e R$ 8,30 por hora (divisor 210) até 15/12/2027; R$ 8,72 por hora (divisor 200) a partir de 16/12/2027.
   https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13219.htm
   As tabelas por ano (salário mínimo e primeira faixa do INSS) ficam em TAB_ANOS, no código principal: cada mês
   da folha usa as tabelas do próprio ano. Este módulo só avisa quem ganha menos que o mínimo novo e quais pisos
   da convenção ficaram abaixo dele, e reajusta o salário com um clique a partir de 01/01/2027 (com histórico,
   o que gera o S-2206 de alteração salarial na lista do eSocial).
   Voltar: tirar a linha <script src="modulos/rh-minimo-2027-27dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof VIEWS65 === 'undefined' || typeof T !== 'function' || typeof ativos !== 'function') return;
  const ID = 'minimo2027', TITULO = 'Salário mínimo de 2027', INICIO = '2027-01-01';
  const FONTE = 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13219.htm';
  const MOTIVO = 'Salário mínimo de 2027 (Decreto 13.219/2026)';
  const minimo = () => num(T(2027).salMin) || 1743;
  const jaValendo = () => iso(hoje()) >= INICIO;
  // aprendiz e jornada parcial recebem pelo mínimo-hora: ficam fora da conta do mínimo mensal
  const elegiveis = () => ativos().filter((c) => !['pj', 'estagio', 'aprendiz'].includes(c.tipo) && !c.jornadaParcial);
  const abaixo = () => elegiveis().filter((c) => num(c.salario) > 0 && num(c.salario) < minimo());
  const proporcionais = () => ativos().filter((c) => c.tipo === 'aprendiz' || c.jornadaParcial);
  function pisosBaixos() {
    const v = typeof conv === 'function' ? conv() : {}, l = [];
    if (num(v.pisoGeral) > 0 && num(v.pisoGeral) < minimo()) l.push({ nome: 'Piso geral da convenção', valor: num(v.pisoGeral) });
    (v.pisos || []).forEach((p) => { if (num(p.valor) > 0 && num(p.valor) < minimo()) l.push({ nome: `Piso de ${p.cargo || 'cargo'}`, valor: num(p.valor) }); });
    return l;
  }
  function reajustar(lista) {
    const m = minimo();
    lista.forEach((c) => { registrarHist(c, 'salario', c.salario, m, MOTIVO, INICIO); c.salario = m; });
    save('colab');
    audit(`${MOTIVO}: reajustou ${lista.length} salário(s) para ${brl(m)} a partir de ${fd(INICIO)}`);
  }
  function render(el) {
    const m = minimo(), la = abaixo(), lp = pisosBaixos(), lr = proporcionais(), pode = typeof podeEditar === 'function' ? podeEditar() : true;
    el.innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">${TITULO}</h2>
<p style="margin:0 0 8px">${jaValendo() ? 'Desde' : 'A partir de'} ${fd(INICIO)}, o salário mínimo é de <b>${brl(m)}</b> por mês, ${brl(58.1)} por dia e ${brl(8.3)} por hora (divisor 210). A partir de ${fd('2027-12-16')}, ${brl(8.72)} por hora (divisor 200).</p>
<p class="hint" style="margin:0">Fonte: <a href="${FONTE}" target="_blank" rel="noopener">Decreto 13.219/2026</a>. A folha de dezembro de 2026 continua com o mínimo antigo; a de janeiro de 2027 já usa o novo, inclusive na insalubridade e na primeira faixa do INSS.</p></section>
<section class="panel"><h2 style="margin:0 0 6px">Salário abaixo do mínimo novo</h2>
${!la.length ? `<p class="hint" style="margin:0">Ninguém com jornada integral ganha menos que ${brl(m)}.</p>` : `
<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">Salário hoje</th><th class="n">Novo salário</th><th class="n">Diferença</th></tr></thead><tbody>
${la.map((c) => `<tr><td><b>${esc(c.nome)}</b><div class="hint">${esc(c.cargo || '')}</div></td><td class="n">${brl(num(c.salario))}</td><td class="n">${brl(m)}</td><td class="n">${brl(r2(m - num(c.salario)))}</td></tr>`).join('')}
</tbody></table></div>
${!pode ? '' : jaValendo() ? `<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="mn-ok">Reajustar para ${brl(m)} (${la.length})</button></div>` : `<p class="hint" style="margin:10px 0 0">O botão para reajustar aparece em ${fd(INICIO)}, para a folha de dezembro não pegar o valor novo.</p>`}`}
</section>
${lp.length ? `<section class="panel"><h2 style="margin:0 0 6px">Pisos da convenção abaixo do mínimo</h2>
<p class="hint" style="margin:0 0 8px">Nenhum piso pode ficar abaixo do salário mínimo. Confira a convenção nova da categoria e atualize em Convenção.</p>
<ul style="margin:0;padding-left:18px">${lp.map((p) => `<li>${esc(p.nome)}: ${brl(p.valor)}</li>`).join('')}</ul></section>` : ''}
${lr.length ? `<section class="panel"><h2 style="margin:0 0 6px">Aprendizes e jornada parcial</h2>
<p class="hint" style="margin:0">Recebem pelo mínimo-hora (${brl(8.3)} desde ${fd(INICIO)}). Confira à parte: ${lr.map((c) => esc(c.nome)).join(', ')}.</p></section>` : ''}`;
    const ok = $('#mn-ok', el);
    if (ok) ok.onclick = () => {
      const alvo = abaixo(); if (!alvo.length) return toast('Ninguém abaixo do mínimo.');
      confirmar(`Reajustar o salário de ${alvo.length} funcionário${alvo.length > 1 ? 's' : ''} para ${brl(minimo())}, valendo a partir de ${fd(INICIO)}? O reajuste fica no histórico e o S-2206 de cada um aparece no eSocial.`, () => {
        reajustar(alvo); toast('Salários reajustados.'); render(el);
      }, 'Reajustar');
    };
  }
  VIEWS65[ID] = [TITULO, render];
  if (typeof alertasGerais === 'function') {
    const orig = alertasGerais;
    alertasGerais = function () {
      const l = orig.apply(this, arguments);
      try {
        const n = abaixo().length, p = pisosBaixos().length;
        if (n || p) {
          const partes = [n ? `${n} salário${n > 1 ? 's' : ''}` : '', p ? `${p} piso${p > 1 ? 's' : ''} da convenção` : ''].filter(Boolean).join(' e ');
          l.push({ p: jaValendo() ? -1 : 4, t: `Salário mínimo de 2027: ${partes} abaixo de ${brl(minimo())}`, s: `${jaValendo() ? 'Desde' : 'A partir de'} ${fd(INICIO)}. Abra ${TITULO}.`, cls: jaValendo() ? 'bad' : 'warn', v: ID });
        }
      } catch (e) { /* segue */ }
      return l;
    };
  }
  window.NX_ABAS = window.NX_ABAS || [];
  NX_ABAS.push({ id: ID, nome: 'Mínimo 2027', pode: () => !!S.user, render });
  window.nxMinimo2027 = { minimo, abaixo, pisosBaixos, reajustar };
})();
