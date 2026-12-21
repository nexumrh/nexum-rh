/* NEXUM RH · Bloqueio por atraso da mensalidade (21/12/2026)
   Pedido dela: "com 7 dias de atraso bloquear o sistema e só deixar o suporte acessível" e, sobre o ponto, "somente o ponto".
   - Do 1º ao 6º dia de atraso: o sistema funciona, com aviso no topo de todas as telas (e o cartão da mensalidade na tela inicial).
   - A partir do 7º dia: o NEXUM RH fica bloqueado para todos os perfis. Aparece a tela de bloqueio com o valor, o vencimento,
     os dias de atraso, Pagar agora, Abrir o NEXUM PAY, o suporte (OLIVIA e atendimento) e a cópia dos dados (contrato, cláusula 8.2).
     Só o registro de ponto dos funcionários continua (app NEXUM Ponto e a tela Meu ponto do Portal do Colaborador).
   - O número de dias vem do Painel do Dono (Régua de cobrança > Dias para bloquear, plataforma/regua.bloqueio). Padrão 7.
   - Ao pagar, volta sozinho: a tela confere a cada minuto.
   Por que antes não bloqueava: o RH só olhava a validade da licença (tenants.expiraTs). A mensalidade em atraso fica no NEXUM PAY,
   e a validade da licença não acompanha a fatura vencida. Agora o atraso é o maior entre:
     a) a licença vencida (fora do teste grátis);
     b) a mensalidade vencida no NEXUM PAY (rota /api/rh/mensalidade, que só responde ao administrador). O navegador do administrador
        guarda o vencimento em atraso nas configurações da empresa (config.mensalidadeAtraso), para os outros perfis e o Portal
        saberem também. Quando o NEXUM PAY confirma o pagamento (tenants.nexumPay.ultimoPagamento), esse registro deixa de valer.
   O bloqueio total de 30 dias (licença vencida há mais de 29 dias) e o bloqueio manual continuam como antes.
   Para voltar: tirar a linha <script src="modulos/rh-bloqueio-7dias-21dez.js"> do index.html (e de src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof renderApp !== 'function' || typeof licenca !== 'function') return;
  const D = document, W = window;
  const TESTE = !!W.__NX_BLOQ7_TESTE;
  const ATIVO = () => TESTE || !(typeof DEMO !== 'undefined' && DEMO);
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const CFG = { dias: 7 };
  const hojeBr = () => (W.__NX_HOJE || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
  const dif = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
  const dataBr = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '');
  const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const ehAdmin = () => !!(S.user && S.user.role === 'admin' && !S.user.contador);
  const svg = (p, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    cadeado: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 28),
    pagar: svg('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),
    app: svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>'),
    baixar: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
    sair: svg('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>'),
    ok: svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>', 17),
    trava: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 17),
    relogio: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 16),
  };

  /* ---------- dados da empresa vindos do banco: guarda quando o NEXUM PAY confirmou o último pagamento ---------- */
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

  /* ---------- mensalidade no NEXUM PAY (só o administrador consegue consultar) ---------- */
  let pay = null, payEm = 0, buscando = null, payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (e) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (e) { /* segue */ } }
    return payUrl || 'https://nexumpay.wevellenerrera21.workers.dev';
  }
  async function buscarPay(forcar) {
    if (!ehAdmin() || typeof FB_ON === 'undefined' || !FB_ON || !FB.auth || !FB.auth.currentUser) return pay;
    if (!forcar && pay && Date.now() - payEm < 10 * 60e3) return pay;
    if (buscando) return buscando;
    buscando = (async () => {
      try {
        const tok = await FB.auth.currentUser.getIdToken();
        const r = await fetch(`${await urlPay()}/api/rh/mensalidade`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: '{}' });
        if (r.ok) { pay = await r.json(); payEm = Date.now(); guardarNaEmpresa(); }
      } catch (e) { /* sem internet: usa o que já sabe */ } finally { buscando = null; }
      return pay;
    })();
    return buscando;
  }
  // A resposta só é conclusiva quando traz emDia (a rota responde { mostrar:false } quando o aviso está desligado ou a empresa não está no NEXUM PAY)
  // um pagamento ou cortesia registrado depois do vencimento cobre aquela mensalidade (o dono liberou)
  const coberto = (venc) => { const p = Number(S.tenant && S.tenant.pagoEm) || 0; return !!(p && venc && p >= Date.parse(String(venc).slice(0, 10) + 'T03:00:00Z')); };
  const payConclusivo = () => !!(pay && Object.prototype.hasOwnProperty.call(pay, 'emDia'));
  function vencidaPay() {
    const f = pay && pay.fatura;
    return f && f.estado === 'VENCIDA' && !coberto(f.vencimento) ? f : null;
  }
  // O administrador deixa registrado nas configurações o vencimento em atraso, para os outros perfis e o Portal
  function guardarNaEmpresa() {
    try {
      if (!ehAdmin() || !payConclusivo() || !S.data || !S.data.config || !S.tenant) return;
      const f = vencidaPay(), atual = S.data.config.mensalidadeAtraso || null;
      const quer = f ? { vencimento: String(f.vencimento).slice(0, 10), faturaId: String(f.id || ''), vencidas: Number(f.vencidas) || 1 } : null;
      const chave = (x) => (x ? x.vencimento + '|' + x.faturaId : '');
      if (chave(quer) === chave(atual)) return;
      if (quer) S.data.config.mensalidadeAtraso = { ...quer, em: new Date().toISOString() };
      else delete S.data.config.mensalidadeAtraso;
      save('config');
    } catch (e) { console.warn('[NEXUM bloqueio] guardar', e); }
  }

  /* ---------- quantos dias de atraso a empresa tem ---------- */
  function situacao() {
    if (!S.tenant || !S.user) return null;
    const t = S.tenant, h = hojeBr();
    let dias = 0, venc = '', fonte = '';
    const conta = (v, f) => { if (v && v < h) { const d = dif(v, h); if (d > dias) { dias = d; venc = v; fonte = f; } } };
    if (!t.trial && t.expira) conta(t.expira, 'licenca');
    if (payConclusivo()) { const f = vencidaPay(); if (f) conta(String(f.vencimento).slice(0, 10), 'pay'); }
    else {
      const m = S.data && S.data.config && S.data.config.mensalidadeAtraso;
      if (m && m.vencimento && !coberto(m.vencimento) && !(Number(t.pagoEm) > Date.parse(m.em || 0))) conta(String(m.vencimento).slice(0, 10), 'pay');
    }
    return { dias, venc, fonte, bloqueia: dias >= CFG.dias, bloqueioEm: venc ? somaDias(venc, CFG.dias) : '' };
  }
  W.__nxBloq7 = {
    situacao, cfg: CFG,
    // para os testes: usar dados do NEXUM PAY sem rede
    dadosPay(d) { pay = d; payEm = Date.now(); guardarNaEmpresa(); },
    conferir: () => conferir(true),
  };

  /* ---------- o aviso antigo de 5 dias (travar folha, relatórios e documentos) sai: agora é um bloqueio só ---------- */
  {
    const licOrig = licenca;
    licenca = function () { const e = licOrig.apply(this, arguments); e.suave = false; return e; };
  }
  W.banner58 = function () { return htmlAviso(situacao()) || '<span id="bn58" hidden></span>'; };

  function htmlAviso(s) {
    if (!s || s.dias < 1 || s.bloqueia) return '';
    const adm = ehAdmin(), f = vencidaPay();
    const pagar = adm ? ` <a href="${E((f && f.link) || ((pay && pay.app) || 'https://pay.nexumdp.com.br') + '/')}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">Pagar agora</a>` : ' Avise o administrador da empresa.';
    return `<div class="banner bad" id="bn58"><b>Mensalidade em atraso há ${s.dias} dia${s.dias === 1 ? '' : 's'}.</b> Em ${dataBr(s.bloqueioEm)}, o NEXUM RH fica bloqueado até o pagamento; só o registro de ponto dos funcionários continua.${pagar}</div>`;
  }

  /* ---------- tela de bloqueio ---------- */
  D.head.insertAdjacentHTML('beforeend', `<style id="bq7-css">
    .bq7{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:28px 18px;background:radial-gradient(120% 80% at 50% 0%,#EAF0FF 0%,#F4F6FB 55%,#F4F6FB 100%)}
    .bq7-c{width:100%;max-width:620px;background:#fff;border:1px solid #E3E8F3;border-radius:22px;box-shadow:0 24px 60px rgba(14,31,92,.12);overflow:hidden}
    .bq7-top{padding:28px 30px 22px;background:linear-gradient(135deg,#0E1F5C 0%,#1A3FB8 60%,#2E6BFF 100%);color:#fff;position:relative}
    .bq7-top::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10),rgba(255,255,255,0) 45%);pointer-events:none}
    .bq7-ic{width:56px;height:56px;border-radius:16px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);display:grid;place-items:center;margin-bottom:14px}
    .bq7-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);padding:4px 10px;border-radius:999px;margin-bottom:10px}
    .bq7-top h1{margin:0 0 8px;font-size:24px;line-height:1.25;color:#fff;font-weight:700;letter-spacing:-.01em}
    .bq7-top p{margin:0;color:rgba(255,255,255,.88);font-size:14.5px;line-height:1.55}
    .bq7-b{padding:22px 30px 26px}
    .bq7-val{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 18px}
    .bq7-val div{border:1px solid #E3E8F3;border-radius:14px;padding:12px 14px;background:#FAFBFE}
    .bq7-val small{display:block;font-size:11.5px;color:#5A6680;text-transform:uppercase;letter-spacing:.05em;margin-bottom:3px}
    .bq7-val b{font-size:18px;color:#0E1F5C}.bq7-val .r b{color:#B3243D}
    .bq7-lst{margin:0 0 18px;padding:12px 14px;border-radius:14px;background:#F6F8FC;display:grid;gap:7px;font-size:14px}
    .bq7-lst div{display:flex;align-items:center;gap:9px}.bq7-lst svg{flex:none}.bq7-lst .s{color:#127A4B}.bq7-lst .n{color:#8C2A3C}
    .bq7-ac{display:flex;flex-wrap:wrap;gap:10px}
    .bq7-ac .btn{display:inline-flex;align-items:center;gap:8px;text-decoration:none}
    .bq7-p{font-size:13px;color:#5A6680;margin:16px 0 0;line-height:1.5}
    .bq7-p button{background:none;border:0;padding:0;color:#1A3FB8;font:inherit;font-weight:600;cursor:pointer;text-decoration:underline}
    @media (max-width:560px){.bq7-top,.bq7-b{padding-left:20px;padding-right:20px}.bq7-val{grid-template-columns:1fr 1fr}.bq7-val div:first-child{grid-column:1/-1}.bq7-ac .btn{flex:1 1 100%;justify-content:center}}
  </style>`);

  let bloqueadoAgora = false, ultimaConferencia = Date.now();
  function tela(s) {
    const adm = ehAdmin(), f = s.fonte === 'pay' ? vencidaPay() : null;
    const app = ((pay && pay.app) || 'https://pay.nexumdp.com.br').replace(/\/+$/, '') + '/';
    const link = (f && f.link) || app;
    const ref = f && f.referencia ? `A mensalidade de ${E(f.referencia)}` : s.fonte === 'licenca' ? 'A licença' : 'A mensalidade';
    const q = (id) => D.getElementById(id);
    const acoesFn = {
      suporte: () => { const b = q('sup-b'); if (b) b.click(); else if (typeof suporteIniciar === 'function') { suporteIniciar(); setTimeout(() => { const x = q('sup-b'); x && x.click(); }, 60); } },
      backup: adm && typeof fazerBackup === 'function' ? () => fazerBackup() : null,
      sair: () => { if (typeof sair === 'function') sair(); },
      // devolve true quando o pagamento foi confirmado (a tela some sozinha)
      conferir: async () => { await conferir(true); return !bloqueadoAgora; },
    };
    // visual alternativo (arquivo separado): recebe os dados e as ações prontas
    if (typeof W.__nxBloq7Visual === 'function') {
      try {
        W.__nxBloq7Visual({ s, adm, fatura: f, app, link, empresa: (S.tenant && S.tenant.nome) || '', diasBloqueio: CFG.dias, conferidoEm: () => ultimaConferencia, acoes: acoesFn, root: D.getElementById('root') });
        return;
      } catch (e) { console.warn('[NEXUM bloqueio] visual', e); }
    }
    const texto = adm
      ? `${ref} do NEXUM RH venceu em ${dataBr(s.venc)}. Com ${CFG.dias} dias de atraso, o NEXUM RH fica bloqueado até o pagamento. Assim que o pagamento for confirmado, o acesso volta sozinho.`
      : 'O acesso ao NEXUM RH está bloqueado por uma pendência de pagamento da empresa. Avise o administrador da empresa para regularizar. Assim que o pagamento for confirmado, o acesso volta sozinho.';
    const valores = `<div class="bq7-val">${adm && f ? `<div><small>Valor</small><b>${E(f.valorTexto)}</b></div>` : ''}<div><small>Vencimento</small><b>${dataBr(s.venc)}</b></div><div class="r"><small>Atraso</small><b>${s.dias} dia${s.dias === 1 ? '' : 's'}</b></div>${!(adm && f) ? '<div><small>Situação</small><b>Bloqueado</b></div>' : ''}</div>`;
    const acoes = [
      adm ? `<a class="btn" href="${E(link)}" target="_blank" rel="noopener" id="bq7-pagar">${I.pagar} Pagar agora</a>` : '',
      adm ? `<a class="btn sec" href="${E(app)}" target="_blank" rel="noopener">${I.app} Abrir o NEXUM PAY</a>` : '',
      `<button class="btn sec" type="button" id="bq7-sup">${I.chat} Falar com o suporte</button>`,
      adm && typeof fazerBackup === 'function' ? `<button class="btn ghost" type="button" id="bq7-bk">${I.baixar} Baixar os dados da empresa</button>` : '',
      `<button class="btn ghost" type="button" id="bq7-sair">${I.sair} Sair</button>`,
    ].join('');
    D.getElementById('root').innerHTML = `<main class="bq7" role="main"><section class="bq7-c" aria-labelledby="bq7-t">
      <div class="bq7-top"><div class="bq7-ic">${I.cadeado}</div><span class="bq7-tag">${I.relogio} ${s.dias} dias de atraso</span>
        <h1 id="bq7-t">NEXUM RH bloqueado por falta de pagamento</h1><p>${texto}</p></div>
      <div class="bq7-b">${valores}
        <div class="bq7-lst" aria-label="O que continua funcionando">
          <div class="s">${I.ok} Registro de ponto dos funcionários (app NEXUM Ponto e Meu ponto no Portal)</div>
          <div class="s">${I.ok} Suporte NEXUM (OLIVIA e atendimento)${adm ? ' e pagamento pelo NEXUM PAY' : ''}</div>
          <div class="n">${I.trava} Folha, holerites, relatórios, documentos, cadastros e o restante do Portal do Colaborador</div>
        </div>
        <div class="bq7-ac">${acoes}</div>
        <p class="bq7-p">Já pagou? PIX e cartão são confirmados em poucos minutos; boleto, em até 3 dias úteis. Esta tela confere sozinha a cada minuto. <button type="button" id="bq7-conf">Conferir agora</button></p>
      </div></section></main>`;
    q('bq7-sup').onclick = acoesFn.suporte;
    if (q('bq7-bk')) q('bq7-bk').onclick = acoesFn.backup;
    q('bq7-sair').onclick = acoesFn.sair;
    q('bq7-conf').onclick = async (ev) => { const b = ev.currentTarget; b.disabled = true; b.textContent = 'Conferindo...'; await conferir(true); const x = q('bq7-conf'); if (x) { x.disabled = false; x.textContent = 'Conferir agora'; } if (typeof toast === 'function' && bloqueadoAgora) toast('O pagamento ainda não foi confirmado.'); };
  }

  const renderOrig = renderApp;
  renderApp = function () {
    let s = null;
    try {
      const L = licenca();
      if (ATIVO() && !L.bloqueada && !L.suspenso) s = situacao();
    } catch (e) { console.warn('[NEXUM bloqueio]', e); }
    if (s && s.bloqueia) {
      bloqueadoAgora = true;
      try { if (typeof closeModal === 'function') closeModal(true); } catch (e) { /* segue */ }
      clearInterval(S.timer); clearInterval(S.relogio);
      setTimeout(() => { try { if (typeof suporteIniciar === 'function') suporteIniciar(); } catch (e) { /* segue */ } }, 0);
      tela(s);
      return;
    }
    bloqueadoAgora = false;
    // o administrador confere a mensalidade no NEXUM PAY logo ao entrar (sem esperar a próxima rodada)
    if (ATIVO() && ehAdmin() && !payEm && !buscando) buscarPay().then(() => conferir()).catch(() => { });
    const r = renderOrig.apply(this, arguments);
    try {
      if (s && s.dias >= 1 && !D.getElementById('bn58')) {
        const m = D.querySelector('.main'), b = m && m.querySelector('.banner');
        const h = htmlAviso(s);
        if (h) { if (b && !b.id) b.outerHTML = h; else if (m) m.insertAdjacentHTML('afterbegin', h); }
      }
    } catch (e) { console.warn('[NEXUM bloqueio] aviso', e); }
    return r;
  };

  /* ---------- confere sozinho: bloqueia no dia certo e libera depois do pagamento ---------- */
  async function conferir(forcar) {
    if (!S.tenant || !S.user || !D.getElementById('root')) return;
    if (ehAdmin()) await buscarPay(forcar || bloqueadoAgora);
    ultimaConferencia = Date.now();
    let s = null;
    try { const L = licenca(); if (ATIVO() && !L.bloqueada && !L.suspenso) s = situacao(); } catch (e) { return; }
    const deve = !!(s && s.bloqueia);
    if (deve !== bloqueadoAgora) {
      renderApp();
      if (!deve && typeof toast === 'function') toast('Pagamento confirmado. O NEXUM RH foi liberado.');
    }
  }
  async function lerDias() {
    try {
      if (typeof FB_ON === 'undefined' || !FB_ON || !FB.db) return;
      const x = await FB.db.doc('plataforma/regua').get();
      const n = x.exists ? parseInt(x.data().bloqueio, 10) : NaN;
      const novo = Number.isFinite(n) ? Math.max(1, Math.min(29, n)) : 7;
      if (novo !== CFG.dias) { CFG.dias = novo; conferir(); }
    } catch (e) { /* fica o padrão */ }
  }
  let lidoDias = false;
  setInterval(() => {
    if (!S.user || !S.tenant) return;
    if (!lidoDias) { lidoDias = true; lerDias(); }
    conferir();
  }, 60e3);
  setTimeout(() => { if (S.user && S.tenant) { lidoDias = true; lerDias(); conferir(); } }, 2500);
  setInterval(() => { if (S.user && S.tenant) lerDias(); }, 30 * 60e3);
})();
