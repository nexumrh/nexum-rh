/* NEXUM RH · Aviso da mensalidade na tela inicial e campanha de pontualidade (21/12/2026)
   Pedido dela: quando a mensalidade estiver a 5 dias de vencer, mostrar a cobrança na tela inicial com uma imagem
   bonita e elegante ("pague sua parcela e fique em dia") e uma campanha para quem paga em dia.
   - Só o administrador da empresa vê (o contador e os outros perfis não).
   - Os dados vêm do servidor do NEXUM PAY (rota /api/rh/mensalidade, com o login do RH): o navegador não lê as faturas.
   - De N dias antes do vencimento (padrão 5, muda no Portal do Dono do NEXUM PAY) até o pagamento. Vencida, fica vermelho.
   - Campanha de pontualidade: aparece só para quem está em dia e só se a NEXUM ligar no Portal do Dono.
   - Não grava nada no banco. "Lembrar amanhã" guarda só neste navegador.
   Para voltar: tirar a linha <script src="modulos/rh-mensalidade-21dez.js"> do index.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof vDash !== 'function') return;
  const D = document;
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const ehAdmin = () => !!(S.user && S.user.role === 'admin' && !S.user.contador) && !(typeof DEMO !== 'undefined' && DEMO);
  const hojeBr = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const svg = (p, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    pagar: svg('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),
    relogio: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 15),
    alerta: svg('<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>', 15),
    trofeu: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a4 4 0 0 1-4 4M7 5H4v2a4 4 0 0 0 4 4"/>', 16),
    selo: svg('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.6 5 2.6-1.5-7"/><path d="m9.5 9 1.8 1.8L14.5 7.5"/>', 16),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 16),
  };

  // ilustração própria: cartão da fatura com o calendário e o selo de "em dia" (sem imagem externa)
  function arte(tom) {
    const a = tom === 'VENCIDA' ? ['#FFD4DA', '#FF8A9A'] : ['#FFE7A8', '#F5C451'];
    return `<svg class="mr-arte" viewBox="0 0 220 170" aria-hidden="true">
      <defs>
        <linearGradient id="mrG1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".78"/></linearGradient>
        <linearGradient id="mrG2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient>
      </defs>
      <circle cx="170" cy="36" r="46" fill="#fff" opacity=".07"/><circle cx="40" cy="150" r="34" fill="#fff" opacity=".06"/>
      <g transform="rotate(-7 110 90)">
        <rect x="42" y="30" width="120" height="112" rx="14" fill="url(#mrG1)"/>
        <rect x="42" y="30" width="120" height="30" rx="14" fill="#fff"/><rect x="42" y="46" width="120" height="14" fill="#fff"/>
        <rect x="62" y="22" width="8" height="18" rx="4" fill="#C9D6F5"/><rect x="134" y="22" width="8" height="18" rx="4" fill="#C9D6F5"/>
        <rect x="58" y="72" width="56" height="7" rx="3.5" fill="#C9D6F5"/><rect x="58" y="86" width="84" height="7" rx="3.5" fill="#DCE5F8"/>
        <rect x="58" y="100" width="70" height="7" rx="3.5" fill="#DCE5F8"/>
        <rect x="58" y="116" width="44" height="12" rx="6" fill="#1A5CFF" opacity=".85"/>
      </g>
      <circle cx="160" cy="118" r="30" fill="url(#mrG2)"/>
      <circle cx="160" cy="118" r="30" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
      ${tom === 'VENCIDA'
        ? '<path d="M160 104v17M160 129h.01" stroke="#7A1027" stroke-width="5" stroke-linecap="round"/>'
        : '<path d="m147 118 9 9 17-18" fill="none" stroke="#5A3D00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'}
      <path d="M30 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fff" opacity=".55"/><path d="M196 140l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z" fill="#fff" opacity=".5"/>
    </svg>`;
  }

  D.head.insertAdjacentHTML('beforeend', `<style id="mr-css">
    .mr-card{position:relative;overflow:hidden;display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px 18px;border-radius:18px;padding:22px 24px;margin:0 0 18px;color:#fff;
      background:radial-gradient(120% 140% at 100% 0%,#2E6BFF 0%,#1A3FB8 42%,#0E1F5C 100%);box-shadow:0 14px 34px rgba(14,31,92,.28)}
    .mr-card.v{background:radial-gradient(120% 140% at 100% 0%,#E0475F 0%,#A3203A 45%,#5C0F22 100%);box-shadow:0 14px 34px rgba(92,15,34,.3)}
    .mr-card::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10),rgba(255,255,255,0) 40%);pointer-events:none}
    .mr-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);padding:4px 10px;border-radius:999px}
    .mr-card h2{margin:10px 0 6px;font-size:23px;line-height:1.2;color:#fff;font-weight:700;letter-spacing:-.01em}
    .mr-card p{margin:0;color:rgba(255,255,255,.86);font-size:14.5px;line-height:1.5;max-width:560px}
    .mr-val{display:flex;flex-wrap:wrap;gap:10px 22px;margin:14px 0 16px}
    .mr-val div{display:flex;flex-direction:column}.mr-val small{font-size:11.5px;color:rgba(255,255,255,.7);text-transform:uppercase;letter-spacing:.05em}.mr-val b{font-size:20px;color:#fff}
    .mr-acoes{display:flex;flex-wrap:wrap;gap:10px;position:relative;z-index:1}
    .mr-btn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:11px 18px;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;text-decoration:none;background:#F5C451;color:#2B1D00;box-shadow:0 6px 16px rgba(245,196,81,.35)}
    .mr-card.v .mr-btn{background:#fff;color:#8C1730;box-shadow:0 6px 16px rgba(0,0,0,.18)}
    .mr-btn.s,.mr-card.v .mr-btn.s{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.28);box-shadow:none;font-weight:600}
    .mr-x{position:absolute;top:12px;right:12px;z-index:2;width:32px;height:32px;border-radius:10px;border:0;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center;cursor:pointer}
    .mr-arte{width:250px;height:auto;position:relative;z-index:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,.18))}
    .mr-camp{grid-column:1/-1;display:flex;align-items:center;gap:12px;margin-top:6px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.10);border:1px solid rgba(245,196,81,.45);position:relative;z-index:1}
    .mr-camp .mr-ico{width:36px;height:36px;border-radius:10px;background:#F5C451;color:#2B1D00;display:grid;place-items:center;flex:none}
    .mr-camp b{color:#fff;font-size:14px}.mr-camp span{color:rgba(255,255,255,.82);font-size:13px}
    .mr-ok{display:flex;align-items:center;gap:14px;border-radius:16px;padding:14px 18px;margin:0 0 18px;border:1px solid #F1D58A;background:linear-gradient(120deg,#FFF8E6,#FFFFFF 70%);position:relative}
    .mr-ok .mr-ico{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#F5C451,#E0A21A);color:#2B1D00;display:grid;place-items:center;flex:none}
    .mr-ok h3{margin:0;font-size:15.5px;color:#3A2A00}.mr-ok p{margin:2px 0 0;font-size:13.5px;color:#6B5A2E}
    .mr-barra{height:6px;border-radius:6px;background:#F3E5BC;margin-top:8px;overflow:hidden;max-width:260px}.mr-barra i{display:block;height:100%;background:linear-gradient(90deg,#E0A21A,#F5C451)}
    .mr-ok .mr-x{background:transparent;color:#8A7440;top:8px;right:8px}
    @media (max-width:720px){.mr-card{grid-template-columns:1fr;padding:20px}.mr-arte{order:-1;width:170px;justify-self:center;margin:-4px 0 -6px}.mr-card h2{font-size:20px}}
  </style>`);

  let cache = null, buscando = null, payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (e) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (e) { /* segue */ } }
    return payUrl || 'https://nexumpay.wevellenerrera21.workers.dev';
  }
  async function buscar() {
    if (cache && Date.now() - cache.em < 10 * 60e3) return cache.d;
    if (buscando) return buscando;
    buscando = (async () => {
      try {
        if (typeof FB_ON === 'undefined' || !FB_ON || !FB.auth || !FB.auth.currentUser) return null;
        const tok = await FB.auth.currentUser.getIdToken();
        const r = await fetch(`${await urlPay()}/api/rh/mensalidade`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: '{}' });
        if (!r.ok) return null;
        const d = await r.json(); cache = { em: Date.now(), d }; return d;
      } catch (e) { return null; } finally { buscando = null; }
    })();
    return buscando;
  }

  const chave = (k) => 'nexum-mensal-' + k;
  const adiado = (k) => { try { return localStorage.getItem(chave(k)) === hojeBr(); } catch (e) { return false; } };
  const adiar = (k) => { try { localStorage.setItem(chave(k), hojeBr()); } catch (e) { /* sem armazenamento */ } };

  function htmlCampanha(c, dentro) {
    if (!c) return '';
    const txt = `${E(c.texto)}${c.premio ? ` <b style="color:inherit">Prêmio: ${E(c.premio)}.</b>` : ''}`;
    if (dentro) return `<div class="mr-camp"><span class="mr-ico">${I.trofeu}</span><div><b>${E(c.titulo)}</b><br><span>${txt}</span></div></div>`;
    return '';
  }

  function montar(d) {
    if (!d || !d.mostrar && !d.campanha) return null;
    const box = D.createElement('div'); box.id = 'mr-aviso';
    if (d.mostrar && d.fatura) {
      const f = d.fatura, venc = f.estado === 'VENCIDA';
      if (!venc && adiado('f-' + f.id)) return null;
      const quando = f.estado === 'HOJE' ? 'vence hoje' : venc ? `venceu em ${E(f.vencimentoTexto)}` : `vence em ${E(f.vencimentoTexto)}`;
      const faltam = venc ? `${-f.faltam} ${-f.faltam === 1 ? 'dia' : 'dias'} de atraso` : f.faltam === 0 ? 'Vence hoje' : `Faltam ${f.faltam} ${f.faltam === 1 ? 'dia' : 'dias'}`;
      box.innerHTML = `<section class="mr-card${venc ? ' v' : ''}" role="region" aria-label="Mensalidade do NEXUM RH">
        ${venc ? '' : `<button type="button" class="mr-x" data-mr="adiar" title="Lembrar amanhã" aria-label="Lembrar amanhã">${I.x}</button>`}
        <div style="position:relative;z-index:1">
          <span class="mr-tag">${venc ? I.alerta : I.relogio} ${faltam}</span>
          <h2>${venc ? 'Sua mensalidade está em atraso' : 'Pague sua mensalidade e fique em dia'}</h2>
          <p>${venc
            ? `A mensalidade de ${E(f.referencia)} do NEXUM RH ${quando}. Regularize agora para continuar usando o sistema sem interrupção.${f.vencidas > 1 ? ` Há ${f.vencidas} mensalidades em aberto.` : ''}`
            : `A mensalidade de ${E(f.referencia)} do NEXUM RH ${quando}. Pague com PIX, boleto ou cartão pelo NEXUM PAY em poucos segundos.`}</p>
          <div class="mr-val"><div><small>Valor</small><b>${E(f.valorTexto)}</b></div><div><small>Vencimento</small><b>${E(f.vencimentoTexto)}</b></div>${d.mesesEmDia > 1 && !venc ? `<div><small>Em dia há</small><b>${d.mesesEmDia} meses</b></div>` : ''}</div>
          <div class="mr-acoes"><a class="mr-btn" href="${E(f.link)}" target="_blank" rel="noopener">${I.pagar} Pagar agora</a>
            <a class="mr-btn s" href="${E(d.app || 'https://pay.nexumdp.com.br')}/" target="_blank" rel="noopener">Abrir o NEXUM PAY</a></div>
        </div>
        ${arte(f.estado)}
        ${htmlCampanha(d.campanha, true)}
      </section>`;
    } else {
      const c = d.campanha, mes = hojeBr().slice(0, 7);
      if (adiado('c-' + mes) || !c) return null;
      const pct = Math.min(100, Math.round((d.mesesEmDia / c.minimoMeses) * 100));
      box.innerHTML = `<section class="mr-ok" role="region" aria-label="Campanha de pontualidade">
        <button type="button" class="mr-x" data-mr="fechar" title="Fechar" aria-label="Fechar">${I.x}</button>
        <span class="mr-ico">${c.conquistou ? I.selo : I.trofeu}</span>
        <div style="flex:1;min-width:0"><h3>${c.conquistou ? `Parabéns, você está em dia. ${E(c.titulo)}` : E(c.titulo)}</h3>
          <p>${c.conquistou ? (c.premio ? `Você conquistou: ${E(c.premio)}.` : E(c.texto)) : `${E(c.texto)}${c.premio ? ` Prêmio: ${E(c.premio)}.` : ''}`}</p>
          ${c.conquistou ? '' : `<div class="mr-barra" title="${d.mesesEmDia} de ${c.minimoMeses} meses em dia"><i style="width:${pct}%"></i></div><p style="font-size:12px;margin-top:4px">${d.mesesEmDia} de ${c.minimoMeses} ${c.minimoMeses === 1 ? 'mês' : 'meses'} em dia${c.regra ? ` · ${E(c.regra)}` : ''}</p>`}
        </div>
      </section>`;
    }
    box.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-mr]'); if (!b) return;
      if (b.dataset.mr === 'adiar' && d.fatura) adiar('f-' + d.fatura.id);
      if (b.dataset.mr === 'fechar') adiar('c-' + hojeBr().slice(0, 7));
      box.remove();
    });
    return box;
  }

  function colocar(a, d) {
    if (!a || !a.isConnected || a.querySelector('#mr-aviso')) return;
    const b = montar(d); if (b) a.prepend(b);
  }

  const original = vDash;
  vDash = function (a) {
    const r = original.apply(this, arguments);
    try {
      if (ehAdmin()) {
        if (cache && Date.now() - cache.em < 10 * 60e3) colocar(a, cache.d);
        else buscar().then((d) => { if (S.view === 'dash') colocar(a, d); });
      }
    } catch (e) { console.warn('[NEXUM mensalidade]', e); }
    return r;
  };
  // para testes: window.__nexumMensal.montar(dados) devolve o aviso com dados de exemplo
  window.__nexumMensal = { montar, limpar: () => { cache = null; } };
})();
