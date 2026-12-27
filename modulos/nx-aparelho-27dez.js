/* =====================================================================
   NEXUM RH e Portal do Colaborador: versão do aparelho, atualização
   forçada e liga e desliga de recursos (27/12/2026, pedido da Wevellen).
   Carregado no <head>, antes dos outros módulos.

   1) Liga e desliga: a NEXUM desliga um módulo (um visual novo, uma tela)
      no Painel do Dono > Aparelhos e recursos, para uma empresa ou para
      todas. Este arquivo impede o <script src="modulos/ARQUIVO.js"> de
      rodar. A lista fica guardada no aparelho, então vale já ao abrir.
      Nunca desliga ponto, biometria, rosto, escala, banco de horas,
      suporte, segurança ou bloqueio (lista PROTEGIDO abaixo), mesmo que
      alguém grave isso no banco.
      Emergência: abrir com ?recursos=todos liga tudo de novo neste acesso.
   2) Forçar atualização: o Painel do Dono grava a hora do pedido. O
      aparelho apaga o cache das páginas e dos módulos (o reconhecimento
      facial e o Firebase continuam guardados), pede ao service worker a
      versão nova e recarrega quando a pessoa não está digitando, com
      janela aberta ou com a câmera ligada.
   3) Versão do aparelho: grava em aparelhos/{aparelho}_{uid} a versão
      carregada (código do HTML, o mesmo que o Painel calcula), navegador,
      sistema, se está instalado como app, último acesso e o que está
      desligado. Só a proprietária lê (regra do pacote COLAR-TUDO).

   Os pedidos ficam em plataforma/recursos (quem está logado lê, só a
   proprietária grava). Empresas aparecem por um código embaralhado
   (sha-256), nunca pelo código do Portal.
   Voltar: tirar a linha <script src="modulos/nx-aparelho-27dez.js"> do
   index.html, do src/rh/index.modelo.html e do nexum_portal.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nxAp27) return; window.__nxAp27 = 1;
  var W = window, D = document, L = null, SS = null;
  try { L = W.localStorage; } catch (e) { }
  try { SS = W.sessionStorage; } catch (e) { }
  var APP = /nexum_portal/i.test(location.pathname) ? 'portal' : 'rh';
  /* nunca desligados, nem pelo Painel: ponto, biometria, rosto, câmera, escala, banco de horas, abono, base, reset, LGPD, termos, segurança, licença, bloqueio, totem, cerca, suporte,
     o formato de app e o menu do Portal (é por eles que a pessoa chega ao botão do ponto), a lixeira (sem ela apagar volta a ser
     para sempre) e as respostas anônimas das pesquisas (pesqResp) */
  var PROTEGIDO = /ponto|bio|face|rosto|camera|camara|escala|folga|(^|-)bh(-|$)|abono|atestado|aparelho|nx-base|nx-reset|lgpd|privacidade|termos|seguranca|licenca|bloqueio|mensalidade|falha|totem|cerca|suporte|olivia|vercomo|contador|portal-app|portal-menu|lixeira|pesq-resp/i;
  function lsG(k, d) { try { var v = L && L.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsS(k, v) { try { L && L.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var K_DESL = 'nx:rec27:desl:' + APP, K_FORCA = 'nx:rec27:forca:' + APP, K_DEV = 'nx:ap27:id', K_ENV = 'nx:ap27:env:' + APP;
  var IGNORAR = /[?&]recursos=todos\b/.test(location.search);

  /* ---------------- 1) liga e desliga: trava o script antes de rodar ---------------- */
  var desl = IGNORAR ? [] : lsG(K_DESL, []);
  if (!Array.isArray(desl)) desl = [];
  var bloq = {}, nBloq = 0, bloqueados = [];
  desl.forEach(function (k) { k = String(k || ''); if (k && !PROTEGIDO.test(k) && !bloq[k]) { bloq[k] = 1; nBloq++; } });
  function chave(src) { var m = /(?:^|\/)modulos\/([\w.-]+?)\.js(?:[?#]|$)/.exec(String(src || '')); return m ? m[1] : ''; }
  function travar(s) {
    if (!s || s.tagName !== 'SCRIPT' || s.__ap27) return; s.__ap27 = 1;
    var k = chave(s.getAttribute('src'));
    if (k && bloq[k]) { s.type = 'javascript/blocked'; if (bloqueados.indexOf(k) < 0) bloqueados.push(k); try { if (s.parentNode) s.parentNode.removeChild(s); } catch (e) { } }
  }
  if (nBloq) {
    try {
      var mo = new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) if (a[j].tagName === 'SCRIPT') travar(a[j]); } });
      mo.observe(D.documentElement, { childList: true, subtree: true });
      D.addEventListener('beforescriptexecute', function (e) { var k = chave(e.target && e.target.getAttribute && e.target.getAttribute('src')); if (k && bloq[k]) { e.preventDefault(); if (bloqueados.indexOf(k) < 0) bloqueados.push(k); } }, true);
      W.addEventListener('load', function () { setTimeout(function () { try { mo.disconnect(); } catch (e) { } }, 3000); });
    } catch (e) { }
  }

  /* ---------------- utilidades ---------------- */
  var ST = { t0: Date.now(), ult: 0, hash: '', rotulo: '', h: '', tid: '', sub: null, pend: null, timer: null };
  ['keydown', 'pointerdown', 'input'].forEach(function (ev) { D.addEventListener(ev, function () { ST.ult = Date.now(); }, true); });
  function ocupado() {
    var a = D.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'radio') return true;
    var m = D.getElementById('modal-root'); if (m && m.innerHTML.trim()) return true;
    var vs = D.querySelectorAll('video'); for (var i = 0; i < vs.length; i++) if (!vs[i].paused || vs[i].srcObject) return true;
    return Date.now() - ST.ult < 45000;
  }
  function hex(buf, n) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < Math.min(n, b.length); i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
  function dig(alg, txt, n) { try { return crypto.subtle.digest(alg, new TextEncoder().encode(txt)).then(function (b) { return hex(b, n); }); } catch (e) { return Promise.resolve(''); } }
  function rotulo(txt) { var m, r = /modulos\/[\w.-]+\.js\?v=(\d{8}[a-z]?)/g, mx = ''; while ((m = r.exec(txt))) if (m[1] > mx) mx = m[1]; return mx; }
  function quem() {
    try {
      if (APP === 'rh') { if (typeof S !== 'undefined' && S && S.tenant && S.user && !S.user.contador) return { tid: String(S.tenant.id), empresa: S.tenant.nome || '', nome: S.user.nome || '', perfil: S.user.role || '' }; }
      else if (typeof P !== 'undefined' && P && P.t && P.c) return { tid: String(P.t.id), empresa: P.t.nome || '', nome: P.c.nome || '', perfil: 'colaborador' };
    } catch (e) { }
    return null;
  }
  function fb() { try { if (typeof FB !== 'undefined' && FB && FB.db && FB.auth && FB.auth.currentUser && typeof FB_ON !== 'undefined' && FB_ON) return FB; } catch (e) { } return null; }
  function dev() { var d = lsG(K_DEV, ''); if (!d || !/^[a-z0-9]{8,16}$/.test(d)) { d = (Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 14); lsS(K_DEV, d); } return d; }
  function navInfo() {
    var u = navigator.userAgent || '', nv = 'Navegador', so = 'Outro', m;
    if ((m = /Edg(?:A|iOS)?\/(\d+)/.exec(u))) nv = 'Edge ' + m[1];
    else if ((m = /OPR\/(\d+)/.exec(u))) nv = 'Opera ' + m[1];
    else if ((m = /SamsungBrowser\/(\d+)/.exec(u))) nv = 'Samsung Internet ' + m[1];
    else if ((m = /(?:Chrome|CriOS)\/(\d+)/.exec(u))) nv = 'Chrome ' + m[1];
    else if ((m = /(?:Firefox|FxiOS)\/(\d+)/.exec(u))) nv = 'Firefox ' + m[1];
    else if ((m = /Version\/(\d+(?:\.\d+)?).*Safari/.exec(u))) nv = 'Safari ' + m[1];
    if ((m = /Android (\d+(?:\.\d+)?)/.exec(u))) so = 'Android ' + m[1];
    else if ((m = /(?:iPhone|iPad|iPod).*? OS (\d+)[_.](\d+)/.exec(u))) so = (/iPad/.test(u) ? 'iPadOS ' : 'iOS ') + m[1] + '.' + m[2];
    else if (/Windows NT 10/.test(u)) so = 'Windows 10 ou 11';
    else if ((m = /Windows NT (\d+\.\d+)/.exec(u))) so = 'Windows ' + ({ '6.1': '7', '6.2': '8', '6.3': '8.1' }[m[1]] || m[1]);
    else if (/CrOS/.test(u)) so = 'ChromeOS';
    else if (/Mac OS X/.test(u)) so = navigator.maxTouchPoints > 1 ? 'iPadOS' : 'macOS';
    else if (/Linux/.test(u)) so = 'Linux';
    var tipo = /iPad|Tablet/.test(u) || (/Android/.test(u) && !/Mobile/.test(u)) || (/Mac OS X/.test(u) && navigator.maxTouchPoints > 1) ? 'tablet' : (/Mobi|iPhone|Android/.test(u) ? 'celular' : 'computador');
    var inst = false; try { inst = W.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { }
    return { navegador: nv, sistema: so, tipo: tipo, instalado: !!inst, tela: (screen.width || 0) + 'x' + (screen.height || 0), idioma: String(navigator.language || '').slice(0, 12) };
  }

  /* versão carregada: o mesmo código que o Painel do Dono calcula do arquivo no ar (sha-1, 8 bytes) */
  function lerVersao() {
    if (ST.hash) return Promise.resolve();
    var pega = function () {
      var p = Promise.resolve(null);
      if ('caches' in W) p = caches.match(location.href, { ignoreSearch: true }).then(function (r) { return r ? r.text() : null; }).catch(function () { return null; });
      return p.then(function (t) { return t != null ? t : fetch(location.pathname, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; }); });
    };
    return pega().then(function (t) { if (!t) return; ST.rotulo = rotulo(t); return dig('SHA-1', t, 8).then(function (h) { ST.hash = h; }); });
  }

  /* ---------------- 2) pedidos da NEXUM (plataforma/recursos) ---------------- */
  function aviso(txt) {
    if (D.getElementById('ap27-bar')) { D.querySelector('#ap27-bar span').textContent = txt; return; }
    var pos = APP === 'portal' ? 'left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));border-radius:14px' : 'left:50%;bottom:24px;transform:translateX(-50%);border-radius:999px;max-width:calc(100% - 24px)';
    D.body.insertAdjacentHTML('beforeend', '<div id="ap27-bar" role="status" style="position:fixed;' + pos + ';z-index:3002;background:#0A1733;color:#fff;padding:10px 12px 10px 18px;display:flex;gap:12px;align-items:center;box-shadow:0 14px 40px rgba(10,23,51,.35);font:600 14px Inter,system-ui,sans-serif"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex:none"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg><span style="flex:1"></span><button type="button" style="border:0;border-radius:999px;background:#fff;color:#0A1733;font-weight:700;padding:8px 14px;cursor:pointer;flex:none">Atualizar agora</button></div>');
    D.querySelector('#ap27-bar span').textContent = txt;
    D.querySelector('#ap27-bar button').onclick = function () { executar(true); };
  }
  function executar(ja) {
    var p = ST.pend; if (!p) return;
    if (!ja && ocupado()) return;
    ST.pend = null; clearInterval(ST.timer);
    var limpar = Promise.resolve();
    if (p.forca) {
      lsS(K_FORCA, p.forca);
      limpar = Promise.resolve().then(function () { return 'caches' in W ? caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return !/-libs$/.test(k); }).map(function (k) { return caches.delete(k); })); }) : null; })
        .catch(function () { })
        .then(function () { return navigator.serviceWorker && navigator.serviceWorker.getRegistrations ? navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.update().catch(function () { }); })); }) : null; })
        .catch(function () { });
    }
    limpar.then(function () { try { SS && SS.setItem('nx:atualizou', String(Date.now())); } catch (e) { } location.reload(); });
  }
  function agendar(p, txt) {
    ST.pend = { forca: Math.max((ST.pend && ST.pend.forca) || 0, p.forca || 0) };
    if (!ocupado()) return executar();
    aviso(txt);
    clearInterval(ST.timer); ST.timer = setInterval(function () { executar(); }, 15000);
  }
  function aplicar(d) {
    d = d || {}; var h = ST.h;
    /* desligados para este sistema e esta empresa */
    var lista = [], add = function (m) { if (!m || typeof m !== 'object') return; Object.keys(m).forEach(function (k) { var p = k.split(':'); if (p.length === 2 && p[0] === APP && p[1] && !PROTEGIDO.test(p[1]) && lista.indexOf(p[1]) < 0) lista.push(p[1]); }); };
    var ds = d.desligados || {}; add(ds.todas); if (h && ds.emp) add(ds.emp[h]);
    lista.sort();
    var antes = desl.slice().filter(function (k) { return !PROTEGIDO.test(k); }).sort();
    var mudouRec = JSON.stringify(lista) !== JSON.stringify(antes);
    if (mudouRec) { lsS(K_DESL, lista); desl = lista.slice(); }
    /* atualização forçada */
    var fz = d.forcar || {}, alvo = Math.max(+fz.todas || 0, (h && fz.emp && +fz.emp[h]) || 0), feita = +lsG(K_FORCA, 0) || 0, forca = 0;
    if (alvo > feita) { if (alvo < ST.t0 - 5000) lsS(K_FORCA, alvo); else forca = alvo; }
    if (forca) agendar({ forca: forca }, 'A NEXUM mandou uma atualização. O sistema atualiza sozinho quando você terminar o que está fazendo.');
    else if (mudouRec && !IGNORAR) agendar({}, 'A NEXUM mudou um recurso do sistema. A página recarrega quando você terminar o que está fazendo.');
    if (!forca) enviar(false);
  }

  /* ---------------- 3) informar a versão deste aparelho ---------------- */
  var ultEnvio = 0;
  function enviar(forcar) {
    var f = fb(), q = quem(); if (!f || !q) return;
    var uid = f.auth.currentUser.uid, env = lsG(K_ENV, {}) || {}, agora = Date.now();
    var assin = [q.tid, uid, ST.hash, (+lsG(K_FORCA, 0) || 0), bloqueados.slice().sort().join(',')].join('|');
    if (!forcar && env.a === assin && agora - (+env.em || 0) < 55 * 60000) return;
    if (agora - ultEnvio < 20000) return; ultEnvio = agora;
    var FV = firebase.firestore.FieldValue, ni = navInfo(), id = dev() + '_' + uid;
    var doc = { tid: q.tid, uid: uid, app: APP, versao: ST.hash || '', rotulo: ST.rotulo || '', navegador: ni.navegador, sistema: ni.sistema, tipo: ni.tipo, instalado: ni.instalado, tela: ni.tela, idioma: ni.idioma,
      nome: String(q.nome || '').slice(0, 120), perfil: String(q.perfil || '').slice(0, 40), empresa: String(q.empresa || '').slice(0, 120), forca: +lsG(K_FORCA, 0) || 0, desligados: bloqueados.slice(0, 40), ultimo: FV.serverTimestamp() };
    if (env.id !== id) doc.primeiro = FV.serverTimestamp();
    f.db.collection('aparelhos').doc(id).set(doc, { merge: true }).then(function () { lsS(K_ENV, { a: assin, em: agora, id: id }); }).catch(function (e) { ST.erro = (e && e.code) || 'erro'; });
  }

  /* espera o login (RH: S.tenant/S.user; Portal: P.t/P.c) e liga tudo */
  function ligar() {
    var f = fb(), q = quem();
    if (!f || !q) { if (ST.sub) { try { ST.sub(); } catch (e) { } ST.sub = null; ST.tid = ''; } return; }
    if (ST.sub && ST.tid === q.tid) return;
    if (ST.sub) { try { ST.sub(); } catch (e) { } ST.sub = null; }
    ST.tid = q.tid;
    lerVersao().then(function () { return dig('SHA-256', 'nx:' + q.tid, 8); }).then(function (h) {
      ST.h = h; if (ST.sub || ST.tid !== q.tid) return;
      try { ST.sub = f.db.doc('plataforma/recursos').onSnapshot(function (s) { aplicar(s.exists ? s.data() : {}); }, function () { enviar(false); }); } catch (e) { enviar(false); }
    }).catch(function () { });
  }
  setInterval(ligar, 4000); setTimeout(ligar, 1500);
  setInterval(function () { if (D.visibilityState === 'visible') enviar(false); }, 10 * 60000);
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'visible') setTimeout(function () { enviar(false); }, 3000); });

  W.nxAparelho = { app: APP, protegido: function (k) { return PROTEGIDO.test(String(k || '')); }, bloqueados: function () { return bloqueados.slice(); }, versao: function () { return { codigo: ST.hash, rotulo: ST.rotulo }; }, chave: chave, enviar: function () { enviar(true); } };
})();
