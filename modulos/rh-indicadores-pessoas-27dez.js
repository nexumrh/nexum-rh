/* NEXUM RH - Indicadores de pessoas por loja, mês a mês (27/12/2026)
   Tela nova em Ferramentas > Indicadores de pessoas (admin e RH):
   - Rotatividade (turnover), absenteísmo (faltas e atestados) e custo da folha, por loja e mês a mês.
   - Alerta quando um indicador do mês sobe acima da média dos 3 meses anteriores (limites ajustáveis,
     gravados em config.indicAlertas; sem regra nova no Firestore).
   - Faixa de alerta no Dashboard (só quando há alerta) e no Painel do dono, com botão para a tela.
   Usa os dados que o RH já tem: admissão e desligamento do cadastro, ponto, férias, ocorrências e folhas geradas.
   Fórmulas iguais às das telas que já existiam: turnover como no Resumo do mês, absenteísmo como na tela
   Absenteísmo, custo como nos gráficos do Painel do dono (bruto + FGTS, + 27,8% no regime normal).
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof VIEWS65 === 'undefined' || typeof folhaItem !== 'function' || typeof ESC_DIA !== 'function' || typeof emFolga !== 'function') return;
  const ID = 'indic', TITULO = 'Indicadores de pessoas';
  const PAD = { absPp: 1, turnPp: 5, custoPct: 10 };
  const EXCLUI = ['Férias', 'afast_inss', 'lic_maternidade', 'lic_paternidade', 'lic_casamento', 'lic_luto'].map((k) => (typeof TIPOS_OCORR !== 'undefined' && TIPOS_OCORR[k]) || k);
  const FALTA_TIPOS = [(typeof TIPOS_OCORR !== 'undefined' && TIPOS_OCORR.suspensao) || 'Suspensão'];
  const pct = (v, c = 1) => (v == null ? '—' : v.toFixed(c).replace('.', ',') + '%');
  const pp = (v) => (Math.abs(v) < 0.05 ? '0 p.p.' : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',') + ' p.p.');
  const brl0 = (v) => (v == null ? '—' : (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }));
  const kk = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' mi' : v >= 1e4 ? Math.round(v / 1e3) + ' mil' : v >= 1e3 ? (v / 1e3).toFixed(1).replace('.', ',') + ' mil' : String(Math.round(v)));
  const mesCurto = (c) => { const [y, m] = c.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') + '/' + String(y).slice(2); };
  const compDe = (d) => iso(d).slice(0, 7);
  const somaM = (c, n) => compDe(addM(pd(c + '-01'), n));
  const cfg = () => S.data.config || {};
  const lim = () => ({ ...PAD, ...(cfg().indicAlertas || {}) });
  const encargo = () => ((cfg().empresa || {}).regime || cfg().regime || cfg().regimeTrib) === 'normal' ? 0.278 : 0;
  const lojas = () => (cfg().lojas || []).filter((l) => l && l.id);
  const nomeLoja = (id) => (id === '*' ? 'Toda a empresa' : id === '' ? 'Sem loja definida' : (lojas().find((l) => l.id === id) || {}).nome || 'Loja');
  const lojaDe = (c) => (lojas().some((l) => l.id === c.loja) ? c.loja : '');
  const pode = () => !!(S.user && ['admin', 'rh'].includes(S.user.role));
  const ico = (p, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    graf: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    sobe: '<path d="M7 17L17 7"/><path d="M9 7h8v8"/>',
    desce: '<path d="M7 7l10 10"/><path d="M17 9v8H9"/>',
    igual: '<path d="M5 12h14"/>',
    alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    eng: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    baixar: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    imp: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  };

  // ---------- contas ----------
  function indicePonto() {
    const m = new Map();
    (S.data.ponto || []).forEach((r) => { if (r && r.colabId && r.data && r.marc && r.marc.length) m.set(r.colabId + '|' + r.data, r.marc.length); });
    return m;
  }
  const elegiveis = () => (S.data.colab || []).filter((c) => c && c.tipo !== 'pj' && c.status !== 'admissao' && c.admissao && !(c.status === 'desligado' && !c.desligamento));
  const ativoEm = (c, d) => c.admissao <= d && (!c.desligamento || c.desligamento > d);
  const vazio = () => ({ ini: 0, fim: 0, adm: 0, desl: 0, prev: 0, faltas: 0, just: 0, comPonto: 0, custo: null, est: false, cn: 0 });

  // pessoas e faltas de um mês, por loja ('*' = empresa toda)
  function pessoasMes(comp, idx, inicio) {
    const [y, m] = comp.split('-').map(Number), ult = new Date(y, m, 0).getDate(), d1 = comp + '-01', dN = comp + '-' + String(ult).padStart(2, '0');
    const h = hoje(), r = {};
    const acc = (id) => r[id] || (r[id] = vazio());
    elegiveis().forEach((c) => {
      if (c.admissao > dN || (c.desligamento && c.desligamento < d1)) return;
      const ls = [lojaDe(c), '*'];
      const ini = ativoEm(c, d1) ? 1 : 0, fim = ativoEm(c, dN) ? 1 : 0, adm = c.admissao.startsWith(comp) ? 1 : 0, desl = (c.desligamento || '').startsWith(comp) ? 1 : 0;
      let prev = 0, faltas = 0, just = 0, bat = 0, folga = 0;
      for (let dia = 1; dia <= ult; dia++) {
        const s = new Date(y, m - 1, dia), p = iso(s);
        if (s >= h || p < inicio || c.admissao > p || (c.desligamento && p > c.desligamento)) continue;
        let prevista = false; try { prevista = !!ESC_DIA(s, c); } catch (e) { prevista = false; }
        if (!prevista) continue;
        if (idx.get(c.id + '|' + p)) { prev++; bat++; continue; }
        const f = emFolga(c, p);
        if (f && EXCLUI.includes(f)) continue;
        prev++;
        if (f && !FALTA_TIPOS.includes(f)) { just++; folga++; } else { faltas++; if (f) folga++; }
      }
      const usaPonto = bat > 0 || folga > 0; // como no ponto do mês: quem não tem nenhuma batida no mês não entra
      ls.forEach((id) => {
        const x = acc(id); x.ini += ini; x.fim += fim; x.adm += adm; x.desl += desl;
        if (usaPonto) { x.prev += prev; x.faltas += faltas; x.just += just; x.comPonto++; }
      });
    });
    return r;
  }
  function custoMes(comp, r) {
    const enc = encargo(), f = (S.data.folhas || []).find((x) => x && !x.tipo && x.comp === comp);
    if (f && f.itens && f.itens.length) {
      f.itens.forEach((i) => {
        let v = 0; try { const q = folhaItem(i); v = q.bruto + q.fgts + q.bruto * enc; } catch (e) { return; }
        const c = typeof colabById === 'function' ? colabById(i.colabId) : null;
        [c ? lojaDe(c) : '', '*'].forEach((id) => { const x = r[id] || (r[id] = vazio()); x.custo = r2((x.custo || 0) + v); x.cn++; });
      });
      return;
    }
    if (comp === compDe(hoje())) {
      elegiveis().filter((c) => ativoEm(c, iso(hoje()))).forEach((c) => {
        [lojaDe(c), '*'].forEach((id) => { const x = r[id] || (r[id] = vazio()); x.custo = r2((x.custo || 0) + num(c.salario) * (1.08 + enc)); x.est = true; x.cn++; });
      });
    }
  }
  function derivar(x) {
    if (!x) return null;
    const media = (x.ini + x.fim) / 2 || (x.adm ? x.adm / 2 : 0);
    return {
      ...x, media,
      turn: media ? ((x.adm + x.desl) / 2) / media * 100 : null,
      saida: media ? x.desl / media * 100 : null,
      abs: x.prev ? (x.faltas + x.just) / x.prev * 100 : null,
      cpf: x.custo != null && x.cn ? x.custo / x.cn : null,
    };
  }
  // série completa: { comps, por: {comp: {loja: dados}} }
  let memo = null;
  function serie(ref, n) {
    const chave = [ref, n, (S.data.colab || []).length, (S.data.ponto || []).length, (S.data.folhas || []).length, (S.data.ocorr || []).length, (S.data.ferias || []).length, JSON.stringify((S.data.folhas || []).map((f) => [f.comp, f.fechada, (f.itens || []).length])), JSON.stringify(cfg().lojas || []), iso(hoje())].join('#');
    if (memo && memo.chave === chave) return memo.v;
    const idx = indicePonto(), inicio = typeof inicioControle === 'function' ? inicioControle() : '0000-00-00';
    const comps = Array.from({ length: n + 3 }, (_, i) => somaM(ref, i - (n + 2))), por = {};
    comps.forEach((c) => {
      const r = pessoasMes(c, idx, inicio);
      custoMes(c, r);
      const o = {}; Object.keys(r).forEach((k) => { o[k] = derivar(r[k]); }); por[c] = o;
    });
    const v = { comps: comps.slice(3), base: comps, por, ref, n };
    memo = { chave, v };
    return v;
  }
  const media3 = (s, comp, loja, k) => {
    const vs = [1, 2, 3].map((i) => { const x = (s.por[somaM(comp, -i)] || {})[loja]; return x && x[k] != null && !(k === 'custo' && x.est) ? x[k] : null; }).filter((v) => v != null);
    return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
  };
  // alertas do mês de referência
  function alertas(s, todos) {
    const L = lim(), out = [], comp = s.ref, ids = ['*', ...lojas().map((l) => l.id), ''];
    ids.forEach((id) => {
      const x = (s.por[comp] || {})[id]; if (!x) return;
      const a = media3(s, comp, id, 'abs');
      if (x.abs != null && a != null && x.abs - a >= L.absPp && x.abs >= 2) out.push({ id, k: 'abs', v: x.abs, base: a, txt: `absenteísmo subiu para ${pct(x.abs)} (média dos 3 meses antes: ${pct(a)}). Foram ${x.faltas} falta${x.faltas === 1 ? '' : 's'} sem justificativa e ${x.just} dia${x.just === 1 ? '' : 's'} de atestado ou abono.` });
      const t = media3(s, comp, id, 'turn');
      if (x.turn != null && t != null && x.desl > 0 && x.turn - t >= L.turnPp) out.push({ id, k: 'turn', v: x.turn, base: t, txt: `rotatividade subiu para ${pct(x.turn)} (média dos 3 meses antes: ${pct(t)}), com ${x.desl} desligamento${x.desl === 1 ? '' : 's'} e ${x.adm} admiss${x.adm === 1 ? 'ão' : 'ões'}.` });
      const c = media3(s, comp, id, 'custo');
      if (x.custo != null && !x.est && c && (x.custo - c) / c * 100 >= L.custoPct) out.push({ id, k: 'custo', v: x.custo, base: c, txt: `custo da folha subiu ${Math.round((x.custo - c) / c * 100)}% (de ${brl0(c)} na média dos 3 meses antes para ${brl0(x.custo)}), com ${x.cn} pessoa${x.cn === 1 ? '' : 's'} na folha.` });
    });
    // a empresa toda só aparece quando há uma loja só ou quando nenhuma loja sozinha explica
    const lojasComAlerta = new Set(out.filter((a) => a.id !== '*').map((a) => a.k));
    return todos ? out : out.filter((a) => a.id !== '*' || !lojasComAlerta.has(a.k) || lojas().length <= 1);
  }
  const refPadrao = () => somaM(compDe(hoje()), -1);
  const NOME_K = { abs: 'Absenteísmo', turn: 'Rotatividade', custo: 'Custo da folha' };

  // ---------- gráfico de linha (uma série) ----------
  let gid = 0;
  function linha(pts, fmt, W, rotulo) {
    const vals = pts.map((p) => p.v).filter((v) => v != null), max0 = Math.max(0, ...vals);
    if (!vals.length) return '<div class="ix-vz">Sem dados neste período</div>';
    const passo = (() => { const r = max0 / 3 || 1, e = Math.pow(10, Math.floor(Math.log10(r))), f = r / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; })(), max = passo * 3 || 1;
    const H = 190, pl = 14 + Math.max(...[0, 1, 2, 3].map((g) => String(fmt(g * passo, true)).length)) * 6.6, pr = 18, pt = 22, pb = 30, w = W - pl - pr, h = H - pt - pb;
    const X = (i) => pl + (pts.length === 1 ? w / 2 : (w * i) / (pts.length - 1)), Y = (v) => pt + h - (h * v) / max;
    let d = '', abre = false; pts.forEach((p, i) => { if (p.v == null) { abre = false; return; } d += (abre ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1) + ' '; abre = true; });
    const ult = pts.map((p, i) => [p, i]).filter(([p]) => p.v != null).pop(), id = 'ix' + ++gid;
    const colw = pts.length > 1 ? w / (pts.length - 1) : w;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(rotulo)} mês a mês" class="ix-svg" id="${id}">
${[0, 1, 2, 3].map((g) => `<line x1="${pl}" x2="${W - pr}" y1="${Y(g * passo)}" y2="${Y(g * passo)}" stroke="currentColor" stroke-opacity="${g ? '.08' : '.22'}"/><text x="${pl - 8}" y="${Y(g * passo) + 4}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity=".55">${esc(fmt(g * passo, true))}</text>`).join('')}
${pts.map((p, i) => (pts.length <= 8 || i % 2 === (pts.length - 1) % 2) ? `<text x="${X(i)}" y="${H - 9}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".6">${esc(p.r)}</text>` : '').join('')}
<path d="${d}" fill="none" stroke="var(--pri,#2E6BE6)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
${pts.map((p, i) => p.v == null ? '' : `<circle cx="${X(i)}" cy="${Y(p.v)}" r="${p.al ? 5 : 4}" fill="${p.est ? 'var(--card,#fff)' : p.al ? 'var(--bad,#C62D46)' : 'var(--pri,#2E6BE6)'}" stroke="${p.al ? 'var(--bad,#C62D46)' : 'var(--pri,#2E6BE6)'}" stroke-width="2"${p.est ? ' stroke-dasharray="2 2"' : ''}/>`).join('')}
${ult ? `<text x="${Math.min(X(ult[1]), W - pr)}" y="${Y(ult[0].v) - 10}" text-anchor="${ult[1] === pts.length - 1 ? 'end' : 'middle'}" font-size="12" font-weight="700" fill="currentColor">${esc(fmt(ult[0].v))}</text>` : ''}
<line class="ix-cross" x1="0" x2="0" y1="${pt}" y2="${pt + h}" stroke="currentColor" stroke-opacity=".25" style="display:none"/>
${pts.map((p, i) => `<rect class="ix-hit" x="${X(i) - colw / 2}" y="${pt}" width="${colw}" height="${h + pb}" fill="transparent" data-x="${X(i)}" data-t="${esc(p.r + ': ' + (p.v == null ? 'sem dados' : fmt(p.v)) + (p.est ? ' (estimativa)' : '') + (p.al ? ' · subiu acima do limite' : '') + (p.extra ? ' · ' + p.extra : ''))}"/>`).join('')}
</svg>`;
  }
  function ligarDicas(box) {
    let tip = $('.ix-tip', box); if (!tip) { tip = document.createElement('div'); tip.className = 'ix-tip'; tip.setAttribute('role', 'status'); box.appendChild(tip); }
    $$('.ix-svg', box).forEach((svg) => {
      const cross = $('.ix-cross', svg);
      $$('.ix-hit', svg).forEach((r) => {
        r.addEventListener('mouseenter', () => { tip.textContent = r.dataset.t; tip.style.display = 'block'; cross.setAttribute('x1', r.dataset.x); cross.setAttribute('x2', r.dataset.x); cross.style.display = ''; });
        r.addEventListener('mousemove', (ev) => { const b = box.getBoundingClientRect(); let x = ev.clientX - b.left + 14; if (x + tip.offsetWidth > b.width) x = ev.clientX - b.left - tip.offsetWidth - 14; tip.style.left = Math.max(0, x) + 'px'; tip.style.top = (ev.clientY - b.top - 10) + 'px'; });
        r.addEventListener('mouseleave', () => { tip.style.display = 'none'; cross.style.display = 'none'; });
      });
    });
  }

  // ---------- tela ----------
  function tile(k, x, ant, al, refParcial) {
    const fmt = k === 'custo' ? brl0 : (v) => pct(v);
    const v = x ? x[k] : null, a = ant ? ant[k] : null;
    let delta = '';
    if (v != null && a != null) {
      const dif = k === 'custo' ? (a ? (v - a) / a * 100 : 0) : v - a, sobe = dif > (k === 'custo' ? 0.5 : 0.05), desce = dif < (k === 'custo' ? -0.5 : -0.05);
      delta = `<span class="ix-d ${sobe ? 'ix-up' : desce ? 'ix-dn' : ''}">${ico(sobe ? I.sobe : desce ? I.desce : I.igual, 14)}${k === 'custo' ? (Math.abs(dif) < 0.5 ? 'igual' : (dif > 0 ? '+' : '−') + Math.abs(Math.round(dif)) + '%') : pp(dif)} sobre o mês anterior</span>`;
    }
    const sub = { abs: x && x.prev ? `${x.faltas} falta${x.faltas === 1 ? '' : 's'} e ${x.just} dia${x.just === 1 ? '' : 's'} de atestado em ${x.prev} dias previstos` : 'Sem ponto neste mês', turn: x ? `${x.adm} admiss${x.adm === 1 ? 'ão' : 'ões'} e ${x.desl} desligamento${x.desl === 1 ? '' : 's'} · média de ${String(Math.round(x.media * 10) / 10).replace('.', ',')} pessoas` : 'Sem funcionários', custo: x && x.custo != null ? `${x.est ? 'Estimativa (salários + FGTS)' : 'Folha gerada'} · ${brl0(x.cpf)} por pessoa` : 'Sem folha gerada neste mês' }[k];
    return `<div class="ix-k${al ? ' ix-kal' : ''}"><div class="ix-kh"><span>${NOME_K[k]}</span>${al ? `<span class="pill bad">Subiu</span>` : ''}</div><b>${v == null ? '—' : fmt(v)}${refParcial && v != null && k !== 'custo' ? '<small> até ontem</small>' : ''}</b>${delta}<small class="ix-ks">${esc(sub)}</small></div>`;
  }
  function linhaTabela(rot, x, als, forte) {
    const t = (k) => (als || []).some((a) => a.k === k) ? ` <span class="ix-ai" title="Subiu acima do limite">${ico(I.alerta, 13)}</span>` : '';
    if (!x) return `<tr><td>${forte ? '<b>' + esc(rot) + '</b>' : esc(rot)}</td><td class="n" colspan="9"><span class="hint">sem dados</span></td></tr>`;
    return `<tr${forte ? ' class="ix-tot"' : ''}><td>${forte ? '<b>' + esc(rot) + '</b>' : esc(rot)}</td><td class="n">${String(Math.round(x.media * 10) / 10).replace('.', ',')}</td><td class="n">${x.adm}</td><td class="n">${x.desl}</td><td class="n">${pct(x.turn)}${t('turn')}</td><td class="n">${x.prev ? x.faltas : '—'}</td><td class="n">${x.prev ? x.just : '—'}</td><td class="n">${pct(x.abs)}${t('abs')}</td><td class="n">${x.custo == null ? '—' : brl0(x.custo) + (x.est ? '<span class="hint"> est.</span>' : '')}${t('custo')}</td><td class="n">${brl0(x.cpf)}</td></tr>`;
  }
  const CAB = '<thead><tr><th>{0}</th><th class="n">Pessoas (média)</th><th class="n">Admissões</th><th class="n">Desligamentos</th><th class="n">Rotatividade</th><th class="n">Faltas</th><th class="n">Dias de atestado</th><th class="n">Absenteísmo</th><th class="n">Custo da folha</th><th class="n">Custo por pessoa</th></tr></thead>';

  function render(el) {
    if (!pode()) { el.innerHTML = '<div class="panel empty"><b>Sem acesso</b>Esta tela é do administrador e do RH.</div>'; return; }
    const st = S.ix || (S.ix = { loja: '*', ref: refPadrao(), n: 12 });
    if (st.loja !== '*' && st.loja !== '' && !lojas().some((l) => l.id === st.loja)) st.loja = '*';
    const s = serie(st.ref, st.n), als = alertas(s), alsL = alertas(s, true).filter((a) => a.id === st.loja);
    const x = (s.por[st.ref] || {})[st.loja] || null, ant = (s.por[somaM(st.ref, -1)] || {})[st.loja] || null;
    const parcial = st.ref === compDe(hoje()), temSemLoja = s.comps.some((c) => (s.por[c] || {})['']);
    const LW = Math.max(300, Math.min(620, (el.clientWidth || 900) > 1000 ? Math.floor(((el.clientWidth || 900) - 40) / 3) - 30 : (el.clientWidth || 640) - 40));
    const pts = (k) => s.comps.map((c) => { const y = (s.por[c] || {})[st.loja]; return { r: mesCurto(c), v: y ? y[k] : null, est: !!(y && k === 'custo' && y.est), al: c === st.ref && alsL.some((a) => a.k === k), extra: y ? (k === 'turn' ? `${y.adm} adm., ${y.desl} desl.` : k === 'abs' && y.prev ? `${y.faltas} faltas, ${y.just} atestados` : k === 'custo' && y.cn ? `${y.cn} na folha` : '') : '' }; });
    const L = lim(), idsTab = [...lojas().map((l) => l.id), ...(temSemLoja ? [''] : [])];
    el.innerHTML = `<div class="ix">
<div class="ix-bar">
  <label class="ix-f"><span>Loja</span><select class="inp" id="ix-l">${opts([['*', 'Toda a empresa'], ...lojas().map((l) => [l.id, l.nome]), ...(temSemLoja ? [['', 'Sem loja definida']] : [])], st.loja)}</select></label>
  <label class="ix-f"><span>Mês de referência</span><input class="inp" type="month" id="ix-r" value="${st.ref}" max="${compDe(hoje())}"></label>
  <label class="ix-f"><span>Período</span><select class="inp" id="ix-n">${opts([[6, '6 meses'], [12, '12 meses'], [24, '24 meses']], st.n)}</select></label>
  <span class="sp"></span>
  <button class="btn sec sm" id="ix-cfg" type="button">${ico(I.eng, 15)} Limites dos alertas</button>
  <button class="btn sec sm" id="ix-csv" type="button">${ico(I.baixar, 15)} Planilha</button>
  <button class="btn sec sm" id="ix-imp" type="button">${ico(I.imp, 15)} Imprimir</button>
</div>
<section class="panel ix-al ${als.length ? 'ix-al-bad' : 'ix-al-ok'}"><div class="ix-alh">${ico(als.length ? I.alerta : I.ok, 20)}<h2>${als.length ? `${als.length} indicador${als.length > 1 ? 'es subiram' : ' subiu'} em ${esc(mesNome(st.ref))}` : `Nenhum indicador subiu acima do limite em ${esc(mesNome(st.ref))}`}</h2></div>
${als.length ? `<ul class="ix-all">${als.map((a) => `<li><button type="button" class="ix-ab" data-ixl="${esc(a.id)}"><b>${esc(nomeLoja(a.id))}</b>: ${esc(a.txt)}</button></li>`).join('')}</ul>` : ''}
<p class="hint" style="margin:8px 0 0">O alerta compara o mês com a média dos 3 meses anteriores: absenteísmo ${String(L.absPp).replace('.', ',')} ponto percentual ou mais acima (e pelo menos 2%), rotatividade ${String(L.turnPp).replace('.', ',')} pontos ou mais acima (com algum desligamento), custo da folha ${L.custoPct}% ou mais acima.${parcial ? ' O mês atual ainda não fechou: os números vão até ontem.' : ''}</p></section>
<div class="ix-ks3">${['turn', 'abs', 'custo'].map((k) => tile(k, x, ant, alsL.some((a) => a.k === k), parcial)).join('')}</div>
<div class="ix-gr" id="ix-gr">
  <section class="panel ix-g"><h3>Rotatividade</h3><p class="hint">Média de admissões e desligamentos ÷ média de pessoas no mês</p>${linha(pts('turn'), (v, ax) => pct(v, ax ? 0 : 1), LW, 'Rotatividade')}</section>
  <section class="panel ix-g"><h3>Absenteísmo</h3><p class="hint">Faltas e atestados ÷ dias previstos na escala</p>${linha(pts('abs'), (v, ax) => pct(v, ax ? 0 : 1), LW, 'Absenteísmo')}</section>
  <section class="panel ix-g"><h3>Custo da folha</h3><p class="hint">Bruto + FGTS${encargo() ? ' + encargos do regime normal' : ''}, da folha gerada</p>${linha(pts('custo'), (v, ax) => (ax ? 'R$ ' + kk(v) : brl0(v)), LW, 'Custo da folha')}</section>
</div>
${lojas().length ? `<section class="panel"><h2 style="margin-bottom:4px">Por loja em ${esc(mesNome(st.ref))}</h2><p class="hint" style="margin-top:0">Clique numa loja para ver a evolução dela.</p><div class="tbl-wrap"><table class="ix-t">${CAB.replace('{0}', 'Loja')}<tbody>
${idsTab.map((id) => linhaTabela(nomeLoja(id), (s.por[st.ref] || {})[id], als.filter((a) => a.id === id)).replace('<tr', `<tr data-ixl="${esc(id)}" class="ix-cl${id === st.loja ? ' ix-sel' : ''}"`)).join('')}
${linhaTabela('Toda a empresa', (s.por[st.ref] || {})['*'], als.filter((a) => a.id === '*'), true)}</tbody></table></div></section>` : ''}
<section class="panel"><h2 style="margin-bottom:4px">Mês a mês · ${esc(nomeLoja(st.loja))}</h2><div class="tbl-wrap"><table class="ix-t">${CAB.replace('{0}', 'Mês')}<tbody>
${s.comps.slice().reverse().map((c) => linhaTabela(mesNome(c) + (c === compDe(hoje()) ? ' (até ontem)' : ''), (s.por[c] || {})[st.loja], c === st.ref ? alsL : [])).join('')}</tbody></table></div>
<p class="note">Pessoas: média entre o primeiro e o último dia do mês, sem PJ. A loja de cada pessoa é a do cadastro de hoje. Absenteísmo como na tela Absenteísmo: dias previstos na escala, sem férias, afastamento pelo INSS e licenças; quem não tem nenhuma batida no mês não entra; meses antes do início do ponto ficam sem valor. Custo: folha gerada em Holerite (sem 13º e férias à parte); o mês atual sem folha aparece como estimativa e não gera alerta.</p></section>
</div>`;
    $('#ix-l', el).onchange = (e) => { st.loja = e.target.value; render(el); };
    $('#ix-r', el).onchange = (e) => { const v = e.target.value; if (/^\d{4}-\d{2}$/.test(v)) { st.ref = v > compDe(hoje()) ? compDe(hoje()) : v; render(el); } };
    $('#ix-n', el).onchange = (e) => { st.n = +e.target.value || 12; render(el); };
    $$('[data-ixl]', el).forEach((b) => { b.onclick = () => { st.loja = b.dataset.ixl; render(el); window.scrollTo && $('.content') && ($('.content').scrollTop = 0); }; });
    $('#ix-cfg', el).onclick = () => configurar(() => render(el));
    $('#ix-csv', el).onclick = () => planilha(s);
    $('#ix-imp', el).onclick = () => imprimir(s, st, als);
    ligarDicas($('#ix-gr', el));
  }

  function configurar(depois) {
    const L = lim(), ed = typeof podeEditar === 'function' ? podeEditar() : true;
    modal('Limites dos alertas', `<p class="hint" style="margin-top:0">O sistema compara cada loja no mês com a média dos 3 meses anteriores e avisa quando passa destes limites.</p>
<div class="ix-cf"><label>Absenteísmo subiu <input class="inp" type="number" step="0.5" min="0.5" max="20" name="absPp" value="${L.absPp}"> ponto(s) percentual(is) ou mais</label>
<label>Rotatividade subiu <input class="inp" type="number" step="1" min="1" max="100" name="turnPp" value="${L.turnPp}"> pontos percentuais ou mais</label>
<label>Custo da folha subiu <input class="inp" type="number" step="1" min="1" max="200" name="custoPct" value="${L.custoPct}"> % ou mais</label></div>`, {
      size: 'sm',
      foot: `<button class="btn ghost" id="ix-pad" type="button">Voltar ao padrão</button><span class="sp"></span><button class="btn sec" data-close>Cancelar</button><button class="btn" id="ix-ok" type="button"${ed ? '' : ' disabled'}>Salvar</button>`,
      onMount: (m) => {
        $('#ix-pad', m).onclick = () => { $('[name=absPp]', m).value = PAD.absPp; $('[name=turnPp]', m).value = PAD.turnPp; $('[name=custoPct]', m).value = PAD.custoPct; };
        $('#ix-ok', m).onclick = () => {
          const v = (n, a, b) => Math.max(a, Math.min(b, num($(`[name=${n}]`, m).value) || PAD[n]));
          S.data.config.indicAlertas = { absPp: v('absPp', 0.5, 20), turnPp: v('turnPp', 1, 100), custoPct: v('custoPct', 1, 200) };
          save('config'); audit(`Indicadores de pessoas: limites dos alertas em ${S.data.config.indicAlertas.absPp} p.p. (absenteísmo), ${S.data.config.indicAlertas.turnPp} p.p. (rotatividade) e ${S.data.config.indicAlertas.custoPct}% (custo da folha)`);
          memo = null; closeModal(); toast('Limites salvos.'); depois && depois();
        };
      },
    });
  }
  function planilha(s) {
    const n = (v, c = 1) => (v == null ? '' : String(Math.round(v * Math.pow(10, c)) / Math.pow(10, c)).replace('.', ','));
    const ids = ['*', ...lojas().map((l) => l.id), ''];
    const linhas = [['Mês', 'Loja', 'Pessoas (média)', 'Admissões', 'Desligamentos', 'Rotatividade (%)', 'Faltas', 'Dias de atestado ou abono', 'Dias previstos', 'Absenteísmo (%)', 'Custo da folha (R$)', 'Custo estimado', 'Custo por pessoa (R$)']];
    s.comps.forEach((c) => ids.forEach((id) => { const x = (s.por[c] || {})[id]; if (!x) return; linhas.push([c, nomeLoja(id), n(x.media), x.adm, x.desl, n(x.turn), x.prev ? x.faltas : '', x.prev ? x.just : '', x.prev || '', n(x.abs), n(x.custo, 2), x.est ? 'sim' : '', n(x.cpf, 2)]); }));
    const csv = '\uFEFF' + linhas.map((l) => l.map((v) => { const t = String(v ?? ''); return /[;"\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }).join(';')).join('\r\n');
    baixar(`indicadores-pessoas-${s.comps[0]}-a-${s.ref}.csv`, csv, 'text/csv;charset=utf-8');
    audit('Indicadores de pessoas: baixou a planilha');
  }
  function imprimir(s, st, als) {
    const lin = (rot, x) => x ? `<tr><td>${esc(rot)}</td><td class="n">${String(Math.round(x.media * 10) / 10).replace('.', ',')}</td><td class="n">${x.adm}</td><td class="n">${x.desl}</td><td class="n">${pct(x.turn)}</td><td class="n">${x.prev ? x.faltas : '—'}</td><td class="n">${x.prev ? x.just : '—'}</td><td class="n">${pct(x.abs)}</td><td class="n">${x.custo == null ? '—' : brl0(x.custo) + (x.est ? ' (est.)' : '')}</td></tr>` : '';
    const cab = (t) => `<tr><th>${t}</th><th class="n">Pessoas</th><th class="n">Adm.</th><th class="n">Desl.</th><th class="n">Rotatividade</th><th class="n">Faltas</th><th class="n">Atestados</th><th class="n">Absenteísmo</th><th class="n">Custo da folha</th></tr>`;
    printDoc('Indicadores de pessoas', `<h2>Indicadores de pessoas · ${esc(mesNome(st.ref))}</h2>
<h3>Alertas</h3>${als.length ? `<ul>${als.map((a) => `<li><b>${esc(nomeLoja(a.id))}</b>: ${esc(a.txt)}</li>`).join('')}</ul>` : '<p>Nenhum indicador subiu acima do limite.</p>'}
${lojas().length ? `<h3>Por loja</h3><table>${cab('Loja')}${[...lojas().map((l) => l.id), ''].map((id) => lin(nomeLoja(id), (s.por[st.ref] || {})[id])).join('')}${lin('Toda a empresa', (s.por[st.ref] || {})['*'])}</table>` : ''}
<h3>Mês a mês · ${esc(nomeLoja(st.loja))}</h3><table>${cab('Mês')}${s.comps.map((c) => lin(mesNome(c), (s.por[c] || {})[st.loja])).join('')}</table>
<p style="font-size:10.5px;color:#5A6680">Rotatividade = média de admissões e desligamentos ÷ média de pessoas. Absenteísmo = faltas e atestados ÷ dias previstos na escala. Custo = bruto + FGTS da folha gerada${encargo() ? ' + encargos do regime normal' : ''}.</p>`);
  }

  // ---------- faixa de alerta (Dashboard e Painel do dono) ----------
  function faixa(el, sempre) {
    if (!pode() || $('#ix-fx', el)) return;
    let als = [];
    try { als = alertas(serie(refPadrao(), 1)); } catch (e) { self.__eng && __eng(e); return; }
    if (!als.length && !sempre) return;
    const ref = refPadrao();
    const h = `<section class="panel ix-fx ${als.length ? 'ix-al-bad' : 'ix-al-ok'}" id="ix-fx"><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap">${ico(als.length ? I.alerta : I.graf, 20)}<div style="flex:1;min-width:220px"><b>${als.length ? `Indicadores de pessoas: ${als.length} subi${als.length > 1 ? 'ram' : 'u'} em ${esc(mesNome(ref))}` : `Indicadores de pessoas de ${esc(mesNome(ref))}`}</b><div class="hint">${als.length ? als.slice(0, 3).map((a) => `${esc(nomeLoja(a.id))}: ${esc(NOME_K[a.k].toLowerCase())}`).join(' · ') + (als.length > 3 ? ` e mais ${als.length - 3}` : '') : 'Rotatividade, faltas e custo da folha por loja, mês a mês.'}</div></div><button class="btn ${als.length ? '' : 'sec '}sm" type="button" id="ix-fx-b">Ver indicadores</button></div></section>`;
    const alvo = $('#gf-p', el) || $('#al-p', el);
    if (alvo && alvo.id === 'gf-p') alvo.insertAdjacentHTML('beforebegin', h);
    else if (alvo) alvo.insertAdjacentHTML('afterend', h);
    else { const k = $('.kpis', el); k ? k.insertAdjacentHTML('afterend', h) : el.insertAdjacentHTML('afterbegin', h); }
    const b = $('#ix-fx-b', el); if (b) b.onclick = () => { S.ix = { loja: als.length ? als[0].id : '*', ref, n: 12 }; go(ID); };
  }

  const css = document.createElement('style');
  css.textContent = `.ix-bar{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-bottom:16px}.ix-f{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--mut)}.ix-f .inp{width:auto;min-width:150px}
.ix-bar .btn svg,.ix-fx svg,.ix-alh svg{vertical-align:-3px}.ix-bar .btn{display:inline-flex;gap:6px;align-items:center}
.ix-al{border-left:4px solid var(--ok,#1E9E62)}.ix-al-bad{border-left:4px solid var(--bad,#C62D46)}.ix-al-ok{border-left:4px solid var(--ok,#1E9E62)}
.ix-alh{display:flex;gap:10px;align-items:center}.ix-alh h2{margin:0;font-size:17px}.ix-al-bad .ix-alh svg,.ix-fx.ix-al-bad>div>svg{color:var(--bad,#C62D46)}.ix-al-ok .ix-alh svg{color:var(--ok,#1E9E62)}
.ix-all{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}.ix-ab{all:unset;cursor:pointer;display:block;padding:8px 10px;border-radius:9px;background:var(--bad-s,#FDECEF);color:var(--txt);font-size:14px;line-height:1.45}.ix-ab:hover{filter:brightness(.97)}.ix-ab:focus-visible{outline:2px solid var(--pri,#2E6BE6)}
.ix-ks3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}@media(max-width:900px){.ix-ks3{grid-template-columns:1fr}}
.ix-k{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:4px}.ix-kal{border-color:var(--bad,#C62D46);box-shadow:inset 4px 0 0 var(--bad,#C62D46)}
.ix-kh{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:var(--mut);font-weight:600}.ix-kh .pill{display:inline-flex;gap:4px;align-items:center}
.ix-k>b{font-size:28px;letter-spacing:-.02em;line-height:1.15}.ix-k>b small{font-size:12px;font-weight:500;color:var(--mut);letter-spacing:0}.ix-ks{color:var(--mut);font-size:12.5px}
.ix-d{display:inline-flex;gap:4px;align-items:center;font-size:12.5px;color:var(--mut);font-weight:600}.ix-up{color:var(--bad,#C62D46)}.ix-dn{color:var(--ok,#1E9E62)}
.ix-gr{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}@media(max-width:1000px){.ix-gr{grid-template-columns:1fr}}
.ix-g{margin:0!important}.ix-g h3{margin:0 0 2px;font-size:15px}.ix-g .hint{margin:0 0 8px;font-size:12px}.ix-svg{display:block;max-width:100%;color:var(--txt)}.ix-vz{padding:40px 0;text-align:center;color:var(--mut);font-size:13px}
.ix-tip{position:absolute;display:none;pointer-events:none;z-index:5;background:var(--card,#fff);color:var(--txt);border:1px solid var(--line);box-shadow:0 6px 18px rgba(20,40,90,.14);border-radius:9px;padding:6px 10px;font-size:12.5px;max-width:280px}
.ix-t td.n,.ix-t th.n{text-align:right;white-space:nowrap}.ix-cl{cursor:pointer}.ix-cl:hover td{background:var(--line2,rgba(0,0,0,.03))}.ix-sel td{background:rgba(46,107,230,.07)}.ix-tot td{border-top:2px solid var(--line)}
.ix-ai{color:var(--bad,#C62D46);display:inline-flex;vertical-align:-2px}.ix-cf{display:flex;flex-direction:column;gap:12px}.ix-cf label{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ix-cf .inp{width:90px}
.ix-fx{padding:14px 18px}`;
  document.head.appendChild(css);

  VIEWS65[ID] = [TITULO, render];
  try {
    if (typeof ICO !== 'undefined') ICO[ID] = I.graf;
    if (typeof NAV !== 'undefined' && !NAV.some((n) => n[0] === ID)) { const j = NAV.findIndex((n) => n[0] === 'relat'); NAV.splice(j >= 0 ? j + 1 : NAV.length, 0, [ID, TITULO, typeof R_RH !== 'undefined' ? R_RH : ['admin', 'rh'], 'FERRAMENTAS']); }
  } catch (e) { self.__eng && __eng(e); }
  if (typeof vDash === 'function') { const o = vDash; vDash = function (el) { const r = o.apply(this, arguments); try { faixa(el, false); } catch (e) { self.__eng && __eng(e); } return r; }; }
  if (typeof vDono === 'function') { const o = vDono; vDono = function (el) { const r = o.apply(this, arguments); try { faixa(el, true); } catch (e) { self.__eng && __eng(e); } return r; }; }
  window.nxIndicadores = { serie, alertas, refPadrao, pessoasMes, custoMes };
})();
