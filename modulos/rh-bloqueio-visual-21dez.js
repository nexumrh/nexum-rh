/* NEXUM RH · Tela de bloqueio por atraso, visual novo (21/12/2026)
   Pedido dela: "deixe mais bonito e profissional". Só aparência: os dados e as ações vêm de modulos/rh-bloqueio-7dias-21dez.js
   (valor, vencimento, atraso, Pagar agora, Abrir o NEXUM PAY, suporte, cópia dos dados, Sair e a conferência a cada minuto).
   Para voltar ao visual anterior: tirar a linha <script src="modulos/rh-bloqueio-visual-21dez.js"> do index.html
   (e de src/rh/index.modelo.html). */
(function () {
  'use strict';
  const D = document;
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dataBr = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '');
  const curta = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '');
  const soma = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const hora = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const svg = (p, w = 18, sw = 1.8) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    escudo: svg('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z"/><rect x="9" y="11" width="6" height="5" rx="1"/><path d="M10.5 11V9.6a1.5 1.5 0 0 1 3 0V11"/>', 22),
    pagar: svg('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),
    app: svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>', 17),
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/>', 17),
    baixar: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', 17),
    sair: svg('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>', 17),
    ok: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 15, 2.2),
    x: svg('<path d="M7 7l10 10M17 7 7 17"/>', 14, 2.2),
    seta: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 17),
    atualizar: svg('<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>', 15),
    predio: svg('<path d="M4 21V5.5A1.5 1.5 0 0 1 5.5 4h7A1.5 1.5 0 0 1 14 5.5V21M14 10h4.5A1.5 1.5 0 0 1 20 11.5V21M3 21h18M7.5 8h3M7.5 12h3M7.5 16h3"/>', 15),
    cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 15),
    relogio: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 15),
  };

  D.head.insertAdjacentHTML('beforeend', `<style id="bqv-css">
    .bqv{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:32px 20px;color:#14213D;
      background:#EEF2F9 radial-gradient(900px 520px at 0% 0%,rgba(31,95,232,.10),transparent 60%) no-repeat,radial-gradient(800px 500px at 100% 100%,rgba(11,30,74,.08),transparent 60%) no-repeat}
    .bqv *{box-sizing:border-box}
    .bqv-c{width:100%;max-width:1000px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);background:#fff;border-radius:24px;overflow:hidden;
      box-shadow:0 1px 2px rgba(11,30,74,.06),0 30px 70px -20px rgba(11,30,74,.28);border:1px solid rgba(11,30,74,.06)}
    .bqv-l{position:relative;padding:34px 34px 28px;color:#fff;display:flex;flex-direction:column;gap:22px;
      background:linear-gradient(160deg,#0B1E4A 0%,#102C6E 55%,#163C96 100%)}
    .bqv-l::before{content:"";position:absolute;inset:0;background:radial-gradient(420px 260px at 100% 0%,rgba(90,140,255,.28),transparent 70%);pointer-events:none}
    .bqv-l>*{position:relative}
    .bqv-marca{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.08em;font-size:13px;color:rgba(255,255,255,.92)}
    .bqv-marca i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);font-style:normal}
    .bqv-chip{align-self:flex-start;display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.03em;
      background:rgba(255,92,112,.16);color:#FFC2CB;border:1px solid rgba(255,140,155,.32)}
    .bqv-chip b{width:7px;height:7px;border-radius:50%;background:#FF6B7F;box-shadow:0 0 0 3px rgba(255,107,127,.22)}
    .bqv-l h1{margin:0;font-size:27px;line-height:1.2;font-weight:700;letter-spacing:-.015em;color:#fff}
    .bqv-l p{margin:10px 0 0;font-size:14.5px;line-height:1.6;color:rgba(255,255,255,.78)}
    .bqv-tl{list-style:none;margin:0;padding:0;display:grid;gap:0}
    .bqv-tl li{display:grid;grid-template-columns:26px 1fr;gap:12px;position:relative;padding-bottom:16px}
    .bqv-tl li:last-child{padding-bottom:0}
    .bqv-tl li::before{content:"";position:absolute;left:12px;top:24px;bottom:2px;width:2px;background:rgba(255,255,255,.16)}
    .bqv-tl li:last-child::before{display:none}
    .bqv-tl .pt{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);color:rgba(255,255,255,.75)}
    .bqv-tl .f .pt{background:rgba(255,255,255,.92);color:#0B1E4A;border-color:transparent}
    .bqv-tl .a .pt{background:#E2475E;border-color:transparent;color:#fff;box-shadow:0 0 0 5px rgba(226,71,94,.22)}
    .bqv-tl b{display:block;font-size:14px;font-weight:600;color:#fff}
    .bqv-tl span{font-size:12.5px;color:rgba(255,255,255,.62)}
    .bqv-auto{margin-top:auto;display:flex;align-items:center;gap:10px;font-size:12.5px;color:rgba(255,255,255,.72);padding-top:16px;border-top:1px solid rgba(255,255,255,.12)}
    .bqv-auto .pulso{width:9px;height:9px;border-radius:50%;background:#46D39A;flex:none;animation:bqvP 1.8s ease-out infinite}
    @keyframes bqvP{0%{box-shadow:0 0 0 0 rgba(70,211,154,.55)}100%{box-shadow:0 0 0 9px rgba(70,211,154,0)}}
    .bqv-auto button{margin-left:auto;white-space:nowrap;flex:none;display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:9px;padding:6px 10px;font:inherit;font-weight:600;font-size:12.5px;cursor:pointer}
    .bqv-auto button:hover{background:rgba(255,255,255,.18)}.bqv-auto button[disabled]{opacity:.6;cursor:default}
    .bqv-r{padding:32px 34px 26px;display:flex;flex-direction:column;gap:20px}
    .bqv-k{font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#6A7893;margin:0 0 6px}
    .bqv-v{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
    .bqv-v strong{font-size:40px;line-height:1;font-weight:700;letter-spacing:-.02em;color:#0B1E4A}
    .bqv-v em{font-style:normal;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#B3243D;background:#FDECEF;padding:5px 10px;border-radius:999px}
    .bqv-ref{margin:6px 0 0;font-size:14px;color:#5A6680}
    .bqv-dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #E4E9F2;border-radius:14px;overflow:hidden}
    .bqv-dl div{padding:12px 14px;min-width:0}.bqv-dl div+div{border-left:1px solid #E4E9F2}
    .bqv-dl small{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#6A7893;margin-bottom:4px}
    .bqv-dl b{display:block;font-size:14.5px;color:#14213D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bqv-dl .r b{color:#B3243D}
    .bqv-cta{display:grid;gap:10px}
    .bqv-btn{display:flex;align-items:center;justify-content:center;gap:9px;border-radius:13px;padding:14px 18px;font:inherit;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;border:1px solid transparent;transition:transform .12s ease,box-shadow .12s ease,background .12s ease}
    .bqv-btn.p{background:linear-gradient(180deg,#2A6BF0,#1A55D6);color:#fff;box-shadow:0 10px 22px -8px rgba(26,85,214,.65)}
    .bqv-btn.p:hover{transform:translateY(-1px);box-shadow:0 14px 26px -8px rgba(26,85,214,.7)}
    .bqv-btn.p .seta{margin-left:auto;opacity:.85}
    .bqv-btn.s{background:#fff;color:#0B1E4A;border-color:#D7DEEA;font-weight:600}
    .bqv-btn.s:hover{background:#F5F8FD}
    .bqv-btn:focus-visible,.bqv-lk:focus-visible,.bqv-auto button:focus-visible{outline:3px solid rgba(42,107,240,.45);outline-offset:2px}
    .bqv-sub{margin:-2px 0 0;text-align:center;font-size:12.5px;color:#6A7893}
    .bqv-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .bqv-col{border-radius:14px;padding:13px 14px;background:#F6F8FC;border:1px solid #EAEFF6}
    .bqv-col h3{margin:0 0 9px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#14213D}
    .bqv-col ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}
    .bqv-col li{display:flex;gap:8px;font-size:13.5px;line-height:1.4;color:#33415C}
    .bqv-col li i{flex:none;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;margin-top:1px;font-style:normal}
    .bqv-col.ok li i{background:#E3F5EC;color:#127A4B}.bqv-col.no li i{background:#FBE7EB;color:#B3243D}
    .bqv-adm{border-radius:14px;padding:14px 16px;background:#FFF7E6;border:1px solid #F3DDA8;color:#5C4300;font-size:14px;line-height:1.5}
    .bqv-adm b{display:block;color:#3D2C00;margin-bottom:2px}
    .bqv-rod{display:flex;flex-wrap:nowrap;gap:4px;padding-top:14px;border-top:1px solid #EEF1F6}
    .bqv-lk{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;background:none;border:0;border-radius:9px;padding:8px 8px;font:inherit;font-size:13.5px;font-weight:600;color:#33415C;cursor:pointer}
    .bqv-lk:hover{background:#F2F5FA;color:#0B1E4A}.bqv-lk.sair{margin-left:auto;color:#6A7893}
    @media (max-width:880px){
      .bqv{padding:0;align-items:stretch}
      .bqv-c{grid-template-columns:1fr;border-radius:0;box-shadow:none;border:0;min-height:100vh}
      .bqv-l{padding:26px 20px 22px;gap:16px}.bqv-l h1{font-size:22px}
      .bqv-tl{display:flex;gap:0}.bqv-tl li{grid-template-columns:1fr;justify-items:center;text-align:center;flex:1;padding:0 4px;gap:6px}
      .bqv-tl li::before{left:calc(50% + 15px);right:calc(-50% + 15px);top:12px;bottom:auto;width:auto;height:2px}
      .bqv-tl b{font-size:12.5px}.bqv-tl span{font-size:11.5px}
      .bqv-auto{margin-top:0}
      .bqv-r{padding:22px 20px 26px;gap:18px}.bqv-v strong{font-size:34px}
      .bqv-dl{grid-template-columns:1fr 1fr}.bqv-dl div:first-child{grid-column:1/-1;border-bottom:1px solid #E4E9F2}.bqv-dl div:nth-child(2){border-left:0}
      .bqv-cols{grid-template-columns:1fr}
      .bqv-rod{flex-wrap:wrap}.bqv-lk.sair{margin-left:0}
    }
    @media (prefers-reduced-motion:reduce){.bqv-auto .pulso{animation:none}.bqv-btn{transition:none}}
  </style>`);

  window.__nxBloq7Visual = function (c) {
    const s = c.s, f = c.fatura, adm = c.adm;
    const nDias = `${s.dias} dia${s.dias === 1 ? '' : 's'}`;
    const bloqueio = s.bloqueioEm || soma(s.venc, c.diasBloqueio);
    const ref = f && f.referencia ? `Mensalidade de ${E(f.referencia)}` : s.fonte === 'licenca' ? 'Licença do NEXUM RH' : 'Mensalidade do NEXUM RH';
    const texto = adm
      ? `${ref} venceu em ${dataBr(s.venc)}. Com ${c.diasBloqueio} dias de atraso, o sistema fica bloqueado até o pagamento. Assim que o pagamento for confirmado, o acesso volta sozinho.`
      : 'O acesso está bloqueado por uma pendência de pagamento da empresa com a NEXUM. Assim que o pagamento for confirmado, o acesso volta sozinho.';
    const passos = `<ol class="bqv-tl" aria-label="Situação da mensalidade">
      <li class="f"><span class="pt">${I.ok}</span><div><b>Vencimento</b><span>${curta(s.venc)}</span></div></li>
      <li class="a"><span class="pt">!</span><div><b>Bloqueio</b><span>${curta(bloqueio)} · ${c.diasBloqueio}º dia</span></div></li>
      <li><span class="pt">3</span><div><b>Pagamento</b><span>libera na hora</span></div></li></ol>`;
    const resumo = adm
      ? `<div><p class="bqv-k">Valor em aberto</p>
          <div class="bqv-v"><strong>${f ? E(f.valorTexto) : '—'}</strong><em>${I.relogio} ${nDias} em atraso</em></div>
          <p class="bqv-ref">${ref}${f && f.vencidas > 1 ? ` · ${f.vencidas} mensalidades em aberto` : ''}</p></div>`
      : `<div class="bqv-adm"><b>Fale com o administrador da empresa</b>Só o administrador vê o valor e pode fazer o pagamento pelo NEXUM PAY.</div>`;
    const dados = `<div class="bqv-dl">
        <div><small>${I.predio} Empresa</small><b title="${E(c.empresa)}">${E(c.empresa || '—')}</b></div>
        <div><small>${I.cal} Vencimento</small><b>${dataBr(s.venc)}</b></div>
        <div class="r"><small>${I.relogio} Atraso</small><b>${nDias}</b></div></div>`;
    const cta = adm ? `<div class="bqv-cta">
        <a class="bqv-btn p" href="${E(c.link)}" target="_blank" rel="noopener" id="bq7-pagar">${I.pagar} Pagar agora <span class="seta">${I.seta}</span></a>
        <a class="bqv-btn s" href="${E(c.app)}" target="_blank" rel="noopener">${I.app} Abrir o NEXUM PAY</a>
        <p class="bqv-sub">PIX e cartão são confirmados em poucos minutos; boleto, em até 3 dias úteis.</p></div>` : '';
    const colunas = `<div class="bqv-cols">
        <div class="bqv-col ok"><h3>Continua funcionando</h3><ul>
          <li><i>${I.ok}</i>Registro de ponto dos funcionários</li>
          <li><i>${I.ok}</i>Suporte NEXUM com a OLIVIA</li>
          ${adm ? `<li><i>${I.ok}</i>Pagamento e cópia dos dados</li>` : ''}</ul></div>
        <div class="bqv-col no"><h3>Fica bloqueado</h3><ul>
          <li><i>${I.x}</i>Folha, holerites e relatórios</li>
          <li><i>${I.x}</i>Documentos e cadastros</li>
          <li><i>${I.x}</i>Restante do Portal do Colaborador</li></ul></div></div>`;
    const rodape = `<div class="bqv-rod">
        <button class="bqv-lk" type="button" id="bq7-sup">${I.chat} Falar com o suporte</button>
        ${c.acoes.backup ? `<button class="bqv-lk" type="button" id="bq7-bk">${I.baixar} Baixar os dados da empresa</button>` : ''}
        <button class="bqv-lk sair" type="button" id="bq7-sair">${I.sair} Sair</button></div>`;

    c.root.innerHTML = `<main class="bqv" role="main"><section class="bqv-c" aria-labelledby="bqv-t">
      <div class="bqv-l">
        <div class="bqv-marca"><i>${I.escudo}</i>NEXUM RH</div>
        <span class="bqv-chip"><b></b>Acesso suspenso</span>
        <div><h1 id="bqv-t">Seu acesso ao NEXUM RH está bloqueado</h1><p>${texto}</p></div>
        ${passos}
        <div class="bqv-auto" aria-live="polite"><span class="pulso"></span><span id="bqv-st">Conferindo o pagamento a cada minuto · última às ${hora(c.conferidoEm())}</span>
          <button type="button" id="bq7-conf">${I.atualizar} Conferir agora</button></div>
      </div>
      <div class="bqv-r">${resumo}${dados}${cta}${colunas}${rodape}</div>
    </section></main>`;

    const q = (id) => D.getElementById(id);
    q('bq7-sup').onclick = c.acoes.suporte;
    if (q('bq7-bk')) q('bq7-bk').onclick = c.acoes.backup;
    q('bq7-sair').onclick = c.acoes.sair;
    const st = () => { const x = q('bqv-st'); if (x) x.textContent = `Conferindo o pagamento a cada minuto · última às ${hora(c.conferidoEm())}`; };
    q('bq7-conf').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; const t0 = b.innerHTML; b.innerHTML = `${I.atualizar} Conferindo...`;
      const liberou = await c.acoes.conferir();
      if (liberou) return; // a tela do sistema volta sozinha
      const x = q('bq7-conf'); if (x) { x.disabled = false; x.innerHTML = t0; }
      st(); if (typeof toast === 'function') toast('O pagamento ainda não foi confirmado.');
    };
    const tm = setInterval(() => { if (!q('bqv-st')) return clearInterval(tm); st(); }, 30e3);
  };
})();
