/* NEXUM: uma regra só para o dia da escala, no RH e no Portal (21/12/2026).
   Ordem (a mesma da Escala do mês do RH): férias, depois o turno do dia (exceções da escala primeiro,
   depois feriado, depois a escala do cadastro, com a escala antiga até a data da troca), depois feriado
   marcado pelo RH na Escala do mês, depois feriado do calendário, senão folga.
   No RH a Escala do mês e no Portal a Minha escala, os Próximos 7 dias e o topo do Meu ponto usam esta regra.
   No Portal, o turno do dia passa a considerar a escala antiga até a data da troca (escalaHist), como o RH já faz.
   Só lê o que o RH já grava. Não mexe na biometria nem no registro do ponto.
   Voltar: tirar a linha deste arquivo no index.html, no src/rh/index.modelo.html e no nexum_portal.html. */
(function () {
  'use strict';
  if (typeof turnoDia !== 'function' || typeof iso !== 'function' || typeof pd !== 'function' || typeof addD !== 'function') return;
  const FORA = ['cancelada', 'recusada', 'cancelado', 'recusado'];

  function feriasDe(c, lista) {
    if (!c) return [];
    return (lista || []).filter((f) => f && f.colabId === c.id && f.inicio && !FORA.includes(f.status))
      .map((f) => [f.inicio, iso(addD(pd(f.inicio), (+f.dias || 30) - 1))]);
  }
  const intTxt = (m) => (+m ? ' · intervalo ' + (+m >= 60 ? String(+m / 60).replace('.', ',') + 'h' : +m + ' min') : '');
  const minDe = (t) => { try { return typeof turnoMin === 'function' ? turnoMin(t) : 0; } catch (e) { return 0; } };

  /* um dia de uma pessoa: { k: 'T' | 'F' | 'FR' | 'FE', t, txt, ex, mot, min } */
  function dia(c, d, cfg, ferias) {
    const s = iso(d), ex = (c && c.excecoes && c.excecoes[s]) || null, mot = (ex && ex.motivo) || '';
    if ((ferias || []).some(([a, b]) => s >= a && s <= b)) return { k: 'FE', txt: 'Férias', ex, mot };
    let t = null;
    try { t = turnoDia(c, d, cfg); } catch (e) { self.__eng && __eng(e); }
    if (t) return { k: 'T', t, txt: `Trabalha das ${t.ent} às ${t.sai}${intTxt(t.int)}`, min: minDe(t), ex, mot };
    if (ex && ex.feriado) return { k: 'FR', txt: /^Feriado/.test(mot) ? mot : 'Feriado', ex, mot };
    let f = '';
    try { f = feriado(s, cfg, c); } catch (e) { self.__eng && __eng(e); }
    if (f) return { k: 'FR', txt: 'Feriado: ' + f, ex, mot };
    return { k: 'F', txt: 'Folga', ex, mot };
  }
  window.nxEscalaDia = { dia, feriasDe, intTxt };

  /* ---------- Portal ---------- */
  if (typeof P === 'undefined') return;

  /* o RH usa a escala antiga até a data da troca (escalaHist); o Portal usava sempre a escala atual */
  if (typeof escalaDoDia !== 'function') {
    const td0 = turnoDia;
    turnoDia = function (a, e, o) {
      const h = a && a.escalaHist;
      if (!h || !h.length || !e) return td0.apply(this, arguments);
      const s = typeof e === 'string' ? e : iso(e), dt = typeof e === 'string' ? pd(e) : e;
      const r = h.filter((x) => x && x.esc && x.ate && s <= x.ate).sort((x, y) => String(x.ate).localeCompare(String(y.ate)))[0];
      if (!r) return td0.apply(this, arguments);
      const ex = a.excecoes && a.excecoes[s];
      if (ex) return ex.folga ? null : { ent: ex.ent, sai: ex.sai, int: +ex.int || 0 };
      try { if (feriado(s, o, a)) return null; } catch (er) { self.__eng && __eng(er); }
      const esc0 = r.esc;
      if (esc0.tipo === '12x36') return ((diffD(pd(esc0.inicio || s), dt) % 2 + 2) % 2 === 0) ? { ent: esc0.ent, sai: esc0.sai, int: +esc0.int || 0 } : null;
      return (esc0.dias || [])[dt.getDay()] || null;
    };
  }

  /* formato que a Minha escala (portal-escala.js) e o app (portal-app-20dez.js) esperam */
  window.nxEscalaDiaPortal = function (c, cfg, d, ferias) {
    const r = dia(c, d, cfg, ferias);
    if (r.k === 'T') return { k: 'T', curto: (r.t.ent || '').slice(0, 5), ate: (r.t.sai || '').slice(0, 5), txt: r.txt, min: r.min, mot: r.mot, t: r.t };
    if (r.k === 'FE') return { k: 'FE', curto: 'Férias', txt: 'Férias', mot: r.mot };
    if (r.k === 'FR') return { k: 'FR', curto: 'Feriado', txt: r.txt, mot: r.mot && r.mot !== r.txt ? r.mot : '' };
    return { k: 'F', curto: 'Folga', txt: 'Folga', mot: r.mot };
  };
})();
