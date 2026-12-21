/* Suporte do NEXUM RH (OLIVIA), 21/12/2026. Pedido dela: "faz o chat ficar mais vertical até em cima e, se o usuário
   clicou em Não ajudou, aparecer as outras opções de ajuda".
   1) No computador, a janela do suporte vai do topo até embaixo da tela (antes era uma caixa baixa no canto).
      Enquanto ela está aberta, o botão redondo some; fecha pelo × ou pelo Sair. No celular continua em tela cheia.
   2) Depois de "Não ajudou", aparece o quadro "Outras formas de ajuda": perguntas prontas do assunto, resposta mais
      completa, ver todos os assuntos e escrever de outro jeito (e Pagar agora, para o administrador com o sistema bloqueado).
      Se a pessoa tocar em "Não ajudou" de novo no mesmo atendimento, a OLIVIA chama um atendente (o robô não resolveu).
   Para voltar: tirar a linha <script src="modulos/rh-suporte-ajuda-21dez.js"> do index.html (e de src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof supRender !== 'function' || typeof SUP === 'undefined') return;
  var D = document, W = window;
  var E = function (t) { return typeof esc === 'function' ? esc(t) : String(t == null ? '' : t); };
  var ico = function (p) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var I = {
    perg: ico('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 17.2h.01"/>'),
    mais: ico('<path d="M4 6h16M4 12h16M4 18h10"/><path d="M18 15v6M15 18h6"/>'),
    menu: ico('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
    lapis: ico('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
    pagar: ico('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),
  };

  /* ---------- 1) janela alta ---------- */
  var css = D.createElement('style'); css.id = 'sp-ajuda-21dez';
  css.textContent =
    '@media (min-width:521px){#sup-p{top:16px;bottom:16px;right:16px;height:auto;max-height:none;width:400px}#sup-p.on~#sup-b{display:none}}' +
    '@media (min-width:521px) and (max-height:520px){#sup-p{top:8px;bottom:8px}}' +
    '#sup-p .sp-outras{background:#F5F8FF;border:1px solid #D5E0FA;border-radius:12px;padding:12px;margin:0 0 8px;text-align:left}' +
    '#sup-p .sp-outras>b{display:block;font-size:14px;color:#0B1E4A;margin:0 0 2px;font-weight:700}' +
    '#sup-p .sp-outras>p{margin:0 0 10px;font-size:12.5px;color:#5B6478;line-height:1.4}' +
    '#sup-p .sp-outras small{display:block;font-size:11.5px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:#5B6478;margin:10px 0 6px}' +
    '#sup-p .sp-outras button,#sup-p .sp-outras a{display:flex;align-items:center;gap:9px;width:100%;margin:0 0 6px;padding:9px 11px;border:1px solid #D5E0FA;border-radius:9px;background:#fff;color:#1F4FBF;font:500 13.5px var(--f,inherit);text-align:left;text-decoration:none;cursor:pointer;line-height:1.3}' +
    '#sup-p .sp-outras button:hover,#sup-p .sp-outras a:hover{background:#EEF3FF;border-color:#B9CCF5}' +
    '#sup-p .sp-outras button svg,#sup-p .sp-outras a svg{flex:none;color:#2E6BE6}' +
    '#sup-p .sp-outras a.pg{background:#1F5FE8;border-color:#1F5FE8;color:#fff}#sup-p .sp-outras a.pg svg{color:#fff}' +
    '#sup-p .sp-outras .nota{margin:8px 0 0;font-size:12px;color:#5B6478}' +
    '#sup-p .sp-ops .sp-fb.sp-fb-mot{background:transparent;border:0;padding:0}#sup-p .sp-ops .sp-fb.sp-fb-mot>b{font-size:12.5px;font-weight:500;color:#5B6478}';
  D.head.appendChild(css);

  /* ---------- 2) depois do "Não ajudou" ---------- */
  // Está "depois do Não ajudou" enquanto a pessoa não escreveu nada novo nem veio outra resposta.
  function depoisDoNao(o) {
    if (!o || o.status !== 'bot') return false;
    var ms = o.msgs || [], i = -1;
    for (var k = ms.length - 1; k >= 0; k--) if (ms[k].fb === 'nao') { i = k; break; }
    if (i < 0) return false;
    for (var j = i + 1; j < ms.length; j++) { var m = ms[j]; if ((m.de === 'rh' && !m.fb) || (m.de !== 'rh' && !m.fbq)) return false; }
    return true;
  }
  var naos = function (o) { return (o.msgs || []).filter(function (m) { return m.fb === 'nao'; }).length; };
  var normal = function (t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  function bloqueadoAgora() { try { var s = W.__nxBloq7 && W.__nxBloq7.situacao(); return !!(s && s.bloqueia); } catch (e) { return false; } }
  function emAtraso() { try { var s = W.__nxBloq7 && W.__nxBloq7.situacao(); return !!(s && s.dias >= 1); } catch (e) { return false; } }

  function quadro(o) {
    var ass = (typeof supAssDe === 'function' && supAssDe(o.protocolo)) || '';
    if (!ass && emAtraso()) ass = 'plano';
    var A = (typeof SUP_ASS !== 'undefined' && SUP_ASS[ass]) || null;
    var ult = ''; (o.msgs || []).forEach(function (m) { if (m.de === 'rh' && !m.fb) ult = normal(m.t); });
    var h = '<div class="sp-outras" role="group" aria-label="Outras formas de ajuda"><b>Outras formas de ajuda</b><p>Escolha uma opção abaixo ou escreva a sua dúvida de outro jeito.</p>';
    var pg = D.getElementById('bq7-pagar');
    if (pg && bloqueadoAgora()) h += '<a class="pg" href="' + E(pg.getAttribute('href')) + '" target="_blank" rel="noopener">' + I.pagar + 'Pagar agora a mensalidade</a>';
    if (typeof NEXUM !== 'undefined' && NEXUM.ia && (o.msgs || []).some(function (m) { return m.ia; }))
      h += '<button type="button" data-sp="completa">' + I.mais + 'Quero uma resposta mais completa</button>';
    if (A) {
      var qs = A.q.map(function (q, k) { return [q, k]; }).filter(function (x) { return normal(x[0]) !== ult; }).slice(0, 3);
      if (qs.length) {
        h += '<small>Perguntas sobre ' + E(A.t.toLowerCase()) + '</small>';
        qs.forEach(function (x) { h += '<button type="button" data-sp="perg:' + ass + '.' + x[1] + '">' + I.perg + E(x[0]) + '</button>'; });
      }
      h += '<small>Outros caminhos</small>';
    }
    h += '<button type="button" data-sp="menu:abrir">' + I.menu + 'Ver todos os assuntos</button>';
    h += '<button type="button" data-sp-outro="1">' + I.lapis + 'Escrever a dúvida de outro jeito</button>';
    h += '<p class="nota">Se a próxima resposta também não ajudar, eu chamo um atendente.</p></div>';
    return h;
  }

  var _render = supRender;
  supRender = function () {
    var r = _render.apply(this, arguments);
    try {
      var p = D.getElementById('sup-p'), o = SUP.doc;
      if (!p || SUP.tela === 'lista' || !depoisDoNao(o) || SUP.menu === o.protocolo) return r;
      var ops = p.querySelector('.sp-c .sp-ops'); if (!ops) return r;
      // o quadro substitui as perguntas soltas e os botões repetidos
      ops.querySelectorAll('.sp-q,.sp-mn,[data-sp="completa"]').forEach(function (x) { x.remove(); });
      var mot = ops.querySelector('.sp-fb'); if (mot && /faltou/i.test(mot.textContent)) { mot.classList.add('sp-fb-mot'); var tb = mot.querySelector('b'); if (tb) tb.textContent = 'Se quiser, conte o que faltou na resposta:'; }
      ops.insertAdjacentHTML('afterbegin', quadro(o));
      var c = p.querySelector('.sp-c'), box = ops.querySelector('.sp-outras');
      // mostra o começo do quadro (a pergunta e a resposta ficam logo acima)
      if (c && box) c.scrollTop = Math.max(0, box.offsetTop - c.offsetTop - 90);
    } catch (e) { console.warn('[NEXUM suporte ajuda]', e); }
    return r;
  };
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#sup-p [data-sp-outro]'); if (!b) return;
    var t = D.getElementById('sp-t'); if (t && !t.disabled) { t.focus(); t.placeholder = 'Escreva a sua dúvida com outras palavras...'; }
  });

  if (typeof supFbAcao === 'function') {
    var _fb = supFbAcao;
    supFbAcao = function (a, e, o) {
      if (a === 'fb' && e === 'nao' && o && o.status === 'bot' && naos(o) >= 1 && typeof W.__supChamarAtendente === 'function' && typeof supFbEtapa === 'function' && supFbEtapa(o) === 'pergunta') {
        // 2º "Não ajudou" no mesmo atendimento: a OLIVIA não está conseguindo ajudar, então chama uma pessoa
        var ult = (o.msgs || []).slice(-1)[0] || {};
        var m1 = Object.assign(supMsg('rh', 'Avaliação da resposta da OLIVIA: não ajudou.'), { fb: 'nao', ref: ult.id });
        var m2 = supMsg('bot', 'Desculpe por não ter conseguido ajudar. Vou chamar um atendente para continuar com você.');
        SUP.menu = null;
        return W.__supChamarAtendente(o, [m1, m2]);
      }
      var r = _fb.apply(this, arguments);
      if (a === 'fb' && e === 'nao' && o) {
        var b = (o.msgs || []).slice(-1)[0];
        if (b && b.fbq) b.t = 'Poxa, desculpe! Separei abaixo outras formas de ajuda. Se a próxima resposta também não ajudar, eu chamo um atendente.';
        if (SUP.menu === o.protocolo) SUP.menu = null;
        supRender();
      }
      if (a === 'fbm' && o && SUP.menu === o.protocolo) { SUP.menu = null; supRender(); }
      return r;
    };
  }
})();
