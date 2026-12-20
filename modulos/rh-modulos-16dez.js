/* NEXUM RH · telas retiradas e o módulo Metas e Bônus (16/12/2026)
   Pedido dela:
   1) Sair do sistema: Checklist das lojas; PDI, 9Box e conversas; Pontos e prêmios; Mural de fotos;
      Compras com desconto em folha; Crédito do Trabalhador. Saem do menu, da busca, dos favoritos e dos avisos.
      Nada é apagado no banco: os registros continuam guardados.
   2) Comissões passa a fazer parte do módulo "Metas e Bônus" (comissões + metas da equipe)
      e só aparece para a empresa que contratou o Metas e Bônus (campo metasBonus = true no cadastro da empresa).
   3) [20/12, pedido dela "Parar os descontos"] as parcelas de compras com desconto em folha e do Crédito do
      Trabalhador deixam de entrar na folha. Vale para as folhas abertas (que se recalculam ao abrir);
      folhas fechadas e holerites já publicados ficam como estão. Os registros continuam guardados.
      As diferenças de caixa e os outros descontos continuam iguais. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof NAV === 'undefined' || typeof go !== 'function') return;
  const FORA = ['desenv', 'check', 'pontos', 'fotos', 'compras', 'consig'];
  const ROTULO_MB = 'Metas e Bônus';
  const ICO_MB = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>';
  window.nxTemMetasBonus = () => !!(S.tenant && (S.tenant.metasBonus || S.tenant.demo));
  const temMB = () => window.nxTemMetasBonus();
  const foraAgora = (k) => FORA.includes(k) || (k === 'comis' && !temMB());

  let guardadoComis = null;
  function ajustarNav() {
    try {
      for (let i = NAV.length - 1; i >= 0; i--) if (FORA.includes(NAV[i][0])) NAV.splice(i, 1);
      const i = NAV.findIndex((n) => n[0] === 'comis');
      if (i >= 0) { NAV[i][1] = ROTULO_MB; guardadoComis = NAV[i]; }
      if (!temMB() && i >= 0) NAV.splice(i, 1);
      if (temMB() && i < 0) {
        const e = guardadoComis || ['comis', ROTULO_MB, (typeof R_RH !== 'undefined' ? R_RH : ['admin', 'rh']), 'FINANCEIRO'];
        const j = NAV.findIndex((n) => n[0] === 'adiant');
        NAV.splice(j >= 0 ? j + 1 : NAV.length, 0, e);
      }
      if (typeof ICO !== 'undefined') ICO.comis = ICO_MB;
      if (typeof G49 !== 'undefined') {
        FORA.forEach((k) => { if (!G49.fora.includes(k)) G49.fora.push(k); G49.sumiu[k] = 'dash'; });
        G49.rotulo.comis = ROTULO_MB;
      }
    } catch (e) { self.__eng && __eng(e); }
  }
  ajustarNav();

  if (typeof renderApp === 'function') {
    const r0 = renderApp;
    renderApp = function () { ajustarNav(); return r0.apply(this, arguments); };
  }
  const g0 = go;
  go = function (v) {
    if (foraAgora(v)) {
      if (v === 'comis' && document.getElementById('view') && typeof toast === 'function') toast('Comissões faz parte do módulo Metas e Bônus, que esta empresa não contratou.');
      v = 'dash';
    }
    return g0.apply(this, [v].concat([].slice.call(arguments, 1)));
  };

  // 3) a folha não desconta mais compras nem consignado (só tira as duas origens; o resto da lista fica igual)
  if (typeof descontosExtras === 'function') {
    const d0 = descontosExtras;
    descontosExtras = function () {
      const r = d0.apply(this, arguments);
      return Array.isArray(r) ? r.filter((x) => !(x && (x.origem === 'compra' || x.origem === 'consig'))) : r;
    };
  }

  // avisos (Atenção) que levavam para as telas retiradas
  if (typeof alertasGerais === 'function') {
    const a0 = alertasGerais;
    alertasGerais = function () {
      const r = a0.apply(this, arguments);
      return Array.isArray(r) ? r.filter((x) => !(x && x.v && foraAgora(x.v))) : r;
    };
  }

  // ---------- Metas e Bônus: comissões + metas numa tela só ----------
  if (typeof vComis === 'function') {
    const c0 = vComis;
    vComis = function (el) {
      if (!el || el.id !== 'view' || !temMB()) return c0.apply(this, arguments);
      const abas = [['comis', 'Comissões'], ['metas', 'Metas da equipe']];
      const aba = S.mbAba === 'metas' ? 'metas' : 'comis';
      el.innerHTML = `<section class="panel nx-mb-h"><div class="row" style="gap:16px;align-items:flex-start"><span class="nx-mh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICO_MB}</svg></span><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Comissões e metas da equipe</h2><p class="hint" style="margin:0">Metas do mês de cada pessoa e as comissões de vendas com o DSR. "Lançar na folha" leva a comissão e o DSR para os adicionais da folha do mês (base de INSS, IRRF e FGTS). Cada vendedor acompanha os números no Portal, em Metas.</p></div></div></section>
        <div class="tabs" role="tablist">${abas.map(([k, t]) => `<button type="button" role="tab" data-mb="${k}" class="${k === aba ? 'on' : ''}" aria-selected="${k === aba}">${t}</button>`).join('')}</div><div id="nx-mb-c"></div>`;
      const c = el.querySelector('#nx-mb-c');
      el.querySelectorAll('[data-mb]').forEach((b) => b.onclick = () => { S.mbAba = b.dataset.mb; vComis(el); });
      const args = [].slice.call(arguments, 1);
      if (aba === 'metas' && typeof vPortal === 'function') vPortal(c, 'metas', !0);
      else c0.apply(this, [c].concat(args));
    };
  }
})();
