/* NEXUM Portal: "Minha escala" com o mês inteiro, igual à Escala do mês do RH (15/12).
   Mesma conta do RH para cada dia: férias, depois o turno do dia (escala + exceções do RH), depois feriado, senão folga.
   Mesmas cores e legenda. Só lê o que o RH já grava: nada é gravado e as regras do banco não mudam.
   Continua tudo o que a tela tinha: Pedir folga, Trocar turno, Domingos e feriados e a escala na agenda do celular.
   Não mexe na biometria nem no ponto. */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof vEscala !== 'function') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const CSS = `.em15 .cab{display:flex;align-items:center;gap:10px;margin-bottom:12px}.em15 .cab b{flex:1;text-align:center;font-size:16px}
.em15 .rs15{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.em15 .rs15 span{border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:600}
.em15 .gr{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.em15 .sem{font-size:11.5px;font-weight:700;color:var(--mut);text-align:center;padding:2px 0}.em15 .sem.dom{color:#B42318}
.em15 .d{border:1px solid var(--line);border-radius:9px;min-height:62px;padding:4px 3px 5px;display:flex;flex-direction:column;align-items:center;gap:3px;background:var(--card);cursor:pointer;font:inherit;color:inherit}
.em15 .d.vz{border:0;background:transparent;cursor:default}.em15 .d.hj{outline:2px solid var(--pri);outline-offset:-1px}.em15 .d.sel{box-shadow:0 0 0 3px var(--pri-s)}
.em15 .d .n{font-size:12px;font-weight:700}.em15 .d.dm .n{color:#B42318}
.em15 .c{display:block;width:100%;border-radius:6px;padding:2px 1px;font-weight:600;font-size:10.5px;line-height:1.25;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.em15 .T{background:#E8F0FF;color:#1E4FC2}.em15 .F{background:#F1F3F7;color:#8A92A6}.em15 .FR{background:#FEF3C7;color:#92400E}.em15 .FE{background:#DCFCE7;color:#166534}
.em15 .leg{display:flex;flex-wrap:wrap;gap:10px 14px;margin-top:12px;font-size:12px;color:var(--mut)}.em15 .leg .c{display:inline-block;width:auto;padding:1px 7px;margin-right:4px}
.em15 .det{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--pri-s);font-size:13.5px}
.em15 .ico{display:inline-flex;vertical-align:-3px;margin-right:6px}
@media (max-width:420px){.em15 .d{min-height:54px}.em15 .c{font-size:9.5px}}`;
  if (!document.getElementById('em15-css')) { const st = document.createElement('style'); st.id = 'em15-css'; st.textContent = CSS; document.head.appendChild(st); }
  const SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  let mesSel = null, diaSel = null;
  const isoL = (d) => (typeof iso === 'function' ? iso(d) : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  const intTxt = (m) => (+m ? ' · intervalo ' + (+m >= 60 ? String(m / 60).replace('.', ',') + 'h' : m + ' min') : '');

  /* um dia, na mesma ordem da Escala do mês do RH */
  function diaDe(c, cfg, d, ferias) {
    if (typeof window.nxEscalaDiaPortal === 'function') return window.nxEscalaDiaPortal(c, cfg, d, ferias); // regra única (nx-escala-dia-21dez.js)
    const s = isoL(d);
    if (ferias.some(([a, b]) => s >= a && s <= b)) return { k: 'FE', curto: 'Férias', txt: 'Férias' };
    let t = null; try { t = turnoDia(c, d, cfg); } catch (e) { self.__eng && __eng(e); }
    const ex = c.excecoes && c.excecoes[s], mot = ex && ex.motivo ? ex.motivo : '';
    if (t) return { k: 'T', curto: `${(t.ent || '').slice(0, 5)}`, ate: (t.sai || '').slice(0, 5), txt: `Trabalha das ${t.ent} às ${t.sai}${intTxt(t.int)}`, min: typeof turnoMin === 'function' ? turnoMin(t) : 0, mot };
    let f = ''; try { f = feriado(s, cfg); } catch (e) { self.__eng && __eng(e); }
    if (f) return { k: 'FR', curto: 'Feriado', txt: 'Feriado: ' + f, mot };
    return { k: 'F', curto: 'Folga', txt: 'Folga', mot };
  }

  function painelMes(c, cfg) {
    const hojeS = isoL(typeof hoje === 'function' ? hoje() : new Date());
    const m = mesSel || hojeS.slice(0, 7); mesSel = m;
    const ano = +m.slice(0, 4), mes = +m.slice(5, 7), nDias = new Date(ano, mes, 0).getDate(), ini = new Date(ano, mes - 1, 1).getDay();
    const ferias = (typeof G === 'function' ? G('ferias') : []).filter((f) => f.colabId === c.id && f.inicio && !['cancelada', 'recusada'].includes(f.status))
      .map((f) => [f.inicio, isoL(addD(pd(f.inicio), (+f.dias || 30) - 1))]);
    const dias = Array.from({ length: nDias }, (_, i) => { const d = new Date(ano, mes - 1, i + 1); return { d, s: isoL(d), ...diaDe(c, cfg, d, ferias) }; });
    const cont = { T: 0, F: 0, FR: 0, FE: 0 }; let min = 0;
    dias.forEach((x) => { cont[x.k]++; if (x.k === 'T') min += x.min || 0; });
    const nm0 = new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }), nomeMes = nm0.charAt(0).toUpperCase() + nm0.slice(1);
    const cel = (x) => `<button type="button" class="d${x.s === hojeS ? ' hj' : ''}${x.s === diaSel ? ' sel' : ''}${x.d.getDay() === 0 ? ' dm' : ''}" data-em="${x.s}" title="${ESC(x.txt)}"><span class="n">${x.d.getDate()}</span>`
      + (x.k === 'T' ? `<span class="c T">${ESC(x.curto)}</span><span class="c T">${ESC(x.ate)}</span>` : `<span class="c ${x.k}">${ESC(x.curto)}</span>`) + '</button>';
    const sel = dias.find((x) => x.s === diaSel);
    return `<section class="panel em15" id="es-mes">
      <div class="cab"><button class="btn sec sm" id="em-a" aria-label="Mês anterior">‹</button><b>${ESC(nomeMes)}</b><button class="btn sec sm" id="em-p" aria-label="Próximo mês">›</button></div>
      <div class="rs15"><span class="c T" style="width:auto">${cont.T} dia${cont.T === 1 ? '' : 's'} de trabalho</span><span class="c F" style="width:auto">${cont.F} folga${cont.F === 1 ? '' : 's'}</span>${cont.FR ? `<span class="c FR" style="width:auto">${cont.FR} feriado${cont.FR === 1 ? '' : 's'}</span>` : ''}${cont.FE ? `<span class="c FE" style="width:auto">${cont.FE} dia${cont.FE === 1 ? '' : 's'} de férias</span>` : ''}${min && typeof hm === 'function' ? `<span style="background:var(--pri-s);color:var(--pri)">${hm(min)} previstas no mês</span>` : ''}</div>
      <div class="gr">${SEM.map((s, i) => `<div class="sem${i === 0 ? ' dom' : ''}">${s}</div>`).join('')}${'<div class="d vz"></div>'.repeat(ini)}${dias.map(cel).join('')}</div>
      ${sel ? `<div class="det"><b style="text-transform:capitalize">${ESC(sel.d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }))}</b>: ${ESC(sel.txt)}${sel.mot ? ' · ' + ESC(sel.mot) : ''}</div>` : ''}
      <div class="leg"><span><span class="c T">08:00</span>trabalha (entrada e saída)</span><span><span class="c F">Folga</span></span><span><span class="c FR">Feriado</span></span><span><span class="c FE">Férias</span></span><span>Toque num dia para ver os detalhes.</span></div>
    </section>`;
  }

  function montar(a) {
    if (!P.c || !a) return;
    const velho = a.querySelector('#es-mes');
    const html = painelMes(P.c, P.cfg);
    if (velho) velho.outerHTML = html;
    else {
      const p21 = [...a.querySelectorAll('section.panel')].find((s) => { const h = s.querySelector('h2'); return h && /21 d[ií]as/.test(h.textContent); });
      if (p21) p21.outerHTML = html;
      else { const hd = [...a.querySelectorAll('section.panel')].find((s) => s.querySelector('#es-fg')); if (hd) hd.insertAdjacentHTML('afterend', html); else a.insertAdjacentHTML('beforeend', html); }
    }
    const pm = a.querySelector('#es-mes');
    const ir = (n) => { const [y, mm] = mesSel.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); mesSel = isoL(d).slice(0, 7); diaSel = null; montar(a); };
    pm.querySelector('#em-a').onclick = () => ir(-1); pm.querySelector('#em-p').onclick = () => ir(1);
    pm.querySelectorAll('[data-em]').forEach((b) => { b.onclick = () => { diaSel = diaSel === b.dataset.em ? null : b.dataset.em; montar(a); }; });
    arrumar(a);
  }
  /* ordem: escala e botões, o mês, domingos e feriados, agenda do celular, observação */
  function arrumar(a) {
    const pm = a.querySelector('#es-mes'); if (!pm) return;
    const dom = a.querySelector('#es-dom'), ag = a.querySelector('#ag39-b');
    let fim = pm;
    if (dom && pm.nextElementSibling !== dom) pm.insertAdjacentElement('afterend', dom);
    if (dom) fim = dom;
    if (ag && fim.nextElementSibling !== ag) fim.insertAdjacentElement('afterend', ag);
  }

  const vEsc0 = vEscala;
  vEscala = function (a) {
    const r = vEsc0.apply(this, arguments);
    try { mesSel = null; diaSel = null; montar(a); } catch (e) { self.__eng && __eng(e); }
    return r;
  };
  if (typeof domingosNaEscala === 'function') {
    const dn0 = domingosNaEscala;
    domingosNaEscala = function (a) { const r = dn0.apply(this, arguments); try { arrumar(a); } catch (e) { self.__eng && __eng(e); } return r; };
  }
  window.nxEscalaMesPortal = { diaDe, painelMes };
})();
