/* NEXUM RH - Gráficos no Painel do dono (20/12/2026)
   No fim do Painel do dono: custo da folha dos últimos 6 meses, horas extras por loja e
   faltas e atrasos por loja, com escolha entre este mês e o mês passado.
   Os números vêm das folhas geradas e do ponto. Mês sem folha usa a estimativa do sistema (salários + FGTS).
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof vDono !== 'function' || typeof pontoDoMes !== 'function') return;
  const COR = { a: 'var(--pri,#2E6BE6)', b: 'rgba(46,107,230,.35)', he: '#2E6BE6', heB: 'rgba(46,107,230,.32)', f: '#C62D46', at: '#C98A00' };
  const k = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' mi' : v >= 1e3 ? Math.round(v / 1e3) + ' mil' : String(Math.round(v)));
  const mesCurto = (c) => { const [y, m] = c.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') + '/' + String(y).slice(2); };

  function custoDe(comp) {
    const enc = (S.data.config.empresa || {}).regime === 'normal' ? 0.278 : 0;
    const f = S.data.folhas.find((x) => !x.tipo && x.comp === comp);
    if (f && f.itens && f.itens.length) { let b = 0, g = 0; f.itens.forEach((i) => { try { const r = folhaItem(i); b += r.bruto; g += r.fgts; } catch (e) { /* segue */ } }); return { v: r2(b + g + b * enc), real: true, fechada: !!f.fechada }; }
    if (comp === iso(hoje()).slice(0, 7)) { const sal = ativos().filter((c) => c.tipo !== 'pj').reduce((a, c) => a + num(c.salario), 0); return { v: r2(sal * (1.08 + enc)), real: false }; }
    return { v: 0, real: false, vazio: true };
  }
  function porLoja(comp) {
    const lojas = [...(S.data.config.lojas || []), { id: '', nome: 'Sem loja' }], m = {};
    ativos().filter((c) => c.tipo !== 'pj').forEach((c) => {
      const id = lojas.some((l) => l.id === c.loja) ? c.loja : '';
      const x = m[id] || (m[id] = { he: 0, faltas: 0, atraso: 0, n: 0 });
      try { const d = pontoDoMes(c, comp); x.he += (d.he50 || 0) + (d.he100 || 0); x.faltas += d.faltas || 0; x.atraso += d.atraso || 0; x.n++; } catch (e) { self.__eng && __eng(e); }
    });
    return lojas.filter((l) => m[l.id]).map((l) => ({ nome: l.nome, ...m[l.id] }));
  }

  // gráfico de colunas (custo por mês)
  function colunas(itens, fmt, W = 560) {
    const H = 210, pb = 34, pt = 24, max = Math.max(1, ...itens.map((i) => i.v)), bw = Math.min(56, (W - 20) / itens.length - 18), gap = (W - itens.length * bw) / (itens.length + 1);
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Custo da folha por mês" style="max-width:100%;display:block">
${[0.25, 0.5, 0.75, 1].map((p) => `<line x1="0" x2="${W}" y1="${pt + (H - pb - pt) * (1 - p)}" y2="${pt + (H - pb - pt) * (1 - p)}" stroke="currentColor" stroke-opacity=".08"/>`).join('')}
${itens.map((i, n) => { const x = gap + n * (bw + gap), h = (H - pb - pt) * (i.v / max), y = H - pb - h; return `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(h, i.v ? 2 : 0)}" rx="6" fill="${i.est ? COR.b : COR.a}"${i.est ? ' stroke="#2E6BE6" stroke-dasharray="4 3"' : ''}><title>${esc(i.r)}: ${brl(i.v)}</title></rect>
<text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${i.v ? fmt(i.v) : '—'}</text>
<text x="${x + bw / 2}" y="${H - 12}" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".65">${esc(i.r)}</text>`; }).join('')}</svg>`;
  }
  // barras deitadas (por loja), uma ou duas séries
  function barras(itens, series, fmt, W = 560) {
    const rot = W < 420 ? 96 : 120, lh = series.length > 1 ? 34 : 26, H = itens.length * (lh + 10) + 8, max = Math.max(1, ...itens.flatMap((i) => series.map((s) => i[s.k] || 0))), bwMax = W - rot - 70;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(series.map((s) => s.nome).join(' e '))} por loja" style="max-width:100%;display:block">
${itens.map((i, n) => { const y0 = 6 + n * (lh + 10), bh = (lh - (series.length - 1) * 4) / series.length; return `<text x="${rot - 10}" y="${y0 + lh / 2 + 4}" text-anchor="end" font-size="12.5" fill="currentColor">${esc(i.nome.length > 16 ? i.nome.slice(0, 15) + '…' : i.nome)}</text>
${series.map((s, j) => { const v = i[s.k] || 0, w = bwMax * v / max, y = y0 + j * (bh + 4); return `<rect x="${rot}" y="${y}" width="${Math.max(w, v ? 3 : 1)}" height="${bh}" rx="4" fill="${s.cor}"${v ? '' : ' fill-opacity=".25"'}><title>${esc(i.nome)} · ${esc(s.nome)}: ${s.fmt ? s.fmt(v) : fmt(v)}</title></rect><text x="${rot + Math.max(w, 1) + 6}" y="${y + bh / 2 + 4}" font-size="11.5" font-weight="700" fill="currentColor">${s.fmt ? s.fmt(v) : fmt(v)}</text>`; }).join('')}`; }).join('')}</svg>`;
  }
  const legenda = (l) => `<div class="row" style="gap:14px;flex-wrap:wrap;margin:6px 0 0">${l.map(([c, t, tr]) => `<span class="hint row" style="gap:6px"><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c};${tr ? 'border:1px dashed #2E6BE6' : ''}"></i>${esc(t)}</span>`).join('')}</div>`;

  function secao(el) {
    if ($('#gf-p', el)) return;
    const atual = iso(hoje()).slice(0, 7), comps = Array.from({ length: 6 }, (_, i) => iso(addM(pd(atual + '-01'), i - 5)).slice(0, 7));
    const custo = comps.map((c) => { const x = custoDe(c); return { r: mesCurto(c), v: x.v, est: !x.real && !x.vazio }; });
    const temCusto = custo.some((i) => i.v);
    const ant = iso(addM(pd(atual + '-01'), -1)).slice(0, 7);
    const box = document.createElement('div'); box.id = 'gf-p';
    const LW = Math.max(300, Math.min(560, ((($('.dn', el) || el).clientWidth) || 560) - 48));
    const mesSel = S.gfMes || 'atual';
    const comp = mesSel === 'atual' ? atual : ant, lj = porLoja(comp), ljAnt = mesSel === 'atual' ? porLoja(ant) : null;
    lj.forEach((l) => { const a = (ljAnt || []).find((x) => x.nome === l.nome); l.heAnt = a ? a.he : 0; });
    const totHe = lj.reduce((a, l) => a + l.he, 0), totF = lj.reduce((a, l) => a + l.faltas, 0), totA = lj.reduce((a, l) => a + l.atraso, 0);
    box.innerHTML = `<section class="dn-c"><h3>Custo da folha nos últimos 6 meses</h3>
${temCusto ? colunas(custo, (v) => (LW < 420 ? '' : 'R$ ') + k(v), LW) + legenda([[COR.a, 'Folha gerada'], [COR.b, 'Estimativa (salários + FGTS)', true]]) : '<p class="hint">Gere a primeira folha em Holerite para ver o custo mês a mês.</p>'}
<p class="hint" style="margin:6px 0 0">Valores em reais: bruto da folha + FGTS${(S.data.config.empresa || {}).regime === 'normal' ? ' + encargos do regime normal' : ''}. Mês sem folha aparece sem valor.</p></section>
<section class="dn-c"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Ponto por loja</h3><span class="sp"></span><div class="tabs" style="margin:0"><button class="${mesSel === 'atual' ? 'on' : ''}" data-gf="atual">Este mês</button><button class="${mesSel === 'ant' ? 'on' : ''}" data-gf="ant">Mês passado</button></div></div>
<p class="hint" style="margin:6px 0 10px">${esc(mesNome(comp))}${mesSel === 'atual' ? ', até ontem' : ''}: ${hm(totHe)} de horas extras, ${totF} falta${totF === 1 ? '' : 's'} e ${hm(totA)} de atrasos.</p>
${lj.length ? `<h4 style="margin:4px 0 6px;font-size:13.5px">Horas extras</h4>${barras(lj, mesSel === 'atual' ? [{ k: 'he', nome: 'Este mês', cor: COR.he }, { k: 'heAnt', nome: 'Mês passado', cor: COR.heB }] : [{ k: 'he', nome: 'Horas extras', cor: COR.he }], hm, LW)}${mesSel === 'atual' ? legenda([[COR.he, 'Este mês'], [COR.heB, 'Mês passado inteiro']]) : ''}
<h4 style="margin:14px 0 6px;font-size:13.5px">Faltas e atrasos</h4>${barras(lj, [{ k: 'faltas', nome: 'Faltas', cor: COR.f, fmt: (v) => v + (v === 1 ? ' falta' : ' faltas') }, { k: 'atraso', nome: 'Atrasos', cor: COR.at, fmt: hm }], String, LW)}${legenda([[COR.f, 'Faltas sem justificativa'], [COR.at, 'Atrasos']])}` : '<p class="hint">Sem funcionários com ponto neste período.</p>'}
<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sec sm" data-dn="bh">Banco de horas</button><button class="btn sec sm" data-dn="abs">Absenteísmo</button><button class="btn sec sm" data-dn="ponto">Cartão ponto</button></div></section>`;
    const alvo = $('.dn', el) || el, dica = $('.dn-dica', alvo);
    dica ? alvo.insertBefore(box, dica) : alvo.appendChild(box);
    $$('[data-gf]', box).forEach((b) => { b.onclick = () => { S.gfMes = b.dataset.gf; box.remove(); secao(el); }; });
    $$('[data-dn]', box).forEach((b) => { b.onclick = () => go(b.dataset.dn); });
  }
  const orig = vDono;
  vDono = function (el) { const r = orig.apply(this, arguments); try { secao(el); } catch (e) { self.__eng && __eng(e); } return r; };
  window.nxPainelGraficos = { custoDe, porLoja };
})();
