/* NEXUM RH · Aviso das faixas do INSS de 2027 (28/12/2026)
   Enquanto a portaria interministerial MPS/MF com as faixas de contribuição de 2027 não sai, TAB_ANOS[2027]
   tem só a 1ª faixa com o salário mínimo novo (R$ 1.743) e copia o resto de 2026 (inssProvisorio: true).
   Este módulo avisa só Admin e RH: um item nos alertas do Painel e um quadro na tela Salário mínimo de 2027.
   O aviso some sozinho quando T(2027).inssProvisorio deixa de ser verdadeiro: quando o código ganhar as faixas
   novas, ou quando a empresa salvar faixas próprias de 2027 em Configurações > Tabelas legais (o salvar apaga
   inssProvisorio se as faixas mudaram).
   Depende de rh-minimo-2027-27dez.js (carregar depois dele).
   Voltar: tirar a linha <script src="modulos/rh-inss-2027-aviso-28dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof T !== 'function' || typeof R_RH === 'undefined') return;
  const ANO = 2027, VIEW = 'minimo2027';
  const provisorio = () => { try { return !!T(ANO).inssProvisorio; } catch (e) { return false; } };
  const ehRH = () => !!(typeof S !== 'undefined' && S.user && R_RH.includes(S.user.role));
  const faixa1 = () => { try { return num(T(ANO).inss[0][0]); } catch (e) { return 1743; } };
  const teto = () => { try { const f = T(ANO).inss; return num(f[f.length - 1][0]); } catch (e) { return 8475.55; } };
  // quem ganha acima da 1ª faixa é quem pode ter o INSS de janeiro mudando quando as faixas novas entrarem
  const afetados = () => (typeof ativos === 'function' ? ativos() : []).filter((c) => !['pj', 'estagio'].includes(c.tipo) && num(c.salario) > faixa1());

  const TEXTO = () => `Só a primeira faixa do INSS de ${ANO} está atualizada (até ${brl(faixa1())}, o salário mínimo novo). As outras faixas e o teto (${brl(teto())}) ainda são os de 2026 até o governo publicar a portaria do INSS de ${ANO}, o que costuma acontecer em janeiro.`;

  function quadro() {
    if (!provisorio() || !ehRH()) return '';
    const n = afetados().length;
    return `<section class="panel" data-inss27><h2 style="margin:0 0 6px">INSS de ${ANO}: faixas ainda provisórias</h2>
<p style="margin:0 0 8px">${TEXTO()}</p>
<p class="hint" style="margin:0 0 6px">${n ? `${n} funcionário${n > 1 ? 's ganham' : ' ganha'} acima de ${brl(faixa1())}: o desconto de INSS ${n > 1 ? 'deles' : 'dele'} na folha de janeiro de ${ANO} pode mudar quando as faixas novas entrarem.` : `Ninguém ganha acima de ${brl(faixa1())}, então o INSS da equipe já está certo para ${ANO}.`} A folha de dezembro de 2026 não muda.</p>
<p class="hint" style="margin:0">Quando a portaria sair, as faixas novas entram no sistema. Se precisar fechar a folha antes disso, confira e salve as faixas em Configurações > Tabelas legais, escolhendo o ano ${ANO}.</p></section>`;
  }

  // 1) alertas do Painel (só Admin e RH)
  if (typeof alertasGerais === 'function') {
    const orig = alertasGerais;
    alertasGerais = function () {
      const l = orig.apply(this, arguments);
      try {
        if (provisorio() && ehRH() && afetados().length) {
          l.push({ p: 30, t: `INSS de ${ANO}: faixas acima da primeira ainda são as de 2026`, s: 'Até sair a portaria do governo. Abra Salário mínimo de 2027 para ver quem pode mudar.', cls: 'warn', v: VIEW });
        }
      } catch (e) { /* segue */ }
      return l;
    };
  }

  // 2) quadro no fim da tela Salário mínimo de 2027 (rota e aba)
  const embrulhar = (fn) => function (el) {
    const r = fn.apply(this, arguments);
    try {
      const h = quadro();
      if (h && el && !el.querySelector('[data-inss27]')) el.insertAdjacentHTML('beforeend', h);
    } catch (e) { /* segue */ }
    return r;
  };
  if (typeof VIEWS65 !== 'undefined' && VIEWS65[VIEW]) VIEWS65[VIEW] = [VIEWS65[VIEW][0], embrulhar(VIEWS65[VIEW][1])];
  (window.NX_ABAS || []).forEach((a) => { if (a && a.id === VIEW && typeof a.render === 'function') a.render = embrulhar(a.render); });

  window.nxInss2027 = { provisorio, afetados, quadro };
})();
