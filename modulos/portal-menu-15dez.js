/* NEXUM · Portal: ajustes do menu (15/12/2026)
   1) Regimento interno: depois que o colaborador assina a ciência, o item sai do menu.
      Volta quando o RH manda de novo (colab.regimentoReenvio ou config.regimentoReenvio), até ele assinar outra vez.
      As assinaturas antigas continuam guardadas em "assin".
   2) Solicitações: sai do menu e fica dentro de Meu perfil ("Minhas solicitações").
      O caminho antigo (go("solic")) abre Meu perfil já nessa parte.
   3) Clube de descontos: só aparece com parceiros cadastrados e com o clube ligado no RH.
   4) Fale com o RH: Chat com o RH, Reuniões e Canal de ética num item só, com abas.
   5) Pesquisas: só aparece com pesquisa aberta que a pessoa ainda não respondeu; depois de responder, some. */
(function () {
  'use strict';
  if (typeof PNAV === 'undefined' || typeof go !== 'function') return;
  const TODOS = (typeof PNAV_TODOS !== 'undefined') ? PNAV_TODOS : null;
  const limitado = () => (typeof portalLimitado === 'function' ? portalLimitado() : false);

  // ---------- 1) Regimento interno ----------
  const orig = (k, nome) => ((TODOS || PNAV).find((x) => x[0] === k) || [k, nome]).slice();
  const ITENS = [
    { k: 'regimento', e: orig('regimento', 'Regimento interno'), depois: 'ocorr', mostrar: () => !window.nxRegimentoAssinado() },
    { k: 'clube', e: orig('clube', 'Clube de descontos'), depois: 'carteira', antes: true, mostrar: () => window.nxClubeVisivel() },
    { k: 'pesq', e: orig('pesq', 'Pesquisas'), depois: 'chat', mostrar: () => window.nxPesquisaPendente() }
  ];
  // 5) Pesquisas: só aparece quando o RH abriu uma pesquisa que o colaborador ainda não respondeu
  window.nxPesquisaPendente = function () {
    if (!P || !P.c) return false;
    const d = typeof iso === 'function' ? iso(hoje()) : '';
    return G('pesq').some((x) => x && x.ativa && !(x.responderam || []).includes(me()) && !(x.tipo === 'nr1' && x.ate && x.ate < d));
  };
  function reenvio() {
    const a = String((P.c && P.c.regimentoReenvio) || ''), b = String((P.cfg && P.cfg.regimentoReenvio) || '');
    return a > b ? a : b;
  }
  window.nxRegimentoAssinado = function () {
    if (!P || !P.c) return undefined;
    const r = reenvio();
    return G('assin').filter((x) => x.colabId === me() && x.tipo === 'regimento' && (!r || String(x.em || '') >= r))
      .sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')))[0];
  };
  // 3) Clube de descontos: só com parceiros cadastrados e com o clube ligado no RH (config.clubeAtivo !== false)
  window.nxClubeVisivel = function () {
    const c = (P && P.cfg) || {};
    return c.clubeAtivo !== false && Array.isArray(c.clube) && c.clube.length > 0;
  };
  function porItem(lista, it, mostrar) {
    if (!lista) return;
    const i = lista.findIndex((x) => x[0] === it.k);
    if (!mostrar && i >= 0) lista.splice(i, 1);
    if (mostrar && i < 0) {
      const j = lista.findIndex((x) => x[0] === it.depois);
      lista.splice(j >= 0 ? (it.antes ? j : j + 1) : lista.length, 0, it.e.slice());
    }
  }
  function ajustarMenu() {
    try {
      if (!P || !P.c) return;
      const nav = document.querySelector('.side .nav');
      ITENS.forEach((it) => {
        const mostrar = !!it.mostrar();
        porItem(TODOS, it, mostrar);
        if (!mostrar || !limitado()) porItem(PNAV, it, mostrar);
        if (!nav) return;
        const b = nav.querySelector(`button[data-v="${it.k}"]`);
        if (!mostrar && b) b.remove();
        if (mostrar && !b && !limitado()) {
          const n = document.createElement('button');
          n.dataset.v = it.k;
          n.innerHTML = `${typeof ic === 'function' && typeof ICO !== 'undefined' && ICO[it.k] ? ic(ICO[it.k]) : ''}<span class="lbl">${esc(it.e[1])}</span><span class="bdg" data-bdg="${it.k}"></span>`;
          n.onclick = () => go(it.k);
          const ref = nav.querySelector(`button[data-v="${it.depois}"]`);
          ref ? (it.antes ? ref.before(n) : ref.after(n)) : nav.appendChild(n);
        }
      });
    } catch (e) { console.warn('[NEXUM]', e); }
  }
  window.nxAjustarMenu = ajustarMenu;

  // ---------- 2) Solicitações dentro de Meu perfil ----------
  [TODOS, PNAV].forEach((l) => { if (!l) return; const i = l.findIndex((x) => x[0] === 'solic'); if (i >= 0) l.splice(i, 1); });
  if (typeof PGRUPOS !== 'undefined') PGRUPOS.forEach((g) => { const i = g[1].indexOf('solic'); if (i >= 0) g[1].splice(i, 1); });

  window.painelSolicPerfil = function (view) {
    if (!view || typeof vSolic !== 'function' || $('#pf-solic', view)) return;
    const sec = document.createElement('section');
    sec.className = 'panel'; sec.id = 'pf-solic';
    sec.innerHTML = '<h2 style="margin:0 0 4px">Minhas solicitações</h2><p class="hint" style="margin:0 0 12px">Pedidos ao RH: ajuste de ponto, 2ª via, declaração, adiantamento, reembolso e outros.</p>' +
      (typeof pedirReembolso65 === 'function' ? '<div class="row" id="rb65" style="gap:8px;flex-wrap:wrap;margin-bottom:12px"><div style="flex:1;min-width:200px"><b>Reembolso de despesas</b><div class="hint">Pagou algo pela empresa? Mande a foto do recibo.</div></div><button class="btn sm sec" id="rb65-b">Pedir reembolso</button></div>' : '') +
      '<div id="pf-solic-c"></div>';
    const primeiro = $('.panel', view);
    primeiro ? primeiro.after(sec) : view.appendChild(sec);
    const b = $('#rb65-b', sec); if (b) b.onclick = pedirReembolso65;
    try { vSolic($('#pf-solic-c', sec)); } catch (e) { console.warn('[NEXUM]', e); }
    if (P._solicPerfil) { P._solicPerfil = 0; setTimeout(() => { try { sec.scrollIntoView({ block: 'start' }); } catch (e) { /* ok */ } }, 80); }
  };


  // ---------- 4) Fale com o RH: Chat com o RH, Reuniões e Canal de ética numa tela só ----------
  // Cada aba usa a mesma tela de antes (vChat, vReunioesP, vEticaP): o Canal de ética continua anônimo,
  // com o mesmo código, sem receber nada da conversa do chat.
  const FALE = 'Fale com o RH';
  [TODOS, PNAV].forEach((l) => {
    if (!l) return;
    ['reuniao', 'etica'].forEach((k) => { const i = l.findIndex((x) => x[0] === k); if (i >= 0) l.splice(i, 1); });
    const c = l.find((x) => x[0] === 'chat'); if (c) c[1] = FALE;
  });
  if (typeof PGRUPOS !== 'undefined') PGRUPOS.forEach((g) => { ['reuniao', 'etica'].forEach((k) => { const i = g[1].indexOf(k); if (i >= 0) g[1].splice(i, 1); }); });
  const ABAS = [['chat', 'Chat com o RH'], ['reuniao', 'Reuniões'], ['etica', 'Canal de ética']];
  const abaLivre = (k) => k === 'chat' || !(typeof portalBloqRota === 'function' && portalBloqRota(k));
  if (!document.getElementById('fale-css')) {
    const st = document.createElement('style'); st.id = 'fale-css';
    st.textContent = '#fale-t{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;border:0;background:none}' +
      '#fale-t button{flex:1 1 auto;min-width:0;font-size:13.5px;border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:999px;padding:8px 10px;font-family:inherit;font-weight:600;cursor:pointer;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px}' +
      '#fale-t button.on{background:var(--pri);border-color:var(--pri);color:#fff}' +
      '#fale-t .bdg:empty{display:none}#fale-t .bdg{position:static;min-width:18px;height:18px;border-radius:9px;background:var(--bad);color:#fff;font-size:11px;line-height:18px;padding:0 5px}';
    document.head.appendChild(st);
  }
  window.vFaleRH = function (view) {
    const abas = ABAS.filter(([k]) => abaLivre(k));
    let aba = P._faleAba && abas.some(([k]) => k === P._faleAba) ? P._faleAba : 'chat';
    view.innerHTML = (abas.length > 1 ? `<div role="tablist" id="fale-t" style="margin-bottom:14px">${abas.map(([k, t]) => `<button role="tab" data-fa="${k}" class="${k === aba ? 'on' : ''}" aria-selected="${k === aba}">${t}${k === 'chat' ? ' <span class="bdg" data-bdg="chat"></span>' : ''}</button>`).join('')}</div>` : '') + '<div id="fale-c"></div>';
    const c = $('#fale-c', view);
    ({ chat: vChat, reuniao: vReunioesP, etica: vEticaP })[aba](c);
    $$('[data-fa]', view).forEach((b) => b.onclick = () => { if (b.dataset.fa === aba) return; P._faleAba = b.dataset.fa; vFaleRH(view); try { badges(); } catch (e) { /* ok */ } });
  };

  // ---------- ganchos ----------
  if (typeof renderApp === 'function') {
    const r0 = renderApp;
    renderApp = function () { ajustarMenu(); return r0.apply(this, arguments); };
  }
  if (typeof vPesq === 'function') { const p0 = vPesq; vPesq = function () { const r = p0.apply(this, arguments); ajustarMenu(); return r; }; }
  const g0 = go;
  go = function (v) {
    if (v === 'solic') { P._solicPerfil = 1; v = 'perfil'; }
    if (v === 'clube' && P && P.c && !window.nxClubeVisivel()) v = 'inicio';
    if (v === 'pesq' && P && P.c && !window.nxPesquisaPendente()) v = 'inicio';
    if ((v === 'reuniao' || v === 'etica') && abaLivre(v)) { P._faleAba = v; v = 'chat'; }
    else if (v === 'chat' && P && P.view !== 'chat') P._faleAba = 'chat';
    const r = g0.call(this, v);
    ajustarMenu();
    return r;
  };
})();
