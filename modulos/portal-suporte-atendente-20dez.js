/* Atendimento do RH no Portal do Colaborador (OLIVIA), 20/12/2026.
   1) Botão "Sair" no topo do chat, visível também no celular (o topo respeita a barra do iPhone).
   2) Sem botão "Falar com o RH". O atendimento passa para uma pessoa do RH só quando:
      - a OLIVIA não entende ou não sabe responder (a IA marca a resposta com [ATENDENTE], ou a IA e as respostas prontas não têm resposta), ou
      - a pessoa escreve "atendente" ou "falar com o RH" 3 vezes no mesmo atendimento.
   Para voltar ao jeito antigo: tirar a linha <script src="modulos/portal-suporte-atendente-20dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof atdEnviar !== 'function' || typeof ATD === 'undefined') return;
  var VEZES = 3, TAG = /^\s*\[ATENDENTE\]\s*/i;
  var norm = function (t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  var pedido = function (t) {
    var n = norm(t).replace(/[^a-z0-9 ]+/g, ' ').trim();
    if (!n || n.split(/\s+/).length > 8) return false;
    return /\batendente\b/.test(n) || /\bfalar com (o |um |uma )?(rh|pessoa|humano)\b/.test(n) || /\batendimento humano\b/.test(n);
  };
  var pedidos = function (d) { return (d.msgs || []).filter(function (m) { return m.de === 'colab' && !m.fb && pedido(m.t); }).length; };
  var corrige = function (t) {
    return String(t || '')
      .replace(/ ?Se quiser falar com uma pessoa do RH, toque em "Falar com o RH"\./, ' Se eu não entender a sua dúvida, eu mesma chamo uma pessoa do RH.')
      .replace(/, ou toque em Falar com o RH para falar com uma pessoa\./, '. Se mesmo assim eu não conseguir ajudar, eu chamo uma pessoa do RH.')
      .replace(/ Tente de novo ou toque em "Falar com o RH"\./, ' Vou chamar uma pessoa do RH.')
      .replace(/\n\nSe precisar de uma pessoa, escreva "falar com o RH"\./g, '');
  };
  var _salvar = atdSalvar;
  atdSalvar = function (d) { if (d && d.msgs) d.msgs.forEach(function (m) { if (m.de === 'bot') m.t = corrige(m.t); }); return _salvar.apply(this, arguments); };

  var _sist = atdSistema;
  atdSistema = function () {
    return String(_sist.apply(this, arguments))
      .replace('se não souber, diga que não tem certeza e sugira o botão "Falar com o RH". Para assuntos pessoais, delicados, reclamações, erros no pagamento, desligamento, saúde ou conflitos, sugira "Falar com o RH".',
        'não existe botão para falar com o RH: quem chama o RH é você. Quando não entender a pergunta, não souber responder com segurança, ou for assunto pessoal, delicado, reclamação, erro no pagamento, desligamento, saúde ou conflito, comece a resposta exatamente com [ATENDENTE] e escreva uma frase curta dizendo que vai chamar uma pessoa do RH. Fora desses casos, nunca escreva [ATENDENTE].')
      .replace(/sugira "Falar com o RH"/g, 'comece a resposta com [ATENDENTE]');
  };

  var _acao = atdAcao, liberado = false, naoEntendeu = false;
  function chamarRH(d, antes) {
    if (!d || d.status !== 'bot') return;
    if (antes) d.msgs = d.msgs.concat(atdMsg('bot', antes));
    atdSalvar(d);
    liberado = true; try { _acao('rh'); } finally { liberado = false; }
  }
  atdAcao = function (a) {
    if ((a === 'rh' || a === 'assunto:rh') && !liberado) return; // o botão não existe mais
    return _acao.apply(this, arguments);
  };
  // A IA responde; sem IA, as respostas prontas. Se nenhuma das duas entende, chama o RH.
  var _ia = atdIA;
  atdIA = async function (h, completa) {
    var o = null; naoEntendeu = false;
    try { o = await iaTentar(h, atdSistema(), { soClaude: completa, max: 900, temp: .3 }); } catch (e) { o = null; }
    if (o && TAG.test(o)) { naoEntendeu = true; return String(o).replace(TAG, '').trim(); }
    if (o) return o;
    var u = h.filter(function (x) { return x.role === 'user'; }).pop(), r = null;
    try { r = assistente(u ? u.content : ''); } catch (e) { r = null; }
    if (!r) naoEntendeu = true;
    return r || '';
  };
  var _resp = atdResponder;
  atdResponder = async function () {
    var r = await _resp.apply(this, arguments), d = atdDoc();
    if (!naoEntendeu || !d || d.status !== 'bot') return r;
    naoEntendeu = false;
    var ult = (d.msgs || []).slice(-1)[0];
    if (ult && ult.de === 'bot' && /^(Pode reformular a pergunta\?)?$/.test(String(ult.t).trim())) d.msgs = d.msgs.slice(0, -1);
    chamarRH(d);
    return r;
  };
  atdEnviar = async function () {
    var inp = $('#sp-t'), t = inp.value.trim(), d = atdDoc();
    if (!t || !d || ['concluido', 'cancelado'].includes(d.status)) return;
    inp.value = ''; inp.style.height = '';
    d.msgs = (d.msgs || []).concat(atdMsg('colab', t)); d.atualizadoEm = new Date().toISOString();
    if (d.status === 'analise') d.naoLidoRh = true;
    atdSalvar(d); atdRender();
    if (d.status !== 'bot') return;
    if (pedido(t)) {
      var n = pedidos(d);
      if (n >= VEZES) return chamarRH(d);
      d.msgs = d.msgs.concat(atdMsg('bot', n === 1
        ? 'Eu posso resolver muita coisa por aqui. Me conte com as suas palavras qual é a dúvida, ou escolha um assunto no menu.'
        : 'Ainda quero tentar te ajudar. Escreva a sua dúvida com um pouco mais de detalhe. Se mesmo assim preferir falar com uma pessoa do RH, escreva "atendente" mais uma vez.'));
      if (n === 1) ATD.menu = d.id;
      d.atualizadoEm = new Date().toISOString(); atdSalvar(d); atdRender(); return;
    }
    await atdResponder(false);
  };

  var css = document.createElement('style');
  css.textContent = '#sup-p .sp-h .sp-sair{width:auto;height:34px;font-size:13px;line-height:1;flex:none;display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.16);color:inherit;border:1px solid rgba(255,255,255,.35);border-radius:9px;padding:6px 10px;font:600 13px var(--f,inherit);cursor:pointer;margin-left:4px;white-space:nowrap}#sup-p .sp-h .sp-sair svg{flex:none;width:16px;height:16px}' +
    '@media (max-width:520px){#sup-p .sp-h{padding-top:calc(env(safe-area-inset-top,0px) + 12px)!important}#sup-p .sp-pw{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 6px)}#sup-p #sp-x{display:none}}';
  document.head.appendChild(css);
  function fechar() { var p = $('#sup-p'); ATD.aberto = false; p && p.classList.remove('on'); }
  function ajustar(p) {
    var h = p && $('.sp-h', p); if (!h) return;
    var env = $('#sp-env'); if (env) env.onclick = function () { atdEnviar(); };
    if ($('.sp-sair', h)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sp-sair'; b.setAttribute('aria-label', 'Sair do atendimento');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>Sair';
    b.onclick = function (ev) { ev.stopPropagation(); fechar(); if (history.state && history.state.sup) try { history.back(); } catch (x) { } };
    h.appendChild(b);
  }
  var _render = atdRender;
  atdRender = function () {
    var r = _render.apply(this, arguments), p = $('#sup-p'); if (!p) return r;
    ajustar(p);
    p.querySelectorAll('[data-at="rh"],[data-at="assunto:rh"]').forEach(function (x) { x.remove(); });
    p.querySelectorAll('.sp-m.bot .bb').forEach(function (x) { var a = x.innerHTML, n = a.replace(/Se quiser falar com uma pessoa do RH, toque em (&quot;|")Falar com o RH(&quot;|")\./, 'Se eu não entender a sua dúvida, eu mesma chamo uma pessoa do RH.'); if (n !== a) x.innerHTML = n; });
    return r;
  };
  window.addEventListener('popstate', function () { var p = $('#sup-p'); if (p && p.classList.contains('on') && innerWidth <= 520) fechar(); });
  document.addEventListener('click', function (e) {
    if (innerWidth > 520 || !e.target.closest || !e.target.closest('#sup-b')) return;
    setTimeout(function () { var p = $('#sup-p'); if (p && p.classList.contains('on')) try { history.pushState({ sup: 1 }, ''); } catch (x) { } }, 0);
  }, true);
})();
