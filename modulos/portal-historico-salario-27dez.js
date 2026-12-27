/* NEXUM · Portal do Colaborador: Meu histórico de salário (27/12/2026, pedido da Wevellen, item 13).
   Aba "Histórico de salário" em Pagamentos e você (a tela "Sua trajetória" existia, mas estava fora do menu).
   - No alto: o último aumento (data, há quanto tempo, de quanto para quanto, o percentual e o motivo).
     Responde ao "quando foi meu último aumento?" sem perguntar ao RH.
   - Linha do tempo com reajustes, promoções e mudanças de cargo, com a data e o motivo que o RH registrou.
     Mudança de cargo e de salário no mesmo dia aparece como uma linha só (promoção quando o salário subiu).
     Sem motivo registrado, mostra só a data e os valores: não inventa motivo.
   - Filtro: tudo, só salário ou só cargo. Termina na admissão, com o cargo e o salário de entrada quando o histórico tem.
   Só lê o cadastro do próprio funcionário (o mesmo que o Portal já lê). Não mexe em ponto, biometria, holerite nem regras.
   Voltar: tirar a linha <script src="modulos/portal-historico-salario-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__phs27) return;
  if (typeof go !== 'function' || typeof PNAV === 'undefined' || typeof P === 'undefined') return;
  window.__phs27 = 1;
  const ID = 'carreira', NOME = 'Histórico de salário';
  const E = (s) => esc(s);
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    sobe: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', cargo: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', porta: '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M10 17l5-5-5-5M15 12H3"/>',
    ajuste: '<path d="M4 12h16M12 4v16"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'
  };
  try { if (typeof ICO === 'object' && ICO && !ICO[ID]) ICO[ID] = IC.sobe; } catch (e) { /* ok */ }
  // entra no menu (a aba fica em Pagamentos e você; ver portal-menu-areas-21dez.js)
  try {
    const poe = (l) => { if (!Array.isArray(l) || l.some((x) => x[0] === ID)) return; const i = l.findIndex((x) => x[0] === 'perfil'); l.splice(i >= 0 ? i : l.length, 0, [ID, NOME]); };
    if (typeof PNAV_TODOS !== 'undefined') poe(PNAV_TODOS);
    poe(PNAV);
  } catch (e) { /* ok */ }

  if (!document.getElementById('phs27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="phs27-css">
    .phs27-top{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:12px}
    .phs27-ult{background:linear-gradient(135deg,#0B1E4A,#1A47B8);color:#fff;border-radius:16px;padding:16px 18px}
    .phs27-ult span{display:block;font-size:12.5px;opacity:.85}.phs27-ult b{display:block;font-size:20px;margin:4px 0 2px;letter-spacing:-.01em}
    .phs27-ult p{margin:6px 0 0;font-size:13px;opacity:.92;line-height:1.45}
    .phs27-k{border:1px solid var(--line,#E4E7EC);border-radius:16px;padding:14px 16px;background:var(--card,#fff)}
    .phs27-k span{display:block;font-size:12.5px;color:var(--mut,#6B7280)}.phs27-k b{display:block;font-size:17px;margin-top:4px}
    .phs27-f{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.phs27-f button{border:1px solid var(--line,#E4E7EC);background:#fff;border-radius:999px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer;color:#344054}
    .phs27-f button.on{background:#0B1E4A;border-color:#0B1E4A;color:#fff}
    .phs27-tl{list-style:none;margin:0;padding:0 0 0 6px;position:relative}
    .phs27-tl:before{content:"";position:absolute;left:21px;top:8px;bottom:8px;width:2px;background:#E4EAF5}
    .phs27-tl li{display:flex;gap:14px;align-items:flex-start;padding:8px 0;position:relative}
    .phs27-i{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;flex:none;background:#EEF3FB;color:#1A47B8;position:relative;z-index:1}
    .phs27-i.up{background:#E7F6EE;color:#13734A}.phs27-i.pro{background:#FFF4E0;color:#9A5B00}.phs27-i.adm{background:#0B1E4A;color:#fff}
    .phs27-tl .t{flex:1;min-width:0}.phs27-tl .t b{font-size:14.5px}.phs27-tl .t .d{font-size:12.5px;color:var(--mut,#6B7280)}
    .phs27-tl .t .v{font-size:14px;margin-top:3px}.phs27-tl .t .m{font-size:13px;color:#344054;margin-top:3px}
    .phs27-p{display:inline-block;font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:#E7F6EE;color:#13734A;margin-left:6px}
    .phs27-p.neg{background:#FDECEC;color:#B42318}
    @media(max-width:760px){.phs27-top{grid-template-columns:1fr 1fr}.phs27-ult{grid-column:1/-1}}
  </style>`);

  const hojeD = () => (typeof hoje === 'function' ? hoje() : new Date());
  function tempo(dIso) {
    const d = pd(dIso), h = hojeD(); if (!d) return '';
    let m = (h.getFullYear() - d.getFullYear()) * 12 + h.getMonth() - d.getMonth() - (h.getDate() < d.getDate() ? 1 : 0);
    if (m < 0) return 'a partir de ' + fd(dIso);
    if (m === 0) { const dd = Math.max(0, Math.round((h - d) / 864e5)); return dd === 0 ? 'hoje' : dd === 1 ? 'há 1 dia' : `há ${dd} dias`; }
    const a = Math.floor(m / 12); m %= 12;
    return 'há ' + [a ? `${a} ano${a > 1 ? 's' : ''}` : '', m ? `${m} ${m === 1 ? 'mês' : 'meses'}` : ''].filter(Boolean).join(' e ');
  }
  const pct = (de, para) => (N(de) > 0 ? (N(para) / N(de) - 1) * 100 : null);
  const pctTxt = (p) => (p == null ? '' : `<span class="phs27-p ${p < 0 ? 'neg' : ''}">${p > 0 ? '+' : ''}${p.toFixed(1).replace('.', ',')}%</span>`);

  // junta o histórico do cadastro em eventos (salário e cargo no mesmo dia = um evento)
  function eventos(c) {
    const h = (c.historico || []).filter((x) => x && (x.tipo === 'salario' || x.tipo === 'cargo') && x.data)
      .slice().sort((a, b) => String(a.data).localeCompare(String(b.data)) || String(a.em || '').localeCompare(String(b.em || '')));
    const porDia = {};
    h.forEach((x) => { const d = String(x.data).slice(0, 10); (porDia[d] = porDia[d] || { data: d, sal: null, cargo: null, motivos: [] }); const g = porDia[d];
      if (x.tipo === 'salario') { if (!g.sal) g.sal = { de: x.de, para: x.para }; else g.sal.para = x.para; } else if (!g.cargo) g.cargo = { de: x.de, para: x.para }; else g.cargo.para = x.para;
      const m = String(x.motivo || '').trim(); if (m && !g.motivos.includes(m)) g.motivos.push(m); });
    return Object.values(porDia).map((g) => {
      const p = g.sal ? pct(g.sal.de, g.sal.para) : null, subiu = g.sal && N(g.sal.para) > N(g.sal.de);
      const corr = g.motivos.some((m) => /corre[cç][aã]o/i.test(m));
      let tipo = 'cargo', tit = 'Mudança de cargo';
      if (g.sal && g.cargo) { tipo = subiu ? 'pro' : 'cargo'; tit = subiu ? 'Promoção' : 'Mudança de cargo e salário'; }
      else if (g.sal) { tipo = subiu && !corr ? 'up' : 'aj'; tit = corr ? 'Correção do salário no cadastro' : subiu ? (g.motivos.some((m) => /conven|diss[ií]dio|piso/i.test(m)) ? 'Reajuste da convenção coletiva' : 'Aumento de salário') : 'Alteração de salário'; }
      return { ...g, tipo, tit, pct: p, aumento: !!(subiu && !corr) };
    }).sort((a, b) => b.data.localeCompare(a.data));
  }

  function tela(a) {
    const c = P.c || {}; const ev = eventos(c);
    const ult = ev.find((x) => x.aumento);
    const salHist = (c.historico || []).filter((x) => x && x.tipo === 'salario' && x.data).sort((x, y) => String(x.data).localeCompare(String(y.data)));
    const cargoHist = (c.historico || []).filter((x) => x && x.tipo === 'cargo' && x.data).sort((x, y) => String(x.data).localeCompare(String(y.data)));
    const salIni = salHist.length ? N(salHist[0].de) : N(c.salario), cargoIni = cargoHist.length ? cargoHist[0].de : c.cargo;
    const nAum = ev.filter((x) => x.aumento).length;
    const f = P._phs27f || 'tudo';
    const vis = ev.filter((x) => f === 'tudo' || (f === 'sal' && x.sal) || (f === 'cargo' && x.cargo));
    const linha = (x) => {
      const ic = x.tipo === 'pro' ? IC.estrela : x.tipo === 'up' ? IC.sobe : x.tipo === 'cargo' ? IC.cargo : IC.ajuste;
      const v = [x.sal ? `${brl(N(x.sal.de))} para <b>${brl(N(x.sal.para))}</b>${pctTxt(x.pct)}` : '', x.cargo ? `${E(x.cargo.de || '—')} para <b>${E(x.cargo.para || '—')}</b>` : ''].filter(Boolean).join('<br>');
      return `<li><div class="phs27-i ${x.tipo === 'pro' ? 'pro' : x.tipo === 'up' ? 'up' : ''}">${svg(ic)}</div><div class="t"><b>${E(x.tit)}</b><div class="d">${fd(x.data)} · ${tempo(x.data)}</div><div class="v">${v}</div>${x.motivos.length ? `<div class="m">Motivo: ${E(x.motivos.join('; '))}</div>` : ''}</div></li>`;
    };
    a.innerHTML = `<section class="panel"><div class="phs27-top">
        <div class="phs27-ult"><span>Seu último aumento</span>${ult ? `<b>${fd(ult.data)}</b><p>${tempo(ult.data)}, de ${brl(N(ult.sal.de))} para ${brl(N(ult.sal.para))}${ult.pct != null ? ` (${ult.pct > 0 ? '+' : ''}${ult.pct.toFixed(1).replace('.', ',')}%)` : ''}.${ult.motivos.length ? ` Motivo: ${E(ult.motivos.join('; '))}.` : ''}</p>` : `<b>Nenhum ainda</b><p>Não há aumento registrado desde a sua admissão${c.admissao ? ` em ${fd(c.admissao)}` : ''}.</p>`}</div>
        <div class="phs27-k"><span>Salário atual</span><b>${brl(N(c.salario))}</b><span style="margin-top:6px">${E(c.cargo || '—')}</span></div>
        <div class="phs27-k"><span>Desde a admissão</span><b>${nAum} aumento${nAum === 1 ? '' : 's'}</b><span style="margin-top:6px">${salIni && N(c.salario) > salIni ? `+${((N(c.salario) / salIni - 1) * 100).toFixed(1).replace('.', ',')}% no total` : c.admissao ? 'Admitido em ' + fd(c.admissao) : ''}</span></div>
      </div></section>
      <section class="panel"><div class="panel-head"><h2>Linha do tempo</h2></div>
        <div class="phs27-f">${[['tudo', 'Tudo'], ['sal', 'Salário'], ['cargo', 'Cargo']].map(([k, n]) => `<button data-phf="${k}" class="${f === k ? 'on' : ''}">${n}</button>`).join('')}</div>
        <ul class="phs27-tl">${vis.map(linha).join('')}${f !== 'sal' || salIni ? `<li><div class="phs27-i adm">${svg(IC.porta)}</div><div class="t"><b>Admissão</b><div class="d">${c.admissao ? `${fd(c.admissao)} · ${tempo(c.admissao)}` : 'Data não informada'}</div><div class="v">${E(cargoIni || '—')}${salIni ? ` · ${brl(salIni)}` : ''}</div></div></li>` : ''}</ul>
        ${!ev.length ? '<p class="hint" style="margin:8px 0 0">Ainda não há reajustes nem mudanças de cargo registrados pelo RH.</p>' : ''}
        <p class="hint" style="margin:10px 0 0">Mostra o que o RH registrou no seu cadastro. Se algo estiver diferente do que você recebeu, fale com o RH pelo chat.</p></section>`;
    a.querySelectorAll('[data-phf]').forEach((b) => b.onclick = () => { P._phs27f = b.dataset.phf; tela(a); });
  }
  vCarreira = tela; // eslint-disable-line no-global-assign
  window.nxPortalHistSal27 = { eventos, tela };
})();
