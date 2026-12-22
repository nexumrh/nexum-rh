/* NEXUM: atestado aprovado abona o ponto (RH e Portal) — 22/12/2026
   - Atestado de dias inteiros já abonava a falta (emFolga). Aqui:
     1) dia com batida e atestado/abono/licença do dia inteiro: o que faltou não fica negativo no banco de horas nem conta como atraso;
     2) declaração de comparecimento por horas (ocorrência de atestado com 0 dias e campo "horas"): as horas que caem no turno
        não ficam negativas no banco de horas e não contam como atraso;
     3) troca os emojis das telas de leitura da IA por ícones.
   Voltar: tirar a linha <script> deste arquivo de index.html e nexum_portal.html. */
(function () {
  'use strict';
  if (window.__nxAbono22) return; window.__nxAbono22 = 1;
  const ehPortal = typeof G === 'function' && typeof me === 'function' && typeof P !== 'undefined';
  const TIPOS_DIA = ['atestado', 'abono', 'lic_casamento', 'lic_luto', 'lic_paternidade', 'lic_maternidade'];
  const mm = h => { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const hh = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const somaD = (s, n) => { const [a, b, c] = s.split('-').map(Number); return isoD(new Date(a, b - 1, c + n)); };

  /* "08:00 às 11:30" (ou {ini,fim}) -> [480, 690] */
  function horas(o) {
    const v = o && (o.horas != null ? o.horas : o);
    if (!v) return null;
    if (typeof v === 'object' && v.ini) { const a = mm(v.ini), b = mm(v.fim); return a != null && b != null && b > a ? [a, b] : null; }
    const m = /(\d{1,2}):(\d{2})\D+?(\d{1,2}):(\d{2})/.exec(String(v));
    if (!m) return null;
    const a = (+m[1]) * 60 + (+m[2]), b = (+m[3]) * 60 + (+m[4]);
    return b > a && b <= 24 * 60 ? [a, b] : null;
  }
  const horasTxt = o => { const h = horas(o); return h ? `${hh(h[0])} às ${hh(h[1])}` : ''; };
  const ini = o => o.inicio || o.data;
  /* ocorrência que abona o dia inteiro */
  const cobreDia = (o, d) => TIPOS_DIA.includes(o.tipo) && +o.dias > 0 && ini(o) && ini(o) <= d && somaD(ini(o), +o.dias - 1) >= d;
  /* declaração de horas daquele dia */
  const deHoras = (o, d) => o.tipo === 'atestado' && !(+o.dias > 0) && ini(o) === d && !!horas(o);
  function ocorrDe(colabId) {
    try { return (ehPortal ? G('ocorr') : (typeof S !== 'undefined' && S.data && S.data.ocorr) || []).filter(o => o && o.colabId === colabId); } catch (e) { return []; }
  }
  const sobrepoe = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0]));
  function cfgAtual() { try { return ehPortal ? P.cfg : S.data.config; } catch (e) { return {}; } }
  function turnoDe(colab, d) { try { return colab ? turnoDia(colab, pd(d), cfgAtual()) : null; } catch (e) { return null; } }

  /* Quanto abonar (minutos) num dia com batidas: limitado ao que faltou */
  function abonoDia(colab, colabId, d, falta) {
    if (!(falta > 0)) return null;
    const os = ocorrDe(colabId);
    const dia = os.find(o => cobreDia(o, d));
    if (dia) return { min: falta, desc: `Abonado: ${dia.tipo === 'atestado' ? 'atestado médico' : dia.tipo === 'abono' ? 'falta abonada' : 'licença'}` };
    const hs = os.filter(o => deHoras(o, d));
    if (!hs.length) return null;
    const t = turnoDe(colab, d), jan = t && mm(t.ent) != null && mm(t.sai) != null ? [mm(t.ent), mm(t.sai) > mm(t.ent) ? mm(t.sai) : mm(t.sai) + 1440] : null;
    let tot = 0; hs.forEach(o => { const h = horas(o); tot += jan ? sobrepoe(h, jan) : h[1] - h[0]; });
    tot = Math.min(falta, tot);
    return tot > 0 ? { min: tot, desc: `Abonado: declaração de comparecimento (${hs.map(horasTxt).join(', ')})` } : null;
  }

  /* Banco de horas: soma um crédito no dia em que o atestado/declaração cobre o que faltou */
  if (typeof window.extratoBH === 'function') {
    const orig = window.extratoBH;
    window.extratoBH = function (a, e, o, t, s) {
      const r = orig.apply(this, arguments);
      try {
        if (!r || !Array.isArray(r.ev) || !Array.isArray(e)) return r;
        const hojeIso = isoD(new Date());
        const extra = [];
        e.filter(p => p && p.colabId === a && Array.isArray(p.marc) && p.marc.length >= 2 && p.marc.length % 2 === 0 && p.data < hojeIso).forEach(p => {
          const prev = t ? prevMin(t, pd(p.data), s) : 0;
          let falta = prev - horasTrab(p.marc);
          if (falta <= 10) return;
          const ab = abonoDia(t, a, p.data, falta);
          if (ab) extra.push({ data: p.data, min: ab.min, desc: ab.desc, abono: 1 });
        });
        if (!extra.length) return r;
        const ev = r.ev.map(x => { const y = { ...x }; delete y.saldo; return y; }).concat(extra);
        ev.sort((x, y) => x.data.localeCompare(y.data));
        let n = 0; ev.forEach(x => x.saldo = n += x.min);
        return { ...r, ev, saldo: n };
      } catch (err) { console.warn('[abono]', err); return r; }
    };
  }

  /* Folha (RH): atraso do dia coberto pelo atestado ou pela declaração não conta */
  if (!ehPortal && typeof window.pontoDoMes === 'function') {
    const orig = window.pontoDoMes;
    window.pontoDoMes = function (a, comp) {
      const d = orig.apply(this, arguments);
      try {
        if (!d || !a || !(d.atraso > 0)) return d;
        const os = ocorrDe(a.id); if (!os.length) return d;
        const cfg = S.data.config, [y, m] = comp.split('-').map(Number), ult = new Date(y, m, 0).getDate();
        const hj = isoD(new Date()), ctrl = typeof inicioControle === 'function' ? inicioControle() : '';
        for (let k = 1; k <= ult; k++) {
          const c = `${comp}-${String(k).padStart(2, '0')}`;
          if (c >= hj || (a.admissao && a.admissao > c) || c < ctrl) continue;
          const temDia = os.some(o => cobreDia(o, c)), hs = os.filter(o => deHoras(o, c));
          if (!temDia && !hs.length) continue;
          const reg = regDia(a.id, c), u = reg && reg.marc ? reg.marc.slice().sort() : [];
          if (!u.length || u.length % 2) continue;
          const atr = atrasoMin(a, c, u); if (!(atr > 0)) continue;
          let red = atr;
          if (!temDia) {
            const t = turnoDia(a, pd(c), cfg); if (!t) continue;
            const jan = [mm(t.ent), mm(u[0])];
            red = 0; hs.forEach(o => { red += sobrepoe(horas(o), jan); });
            red = Math.min(atr, red);
          }
          if (!(red > 0)) continue;
          d.atraso = Math.max(0, d.atraso - red);
          try { const x = divisorEscala(escalaDoDia(a, pd(c), cfg), c), g = d.porDiv && d.porDiv[x]; if (g) g.atraso = Math.max(0, (g.atraso || 0) - red); } catch (e2) { }
          d.atrasoAbonado = (d.atrasoAbonado || 0) + red;
        }
      } catch (err) { console.warn('[abono]', err); }
      return d;
    };
  }

  /* Ícones no lugar dos emojis da leitura da IA */
  const IC_DOC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  const IC_OK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function semEmoji(raiz) {
    (raiz.querySelectorAll ? raiz.querySelectorAll('.ats39 b, .ats39-ok') : []).forEach(el => {
      if (el.dataset.ic22) return;
      const f = el.firstChild; if (!f || f.nodeType !== 3) return;
      const tx = f.nodeValue;
      if (/^\s*\u{1F4C4}\uFE0F?\s*/u.test(tx)) { f.nodeValue = tx.replace(/^\s*\u{1F4C4}\uFE0F?\s*/u, ''); el.insertAdjacentHTML('afterbegin', IC_DOC); el.dataset.ic22 = 1; }
      else if (/^\s*\u2713\s*/.test(tx)) { f.nodeValue = tx.replace(/^\s*\u2713\s*/, ''); el.insertAdjacentHTML('afterbegin', IC_OK); el.dataset.ic22 = 1; }
    });
  }
  try {
    new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('.ats39,.ats39 *')) semEmoji(n.closest('.ats39') || n); else semEmoji(n); } }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { }

  window.nxAbono = { horas, horasTxt, cobreDia, deHoras, abonoDia, TIPOS_DIA };
})();
