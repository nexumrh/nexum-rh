/* NEXUM · Portal do Colaborador: menu com um item por área (21/12/2026)
   Só muda a navegação. Nenhuma tela, cálculo, ponto, biometria ou assinatura é alterado.
   - Menu lateral: Início, Meu ponto, Jornada, Documentos, Pagamentos e você, Fale com o RH e Outros.
     As telas de cada área deixam de aparecer soltas no menu e ficam como abas dentro da área.
   - Os números de pendências somam no item da área e aparecem também em cada aba.
   - Documentos ganha a aba Advertências: advertências e suspensões saem da aba Atestados.
   - Links, notificações e a busca continuam abrindo a tela certa, já com a aba marcada.
   - Área com uma tela só aparece como item normal, sem abas.
   - Solicitações (atualização de 21/12): aba própria em Pagamentos e você, ao lado de Meu perfil, com o número
     de pedidos em análise. É a mesma lista de antes (Minhas solicitações), que sai de dentro de Meu perfil.
   - Declarações (22/12): aba em Documentos, depois de Contratos (a tela vem de modulos/portal-declaracoes-22dez.js).
   - Meu perfil (23/12): item principal do menu, depois de Fale com o RH, e não mais aba de Pagamentos e você.
     Para voltar só essa parte: trocar PERFIL_NO_MENU para false.
   - Histórico de salário (27/12): aba em Pagamentos e você, depois de Holerites (a tela vem de modulos/portal-historico-salario-27dez.js).
   Para voltar como era: tirar a linha <script src="modulos/portal-menu-areas-21dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof go !== 'function' || typeof renderApp !== 'function' || typeof PNAV === 'undefined') return;
  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const svg = (p) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICONE = {
    jornada: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h2M14 14h2M8 17h2"/>',
    documentos: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    pagamentos: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h4"/>',
    outros: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>'
  };

  const PERFIL_NO_MENU = true; // 23/12: Meu perfil como item principal do menu (false = volta a ser aba de Pagamentos e você)

  // ---------- Áreas ----------
  // 'advert' não é uma tela nova: é a tela de sempre (ocorr) mostrando só advertências e suspensões.
  const AREAS = [
    { k: 'jornada', nome: 'Jornada', abas: [['escala', 'Escala'], ['espelho', 'Espelho'], ['bh', 'Banco de horas'], ['he', 'Horas extras']] },
    { k: 'documentos', nome: 'Documentos', abas: [['docs', 'Documentos'], ['contratos', 'Contratos'], ['declar', 'Declarações'], ['ocorr', 'Atestados'], ['advert', 'Advertências'], ['comprov', 'Comprovantes'], ['regimento', 'Regimento']] },
    { k: 'pagamentos', nome: 'Pagamentos e você', abas: [['holerites', 'Holerites'], ['carreira', 'Histórico de salário'], ['ferias', 'Férias'], ['metas', 'Metas'], ['carteira', 'Carteirinha'], ['clube', 'Clube de descontos'], ['perfil', 'Meu perfil'], ['solic', 'Solicitações']] }
  ];
  if (PERFIL_NO_MENU) AREAS[2].abas = AREAS[2].abas.filter(([k]) => k !== 'perfil');
  const SOLTOS = ['inicio', 'ponto', 'chat'].concat(PERFIL_NO_MENU ? ['perfil'] : []); // itens que continuam sozinhos no menu
  const temTela = (k) => (k === 'advert' ? PNAV.some((x) => x[0] === 'ocorr')
    : k === 'solic' ? (PNAV.some((x) => x[0] === 'perfil') && typeof window.painelSolicPerfil === 'function')
      : PNAV.some((x) => x[0] === k));
  const nomePNAV = (k) => (PNAV.find((x) => x[0] === k) || [k, k])[1];
  function areas() {
    const fixas = new Set(SOLTOS);
    AREAS.forEach((a) => a.abas.forEach(([k]) => fixas.add(k)));
    fixas.add('advert'); fixas.add('solic');
    const outros = PNAV.filter(([k]) => !fixas.has(k)).map(([k, n]) => [k, n]);
    return AREAS.map((a) => ({ k: a.k, nome: a.nome, abas: a.abas.filter(([k]) => temTela(k)) }))
      .concat([{ k: 'outros', nome: 'Outros', abas: outros }]);
  }
  // tela atual, contando a aba Advertências
  const atual = () => (P.view === 'ocorr' && P._nx2Adv ? 'advert' : P.view === 'perfil' && P._nx2Sol ? 'solic' : P.view);
  const areaDe = (v) => areas().find((a) => a.abas.some(([k]) => k === v));
  const ultimo = {};

  // ---------- Números de pendências ----------
  function advPendentes() {
    try {
      const docs = G('docs');
      return G('ocorr').filter((o) => o.colabId === me() && (o.tipo === 'advertencia' || o.tipo === 'suspensao') && o.docId &&
        docs.some((d) => d.id === o.docId && d.status === 'pendente')).length;
    } catch (e) { return 0; }
  }
  function numeros() {
    let b = {};
    try { b = pendencias().badge || {}; } catch (e) { /* sem dados ainda */ }
    // a assinatura da advertência já conta em Documentos: a aba mostra o número, a área não soma de novo
    return Object.assign({}, b, { advert: advPendentes(), solic: 0 });
  }
  function somaArea(a, n) {
    return a.abas.reduce((s, [k]) => s + (k === 'advert' ? 0 : (+n[k] || 0)), 0);
  }

  // ---------- CSS ----------
  if (!document.getElementById('nx2-css')) {
    const st = document.createElement('style');
    st.id = 'nx2-css';
    st.textContent = '.side .nav button.nx2-sob{display:none!important}' +
      '.side .nav .nxa-gt{display:none!important}' +
      '.nx2-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -14px 14px;padding:2px 14px 4px;position:sticky;top:-16px;z-index:5;background:var(--bg)}' +
      '.nx2-tabs::-webkit-scrollbar{display:none}' +
      '.nx2-tabs button{flex:none;min-height:40px;padding:0 16px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--mut);font-weight:600;font-size:14px;cursor:pointer;display:flex;align-items:center;gap:6px;white-space:nowrap;font-family:inherit}' +
      '.nx2-tabs button.on{background:#0A1733;border-color:#0A1733;color:#fff}' +
      'html.nxdark .nx2-tabs button.on{background:var(--pri);border-color:var(--pri)}' +
      '.nx2-tabs .bdg:empty{display:none}' +
      '.nx2-tabs .bdg.nx2-neutro{background:var(--line);color:var(--txt)}' +
      '@media (min-width:821px){.nx2-tabs{margin:0 0 16px;padding:0;top:-32px;padding-top:2px}}';
    document.head.appendChild(st);
  }

  // ---------- Menu lateral ----------
  let arrumando = false;
  function arrumarMenu() {
    const nav = Q('.side .nav');
    if (!nav || arrumando) return;
    arrumando = true;
    try {
      const n = numeros();
      const ordem = [];
      const orig = (k) => nav.querySelector(`button[data-v="${k}"]`);
      const add = (el) => { if (el) ordem.push(el); };
      add(orig('inicio')); add(orig('ponto'));
      const lista = areas();
      const emArea = new Set();
      lista.forEach((a) => {
        const bs = a.abas.map(([k]) => orig(k)).filter(Boolean);
        let hb = nav.querySelector(`button[data-nx2a="${a.k}"]`);
        if (a.abas.length >= 2) {
          if (!hb) {
            hb = document.createElement('button');
            hb.type = 'button';
            hb.dataset.nx2a = a.k;
            hb.innerHTML = `${svg(ICONE[a.k] || ICONE.outros)}<span class="lbl">${E(a.nome)}</span><span class="bdg" data-nx2b="${a.k}"></span>`;
            hb.onclick = () => irArea(a.k);
          }
          const sp = Q('.bdg', hb); if (sp) sp.textContent = somaArea(a, n) || '';
          hb.style.display = '';
          add(hb);
          bs.forEach((b) => { b.classList.add('nx2-sob'); emArea.add(b); add(b); });
        } else {
          if (hb) hb.style.display = 'none';
          bs.forEach((b) => { b.classList.remove('nx2-sob'); add(b); });
        }
        if (a.k === 'pagamentos') { add(orig('chat')); if (PERFIL_NO_MENU) { const pf = orig('perfil'); if (pf) pf.classList.remove('nx2-sob'); add(pf); } }
      });
      // o que sobrou (botões que entraram depois) vai para o fim, sem repetir
      QQ(':scope > button', nav).forEach((b) => { if (!ordem.includes(b)) ordem.push(b); });
      const agora = QQ(':scope > button', nav);
      if (agora.length !== ordem.length || agora.some((b, i) => b !== ordem[i])) ordem.forEach((b) => nav.appendChild(b));
      marcarMenu();
    } catch (e) { console.warn('[NEXUM menu]', e); }
    arrumando = false;
  }
  function marcarMenu() {
    const nav = Q('.side .nav');
    if (!nav) return;
    const a = areaDe(atual());
    QQ('button[data-nx2a]', nav).forEach((b) => {
      const on = !!a && b.dataset.nx2a === a.k && b.style.display !== 'none';
      b.classList.toggle('on', on);
      on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
  }
  function irArea(k) {
    const a = areas().find((x) => x.k === k);
    if (!a || !a.abas.length) return;
    const n = numeros();
    const comPend = a.abas.find(([t]) => +n[t] > 0);
    const alvo = (ultimo[k] && a.abas.some(([t]) => t === ultimo[k])) ? ultimo[k] : (comPend || a.abas[0])[0];
    go(alvo);
  }
  window.nxIrArea = irArea;

  // ---------- Abas dentro da área ----------
  function abas() {
    const o = Q('#view');
    if (!o || !P || !P.c) return;
    const v = atual();
    const a = areaDe(v);
    const velha = Q(':scope > .nxa-tabs', o);
    if (!a || a.abas.length < 2) { if (velha && velha.dataset.nx2) velha.remove(); return; }
    ultimo[a.k] = v;
    const sig = a.k + ':' + v + ':' + a.abas.map((x) => x[0]).join(',');
    if (velha && velha.dataset.nx2 === sig) { numerosAbas(velha); return; }
    const nav = document.createElement('nav');
    nav.className = 'nxa-tabs nx2-tabs';
    nav.dataset.nx2 = sig;
    nav.setAttribute('aria-label', a.nome);
    nav.innerHTML = a.abas.map(([k, t]) => `<button type="button" data-nx2t="${k}" class="${k === v ? 'on' : ''}" ${k === v ? 'aria-current="page"' : ''}>${E(t)}<span class="bdg"></span></button>`).join('');
    QQ('button', nav).forEach((b) => { b.onclick = () => { if (b.dataset.nx2t !== atual()) go(b.dataset.nx2t); }; });
    numerosAbas(nav);
    velha ? velha.replaceWith(nav) : o.prepend(nav);
    const on = Q('.on', nav);
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* sem rolagem */ } }
    const tv = Q('#t-view'); if (tv) tv.textContent = a.nome;
  }
  function solicAbertas() {
    try { return G('solic').filter((x) => x.colabId === me() && x.status !== 'aprovada' && x.status !== 'recusada').length; } catch (e) { return 0; }
  }
  function numerosAbas(nav) {
    const n = numeros();
    QQ('button[data-nx2t]', nav).forEach((b) => {
      const s = Q('.bdg', b);
      if (!s) return;
      if (b.dataset.nx2t === 'solic') { const a = solicAbertas(); s.classList.add('nx2-neutro'); s.textContent = a ? String(a) : ''; s.title = a ? a + ' em análise pelo RH' : ''; return; }
      s.textContent = +n[b.dataset.nx2t] > 0 ? String(n[b.dataset.nx2t]) : '';
    });
  }

  // ---------- Solicitações separadas de Meu perfil ----------
  function separarPerfil() {
    const o = Q('#view');
    if (!o || P.view !== 'perfil') return;
    const sec = Q('#pf-solic', o);
    if (!sec) return;
    if (!P._nx2Sol) { sec.style.display = 'none'; return; }
    sec.style.display = '';
    let el = sec;
    while (el && el !== o && el.parentElement) {
      [...el.parentElement.children].forEach((x) => { if (x !== el && !x.classList.contains('nxa-tabs') && x.tagName !== 'STYLE' && x.tagName !== 'SCRIPT') x.style.display = 'none'; });
      el = el.parentElement;
    }
  }

  // ---------- Atestados e Advertências separados ----------
  function separarOcorr() {
    const o = Q('#view');
    if (!o || P.view !== 'ocorr') return;
    const bt = Q('#oc-at', o);
    const at = bt && bt.closest('section');
    if (!at) return;
    let adv = at.nextElementSibling;
    while (adv && adv.tagName !== 'SECTION') adv = adv.nextElementSibling;
    if (!adv) return;
    let outros = adv.nextElementSibling;
    while (outros && outros.tagName !== 'SECTION') outros = outros.nextElementSibling;
    const soAdv = !!P._nx2Adv;
    at.style.display = soAdv ? 'none' : '';
    if (outros) outros.style.display = soAdv ? 'none' : '';
    adv.style.display = soAdv ? '' : 'none';
  }

  // ---------- Ganchos ----------
  let obs = null, tObs = null;
  function observar() {
    const v = Q('#view');
    if (!v) return;
    if (!obs) obs = new MutationObserver(() => { clearTimeout(tObs); tObs = setTimeout(depois, 30); });
    obs.disconnect();
    obs.observe(v, { childList: true });
  }
  function depois() {
    if (obs) obs.disconnect();
    try { separarOcorr(); separarPerfil(); abas(); marcarMenu(); } catch (e) { console.warn('[NEXUM menu]', e); }
    observar();
  }
  const g0 = go;
  go = function (v) {
    if (v === 'advert') { P._nx2Adv = 1; v = 'ocorr'; } else P._nx2Adv = 0;
    if (v === 'solic') { P._nx2Sol = 1; v = 'perfil'; } else P._nx2Sol = 0;
    const r = g0.call(this, v);
    const cur = P.view;
    try { arrumarMenu(); depois(); [120, 500, 1400].forEach((t) => setTimeout(() => { if (P.view === cur) depois(); }, t)); } catch (e) { console.warn('[NEXUM menu]', e); }
    return r;
  };
  const r0 = renderApp;
  renderApp = function () {
    const r = r0.apply(this, arguments);
    try { arrumarMenu(); depois(); setTimeout(arrumarMenu, 300); } catch (e) { console.warn('[NEXUM menu]', e); }
    return r;
  };
  if (typeof badges === 'function') {
    const b0 = badges;
    badges = function () {
      const r = b0.apply(this, arguments);
      try {
        const n = numeros();
        areas().forEach((a) => QQ(`[data-nx2b="${a.k}"]`).forEach((e) => { e.textContent = somaArea(a, n) || ''; }));
        QQ('.nx2-tabs').forEach(numerosAbas);
      } catch (e) { /* sem dados ainda */ }
      return r;
    };
  }
  // itens que entram e saem do menu depois (Regimento, Clube, Pesquisas) também vão para a área certa
  const mo = new MutationObserver(() => { if (!arrumando) setTimeout(arrumarMenu, 0); });
  const ligarMenu = () => { const nav = Q('.side .nav'); if (nav && !nav.dataset.nx2o) { nav.dataset.nx2o = '1'; mo.observe(nav, { childList: true }); } };
  const r1 = renderApp;
  renderApp = function () { const r = r1.apply(this, arguments); ligarMenu(); return r; };
  ligarMenu();
  window.nxMenuAreas = { areas, nomePNAV };
})();
