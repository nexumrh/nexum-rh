/* NEXUM Portal: pesquisa de clima do mês, anônima — 27/12/2026
   - No Início e em Pesquisas: nota de 0 a 10 para o mês de trabalho e comentário opcional, uma vez por mês;
   - abre no dia escolhido pelo RH (padrão dia 20) e fica aberta até o fim do mês;
   - o envio vai num lote só: a marca "já respondi" (só a pessoa lê), as somas da loja, a participação e o comentário
     (sem nome, sem loja e sem nota). Ninguém grava quem deu qual nota. Regras: COLAR-TUDO-27-dez-v17 (climaVoto, climaAgg, climaConta, climaCom).
   - sem as regras novas coladas, o quadro simplesmente não aparece.
   Voltar: tirar a linha <script> deste arquivo do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__clima27 || typeof vPesq !== 'function' || typeof vInicio !== 'function') return; window.__clima27 = 1;

  const agoraBR = () => new Date(Date.now() - 3 * 3600e3);
  const mesBR = () => agoraBR().toISOString().slice(0, 7);
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const nomeMes = m => MESES[+m.slice(5, 7) - 1];
  const prox = m => { const a = +m.slice(0, 4), b = +m.slice(5, 7); return MESES[b % 12] + (b === 12 ? ' de ' + (a + 1) : ''); };
  const cfg = () => { const c = (typeof P !== 'undefined' && P.cfg && P.cfg.clima) || {}; return { on: c.on !== false, dia: Math.min(28, Math.max(1, +c.dia || 20)) }; };
  const aberta = () => { const c = cfg(); return c.on && agoraBR().getUTCDate() >= c.dia; };
  const chave = () => 'nxClima27_' + ((P.t && P.t.id) || '') + '_' + mesBR() + '_' + me();
  const e$ = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const css = document.createElement('style');
  css.textContent = '.cl27{border-color:#CBD8F5}.cl27-h{display:flex;gap:12px;align-items:flex-start;margin-bottom:10px}.cl27-h h2{margin:0 0 2px}' +
    '.cl27-ic{flex:none;width:40px;height:40px;border-radius:12px;background:#EEF3FF;color:var(--pri,#1A5CFF);display:flex;align-items:center;justify-content:center}' +
    '.cl27-q{margin:6px 0 10px;font-size:15px}.cl27-n{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:6px}' +
    '.cl27-n button{min-height:44px;border:1.5px solid #D6DEEC;background:#fff;border-radius:10px;font:inherit;font-weight:600;font-size:15px;cursor:pointer;color:inherit;padding:0}' +
    '.cl27-n button[data-f="r"].on{background:#D93025;border-color:#D93025;color:#fff}.cl27-n button[data-f="a"].on{background:#E8912D;border-color:#E8912D;color:#fff}.cl27-n button[data-f="g"].on{background:#0F9D58;border-color:#0F9D58;color:#fff}' +
    '.cl27-l{display:flex;justify-content:space-between;font-size:12px;color:#5A6680;margin:6px 2px 14px}' +
    '.cl27 textarea{width:100%;min-height:76px;resize:vertical;box-sizing:border-box}.cl27-ok{display:flex;gap:10px;align-items:center;color:#0F5132}' +
    '.cl27-a{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:#5A6680;margin:8px 0 12px;line-height:1.45}.cl27-a svg{flex:none;margin-top:1px}' +
    '@media(max-width:420px){.cl27-n{grid-template-columns:repeat(6,minmax(0,1fr))}}';
  document.head.appendChild(css);
  const SV = p => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC_CLIMA = SV('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>');
  const IC_CADEADO = SV('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>');
  const IC_OK = SV('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>');
  const AVISO = `<div class="cl27-a">${IC_CADEADO}<span>Anônima de verdade: ninguém fica sabendo quem respondeu nem a sua nota. O RH vê só a média da loja depois que o mês acaba, e só quando 3 pessoas ou mais respondem.</span></div>`;

  /* estado do mês: 'votou' | 'nao' | 'indisp' (regras novas ainda não coladas) */
  let est = { mes: '', v: null, p: null };
  function estado() {
    const m = mesBR();
    if (est.mes === m && est.v) return Promise.resolve(est.v);
    if (est.mes === m && est.p) return est.p;
    est = { mes: m, v: null, p: null };
    try { if (localStorage.getItem(chave()) === 'sim') { est.v = 'votou'; return Promise.resolve('votou'); } } catch (e) { }
    if (typeof FB_ON === 'undefined' || !FB_ON) { est.v = 'nao'; return Promise.resolve('nao'); }
    est.p = FB.col('climaVoto').doc(m + '_' + me()).get().then(d => {
      if (d.exists) { try { localStorage.setItem(chave(), 'sim'); } catch (e) { } return (est.v = 'votou'); }
      return (est.v = 'nao');
    }).catch(e => { est.p = null; if (e && e.code === 'permission-denied') return (est.v = 'indisp'); return 'nao'; });
    return est.p;
  }

  function htmlForm(compacto) {
    const m = mesBR(), cor = n => n <= 6 ? 'r' : n <= 8 ? 'a' : 'g';
    return `<section class="panel cl27" id="cl27" data-mes="${m}"><div class="cl27-h"><span class="cl27-ic">${IC_CLIMA}</span><div><h2>Pesquisa de clima de ${nomeMes(m)}</h2><p class="hint" style="margin:0">Uma pergunta só, uma vez por mês.</p></div></div>
      <p class="cl27-q"><b>De 0 a 10, como foi o seu mês de trabalho aqui?</b></p>
      <div class="cl27-n" role="radiogroup" aria-label="Nota de 0 a 10">${Array.from({ length: 11 }, (_, i) => `<button type="button" role="radio" aria-checked="false" data-n="${i}" data-f="${cor(i)}">${i}</button>`).join('')}</div>
      <div class="cl27-l"><span>0 = muito ruim</span><span>10 = excelente</span></div>
      <div data-cl27-resto ${compacto ? 'hidden' : ''}>
        <label for="cl27-t" class="hint" style="display:block;margin-bottom:6px">Quer contar o que está bom ou o que pode melhorar? (opcional)</label>
        <textarea class="inp" id="cl27-t" maxlength="500" placeholder="Escreva sem o seu nome para continuar anônimo"></textarea>
        ${AVISO}
        <button type="button" class="btn" id="cl27-env" disabled>Enviar resposta</button>
      </div></section>`;
  }
  const htmlObrigado = () => `<section class="panel cl27" id="cl27"><div class="cl27-ok">${IC_OK}<div><b>Obrigado! Sua resposta de ${nomeMes(mesBR())} foi enviada sem o seu nome.</b><div class="hint">A próxima pesquisa abre em ${prox(mesBR())}.</div></div></div></section>`;

  function ligar(sec, aoEnviar) {
    let nota = null;
    const resto = sec.querySelector('[data-cl27-resto]'), env = sec.querySelector('#cl27-env');
    sec.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      nota = +b.dataset.n;
      sec.querySelectorAll('[data-n]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
      if (resto.hidden) resto.hidden = false;
      env.disabled = false;
    });
    env.onclick = async () => {
      if (nota == null) return toast('Escolha uma nota de 0 a 10.', !0);
      const texto = (sec.querySelector('#cl27-t').value || '').trim().slice(0, 500);
      env.disabled = !0; env.textContent = 'Enviando…';
      try {
        await enviar(nota, texto);
        try { localStorage.setItem(chave(), 'sim'); } catch (e) { }
        est = { mes: mesBR(), v: 'votou', p: null };
        toast('Obrigado! Resposta enviada sem o seu nome.');
        aoEnviar();
      } catch (e) {
        env.disabled = !1; env.textContent = 'Enviar resposta';
        if (e && e.code === 'permission-denied') {
          est = { mes: '', v: null, p: null };
          const s = await estado();
          if (s === 'votou') { toast('Você já respondeu a pesquisa deste mês.'); return aoEnviar(); }
          return toast('Não foi possível enviar agora. Se a data do celular estiver errada, acerte e tente de novo.', !0);
        }
        toast(e && e.message === 'tempo' ? 'Sem internet no momento. Tente de novo quando a conexão voltar.' : 'Não foi possível enviar. Verifique a internet e tente de novo.', !0);
      }
    };
  }

  function enviar(nota, texto) {
    const m = mesBR(), loja = (P.c && typeof P.c.loja === 'string' && P.c.loja) || 'geral';
    if (typeof FB_ON === 'undefined' || !FB_ON) return Promise.resolve();
    const inc = firebase.firestore.FieldValue.increment, b = FB.db.batch();
    b.set(FB.col('climaVoto').doc(m + '_' + me()), { mes: m, colabId: me() });
    b.set(FB.col('climaConta').doc(m), { mes: m, n: inc(1) }, { merge: true });
    b.set(FB.col('climaAgg').doc(m + '_' + loja), { mes: m, loja, n: inc(1), soma: inc(nota), h: { [String(nota)]: inc(1) } }, { merge: true });
    if (texto) b.set(FB.col('climaCom').doc(), { mes: m, texto });
    return Promise.race([b.commit(), new Promise((_, r) => setTimeout(() => r(new Error('tempo')), 20000))]);
  }

  /* Início: só quando a pesquisa está aberta e a pessoa ainda não respondeu */
  const oI = vInicio;
  vInicio = function (v) {
    const r = oI.apply(this, arguments);
    try { noInicio(v); } catch (e) { console.warn('[clima]', e); }
    return r;
  };
  function noInicio(v) {
    if (!aberta() || !v) return;
    estado().then(s => {
      if (s !== 'nao' || !v.isConnected || v.querySelector('#cl27')) return;
      const ref = v.querySelector('.hello');
      if (ref) ref.insertAdjacentHTML('afterend', htmlForm(true)); else v.insertAdjacentHTML('afterbegin', htmlForm(true));
      const sec = v.querySelector('#cl27');
      ligar(sec, () => { sec.outerHTML = htmlObrigado(); });
    });
  }

  /* Pesquisas: formulário ou agradecimento no topo */
  const oP = vPesq;
  vPesq = function (v) {
    const r = oP.apply(this, arguments);
    try { naPesq(v); } catch (e) { console.warn('[clima]', e); }
    return r;
  };
  function naPesq(v) {
    if (!v) return;
    const c = cfg();
    if (!c.on) return;
    if (!aberta()) {
      estado().then(s => {
        if (s === 'indisp' || !v.isConnected || v.querySelector('#cl27')) return;
        v.insertAdjacentHTML('afterbegin', `<section class="panel cl27" id="cl27"><div class="cl27-h" style="margin:0"><span class="cl27-ic">${IC_CLIMA}</span><div><h2>Pesquisa de clima de ${nomeMes(mesBR())}</h2><p class="hint" style="margin:0">Abre no dia ${c.dia}. Uma pergunta só, anônima.</p></div></div></section>`);
      });
      return;
    }
    estado().then(s => {
      if (s === 'indisp' || !v.isConnected || v.querySelector('#cl27')) return;
      const vazio = v.querySelector('.panel.empty'); if (vazio) vazio.remove();
      v.insertAdjacentHTML('afterbegin', s === 'votou' ? htmlObrigado() : htmlForm(false));
      const sec = v.querySelector('#cl27');
      if (s !== 'votou') ligar(sec, () => { sec.outerHTML = htmlObrigado(); });
    });
  }
})();
