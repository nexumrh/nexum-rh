/* NEXUM RH - Alertas trabalhistas na tela inicial (20/12/2026)
   Quatro quadros no topo do Dashboard: férias vencendo, exame periódico (ASO), fim da experiência
   e banco de horas alto ou vencendo. Cada quadro abre a lista com o que fazer.
   Usa as contas que o sistema já tinha (statusFerias, itensVencimento, extratoBH, bhVencendo).
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof vDash !== 'function' || typeof statusFerias !== 'function' || typeof itensVencimento !== 'function') return;
  const ico = (n, t) => (typeof nxIco === 'function' ? nxIco(n, t) : '');
  const SVG = {
    ferias: '<path d="M4 20h16M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/>',
    aso: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
    exp: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    bh: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  };
  const svg = (k) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[k]}</svg>`;
  const limBH = () => Math.max(1, +(S.data.config.bhAlertaH || 10)) * 60;
  const dias = (d) => (d < 0 ? `venceu há ${-d} dia${d === -1 ? '' : 's'}` : d === 0 ? 'vence hoje' : `faltam ${d} dia${d === 1 ? '' : 's'}`);

  function coletar() {
    const h = hoje(), cs = ativos().filter((c) => c.tipo !== 'pj'), r = { ferias: [], aso: [], exp: [], bh: [] };
    cs.forEach((c) => {
      try { const s = statusFerias(c); if (s.limite && s.saldo > 0) { const d = diffD(h, s.limite); if (d <= 60) r.ferias.push({ c, d, data: iso(s.limite), txt: `${s.saldo} dias a conceder até ${fd(iso(s.limite))}. Depois disso, o pagamento é em dobro (CLT, art. 137).`, v: 'ferias' }); } } catch (e) { self.__eng && __eng(e); }
    });
    try {
      itensVencimento().forEach((i) => {
        if (/^Exame/.test(i.tipo) && i.d <= 30) r.aso.push({ c: i.c, d: i.d, data: i.data, txt: `${i.tipo}. ${i.txt}.`, v: 'sst' });
        if (/Experiência|experiência/.test(i.tipo) && i.d <= 15) r.exp.push({ c: i.c, d: i.d, data: i.data, txt: `${i.tipo}: ${i.txt}.`, v: 'venc' });
      });
    } catch (e) { self.__eng && __eng(e); }
    const lim = limBH();
    cs.forEach((c) => {
      try {
        const sd = extratoBH(c.id, S.data.ponto, S.data.bh, c, S.data.config).saldo;
        const venc = typeof bhVencendo === 'function' ? bhVencendo(c) : [];
        if (venc.length) { const v0 = venc[0], d = diffD(h, pd(v0.vence)); r.bh.push({ c, d, data: v0.vence, txt: `${hm(venc.reduce((a, x) => a + x.min, 0))} a compensar ou pagar até ${fd(v0.vence)}. Saldo hoje: ${hm(sd)}.`, v: 'bh' }); }
        else if (Math.abs(sd) >= lim) r.bh.push({ c, d: 0, alto: true, data: iso(h), txt: `Saldo de ${hm(sd)}, ${sd > 0 ? 'acima' : 'abaixo'} do limite de ${hm(sd > 0 ? lim : -lim)} que você definiu.`, v: 'bh' });
      } catch (e) { self.__eng && __eng(e); }
    });
    Object.values(r).forEach((l) => l.sort((a, b) => a.d - b.d));
    return r;
  }
  const NOMES = { ferias: ['Férias vencendo', 'nos próximos 60 dias'], aso: ['Exame periódico', 'nos próximos 30 dias'], exp: ['Fim da experiência', 'nos próximos 15 dias'], bh: ['Banco de horas', `vencendo ou acima de ${hm(limBH())}`] };
  function lista(k, r) {
    const l = r[k], pode = typeof podeEditar === 'function' && podeEditar();
    modal(NOMES[k][0], l.length ? `<ul class="list">${l.map((i) => `<li><div class="t"><div><b>${esc(i.c.nome)}</b> <span class="pill ${i.d < 0 ? 'bad' : i.alto ? 'warn' : i.d <= 7 ? 'warn' : 'mut'}">${i.alto ? 'Saldo alto' : esc(dias(i.d))}</span></div><div>${esc(i.txt)}</div></div></li>`).join('')}</ul>${k === 'bh' && pode ? `<p class="hint">O limite do alerta de banco de horas é de ${hm(limBH())}. <button class="btn ghost sm" id="al-lim">Mudar o limite</button></p>` : ''}`
      : '<div class="empty"><b>Tudo em dia</b>Nada para este período.</div>', {
      size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="al-go">Abrir ${esc({ ferias: 'Férias', aso: 'Saúde e segurança', exp: 'Vencimentos', bh: 'Banco de horas' }[k])}</button>`,
      onMount: (m) => {
        $('#al-go', m).onclick = () => { closeModal(); go({ ferias: 'ferias', aso: 'sst', exp: 'venc', bh: 'bh' }[k]); };
        const b = $('#al-lim', m); if (b) b.onclick = () => {
          const v = prompt('Avisar quando o saldo do banco de horas passar de quantas horas (para mais ou para menos)?', String(limBH() / 60));
          if (v == null) return; const n = Math.max(1, Math.min(200, parseInt(v) || 10)); S.data.config.bhAlertaH = n; save('config'); audit(`Alertas: limite do banco de horas em ${n}h`); closeModal(); toast(`Limite salvo: ${n} horas.`); go('dash');
        };
      },
    });
  }
  function painel(el) {
    if ($('#al-p', el)) return;
    const r = coletar(), total = Object.values(r).reduce((a, l) => a + l.length, 0);
    const card = (k) => { const l = r[k], venc = l.filter((i) => i.d < 0).length, cls = venc ? 'bad' : l.length ? 'warn' : 'ok';
      return `<button class="al-c al-${cls}" data-al="${k}" type="button"><span class="al-i">${svg(k)}</span><span class="al-t"><b>${l.length}</b><span>${esc(NOMES[k][0])}</span><small>${venc ? `${venc} vencido${venc > 1 ? 's' : ''}` : l.length ? esc(NOMES[k][1]) : 'Tudo em dia'}</small></span></button>`; };
    const h = `<section class="panel" id="al-p"><div class="row" style="align-items:center;margin-bottom:10px"><h2 style="margin:0">Alertas trabalhistas</h2><span class="sp"></span><span class="hint">${total ? `${total} ${total > 1 ? 'itens pedem' : 'item pede'} atenção` : 'Nada vencendo'}</span></div>
<div class="al-g">${['ferias', 'aso', 'exp', 'bh'].map(card).join('')}</div></section>`;
    const k = $('.kpis', el);
    if (k) k.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('afterbegin', h);
    $$('[data-al]', el).forEach((b) => { b.onclick = () => lista(b.dataset.al, coletar()); });
  }
  const st = document.createElement('style');
  st.textContent = `.al-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}@media(max-width:900px){.al-g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.al-c{flex-direction:column;gap:8px;padding:12px}.al-g{gap:10px}}
.al-c{display:flex;gap:12px;align-items:flex-start;text-align:left;border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--card);cursor:pointer;font:inherit;color:var(--txt);border-left-width:4px}
.al-c:hover{box-shadow:0 4px 14px rgba(20,40,90,.08)}.al-c .al-i{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.al-c .al-t{display:flex;flex-direction:column;gap:2px}.al-c b{font-size:24px;line-height:1.1}.al-c small{color:var(--mut);font-size:12.5px}
.al-ok{border-left-color:var(--ok,#1E9E62)}.al-ok .al-i{background:rgba(30,158,98,.1);color:var(--ok,#1E9E62)}
.al-warn{border-left-color:var(--warn,#C98A00)}.al-warn .al-i{background:rgba(201,138,0,.12);color:var(--warn,#C98A00)}
.al-bad{border-left-color:var(--bad,#C62D46)}.al-bad .al-i{background:rgba(198,45,70,.1);color:var(--bad,#C62D46)}.al-bad small{color:var(--bad,#C62D46);font-weight:600}`;
  document.head.appendChild(st);
  const orig = vDash;
  vDash = function (el) { const r = orig.apply(this, arguments); try { if (!S.user || S.user.role !== 'ponto') painel(el); } catch (e) { self.__eng && __eng(e); } return r; };
  window.nxAlertasTrab = { coletar };
})();
