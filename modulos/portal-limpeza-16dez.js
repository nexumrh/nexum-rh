/* NEXUM · Portal do Colaborador: itens retirados (16/12/2026)
   O RH tirou do sistema o Checklist das lojas, PDI/9Box (Meu desenvolvimento), Pontos e prêmios e o Mural de fotos.
   Aqui eles saem do menu do Portal e do Início (Mural da equipe). Os registros antigos continuam guardados.
   20/12: a folha parou de descontar compras e consignado; em "Meus descontos" saem essas duas partes.
   Nada aqui mexe na biometria, no ponto, nos holerites ou nas assinaturas. */
(function () {
  'use strict';
  if (typeof PNAV === 'undefined' || typeof go !== 'function') return;
  const FORA = ['checkl', 'desenv', 'pontos', 'fotos'];
  const TODOS = (typeof PNAV_TODOS !== 'undefined') ? PNAV_TODOS : null;
  function limpar() {
    [TODOS, PNAV].forEach((l) => { if (!l) return; for (let i = l.length - 1; i >= 0; i--) if (FORA.includes(l[i][0])) l.splice(i, 1); });
    if (typeof PGRUPOS !== 'undefined') PGRUPOS.forEach((g) => { for (let i = g[1].length - 1; i >= 0; i--) if (FORA.includes(g[1][i])) g[1].splice(i, 1); });
    document.querySelectorAll(FORA.map((k) => `.side .nav button[data-v="${k}"],.bnav button[data-v="${k}"]`).join(',')).forEach((b) => b.remove());
  }
  limpar();
  const st = document.createElement('style');
  st.id = 'portal-limpeza-16dez';
  st.textContent = '#mf61-i{display:none!important}';
  document.head.appendChild(st);
  if (typeof renderApp === 'function') {
    const r0 = renderApp;
    renderApp = function () { limpar(); const r = r0.apply(this, arguments); limpar(); return r; };
  }
  if (typeof vDescontosP === 'function') {
    const v0 = vDescontosP;
    vDescontosP = function (el) {
      const r = v0.apply(this, arguments);
      try { (el || document).querySelectorAll('section.panel').forEach((sec) => { const h = sec.querySelector('h3'); if (h && /^(Compras na empresa|Crédito do Trabalhador)/.test(h.textContent.trim())) sec.remove(); }); } catch (e) { /* ok */ }
      return r;
    };
  }
  const g0 = go;
  go = function (v) {
    if (FORA.includes(v)) v = 'inicio';
    const r = g0.apply(this, [v].concat([].slice.call(arguments, 1)));
    limpar();
    return r;
  };
})();
