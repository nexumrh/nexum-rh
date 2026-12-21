/* NEXUM · Portal do Colaborador · Fale com o RH > Chat com o RH (21/12/2026)
   Correções do chat, sem mudar regras, servidor nem biometria:
   1) A OLIVIA não manda mais escrever "falar com o RH" no fim de cada resposta (regra do suporte de 20/12:
      sem atalho para atendente). Uma pessoa do RH entra só quando:
      - a OLIVIA não entende ou não sabe responder com segurança, ou
      - a pessoa escreve "atendente" ou "falar com o RH" pela 3ª vez.
   2) Pergunta que as respostas prontas não cobrem vai para a IA (a mesma do atendimento) antes de chamar o RH.
      Antes, a pessoa ficava sem resposta nenhuma quando a OLIVIA tinha falado nos últimos 30 minutos.
   3) O aviso dos lembretes automáticos conta os documentos que ainda faltam assinar (não os lembretes antigos),
      fica compacto e separado das mensagens. Sem nada para assinar, vira uma linha discreta.
   4) Caixa de texto sem barra de rolagem: cresce até 5 linhas. "OLIVIA está escrevendo" enquanto a IA responde.
      A conversa desce até o fim também depois que uma foto anexada termina de carregar.
   Para voltar ao jeito anterior: tirar a linha <script src="modulos/portal-chat-21dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof vChat !== 'function' || typeof assistente !== 'function' || typeof mut !== 'function') return;
  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const agora = () => new Date().toISOString();
  const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const VEZES = 3, TAG = /^\s*\[ATENDENTE\]\s*/i;
  const ehLembrete = (m) => m && m.de === 'rh' && /^Lembrete autom/i.test(m.por || '');

  // ---------- 1) Respostas prontas sem o atalho para o RH ----------
  const limpar = (r) => r == null ? r : String(r)
    .replace(/\n\nSe precisar de uma pessoa, escreva "falar com o RH"\./g, '')
    .replace(/ Para falar com uma pessoa, escreva "falar com o RH"\./, ' Se eu não entender a sua dúvida, eu mesma chamo uma pessoa do RH.')
    .replace(/ Se achar que há erro, escreva "falar com o RH"\./, ' Se achar que há erro, me diga qual linha, que eu chamo uma pessoa do RH.')
    .replace(/ Se quiser registrar a sua versão dos fatos, escreva aqui e peça para falar com o RH\./, ' Se quiser registrar a sua versão dos fatos, escreva aqui que eu passo para uma pessoa do RH.')
    .replace(/ Para mudar o trajeto ou a opção, fale com o RH\./, ' Para mudar o trajeto ou a opção, escreva aqui o que quer mudar, que eu passo para o RH.');
  const baseAss = assistente;
  assistente = function () { return limpar(baseAss.apply(this, arguments)); };

  const pedido = (t) => {
    const n = norm(t).replace(/[^a-z0-9 ]+/g, ' ').trim();
    if (!n || n.split(/\s+/).length > 8) return false;
    return /\batendente\b/.test(n) || /\bfalar com (o |um |uma |alguem do )?(rh|pessoa|humano|alguem)\b/.test(n) || /\batendimento humano\b/.test(n) || /\bpessoa do rh\b/.test(n);
  };
  const meus = () => G('chat').filter((m) => m.colabId === me()).sort((a, b) => String(a.em).localeCompare(String(b.em)));
  // Conversa atual: depois da última resposta de uma pessoa do RH e nas últimas 24 horas.
  const conversa = () => {
    const l = meus(), lim = Date.now() - 864e5;
    let i = l.length - 1;
    for (; i >= 0; i--) { const m = l[i]; if ((m.de === 'rh' && !ehLembrete(m)) || new Date(m.em).getTime() < lim) break; }
    return l.slice(i + 1);
  };
  const rhRespondeuHaPouco = () => meus().some((m) => m.de === 'rh' && !ehLembrete(m) && Date.now() - new Date(m.em).getTime() < 2 * 36e5);

  const falar = (texto) => mut('chat', (a) => a.push({ id: uid(), colabId: me(), de: 'ia', texto, em: agora(), lido: !0 }));
  const paraRH = (ids) => mut('chat', (a) => a.forEach((m) => { if (ids.includes(m.id)) m.lido = !1; }));

  // ---------- 2) IA para o que as respostas prontas não cobrem ----------
  async function perguntarIA() {
    if (typeof iaTentar !== 'function' || typeof atdSistema !== 'function') return null;
    const h = conversa().filter((m) => m.texto && !ehLembrete(m)).slice(-10)
      .map((m) => ({ role: m.de === 'colab' ? 'user' : 'assistant', content: (m.de === 'rh' ? 'RH: ' : '') + String(m.texto).slice(0, 1500) }));
    while (h.length && h[0].role !== 'user') h.shift();
    if (!h.length) return null;
    try {
      const r = await Promise.race([iaTentar(h, atdSistema(), { max: 700, temp: .3 }), new Promise((ok) => setTimeout(() => ok(null), 25e3))]);
      return r ? String(r).trim() : null;
    } catch (e) { self.__eng && __eng(e); return null; }
  }

  let ocupado = false;
  function digitando(on) {
    const ms = Q('#ch-m'); if (!ms) return;
    let d = Q('.nxc-dig', ms);
    if (on && !d) { d = document.createElement('div'); d.className = 'msg ia nxc-dig'; d.setAttribute('aria-label', 'OLIVIA está escrevendo'); d.innerHTML = '<span></span><span></span><span></span><small>OLIVIA está escrevendo</small>'; ms.appendChild(d); ms.scrollTop = ms.scrollHeight; }
    if (!on && d) d.remove();
  }

  async function enviar() {
    const inp = Q('#ch-t'); if (!inp || ocupado) return;
    const t = inp.value.trim(); if (!t) return;
    const ligado = P.cfg.chatAssistente !== false;
    const id = uid();
    // Sem a OLIVIA ligada, tudo vai direto para o RH (como antes).
    mut('chat', (a) => a.push({ id, colabId: me(), de: 'colab', texto: t.slice(0, 2000), em: agora(), lido: ligado }));
    inp.value = ''; ajustarAltura(inp); renderThread(); inp.focus();
    if (!ligado) return;

    if (pedido(t)) {
      const ped = conversa().filter((m) => m.de === 'colab' && pedido(m.texto));
      if (ped.length >= VEZES) {
        paraRH(ped.map((m) => m.id));
        falar('Certo! Passei a sua conversa para uma pessoa do RH, que responde por aqui assim que possível.');
      } else {
        falar(ped.length === 1
          ? 'Eu posso resolver muita coisa por aqui, na hora. Me conte com as suas palavras qual é a dúvida.'
          : 'Ainda quero tentar te ajudar. Escreva a sua dúvida com um pouco mais de detalhe. Se mesmo assim preferir falar com uma pessoa do RH, escreva "atendente" mais uma vez.');
      }
      return renderThread();
    }

    let r = null;
    try { r = assistente(t); } catch (e) { self.__eng && __eng(e); }
    if (r && !/^Certo! Encaminhei/.test(r)) { setTimeout(() => { falar(r); renderThread(); }, 350); return; }

    // Já está conversando com uma pessoa do RH: a mensagem vai para ela, sem a OLIVIA no meio.
    if (rhRespondeuHaPouco()) { paraRH([id]); return renderThread(); }

    ocupado = true; digitando(true);
    let o = null;
    try { o = await perguntarIA(); } finally { ocupado = false; digitando(false); }
    const jaPassou = conversa().some((m) => m.de === 'ia' && /^(Certo! Passei|Passei a sua|Não consegui responder)/.test(m.texto || '') && Date.now() - new Date(m.em).getTime() < 36e5);
    if (o && !TAG.test(o)) { falar(o); return renderThread(); }
    paraRH([id]);
    const frase = o ? o.replace(TAG, '').trim() : '';
    const msgRH = 'Passei a sua mensagem para uma pessoa do RH, que responde por aqui assim que possível.';
    falar(jaPassou ? 'Passei esta mensagem também para o RH.'
      : !frase ? 'Não consegui responder isso com segurança. ' + msgRH
        : /\brh\b/i.test(frase) ? frase : frase + '\n\n' + msgRH);
    renderThread();
  }

  // ---------- 4) Caixa de texto ----------
  function ajustarAltura(inp) { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 128) + 'px'; inp.style.overflowY = inp.scrollHeight > 128 ? 'auto' : 'hidden'; }

  const baseVChat = vChat;
  vChat = function (a) {
    const r = baseVChat.apply(this, arguments);
    const inp = Q('#ch-t', a), bt = Q('#ch-e', a);
    if (inp && bt) {
      inp.rows = 1;
      inp.classList.add('nxc-inp');
      inp.oninput = () => ajustarAltura(inp);
      inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); enviar(); } };
      bt.onclick = () => enviar();
      ajustarAltura(inp);
    }
    setTimeout(aviso, 60);
    return r;
  };

  // ---------- 3) Aviso dos lembretes ----------
  const sino = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
  function faltaAssinar() {
    try { const p = pendencias(); return (p.docs || []).length + (p.contratos || []).length + (p.hol || []).length; } catch (e) { return 0; }
  }
  function aviso() {
    const av = Q('#ch-m') && Q('.nxa-lemb', Q('#ch-m').closest('.chat'));
    if (!av) return;
    const ms = Q('#ch-m');
    const lm = QQ('.msg.nxa-lm', ms);
    if (!lm.length) return;
    const ult = (Q('small', lm[lm.length - 1]) || {}).textContent || '';
    const quando = ult.replace(/^Lembrete automático\s*·\s*/i, '');
    const n = faltaAssinar(), aberto = !ms.classList.contains('nxa-lemb-oc');
    const k = [lm.length, quando, n, aberto].join('|');
    if (av.dataset.nxc === k && Q('.nxc-av', av)) return;
    av.dataset.nxc = k;
    av.classList.toggle('nxc-ok', !n);
    av.innerHTML = `<span class="nxc-av">${sino}<span class="t">${n
      ? `<b>${n} documento${n > 1 ? 's' : ''} esperando a sua assinatura</b><span>Último lembrete do RH em ${E(quando)}.</span>`
      : `<b>Nada esperando a sua assinatura</b><span>${lm.length} lembrete${lm.length > 1 ? 's' : ''} antigo${lm.length > 1 ? 's' : ''} do RH, o último em ${E(quando)}.</span>`}</span>
      <span class="nxc-bt">${n ? '<button type="button" data-nxc="docs">Ver documentos</button>' : ''}<button type="button" data-nxc="ver">${aberto ? 'Ocultar lembretes' : 'Mostrar lembretes'}</button></span></span>`;
    const d = Q('[data-nxc="docs"]', av); if (d) d.onclick = () => go('docs');
    Q('[data-nxc="ver"]', av).onclick = () => {
      const m = Q('#ch-m'); if (!m) return;
      const oc = m.classList.toggle('nxa-lemb-oc'); aviso();
      const p = Q('.msg.nxa-lm', m);
      if (!oc && p) m.scrollTop = p.offsetTop - m.offsetTop - 8; else m.scrollTop = m.scrollHeight;
    };
  }
  // Foto anexada carrega depois que a conversa desce até o fim: desce de novo quando ela aparece.
  document.addEventListener('load', (e) => {
    const im = e.target; if (!im || im.tagName !== 'IMG') return;
    const ms = im.closest && im.closest('#ch-m'); if (!ms) return;
    if (ms.scrollHeight - ms.scrollTop - ms.clientHeight < im.offsetHeight + 160) ms.scrollTop = ms.scrollHeight;
  }, true);
  new MutationObserver(() => { if (P && P.view === 'chat') aviso(); }).observe(document.body, { childList: true, subtree: true });

  const css = document.createElement('style');
  css.textContent = `
.chat .nxa-lemb{margin:0;border-radius:0;padding:8px 14px;border-bottom:1px solid var(--line);align-items:center;flex:none}
.chat .nxa-lemb .nxc-av{display:flex;align-items:center;gap:10px;width:100%;flex-wrap:wrap}
.chat .nxa-lemb .nxc-av>svg{flex:none;color:var(--warn)}
.chat .nxa-lemb .t{flex:1 1 220px;min-width:0;font-size:13px;line-height:1.35}
.chat .nxa-lemb .t b{display:block;font-size:13.5px}
.chat .nxa-lemb .t span{color:var(--mut,inherit);opacity:.85}
.chat .nxa-lemb .nxc-bt{display:flex;gap:14px;flex:none}
.chat .nxa-lemb .nxc-bt button{border:0;background:none;color:var(--pri);font:inherit;font-weight:700;font-size:13px;cursor:pointer;padding:4px 0;margin:0}
.chat .nxa-lemb.nxc-ok{background:transparent}
.chat .nxa-lemb.nxc-ok .nxc-av>svg{color:var(--mut,#8A8FA3)}
.chat .nxa-lemb.nxc-ok .t b{font-weight:600}
@media (max-width:520px){.chat .nxa-lemb .nxc-av{align-items:flex-start}.chat .nxa-lemb .nxc-bt{padding-left:28px}}
.chat .chat-in{align-items:flex-end}
.chat .chat-in>.btn,.chat .chat-in>label{height:44px;min-height:44px}
#ch-t.nxc-inp{resize:none;overflow-y:hidden;min-height:44px;max-height:128px;line-height:1.4;padding-top:11px;padding-bottom:11px}
.msg.nxc-dig{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.msg.nxc-dig span{width:7px;height:7px;border-radius:50%;background:var(--mut,#8A8FA3);opacity:.5;animation:nxcDig 1.2s infinite}
.msg.nxc-dig span:nth-child(2){animation-delay:.2s}.msg.nxc-dig span:nth-child(3){animation-delay:.4s}
.msg.nxc-dig small{flex-basis:100%;margin-top:4px}
@keyframes nxcDig{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:.9;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.msg.nxc-dig span{animation:none}}`;
  document.head.appendChild(css);
})();
