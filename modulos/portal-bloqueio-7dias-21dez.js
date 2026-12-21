/* Portal do Colaborador · Bloqueio por atraso da mensalidade da empresa (21/12/2026)
   Pedido dela: com 7 dias de atraso o NEXUM RH bloqueia e, no Portal, continua "somente o ponto".
   - A partir do dia de bloqueio (padrão 7, muda no Painel do Dono > Régua de cobrança > Dias para bloquear), o Portal mostra só
     a tela Meu ponto (bater ponto, justificar e comprovantes). As outras telas mostram um aviso discreto e o botão Ir para Meu ponto.
     O funcionário não vê valores nem a palavra pagamento: o aviso fala em pendência da empresa com o sistema.
   - Antes, com a licença vencida do 6º ao 15º dia o Portal suspendia o registro de ponto, e do 16º em diante fechava tudo. Agora o
     ponto continua até o bloqueio total de 30 dias (quando o banco de dados também deixa de aceitar as batidas) ou o bloqueio manual.
   - O atraso vem da licença vencida e do vencimento que o administrador do RH deixa registrado (config.mensalidadeAtraso), que
     perde a validade quando o NEXUM PAY confirma o pagamento (tenants.nexumPay.ultimoPagamento). Ver modulos/rh-bloqueio-7dias-21dez.js.
   Para voltar: tirar a linha <script src="modulos/portal-bloqueio-7dias-21dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof go !== 'function' || typeof portalBloqueado !== 'function' || typeof telaBloqueio !== 'function') return;
  const D = document, W = window;
  const CFG = { dias: 7, total: 30 };
  const MSG = '__nx_bloq7__';
  const hojeBr = () => (W.__NX_HOJE || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
  const dif = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);

  // guarda quando o NEXUM PAY confirmou o último pagamento da empresa
  if (typeof FB !== 'undefined' && FB && typeof FB.tenant === 'function') {
    const tenantOrig = FB.tenant;
    FB.tenant = function (snap) {
      const t = tenantOrig.apply(this, arguments);
      try {
        const d = (snap && typeof snap.data === 'function' && snap.data()) || {};
        let pago = Number(d.nexumPay && d.nexumPay.ultimoPagamento) || 0;
        const up = d.ultimoPagamento && Date.parse(d.ultimoPagamento.em || '');
        if (up && up > pago) pago = up;
        // renovação, cortesia ou dias liberados pelo dono no Painel do Dono (regua-bloqueio-adm / empresas-bloqueio-adm)
        const dono = Number(d.pagoDonoEm) || 0;
        if (dono > pago) pago = dono;
        t.pagoEm = pago;
      } catch (e) { /* segue sem a data */ }
      return t;
    };
  }

  function atraso() {
    const t = P && P.t; if (!t) return 0;
    const h = hojeBr(); let dias = 0;
    if (!t.trial && t.expira && t.expira < h) dias = Math.max(dias, dif(t.expira, h));
    let cfg = P.cfg; try { if (typeof G === 'function') cfg = G('config') || cfg; } catch (e) { /* usa o que tem */ }
    const m = cfg && cfg.mensalidadeAtraso;
    const coberto = Number(t.pagoEm) >= Date.parse(String((m && m.vencimento) || '9999-12-31').slice(0, 10) + 'T03:00:00Z');
    if (m && m.vencimento && !coberto && !(Number(t.pagoEm) > Date.parse(m.em || 0))) { const v = String(m.vencimento).slice(0, 10); if (v < h) dias = Math.max(dias, dif(v, h)); }
    return dias;
  }
  const bloqueado = () => atraso() >= CFG.dias;
  W.__nxBloq7Portal = { atraso, bloqueado, cfg: CFG };

  // Licença: o Portal só fecha por inteiro no bloqueio manual ou no bloqueio total (30 dias de licença vencida). Antes disso, o ponto segue.
  const estagioOrig = estagioLic;
  estagioLic = function (a) {
    if (!a || a.bloqueado || a.trial || !a.expira) return estagioOrig.apply(this, arguments);
    const h = hojeBr();
    return a.expira < h && dif(a.expira, h) >= CFG.total ? 'bloqueada' : 'ok';
  };

  const bloqOrig = portalBloqueado;
  portalBloqueado = function (v) {
    try { if (P.t && P.c && bloqueado()) return v === 'ponto' ? '' : MSG; } catch (e) { /* segue */ }
    return bloqOrig.apply(this, arguments);
  };

  D.head.insertAdjacentHTML('beforeend', `<style id="pbq7-css">
    .pbq7{max-width:520px;margin:26px auto;text-align:center;padding:30px 24px}
    .pbq7-ic{width:58px;height:58px;border-radius:18px;margin:0 auto 14px;display:grid;place-items:center;background:#EEF3FF;color:#1A3FB8}
    .pbq7 h2{margin:0 0 8px;font-size:20px}.pbq7 p{margin:0 0 18px;line-height:1.55}
    .pbq7-ok{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:#127A4B;background:#EAF7F0;border-radius:999px;padding:6px 12px;margin:0 0 18px}
  </style>`);
  const telaOrig = telaBloqueio;
  telaBloqueio = function (el, msg) {
    if (msg !== MSG) return telaOrig.apply(this, arguments);
    el.innerHTML = `<section class="panel pbq7" role="region" aria-label="Portal limitado">
      <div class="pbq7-ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>
      <h2>Portal limitado no momento</h2>
      <p class="hint">A sua empresa tem uma pendência com o sistema NEXUM RH. Enquanto ela não é resolvida, o Portal mostra só o registro de ponto. Seus holerites, documentos e pedidos continuam guardados e voltam assim que a empresa regularizar.</p>
      <div class="pbq7-ok"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg> O registro de ponto continua funcionando</div>
      <div><button class="btn" type="button" id="pbq7-p">Ir para Meu ponto</button></div></section>`;
    const b = el.querySelector('#pbq7-p'); if (b) b.onclick = () => go('ponto');
  };

  // confere a cada minuto: bloqueia no dia certo e libera depois do pagamento (relê a empresa para saber do pagamento)
  let antes = null, ultimaLeitura = 0;
  async function conferir() {
    if (!P.t || !P.c) { antes = null; return; }
    if (bloqueado() && typeof FB_ON !== 'undefined' && FB_ON && FB.db && Date.now() - ultimaLeitura > 110e3) {
      ultimaLeitura = Date.now();
      try { const x = await FB.db.doc(`tenants/${P.t.id}`).get(); if (x.exists) { const n = FB.tenant(x); P.t.pagoEm = n.pagoEm; P.t.expira = n.expira; P.t.bloqueado = n.bloqueado; } } catch (e) { /* segue */ }
    }
    const agora = bloqueado();
    if (antes !== null && agora !== antes && P.view && D.getElementById('view')) { try { go(P.view); } catch (e) { /* segue */ } }
    antes = agora;
  }
  async function lerDias() {
    try {
      if (typeof FB_ON === 'undefined' || !FB_ON || !FB.db) return;
      const x = await FB.db.doc('plataforma/regua').get();
      const n = x.exists ? parseInt(x.data().bloqueio, 10) : NaN;
      CFG.dias = Number.isFinite(n) ? Math.max(1, Math.min(29, n)) : 7;
    } catch (e) { /* fica o padrão */ }
  }
  let lido = false;
  setInterval(() => { if (P.t && !lido) { lido = true; lerDias().then(conferir); } else conferir(); }, 60e3);
  setTimeout(() => { if (P.t) { lido = true; lerDias().then(conferir); } }, 2500);
})();
