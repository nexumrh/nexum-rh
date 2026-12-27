/* Mostrar o problema (27/12/2026, pedido da Wevellen, item 5 da lista do suporte).
   1) Botão "Mostrar o problema" no chat de suporte do NEXUM RH (com a NEXUM) e no atendimento do Portal (com o RH da empresa).
      O print só sai quando a pessoa aperta o botão, vê a imagem e toca em Enviar. Antes de enviar, ela pode cobrir partes
      da imagem (arrastando por cima) e escrever o que estava fazendo.
   2) Junto com o print vão: sistema, versão, navegador, tela aberta e os últimos erros daquela tela (até 10), sem e-mail,
      CPF ou números longos. No RH o print vira anexo do protocolo (suporte/{prot}/anexos); no Portal vai dentro da mensagem
      do atendimento (imagem menor) e o RH pode mandar ao suporte da NEXUM com um toque.
   3) No chat do RH aparece o andamento do chamado técnico (Recebido, Em análise, Em correção, Corrigido), gravado pela
      equipe em suporte/{prot}.tec, e a pessoa responde se resolveu.
   Nada novo nas regras do Firebase: usa só o que o chat já podia gravar.
   Voltar: tirar a linha <script src="modulos/nx-mostrar-problema-27dez.js"> do index.html, de src/rh/index.modelo.html
   e do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__nxMostrar) return;
  window.__nxMostrar = 1;
  var W = window, D = document;
  var H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ico = function (p, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 20) + '" height="' + (w || 20) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var I = {
    tela: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m11 8 4 3-1.8.4 1 2-1 .5-1-2L11 13z"/>',
    cobrir: '<rect x="4" y="7" width="16" height="10" rx="1.5"/><path d="M4 12h16"/>',
    desfazer: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    imagem: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ferramenta: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    enviar: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>'
  };

  /* ---------- 1. erros desta tela: guarda os últimos, sem dados pessoais ---------- */
  var ERR = [];
  var limpa = function (t) {
    return String(t == null ? '' : t)
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[e-mail]')
      .replace(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, '[número]')
      .replace(/\d{8,}/g, '[número]')
      .replace(/(token|senha|password|key|chave)=[^&\s]+/gi, '$1=[oculto]')
      .replace(/\s+/g, ' ').trim().slice(0, 300);
  };
  var arquivo = function (u) { try { var x = new URL(u, location.href); return x.pathname.split('/').pop() || x.hostname; } catch (e) { return String(u || '').slice(-60); } };
  function guarda(t) {
    t = limpa(t); if (!t) return;
    var u = ERR[ERR.length - 1];
    if (u && u.t === t) { u.n = (u.n || 1) + 1; u.em = new Date().toISOString(); return; }
    ERR.push({ t: t, em: new Date().toISOString() });
    if (ERR.length > 15) ERR.shift();
  }
  W.addEventListener('error', function (e) {
    try {
      if (e && e.message) guarda(e.message + (e.filename ? ' (' + arquivo(e.filename) + ':' + (e.lineno || 0) + ')' : ''));
      else if (e && e.target && (e.target.src || e.target.href) && e.target !== W) guarda('Não carregou: ' + arquivo(e.target.src || e.target.href));
    } catch (_) { }
  }, true);
  W.addEventListener('unhandledrejection', function (e) { try { var r = e && e.reason; guarda('Falha sem tratamento: ' + (r && (r.code || r.message) || r)); } catch (_) { } });
  try {
    var ce = console.error;
    console.error = function () {
      try { guarda(Array.prototype.map.call(arguments, function (a) { return a && a.message ? a.message : (a && typeof a === 'object' ? (a.code || '[objeto]') : String(a)); }).join(' ')); } catch (_) { }
      return ce.apply(console, arguments);
    };
  } catch (_) { }
  /* avisos de erro mostrados na tela (toast vermelho) também contam */
  try {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes || [], function (n) { if (n.nodeType === 1 && n.classList && n.classList.contains('toast') && n.classList.contains('bad')) guarda('Aviso na tela: ' + n.textContent); }); });
    }).observe(D.documentElement, { childList: true, subtree: true });
  } catch (_) { }
  W.nxErrosTela = function () { return ERR.slice(); };

  /* ---------- 2. de onde: RH (suporte da NEXUM) ou Portal (RH da empresa) ---------- */
  function ctx() {
    try { if (typeof SUP !== 'undefined' && typeof SupDB !== 'undefined' && typeof supMsg === 'function') return 'rh'; } catch (_) { }
    try { if (typeof ATD !== 'undefined' && typeof atdSalvar === 'function' && typeof atdMsg === 'function') return 'portal'; } catch (_) { }
    return null;
  }
  function versao() {
    var maior = '';
    Array.prototype.forEach.call(D.querySelectorAll('script[src*="v="]'), function (s) { var m = /[?&]v=([\w.-]+)/.exec(s.getAttribute('src') || ''); if (m && m[1] > maior) maior = m[1]; });
    var ap = ''; try { var v = W.nxAparelho && W.nxAparelho.versao && W.nxAparelho.versao(); if (v && (v.rotulo || v.codigo)) ap = (v.rotulo ? 'pacote ' + v.rotulo : '') + (v.codigo ? (v.rotulo ? ' · ' : '') + 'código ' + v.codigo : ''); } catch (_) { }
    var base = ''; try { base = (typeof NEXUM !== 'undefined' && NEXUM.versao) || ''; } catch (_) { }
    return String((base ? base + ' · ' : '') + (ap || 'pacote ' + (maior || 'desconhecido'))).slice(0, 90);
  }
  function navegador() {
    var u = navigator.userAgent || '', n = 'Navegador', v = '';
    var t = [[/Edg\/([\d]+)/, 'Edge'], [/OPR\/([\d]+)/, 'Opera'], [/SamsungBrowser\/([\d]+)/, 'Samsung Internet'], [/Firefox\/([\d]+)/, 'Firefox'], [/CriOS\/([\d]+)/, 'Chrome (iPhone)'], [/Chrome\/([\d]+)/, 'Chrome'], [/Version\/([\d.]+).*Safari/, 'Safari']];
    for (var i = 0; i < t.length; i++) { var m = t[i][0].exec(u); if (m) { n = t[i][1]; v = m[1]; break; } }
    var so = /Android ([\d.]+)/.exec(u) ? 'Android ' + /Android ([\d.]+)/.exec(u)[1] : /iPhone OS ([\d_]+)/.exec(u) ? 'iPhone iOS ' + /iPhone OS ([\d_]+)/.exec(u)[1].replace(/_/g, '.') : /iPad/.test(u) ? 'iPad' : /Windows NT 10/.test(u) ? 'Windows 10/11' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : '';
    var tipo = /Mobi|Android|iPhone/.test(u) ? 'celular' : /iPad|Tablet/.test(u) ? 'tablet' : 'computador';
    var app = (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? ' · app instalado' : '';
    return (n + (v ? ' ' + v : '') + (so ? ' · ' + so : '') + ' · ' + tipo + app).slice(0, 120);
  }
  function tela(c) {
    var id = '';
    try { id = c === 'rh' ? (S.view || '') : (P.view || ''); } catch (_) { }
    var tv = D.getElementById('t-view'), nome = tv ? String(tv.textContent || '').trim() : '';
    var modalAberto = D.querySelector('.modal .modal-h h3');
    return { id: String(id).slice(0, 40), nome: (nome || id || 'Início').slice(0, 80), janela: modalAberto ? String(modalAberto.textContent || '').trim().slice(0, 80) : '' };
  }
  function diagnostico(c, passos) {
    var t = tela(c);
    return {
      sistema: c === 'rh' ? 'NEXUM RH' : 'Portal do Colaborador',
      versao: versao(), navegador: navegador(),
      tela: t.nome + (t.janela ? ' > ' + t.janela : ''), telaId: t.id,
      endereco: (location.origin + location.pathname + (location.hash && location.hash.length < 40 ? location.hash : '')).slice(0, 160),
      tamanho: innerWidth + 'x' + innerHeight, online: navigator.onLine !== false, idioma: (navigator.language || '').slice(0, 10),
      erros: ERR.slice(-10).map(function (e) { return { t: e.t, em: e.em, n: e.n || 1 }; }),
      passos: String(passos || '').trim().slice(0, 600),
      em: new Date().toISOString()
    };
  }

  /* ---------- 3. tirar o print (sem o chat na frente) ---------- */
  var pH = null;
  function carregar() {
    if (W.html2canvas) return Promise.resolve(W.html2canvas);
    if (pH) return pH;
    pH = new Promise(function (ok, falha) {
      var s = D.createElement('script'); s.src = H2C; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = function () { W.html2canvas ? ok(W.html2canvas) : falha(new Error('sem ferramenta')); };
      s.onerror = function () { pH = null; falha(new Error('Não consegui carregar a ferramenta de print.')); };
      D.head.appendChild(s);
    });
    return pH;
  }
  var quadro = function () { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); };
  async function tirar() {
    var esconder = ['sup-p', 'sup-b', 'nxmp-ov'].map(function (i) { return D.getElementById(i); }).filter(Boolean), antes = [];
    esconder.forEach(function (el) { antes.push(el.style.visibility); el.style.visibility = 'hidden'; });
    try {
      await quadro();
      var h2c = await carregar();
      var w = D.documentElement.clientWidth || innerWidth, h = innerHeight;
      var escala = Math.max(0.5, Math.min(W.devicePixelRatio || 1, 1600 / w));
      return await h2c(D.body, {
        x: W.scrollX, y: W.scrollY, width: w, height: h, windowWidth: w, windowHeight: h, scale: escala,
        useCORS: true, logging: false, backgroundColor: '#ffffff', imageTimeout: 4000,
        ignoreElements: function (el) { return el.id === 'sup-p' || el.id === 'sup-b' || el.id === 'nxmp-ov' || (el.classList && el.classList.contains('toast')); }
      });
    } finally {
      esconder.forEach(function (el, i) { el.style.visibility = antes[i] || ''; });
    }
  }
  /* imagem escolhida pela pessoa (quando o print automático não sai) */
  function lerImagem(f) {
    return new Promise(function (ok, falha) {
      if (!f || !/^image\//.test(f.type)) return falha(new Error('Escolha uma imagem (foto ou print).'));
      var r = new FileReader();
      r.onload = function () { var im = new Image(); im.onload = function () { var c = D.createElement('canvas'); var k = Math.min(1, 1600 / im.width); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c); }; im.onerror = function () { falha(new Error('Não consegui abrir a imagem.')); }; im.src = r.result; };
      r.onerror = function () { falha(new Error('Não consegui ler o arquivo.')); };
      r.readAsDataURL(f);
    });
  }
  /* JPEG que cabe no limite (o anexo do RH vai até 1 MB; no Portal a imagem vai dentro da mensagem, então menor) */
  function jpeg(fonte, max) {
    var larguras = [fonte.width, 1400, 1100, 900, 720, 560], qs = [0.72, 0.6, 0.5, 0.42], ultimo = '';
    for (var i = 0; i < larguras.length; i++) {
      var lw = Math.min(fonte.width, larguras[i]); if (i > 0 && lw === Math.min(fonte.width, larguras[i - 1])) continue;
      var c = D.createElement('canvas'); c.width = lw; c.height = Math.round(fonte.height * lw / fonte.width);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(fonte, 0, 0, c.width, c.height);
      for (var j = 0; j < qs.length; j++) { ultimo = c.toDataURL('image/jpeg', qs[j]); if (ultimo.length <= max) return { data: ultimo, w: c.width, h: c.height }; }
    }
    return ultimo && ultimo.length <= max ? { data: ultimo } : null;
  }

  /* ---------- 4. janela de conferência: a pessoa vê, cobre o que quiser e envia ---------- */
  function css() {
    if (D.getElementById('nxmp-css')) return;
    var s = D.createElement('style'); s.id = 'nxmp-css';
    s.textContent = '#nxmp-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(9,18,40,.62);display:flex;align-items:center;justify-content:center;padding:14px;font-family:inherit}'
      + '#nxmp-ov .mp-b{background:#fff;color:#14213D;border-radius:14px;max-width:760px;width:100%;max-height:calc(100vh - 28px);overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.35);padding:18px 18px 14px}'
      + '#nxmp-ov h3{margin:0 0 4px;font-size:18px;display:flex;align-items:center;gap:8px;color:#0B1E4A}#nxmp-ov h3 svg{color:#1F5FE8}'
      + '#nxmp-ov .mp-h{margin:0 0 10px;color:#5B6478;font-size:13.5px;line-height:1.45}'
      + '#nxmp-ov .mp-img{position:relative;border:1px solid #D5DAE3;border-radius:10px;overflow:hidden;background:#F3F5FA;text-align:center}'
      + '#nxmp-ov canvas{display:block;max-width:100%;max-height:38vh;margin:0 auto;cursor:crosshair;touch-action:none}'
      + '#nxmp-ov .mp-sem{padding:26px 14px;color:#5B6478;font-size:14px}'
      + '#nxmp-ov .mp-fer{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 2px}'
      + '#nxmp-ov button{font:inherit;cursor:pointer}'
      + '#nxmp-ov .mp-bt{display:inline-flex;align-items:center;gap:6px;border:1px solid #D5DAE3;background:#fff;color:#0B1E4A;border-radius:8px;padding:7px 11px;font-size:13.5px}'
      + '#nxmp-ov .mp-bt:hover{border-color:#1F5FE8;background:#F2F6FF}#nxmp-ov .mp-bt svg{color:#1F5FE8}'
      + '#nxmp-ov .mp-dados{margin:12px 0 0;border:1px solid #E4E8F0;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.55;background:#FAFBFD}'
      + '#nxmp-ov .mp-dados b{color:#0B1E4A}#nxmp-ov .mp-dados ul{margin:4px 0 0;padding-left:18px}#nxmp-ov details{margin-top:4px}#nxmp-ov summary{cursor:pointer;color:#1F5FE8}'
      + '#nxmp-ov label{display:block;font-size:13.5px;font-weight:600;margin:12px 0 4px;color:#0B1E4A}'
      + '#nxmp-ov textarea{width:100%;box-sizing:border-box;border:1px solid #D5DAE3;border-radius:8px;padding:8px 10px;font:inherit;font-size:14px;resize:vertical;min-height:62px}'
      + '#nxmp-ov .mp-pe{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}'
      + '#nxmp-ov .mp-env{display:inline-flex;align-items:center;gap:7px;background:#1F5FE8;color:#fff;border:0;border-radius:9px;padding:10px 16px;font-weight:600;font-size:14.5px}'
      + '#nxmp-ov .mp-env[disabled]{opacity:.6;cursor:wait}'
      + '#nxmp-ov .mp-can{background:#fff;border:1px solid #D5DAE3;color:#0B1E4A;border-radius:9px;padding:10px 16px;font-size:14.5px}'
      + '#sp-print{background:none;border:0;color:#5B6478;padding:0 4px;display:flex;align-items:center;cursor:pointer;flex:0 0 auto}#sp-print:hover,#sp-print:focus-visible{color:#1F5FE8}'
      + '.nxmp-pc{margin-top:6px;display:block}.nxmp-pc img{max-width:220px;max-height:140px;border-radius:8px;border:1px solid rgba(0,0,0,.12);cursor:zoom-in;display:block}'
      + '.nxmp-dg{margin-top:6px;font-size:12.5px;line-height:1.5;background:rgba(255,255,255,.75);border:1px solid rgba(0,0,0,.1);border-radius:8px;padding:6px 9px;color:#14213D;white-space:normal}'
      + '.nxmp-dg summary{cursor:pointer;font-weight:600;color:#1F5FE8}.nxmp-dg ul{margin:4px 0 0;padding-left:16px}'
      + '.nxmp-fw{margin-top:6px;display:inline-flex;align-items:center;gap:6px;border:1px solid #1F5FE8;color:#1F5FE8;background:#fff;border-radius:8px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}'
      + '.nxmp-tec{position:sticky;top:0;z-index:2;background:#F2F6FF;border:1px solid #CFDCFA;border-radius:10px;padding:9px 11px;margin:0 0 8px;font-size:13px;color:#0B1E4A}'
      + '.nxmp-tec b{display:flex;align-items:center;gap:6px}.nxmp-tec b svg{color:#1F5FE8;flex:none}'
      + '.nxmp-et{display:flex;gap:4px;margin:7px 0 2px}.nxmp-et span{flex:1;height:5px;border-radius:3px;background:#D5DEF2}.nxmp-et span.on{background:#1F5FE8}'
      + '.nxmp-tec small{display:block;color:#4A5578;margin-top:2px}.nxmp-tec .nxmp-r{display:flex;gap:6px;margin-top:7px}.nxmp-tec .nxmp-r button{flex:1;border:1px solid #1F5FE8;background:#fff;color:#1F5FE8;border-radius:8px;padding:6px;font:inherit;font-size:13px;cursor:pointer}'
      + '.nxmp-tec .nxmp-r button.p{background:#1F5FE8;color:#fff}';
    D.head.appendChild(s);
  }
  var aviso = function (t, ruim) { try { if (typeof toast === 'function') return toast(t, ruim); } catch (_) { } alert(t); };

  function conferir(c, canvas, falhou) {
    css();
    var velho = D.getElementById('nxmp-ov'); if (velho) velho.remove();
    var destino = c === 'rh' ? 'o suporte da NEXUM' : 'o RH da sua empresa';
    var ov = D.createElement('div'); ov.id = 'nxmp-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Mostrar o problema');
    var d0 = diagnostico(c, '');
    ov.innerHTML = '<div class="mp-b"><h3>' + ico(I.tela) + 'Mostrar o problema</h3>'
      + '<p class="mp-h">Confira a imagem antes de enviar: só vai para ' + destino + ' o que aparece aqui. Para esconder algum dado (salário, CPF, nome), arraste o dedo ou o mouse por cima da parte que quer cobrir.</p>'
      + '<div class="mp-img" id="mp-img"></div>'
      + '<div class="mp-fer"><button type="button" class="mp-bt" id="mp-desf">' + ico(I.desfazer, 16) + 'Desfazer cobertura</button><button type="button" class="mp-bt" id="mp-de-novo">' + ico(I.camera, 16) + 'Tirar de novo</button><button type="button" class="mp-bt" id="mp-esc">' + ico(I.imagem, 16) + 'Escolher outra imagem</button><input type="file" id="mp-file" accept="image/*" hidden></div>'
      + '<div class="mp-dados"><b>Vai junto para ajudar a achar o problema:</b><ul>'
      + '<li>Sistema: ' + E(d0.sistema) + ' (versão ' + E(d0.versao) + ')</li><li>Navegador: ' + E(d0.navegador) + '</li><li>Tela aberta: ' + E(d0.tela) + '</li>'
      + '<li>' + (d0.erros.length ? d0.erros.length + ' erro' + (d0.erros.length > 1 ? 's' : '') + ' recente' + (d0.erros.length > 1 ? 's' : '') + ' desta tela' : 'Nenhum erro registrado nesta tela') + '</li></ul>'
      + (d0.erros.length ? '<details><summary>Ver os erros</summary><ul>' + d0.erros.map(function (e) { return '<li>' + E(e.t) + (e.n > 1 ? ' (' + e.n + ' vezes)' : '') + '</li>'; }).join('') + '</ul></details>' : '')
      + '</div><label for="mp-passos">O que você estava fazendo quando aconteceu? (opcional)</label>'
      + '<textarea id="mp-passos" maxlength="600" placeholder="Ex.: abri a folha de dezembro, toquei em Fechar e apareceu a mensagem de erro."></textarea>'
      + '<div class="mp-pe"><button type="button" class="mp-can" id="mp-can">Cancelar</button><button type="button" class="mp-env" id="mp-env">' + ico(I.enviar, 18) + 'Enviar para ' + (c === 'rh' ? 'o suporte' : 'o RH') + '</button></div></div>';
    D.body.appendChild(ov);
    var box = ov.querySelector('#mp-img'), base = null, tela = null, retang = [], arrasto = null;
    function desenha(extra) {
      if (!base || !tela) return; var g = tela.getContext('2d'); g.drawImage(base, 0, 0);
      g.fillStyle = '#111'; retang.concat(extra ? [extra] : []).forEach(function (r) { g.fillRect(Math.min(r.x, r.x + r.w), Math.min(r.y, r.y + r.h), Math.abs(r.w), Math.abs(r.h)); });
    }
    function mostra(cv, msg) {
      retang = []; base = cv || null;
      if (!cv) { tela = null; box.innerHTML = '<div class="mp-sem">' + E(msg || 'Não consegui tirar o print desta tela.') + ' Você pode escolher uma imagem do problema ou enviar só os detalhes técnicos e a descrição.</div>'; return; }
      tela = D.createElement('canvas'); tela.width = cv.width; tela.height = cv.height; box.innerHTML = ''; box.appendChild(tela); desenha();
      var ponto = function (e) { var r = tela.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; return { x: (p.clientX - r.left) * tela.width / r.width, y: (p.clientY - r.top) * tela.height / r.height }; };
      tela.onpointerdown = function (e) { e.preventDefault(); var p = ponto(e); arrasto = { x: p.x, y: p.y, w: 0, h: 0 }; try { tela.setPointerCapture(e.pointerId); } catch (_) { } };
      tela.onpointermove = function (e) { if (!arrasto) return; var p = ponto(e); arrasto.w = p.x - arrasto.x; arrasto.h = p.y - arrasto.y; desenha(arrasto); };
      tela.onpointerup = tela.onpointercancel = function () { if (arrasto && Math.abs(arrasto.w) > 6 && Math.abs(arrasto.h) > 6) retang.push(arrasto); arrasto = null; desenha(); };
    }
    mostra(canvas, falhou);
    var fechar = function () { ov.remove(); D.removeEventListener('keydown', tecla, true); };
    var tecla = function (e) { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } };
    D.addEventListener('keydown', tecla, true);
    ov.querySelector('#mp-can').onclick = fechar;
    ov.querySelector('#mp-desf').onclick = function () { retang.pop(); desenha(); };
    ov.querySelector('#mp-de-novo').onclick = async function () { var cv = null, msg = ''; try { cv = await tirar(); } catch (e) { msg = e.message; } mostra(cv, msg); };
    ov.querySelector('#mp-esc').onclick = function () { ov.querySelector('#mp-file').click(); };
    ov.querySelector('#mp-file').onchange = async function (e) { var f = e.target.files[0]; e.target.value = ''; if (!f) return; try { mostra(await lerImagem(f)); } catch (er) { aviso(er.message, true); } };
    ov.querySelector('#mp-env').onclick = async function () {
      var b = this, passos = ov.querySelector('#mp-passos').value.trim();
      if (!tela && !passos) return aviso('Escreva o que estava fazendo, já que a imagem não foi junto.', true);
      b.disabled = true; b.lastChild.textContent = 'Enviando…';
      try {
        var img = tela ? jpeg(tela, c === 'rh' ? 700000 : 260000) : null;
        if (tela && !img) throw new Error('A imagem ficou grande demais. Tire de novo com menos coisa na tela.');
        var dg = diagnostico(c, passos);
        if (c === 'rh') await enviarRH(img, dg); else await enviarPortal(img, dg);
        fechar(); aviso(c === 'rh' ? 'Print enviado ao suporte com os detalhes técnicos.' : 'Print enviado ao RH.');
      } catch (er) {
        b.disabled = false; b.lastChild.textContent = 'Enviar para ' + (c === 'rh' ? 'o suporte' : 'o RH');
        aviso(er && er.code === 'permission-denied' ? 'Não foi possível enviar agora (permissão). Recarregue a página e tente de novo.' : 'Não foi possível enviar: ' + (er && (er.message || er.code) || er), true);
      }
    };
  }
  function texto(dg) { return 'Mostrei o problema na tela: ' + dg.tela + '.' + (dg.passos ? '\nO que eu estava fazendo: ' + dg.passos : ''); }

  /* ---------- 5. envio ---------- */
  async function enviarRH(img, dg) {
    var d = SUP.doc;
    if (!d || ['concluido', 'cancelado'].indexOf(d.status) >= 0) { await supNovo(); d = SUP.doc; }
    if (!d) throw new Error('Não consegui abrir o atendimento.');
    var prot = d.protocolo, em = new Date().toISOString(), id = (typeof uid === 'function' ? uid() : Date.now().toString(36)) + 'p';
    var nome = 'print-' + (dg.telaId || 'tela').replace(/[^\w-]+/g, '') + '.jpg';
    var on = typeof FB_ON !== 'undefined' && FB_ON;
    if (img) {
      if (on) await FB.db.doc('suporte/' + prot + '/anexos/' + id).set({ nome: nome, tipo: 'image/jpeg', data: img.data, em: em, de: 'rh' });
      SUP.anx = SUP.anx || {}; SUP.anx[id] = { nome: nome, tipo: 'image/jpeg', data: img.data };
    }
    var m = supMsg('rh', texto(dg)); m.diag = dg;
    if (img) m.anexo = on ? { id: id, nome: nome, tipo: 'image/jpeg' } : { id: id, nome: nome, tipo: 'image/jpeg', data: img.data };
    var bot = d.status === 'bot';
    d.msgs = (d.msgs || []).concat([m]); supRender();
    await SupDB.add(prot, m, bot ? { status: 'analise', naoLidoDono: true } : { naoLidoDono: true });
    if (bot) {
      d.status = 'analise';
      var r = supMsg('bot', 'Recebi o print da tela com os detalhes técnicos e já passei para um atendente do NEXUM, que vai responder por aqui.');
      d.msgs = d.msgs.concat([r]); supRender();
      SupDB.add(prot, r).catch(function (e) { self.__eng && __eng(e); });
    }
  }
  async function enviarPortal(img, dg) {
    var d = atdDoc();
    if (!d || ['concluido', 'cancelado'].indexOf(d.status) >= 0) { atdNovo(); d = atdDoc(); await new Promise(function (r) { setTimeout(r, 900); }); d = atdDoc() || d; }
    if (!d) throw new Error('Não consegui abrir o atendimento.');
    d = JSON.parse(JSON.stringify(d));
    var m = atdMsg('colab', texto(dg)); m.diag = dg; if (img) m.print = { data: img.data, w: img.w || 0, h: img.h || 0 };
    d.msgs = (d.msgs || []).concat([m]); d.atualizadoEm = new Date().toISOString(); d.naoLidoRh = true;
    if (d.status === 'bot') { d.status = 'analise'; d.msgs.push(atdMsg('bot', 'Recebi o print da tela e chamei uma pessoa do RH, que vai responder por aqui.')); }
    atdSalvar(d); ATD.prot = d.id; atdRender();
  }

  /* ---------- 6. botão no chat ---------- */
  async function clicar() {
    var c = ctx(); if (!c) return;
    var bt = D.getElementById('sp-print'); if (bt) bt.disabled = true;
    var cv = null, msg = '';
    try { cv = await tirar(); } catch (e) { msg = e && e.message; }
    if (bt) bt.disabled = false;
    conferir(c, cv, msg);
  }
  function poeBotao() {
    var c = ctx(); if (!c) return;
    var p = D.getElementById('sup-p'); if (!p) return;
    var inp = p.querySelector('.sp-in'); if (!inp || inp.querySelector('#sp-print')) return;
    css();
    var b = D.createElement('button'); b.type = 'button'; b.id = 'sp-print';
    b.title = 'Mostrar o problema: envia um print desta tela'; b.setAttribute('aria-label', 'Mostrar o problema: envia um print desta tela');
    b.innerHTML = ico(I.tela, 22); b.onclick = clicar;
    var t = inp.querySelector('#sp-t'); inp.insertBefore(b, t || inp.firstChild);
  }

  /* ---------- 7. RH: andamento do chamado técnico dentro do chat ---------- */
  var ETAPAS = [['novo', 'Em análise'], ['analise', 'Em análise'], ['correcao', 'Em correção'], ['publicado', 'Corrigido'], ['confirmado', 'Confirmado']];
  function faixaTec() {
    try {
      if (ctx() !== 'rh' || SUP.tela === 'lista') return; var d = SUP.doc; if (!d || !d.tec || !d.tec.etapa) return;
      var p = D.getElementById('sup-p'), cx = p && p.querySelector('.sp-c'); if (!cx || cx.querySelector('.nxmp-tec')) return;
      var k = ETAPAS.findIndex(function (e) { return e[0] === d.tec.etapa; }); if (k < 0) return;
      var resp = (d.msgs || []).some(function (m) { return m.tecResp && m.tecId === d.tec.id && m.em >= (d.tec.em || ''); });
      var pede = d.tec.etapa === 'publicado' && !resp && ['bot', 'analise'].indexOf(d.status) >= 0;
      var h = '<div class="nxmp-tec" role="status"><b>' + ico(I.ferramenta, 16) + 'Chamado técnico ' + E(d.tec.id ? 'CT-' + String(d.tec.id).slice(0, 6).toUpperCase() : '') + ': ' + E(ETAPAS[k][1]) + '</b>'
        + '<div class="nxmp-et" aria-hidden="true">' + ETAPAS.slice(0, 4).map(function (e, i) { return '<span class="' + (i <= Math.min(k, 3) ? 'on' : '') + '"></span>'; }).join('') + '</div>'
        + '<small>' + E({ novo: 'A equipe técnica recebeu o seu chamado.', analise: 'A equipe técnica está analisando o problema.', correcao: 'O problema foi encontrado e está sendo corrigido.', publicado: 'A correção já está no ar. Atualize a página e confira.', confirmado: 'Você confirmou que está resolvido. Obrigado!' }[d.tec.etapa] || '') + '</small>'
        + (pede ? '<div class="nxmp-r"><button type="button" class="p" data-nxmp-tec="ok">Resolveu</button><button type="button" data-nxmp-tec="nao">Ainda não</button></div>' : '') + '</div>';
      cx.insertAdjacentHTML('afterbegin', h);
    } catch (e) { self.__eng && __eng(e); }
  }
  D.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-nxmp-tec]'); if (!b || ctx() !== 'rh') return;
    var d = SUP.doc; if (!d || !d.tec) return; b.disabled = true;
    var ok = b.dataset.nxmpTec === 'ok';
    var m = supMsg('rh', ok ? 'Conferi: a correção resolveu o meu problema.' : 'Conferi: o problema ainda acontece.'); m.tecResp = ok ? 'ok' : 'nao'; m.tecId = d.tec.id;
    d.msgs = (d.msgs || []).concat([m]); supRender();
    try { await SupDB.add(d.protocolo, m, { naoLidoDono: true }); } catch (er) { aviso('Não foi possível enviar: ' + (er.code || er.message), true); }
  });

  /* ---------- 8. RH: print que veio do Portal, no atendimento do funcionário ---------- */
  function decoraAtend() {
    try {
      var c = D.getElementById('at-c'); if (!c || ctx() !== 'rh' || typeof S === 'undefined') return;
      var h = D.querySelector('.modal .modal-h h3'), m = h && /Protocolo\s+(\S+)/.exec(h.textContent || ''); if (!m) return;
      var at = (S.data.atend || []).find(function (x) { return x.id === m[1]; }); if (!at) return;
      var noFim = c.scrollHeight - c.scrollTop - c.clientHeight < 40, mexeu = false;
      var bubs = c.querySelectorAll(':scope > div > div');
      (at.msgs || []).forEach(function (mm, i) {
        var bb = bubs[i]; if (!bb || !mm.diag || bb.querySelector('.nxmp-dg')) return;
        var dg = mm.diag, h2 = '';
        if (mm.print && mm.print.data && /^data:image\/jpeg;base64,/.test(mm.print.data)) h2 += '<span class="nxmp-pc"><img src="' + mm.print.data + '" alt="Print da tela enviado pelo funcionário" data-nxmp-zoom="1"></span>';
        h2 += '<details class="nxmp-dg"><summary>Detalhes técnicos</summary><ul><li>' + E(dg.sistema) + ' · versão ' + E(dg.versao) + '</li><li>' + E(dg.navegador) + '</li><li>Tela: ' + E(dg.tela) + '</li>'
          + ((dg.erros || []).length ? (dg.erros || []).map(function (e) { return '<li>Erro: ' + E(e.t) + '</li>'; }).join('') : '<li>Nenhum erro registrado</li>') + '</ul></details>';
        if (mm.de === 'colab' && (typeof can !== 'function' || can('admin', 'rh', 'gestor'))) h2 += '<button type="button" class="nxmp-fw" data-nxmp-fw="' + E(at.id) + '|' + E(mm.id) + '">' + ico(I.enviar, 14) + (mm.encaminhado ? 'Mandado ao suporte da NEXUM (protocolo ' + E(mm.encaminhado) + ')' : 'Mandar ao suporte da NEXUM') + '</button>';
        bb.insertAdjacentHTML('beforeend', h2); mexeu = true;
      });
      if (mexeu && noFim) { c.scrollTop = c.scrollHeight; Array.prototype.forEach.call(c.querySelectorAll('.nxmp-pc img'), function (im) { if (!im.complete) im.addEventListener('load', function () { c.scrollTop = c.scrollHeight; }, { once: true }); }); }
    } catch (e) { self.__eng && __eng(e); }
  }
  D.addEventListener('click', function (e) {
    var z = e.target.closest && e.target.closest('[data-nxmp-zoom]');
    if (z) { var w = W.open('', '_blank'); if (w) { w.document.write('<title>Print da tela</title><body style="margin:0;background:#222"><img src="' + z.src + '" style="max-width:100%;display:block;margin:auto">'); w.document.close(); } return; }
    var f = e.target.closest && e.target.closest('[data-nxmp-fw]'); if (!f) return;
    var p = f.dataset.nxmpFw.split('|'); encaminhar(p[0], p[1], f);
  });
  async function encaminhar(atId, msgId, botao) {
    try {
      var at = (S.data.atend || []).find(function (x) { return x.id === atId; }), mm = at && (at.msgs || []).find(function (x) { return x.id === msgId; });
      if (!at || !mm) return;
      if (mm.encaminhado) return aviso('Este print já foi mandado ao suporte da NEXUM (protocolo ' + mm.encaminhado + ').');
      if (typeof confirmar === 'function') { var sim = await new Promise(function (r) { confirmar('Mandar este print e os detalhes técnicos ao suporte da NEXUM? A imagem pode ter dados do funcionário: confira antes.', function () { r(true); }, 'Mandar ao suporte'); setTimeout(function () { if (!D.getElementById('cf-ok')) r(false); }, 60000); }); if (!sim) return; }
      if (botao) botao.disabled = true;
      var ab = SUP && SUP.doc, prot;
      await supNovo(); prot = SUP.doc && SUP.doc.protocolo; if (!prot || (ab && ab.protocolo === prot)) throw new Error('Não consegui abrir o protocolo.');
      var dg = JSON.parse(JSON.stringify(mm.diag || {})); dg.origem = 'Portal do Colaborador · atendimento ' + at.id + ' · ' + (at.nome || '');
      var img = mm.print && mm.print.data ? { data: mm.print.data } : null;
      var txt = 'Um funcionário mostrou um problema no Portal do Colaborador (atendimento ' + at.id + ').' + (dg.passos ? '\nO que ele estava fazendo: ' + dg.passos : '') + '\nTela: ' + (dg.tela || '');
      var em = new Date().toISOString(), id = uid() + 'p', on = typeof FB_ON !== 'undefined' && FB_ON;
      if (img && on) await FB.db.doc('suporte/' + prot + '/anexos/' + id).set({ nome: 'print-portal.jpg', tipo: 'image/jpeg', data: img.data, em: em, de: 'rh' });
      var m = supMsg('rh', txt); m.diag = dg; if (img) m.anexo = on ? { id: id, nome: 'print-portal.jpg', tipo: 'image/jpeg' } : { id: id, nome: 'print-portal.jpg', tipo: 'image/jpeg', data: img.data };
      await SupDB.add(prot, m, { status: 'analise', naoLidoDono: true });
      var at2 = JSON.parse(JSON.stringify(at)); at2.msgs = (at2.msgs || []).map(function (x) { return x.id === msgId ? Object.assign(x, { encaminhado: prot }) : x; });
      S.data.atend = (S.data.atend || []).map(function (x) { return x.id === at2.id ? at2 : x; }); save('atend');
      aviso('Mandado ao suporte da NEXUM. Protocolo ' + prot + ': acompanhe pelo chat de suporte.');
      try { audit('Mandou ao suporte da NEXUM o print do atendimento ' + at.id + ' (protocolo ' + prot + ')'); } catch (_) { }
    } catch (er) { if (botao) botao.disabled = false; aviso('Não foi possível mandar: ' + (er.code || er.message), true); }
  }

  /* ---------- 9. ganchos ---------- */
  function liga() {
    try {
      if (ctx() === 'rh' && typeof supRender === 'function' && !supRender.__nxmp) {
        var _r = supRender; supRender = function () { var x = _r.apply(this, arguments); faixaTec(); poeBotao(); return x; }; supRender.__nxmp = 1;
      }
      if (ctx() === 'portal' && typeof atdRender === 'function' && !atdRender.__nxmp) {
        var _a = atdRender; atdRender = function () { var x = _a.apply(this, arguments); poeBotao(); return x; }; atdRender.__nxmp = 1;
      }
    } catch (e) { self.__eng && __eng(e); }
  }
  var pend = false;
  new MutationObserver(function () {
    if (pend) return; pend = true;
    requestAnimationFrame(function () { pend = false; poeBotao(); decoraAtend(); faixaTec(); });
  }).observe(D.body || D.documentElement, { childList: true, subtree: true });
  liga(); setTimeout(liga, 1500); setTimeout(liga, 6000);
  W.nxMostrarProblema = clicar;
})();
