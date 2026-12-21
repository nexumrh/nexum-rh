/* NEXUM RH: editar a Escala do mês direto na grade (21/12/2026).
   - Botão "Editar a escala": clique num dia, no nome (a linha inteira) ou no dia do topo (a coluna inteira);
     arraste ou use Shift para marcar um bloco. Depois escolha Trabalho (entrada, saída e intervalo, ou um turno
     pronto das escalas), Folga, Feriado ou Escala do cadastro (tira a mudança e volta ao normal).
   - Tudo é gravado como exceção da escala de cada funcionário (colab.excecoes, o mesmo campo das folgas e trocas
     aprovadas e da folga pelo banco de horas). A escala do cadastro não muda; para trocar a escala do cadastro
     de vários funcionários continua valendo o assistente da 5x2 (troca em lote).
   - Antes de salvar, confere as regras de descanso: mais de 6 dias seguidos sem folga, menos de 11 horas entre
     jornadas, jornada acima de 10 horas, intervalo, 2 folgas por semana desde 16/12/2026 e domingo a cada 3 semanas.
     Só avisa o que a mudança piora.
   - Desfazer volta a última mudança (até 20). Dias de férias e meses com a folha fechada não mudam.
   - O Portal do Colaborador lê as mesmas exceções (Minha escala, Próximos 7 dias e o topo do Meu ponto), com a
     mesma regra do dia (modulos/nx-escala-dia-21dez.js).
   Sem regra nova no Firestore (admin, RH e gestor já gravam colab). Não mexe no ponto nem na biometria.
   Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof vEscalaMes49 !== 'function' || typeof turnoDia !== 'function' || !window.nxEscalaDia) return;
  const ED = window.nxEscalaDia;
  const st = { ed: false, sel: new Set(), anc: null, ctx: '', undo: [], arr: null, base: null, moveu: false };
  const SEM = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const fdc = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
  const prim = (n) => String(n || '').split(' ')[0];
  const cfg = () => S.data.config || {};
  const ico = (d) => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px">${d}</svg>`;
  const I = {
    lapis: ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    voltar: ico('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    ok: ico('<path d="M20 6 9 17l-5-5"/>'),
  };

  document.head.insertAdjacentHTML('beforeend', `<style id="x21-css">
    .esc49 td.x21e .c{box-shadow:inset 0 -2px 0 currentColor}
    .x21-on .esc49 td[data-x21]{cursor:pointer}.x21-on .esc49 td[data-x21]:hover .c{outline:2px solid #9DB8F5;outline-offset:1px}
    .x21-on .esc49 th[data-x21d],.x21-on .esc49 td[data-x21r]{cursor:pointer}.x21-on .esc49 th[data-x21d]:hover,.x21-on .esc49 td[data-x21r]:hover b{color:var(--pri,#2E6BE6)}
    .x21-on .esc49 table{user-select:none;-webkit-user-select:none}
    .esc49 td.x21s{background:#DCE7FF !important}.esc49 td.x21s .c{outline:2px solid var(--pri,#2E6BE6);outline-offset:1px}
    #x21-bar{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 12px;margin:0 0 12px;background:#F8FAFF}
    #x21-bar .l1{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#x21-bar .l1 b{margin-right:4px}
    #x21-bar .hint{margin:6px 0 0}#x21-bar .inp{min-height:34px;padding:4px 10px}
    .x21m{display:inline-block;width:22px;height:12px;border-radius:4px;background:#F1F3F7;box-shadow:inset 0 -2px 0 #8A92A6;vertical-align:-1px;margin-right:4px}
    .x21-av li{margin:0 0 6px}.x21-tn{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
  </style>`);

  /* ---------- quem pode ---------- */
  const pode = () => { try { return podeEditar() && can('admin', 'rh', 'gestor') && !(S.user && S.user.contador); } catch (e) { return false; } };

  /* mesma lista e mesma ordem da grade original (33-G49.js) */
  function contexto() {
    const mes = S.esc49 || iso(hoje()).slice(0, 7), loja = S.esc49l || '';
    const y = +mes.slice(0, 4), m = +mes.slice(5, 7), n = new Date(y, m, 0).getDate();
    const lista = ativos().filter((a) => a.tipo !== 'pj' && (!loja || a.loja === loja)).sort((a, b) => a.nome.localeCompare(b.nome));
    const dias = Array.from({ length: n }, (_, i) => iso(new Date(y, m - 1, i + 1)));
    return { mes, loja, lista, dias };
  }
  const folhaFechada = (mes) => (S.data.folhas || []).some((f) => f && f.comp === mes && f.fechada);

  /* ---------- a grade: mesma regra do dia que o Portal ---------- */
  function decorar(view) {
    const tb = view.querySelector('.esc49 table'); if (!tb || !tb.tBodies[0]) return;
    const cx = contexto(), cf = cfg();
    if (cx.mes + '|' + cx.loja !== st.ctx) { st.ctx = cx.mes + '|' + cx.loja; st.sel.clear(); st.anc = null; }
    const linhas = [...tb.tBodies[0].rows].filter((r) => !r.classList.contains('tot'));
    if (linhas.length !== cx.lista.length) return;
    const tot = new Array(cx.dias.length).fill(0);
    linhas.forEach((tr, i) => {
      const c = cx.lista[i], fer = ED.feriasDe(c, S.data.ferias);
      tr.dataset.x21c = c.id; tr.cells[0].dataset.x21r = c.id;
      [...tr.cells].slice(1).forEach((td, j) => {
        const s = cx.dias[j]; if (!s) return;
        const r = ED.dia(c, pd(s), cf, fer);
        const curto = r.k === 'T' ? ((r.t.ent || '').slice(0, 5) || 'T') : { F: 'Folga', FR: 'Fer', FE: 'Fé' }[r.k];
        const tit = `${c.nome} · ${fd(s)}: ${r.k === 'T' ? `${r.t.ent}–${r.t.sai}` : r.txt}${r.ex && r.mot && r.mot !== r.txt ? ' · ' + r.mot : ''}`;
        td.innerHTML = `<span class="c ${r.k}" title="${esc(tit)}">${esc(curto)}</span>`;
        td.dataset.x21 = c.id + '|' + s;
        td.classList.toggle('x21e', !!r.ex && r.k !== 'FE');
        td.classList.toggle('x21s', st.sel.has(td.dataset.x21));
        if (r.k === 'T') tot[j]++;
      });
    });
    const tr = tb.tBodies[0].querySelector('tr.tot');
    if (tr) [...tr.cells].slice(1).forEach((td, j) => { td.textContent = tot[j]; });
    [...tb.tHead.rows[0].cells].slice(1).forEach((th, j) => { if (cx.dias[j]) th.dataset.x21d = cx.dias[j]; });
    // legenda
    const leg = [...view.querySelectorAll('.row.hint span')].find((x) => /Para mudar um dia/.test(x.textContent) && !x.querySelector('span'));
    if (leg) leg.outerHTML = `<span><span class="x21m"></span>dia mudado (nesta tela ou por pedido aprovado)</span><span>${pode() ? 'Para mudar dias, clique em Editar a escala.' : ''} O rodízio de domingos fica na aba Domingos e feriados.</span>`;
    barra(view, cx);
  }

  /* ---------- barra de edição ---------- */
  function barra(view, cx) {
    const pr = view.querySelector('#e49-pr');
    if (!pr || !pode()) return;
    const sec = pr.closest('section'); if (!sec) return;
    if (!view.querySelector('#x21-ed')) {
      pr.insertAdjacentHTML('beforebegin', `<button class="btn ${st.ed ? '' : 'sec'} sm" id="x21-ed">${st.ed ? I.ok + 'Concluir edição' : I.lapis + 'Editar a escala'}</button>`);
      view.querySelector('#x21-ed').onclick = () => { st.ed = !st.ed; if (!st.ed) { st.sel.clear(); st.anc = null; } redesenhar(view); };
    }
    sec.classList.toggle('x21-on', st.ed);
    const velho = sec.querySelector('#x21-bar'); if (velho) velho.remove();
    if (!st.ed) return;
    const tab = sec.querySelector('.esc49'); if (!tab) return;
    const n = selValidos(cx).length, fech = folhaFechada(cx.mes);
    tab.insertAdjacentHTML('beforebegin', `<div id="x21-bar" role="region" aria-label="Editar a escala">
      <div class="l1"><b id="x21-n">${n ? `${n} dia${n > 1 ? 's' : ''} marcado${n > 1 ? 's' : ''}` : 'Nenhum dia marcado'}</b>
        <button class="btn sm" data-x21a="T" ${n ? '' : 'disabled'}>Trabalho</button>
        <button class="btn sec sm" data-x21a="F" ${n ? '' : 'disabled'}>Folga</button>
        <button class="btn sec sm" data-x21a="FR" ${n ? '' : 'disabled'}>Feriado</button>
        <button class="btn sec sm" data-x21a="P" ${n ? '' : 'disabled'} title="Tira a mudança e volta ao que diz o cadastro">Escala do cadastro</button>
        <input class="inp" id="x21-mot" placeholder="Motivo (opcional)" aria-label="Motivo da mudança (opcional)" style="width:190px" value="${esc(st.mot || '')}">
        <span class="sp"></span>
        ${n ? '<button class="btn ghost sm" id="x21-lp">Desmarcar</button>' : ''}
        <button class="btn ghost sm" id="x21-un" ${st.undo.length ? '' : 'disabled'}>${I.voltar}Desfazer${st.undo.length ? ` (${st.undo.length})` : ''}</button></div>
      <p class="hint">Clique nos dias. Clique no nome para marcar o mês inteiro da pessoa, ou no dia do topo para marcar todos daquele dia. Arraste ou segure Shift para marcar um bloco. A escala do cadastro não muda: cada dia vira uma exceção, que aparece igual no Portal do Colaborador.${fech ? ' <b>A folha deste mês está fechada: os dias deste mês não mudam.</b>' : ''}</p></div>`);
    const b = sec.querySelector('#x21-bar');
    const mot = b.querySelector('#x21-mot'); mot.oninput = () => { st.mot = mot.value; };
    b.querySelectorAll('[data-x21a]').forEach((x) => { x.onclick = () => acao(view, x.dataset.x21a); });
    const lp = b.querySelector('#x21-lp'); if (lp) lp.onclick = () => { st.sel.clear(); st.anc = null; marcar(view); };
    b.querySelector('#x21-un').onclick = () => desfazer(view);
    ligarGrade(view);
  }
  function redesenhar(view) {
    vEscalaMes49(view);
    try { if (typeof abas49 === 'function') abas49('escala', 'escala'); } catch (e) { self.__eng && __eng(e); }
  }
  function selValidos(cx) {
    const ok = new Set(cx.dias), ids = new Set(cx.lista.map((c) => c.id));
    return [...st.sel].filter((k) => { const [c, s] = k.split('|'); return ids.has(c) && ok.has(s); });
  }
  function marcar(view) {
    view.querySelectorAll('.esc49 td[data-x21]').forEach((td) => td.classList.toggle('x21s', st.sel.has(td.dataset.x21)));
    const cx = contexto(), n = selValidos(cx).length, b = view.querySelector('#x21-bar');
    if (!b) return;
    b.querySelector('#x21-n').textContent = n ? `${n} dia${n > 1 ? 's' : ''} marcado${n > 1 ? 's' : ''}` : 'Nenhum dia marcado';
    b.querySelectorAll('[data-x21a]').forEach((x) => { x.disabled = !n; });
    const lp = b.querySelector('#x21-lp');
    if (n && !lp) { b.querySelector('#x21-un').insertAdjacentHTML('beforebegin', '<button class="btn ghost sm" id="x21-lp">Desmarcar</button>'); b.querySelector('#x21-lp').onclick = () => { st.sel.clear(); st.anc = null; marcar(view); }; }
    if (!n && lp) lp.remove();
  }

  /* ---------- marcar dias com o mouse ou o dedo ---------- */
  function retangulo(view, a, b) {
    const cx = contexto(), [ca, sa] = a.split('|'), [cb, sb] = b.split('|');
    const ia = cx.lista.findIndex((c) => c.id === ca), ib = cx.lista.findIndex((c) => c.id === cb);
    const ja = cx.dias.indexOf(sa), jb = cx.dias.indexOf(sb);
    if (ia < 0 || ib < 0 || ja < 0 || jb < 0) return [];
    const r = [];
    for (let i = Math.min(ia, ib); i <= Math.max(ia, ib); i++) for (let j = Math.min(ja, jb); j <= Math.max(ja, jb); j++) r.push(cx.lista[i].id + '|' + cx.dias[j]);
    return r;
  }
  function ligarGrade(view) {
    const tb = view.querySelector('.esc49 table'); if (!tb || tb.__x21) return;
    tb.__x21 = 1;
    tb.addEventListener('mousedown', (ev) => {
      if (!st.ed || ev.button !== 0) return;
      const td = ev.target.closest('td[data-x21]'); if (!td) return;
      ev.preventDefault();
      const k = td.dataset.x21;
      if (ev.shiftKey && st.anc) { retangulo(view, st.anc, k).forEach((x) => st.sel.add(x)); marcar(view); return; }
      st.arr = k; st.base = new Set(st.sel); st.moveu = false;
    });
    tb.addEventListener('mouseover', (ev) => {
      if (!st.ed || !st.arr) return;
      const td = ev.target.closest('td[data-x21]'); if (!td || td.dataset.x21 === st.arr && !st.moveu) return;
      st.moveu = true;
      st.sel = new Set(st.base); retangulo(view, st.arr, td.dataset.x21).forEach((x) => st.sel.add(x)); marcar(view);
    });
    const fim = (ev) => {
      if (!st.arr) return;
      const k = st.arr; st.arr = null;
      if (!st.moveu) { const td = ev && ev.target && ev.target.closest && ev.target.closest('td[data-x21]'); if (td && td.dataset.x21 === k) { st.sel.has(k) ? st.sel.delete(k) : st.sel.add(k); } }
      st.anc = k; marcar(view);
    };
    tb.addEventListener('mouseup', fim);
    // toque (celular): um toque marca ou desmarca
    tb.addEventListener('click', (ev) => {
      if (!st.ed) return;
      const th = ev.target.closest('th[data-x21d]');
      if (th) { const cx = contexto(), ks = cx.lista.map((c) => c.id + '|' + th.dataset.x21d), todos = ks.every((k) => st.sel.has(k)); ks.forEach((k) => (todos ? st.sel.delete(k) : st.sel.add(k))); marcar(view); return; }
      const nm = ev.target.closest('td[data-x21r]');
      if (nm) { const cx = contexto(), ks = cx.dias.map((s) => nm.dataset.x21r + '|' + s), todos = ks.every((k) => st.sel.has(k)); ks.forEach((k) => (todos ? st.sel.delete(k) : st.sel.add(k))); marcar(view); }
    });
    tb.addEventListener('touchend', (ev) => {
      if (!st.ed) return;
      const td = ev.target.closest('td[data-x21]'); if (!td) return;
      ev.preventDefault(); const k = td.dataset.x21; st.sel.has(k) ? st.sel.delete(k) : st.sel.add(k); st.anc = k; marcar(view);
    }, { passive: false });
  }
  document.addEventListener('mouseup', () => { st.arr = null; });
  document.addEventListener('keydown', (ev) => {
    if (!st.ed || S.view !== 'escala' || (ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable]')) || document.querySelector('#modal-root .ov')) return;
    const v = document.getElementById('view'); if (!v || !v.querySelector('#x21-bar')) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); desfazer(v); }
    else if (ev.key === 'Escape' && st.sel.size) { st.sel.clear(); st.anc = null; marcar(v); }
  });

  /* ---------- regras de descanso: o que a mudança piora ---------- */
  function avisos(c, exc, ini, fim) {
    const cf = cfg(), x = { ...c, excecoes: exc || {} }, a = addD(pd(ini), -8), b = addD(pd(fim), 8), out = new Map(), nm = prim(c.nome);
    const tdia = {}, fer = ED.feriasDe(c, S.data.ferias);
    for (let d = a; d <= b; d = addD(d, 1)) { const s = iso(d); let t = null; if (!fer.some(([p, q]) => s >= p && s <= q)) { try { t = turnoDia(x, d, cf); } catch (e) { t = null; } } tdia[s] = t; }
    const ks = Object.keys(tdia).sort();
    let seg = 0, max = 0, ate = '';
    ks.forEach((s) => { if (tdia[s]) { seg++; if (seg > max) { max = seg; ate = s; } } else seg = 0; });
    out.set('seg', { n: max, t: `${nm} ficaria ${max} dias seguidos sem folga (até ${fdc(ate)}). A CLT garante o descanso semanal remunerado (Lei 605/49).` });
    ks.forEach((s, i) => {
      const t = tdia[s]; if (!t) return;
      const mn = turnoMin(t), it = +t.int || 0;
      if (mn > 600) out.set('jor|' + s, { t: `${nm} teria ${hm(mn)} de jornada em ${fdc(s)}, acima de 10 horas por dia (CLT, art. 59).` });
      if (mn > 360 && it < 60) out.set('int|' + s, { t: `${nm} teria ${it} min de intervalo em ${fdc(s)}; acima de 6 horas o mínimo é 1 hora (CLT, art. 71).` });
      else if (mn > 240 && mn <= 360 && it < 15) out.set('int|' + s, { t: `${nm} teria ${it} min de intervalo em ${fdc(s)}; de 4 a 6 horas o mínimo é 15 minutos (CLT, art. 71, § 1º).` });
      const nx = tdia[ks[i + 1]];
      if (nx && minutos(t.sai) >= minutos(t.ent)) { const desc = 1440 - minutos(t.sai) + minutos(nx.ent); if (desc < 660) out.set('ij|' + s, { t: `${nm} teria só ${hm(desc)} de descanso entre ${fdc(s)} e ${fdc(ks[i + 1])}. O mínimo é 11 horas entre jornadas (CLT, art. 66).` }); }
    });
    const ini42 = typeof LEI5X2 !== 'undefined' && LEI5X2.ini42 ? LEI5X2.ini42 : '2026-12-16';
    ks.forEach((s) => {
      const d = pd(s); if (d.getDay() !== 0) return;
      const sem = [0, 1, 2, 3, 4, 5, 6].map((k) => iso(addD(d, -k)));
      if (sem.some((q) => !(q in tdia))) return;
      if (sem[6] >= ini42) { const n = sem.filter((q) => tdia[q]).length; if (n > 5) out.set('sem|' + s, { t: `${nm} trabalharia ${n} dias na semana de ${fdc(sem[6])} a ${fdc(s)}. Desde 16/12/2026 são 2 folgas por semana (CF, art. 7º, XV).` }); }
      const doms = [0, 7, 14].map((k) => iso(addD(d, -k)));
      if (doms.every((q) => q in tdia && tdia[q])) out.set('dom|' + s, { t: `${nm} trabalharia 3 domingos seguidos (até ${fdc(s)}). A folga deve cair no domingo ao menos 1 vez a cada 3 semanas (Lei 10.101/2000, art. 6º).` });
    });
    return out;
  }
  function piorou(c, antes, depois, ini, fim) {
    const A = avisos(c, antes, ini, fim), B = avisos(c, depois, ini, fim), r = [];
    B.forEach((v, k) => {
      if (k === 'seg') { if (v.n > 6 && v.n > ((A.get('seg') || {}).n || 0)) r.push(v.t); return; }
      if (!A.has(k)) r.push(v.t);
    });
    return r;
  }

  /* ---------- aplicar ---------- */
  const ORIGEM_PEDIDO = /banco de horas|Folga aprovada|Troca com/i;
  function turnosProntos() {
    const m = new Map();
    (typeof listaEscalas === 'function' ? listaEscalas(cfg()) : []).forEach((e) => {
      const ts = e.tipo === '12x36' ? [{ ent: e.ent, sai: e.sai, int: e.int }] : (e.dias || []).filter(Boolean);
      ts.forEach((t) => { if (!t || !t.ent || !t.sai) return; const k = `${t.ent}|${t.sai}|${+t.int || 0}`; if (!m.has(k)) m.set(k, { ent: t.ent, sai: t.sai, int: +t.int || 0 }); });
    });
    return [...m.values()].sort((a, b) => (a.ent + a.sai).localeCompare(b.ent + b.sai)).slice(0, 12);
  }
  function acao(view, tipo) {
    if (tipo !== 'T') return preparar(view, tipo, null);
    const ts = turnosProntos(), cx = contexto();
    // sugere o turno que já está no primeiro dia marcado de trabalho
    let base = ts[0] || { ent: '08:00', sai: '17:00', int: 60 };
    for (const k of selValidos(cx)) { const [cid, s] = k.split('|'), c = colabById(cid); let t = null; try { t = c && turnoDia(c, pd(s), cfg()); } catch (e) { t = null; } if (t) { base = t; break; } }
    modal('Dias de trabalho', `
      ${ts.length ? `<p class="hint" style="margin:0 0 6px">Turnos das escalas cadastradas</p><div class="x21-tn">${ts.map((t, i) => `<button class="chip" data-x21t="${i}">${esc(t.ent)} às ${esc(t.sai)}${t.int ? ` · ${t.int} min` : ''}</button>`).join('')}</div>` : ''}
      <div class="grid"><div class="fld"><label for="x21-e">Entrada</label><input class="inp" type="time" id="x21-e" value="${esc(base.ent)}"></div>
      <div class="fld"><label for="x21-s">Saída</label><input class="inp" type="time" id="x21-s" value="${esc(base.sai)}"></div>
      <div class="fld"><label for="x21-i">Intervalo (minutos)</label><input class="inp" type="number" min="0" max="240" step="5" id="x21-i" value="${+base.int || 0}"></div></div>
      <p class="hint" id="x21-tt" style="margin:6px 0 0"></p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="x21-ok">Aplicar</button>',
      onMount: (m) => {
        const e = $('#x21-e', m), s = $('#x21-s', m), i = $('#x21-i', m), tt = $('#x21-tt', m);
        const at = () => { if (!e.value || !s.value) { tt.textContent = ''; return; } tt.textContent = `Jornada de ${hm(turnoMin({ ent: e.value, sai: s.value, int: +i.value || 0 }))} por dia.`; };
        [e, s, i].forEach((x) => { x.oninput = at; }); at();
        m.querySelectorAll('[data-x21t]').forEach((b) => { b.onclick = () => { const t = ts[+b.dataset.x21t]; e.value = t.ent; s.value = t.sai; i.value = t.int; at(); }; });
        $('#x21-ok', m).onclick = () => {
          if (!e.value || !s.value) return toast('Preencha a entrada e a saída.', true);
          if (e.value === s.value) return toast('A entrada e a saída não podem ser iguais.', true);
          closeModal(true); preparar(view, 'T', { ent: e.value, sai: s.value, int: Math.max(0, Math.min(240, parseInt(i.value, 10) || 0)) });
        };
      },
    });
  }
  function preparar(view, tipo, turno) {
    const cx = contexto(), cf = cfg(), ks = selValidos(cx);
    if (!ks.length) return toast('Marque pelo menos um dia.', true);
    const mot0 = String(st.mot || '').trim().slice(0, 120);
    const motivo = tipo === 'FR' ? (mot0 ? 'Feriado: ' + mot0 : 'Feriado') : 'Mudança feita pelo RH' + (mot0 ? ': ' + mot0 : '');
    const fech = folhaFechada(cx.mes);
    const por = new Map(); let pulouFe = 0, pulouFolha = 0, pedidos = 0, passados = 0;
    const hj = iso(hoje());
    ks.forEach((k) => {
      const [cid, s] = k.split('|'), c = colabById(cid); if (!c) return;
      if (fech) { pulouFolha++; return; }
      if (ED.feriasDe(c, S.data.ferias).some(([a, b]) => s >= a && s <= b)) { pulouFe++; return; }
      if (!por.has(cid)) por.set(cid, { c, dias: [] });
      por.get(cid).dias.push(s);
    });
    const mudancas = [];
    por.forEach(({ c, dias }) => {
      const antes = JSON.parse(JSON.stringify(c.excecoes || {})), depois = JSON.parse(JSON.stringify(antes));
      let n = 0;
      dias.forEach((s) => {
        const d = pd(s), velho = antes[s];
        let normal = null; try { normal = turnoDia({ ...c, excecoes: {} }, d, cf); } catch (e) { normal = null; }
        let ferReal = ''; try { ferReal = feriado(s, cf, c); } catch (e) { ferReal = ''; }
        if (tipo === 'P') delete depois[s];
        else if (tipo === 'T') {
          if (normal && normal.ent === turno.ent && normal.sai === turno.sai && (+normal.int || 0) === turno.int) delete depois[s];
          else depois[s] = { ent: turno.ent, sai: turno.sai, int: turno.int, motivo };
        } else if (tipo === 'F') {
          if (!normal && !ferReal) delete depois[s]; else depois[s] = { folga: true, motivo };
        } else if (tipo === 'FR') {
          if (!normal && ferReal) delete depois[s]; else depois[s] = { folga: true, feriado: true, motivo };
        }
        if (JSON.stringify(velho || null) !== JSON.stringify(depois[s] || null)) {
          n++;
          if (velho && ORIGEM_PEDIDO.test(velho.motivo || '')) pedidos++;
          if (s < hj) passados++;
        }
      });
      if (n) mudancas.push({ c, antes, depois, dias: dias.slice().sort(), n });
    });
    const notas = [];
    if (pulouFe) notas.push(`${pulouFe} dia${pulouFe > 1 ? 's' : ''} de férias ficaram como estão (férias mudam na tela Férias).`);
    if (pulouFolha) notas.push(`A folha de ${mesNome(cx.mes)} está fechada: nenhum dia deste mês mudou.`);
    if (!mudancas.length) { toast(notas[0] || 'Esses dias já estão assim. Nada mudou.', !!notas.length); return; }
    const av = [];
    mudancas.forEach((x) => piorou(x.c, x.antes, x.depois, x.dias[0], x.dias[x.dias.length - 1]).forEach((t) => av.push(t)));
    if (pedidos) notas.push(`${pedidos} dia${pedidos > 1 ? 's vieram' : ' veio'} de pedido aprovado (folga, troca ou folga pelo banco de horas). O débito do banco de horas e a troca com o colega não são desfeitos aqui: ajuste no Banco de horas, se for o caso.`);
    if (passados) notas.push(`${passados} dia${passados > 1 ? 's já passaram' : ' já passou'}: o cálculo do ponto e do banco de horas desses dias passa a usar a escala nova.`);
    const total = mudancas.reduce((a, x) => a + x.n, 0), rot = { T: `trabalho das ${turno && turno.ent} às ${turno && turno.sai}`, F: 'folga', FR: 'feriado', P: 'escala do cadastro' }[tipo];
    if (!av.length && !pedidos && !passados) return gravar(view, tipo, rot, mudancas, notas);
    modal('Conferir antes de salvar', `
      <p style="margin:0 0 10px">${total} dia${total > 1 ? 's' : ''} de ${mudancas.length} funcionário${mudancas.length > 1 ? 's' : ''} ${total > 1 ? 'vão' : 'vai'} para ${esc(rot)}.</p>
      ${av.length ? `<p style="margin:0 0 6px;color:var(--bad,#B42318)"><b>Regras de descanso</b></p><ul class="x21-av" style="margin:0 0 12px;padding-left:18px">${av.slice(0, 12).map((t) => `<li>${esc(t)}</li>`).join('')}${av.length > 12 ? `<li>E mais ${av.length - 12}.</li>` : ''}</ul>` : ''}
      ${notas.length ? `<ul class="x21-av" style="margin:0;padding-left:18px">${notas.map((t) => `<li class="hint">${esc(t)}</li>`).join('')}</ul>` : ''}`, {
      foot: `<button class="btn sec" data-close>Voltar</button><button class="btn" id="x21-sv">${av.length ? 'Salvar mesmo assim' : 'Salvar'}</button>`,
      onMount: (m) => { $('#x21-sv', m).onclick = () => { closeModal(true); gravar(view, tipo, rot, mudancas, notas.filter((t) => /férias|fechada/.test(t))); }; },
    });
  }
  function gravar(view, tipo, rot, mudancas, notas) {
    const desfazer = {};
    mudancas.forEach(({ c, antes, depois, dias }) => {
      desfazer[c.id] = antes;
      c.excecoes = depois;
      const ds = dias.map(fdc), txt = ds.slice(0, 8).join(', ') + (ds.length > 8 ? ` e mais ${ds.length - 8}` : '');
      try { registrarHist(c, 'escala', 'Escala do mês', `${rot.charAt(0).toUpperCase() + rot.slice(1)} em ${txt}`, String(st.mot || '').trim() || 'Escala do mês'); } catch (e) { self.__eng && __eng(e); }
    });
    const total = mudancas.reduce((a, x) => a + x.n, 0);
    st.undo.push({ desfazer, rot, total, quando: Date.now() }); if (st.undo.length > 20) st.undo.shift();
    save('colab');
    audit(`Escala do mês: ${total} dia(s) de ${mudancas.length} funcionário(s) para ${rot}${mudancas.length <= 4 ? ' (' + mudancas.map((x) => x.c.nome).join(', ') + ')' : ''}`);
    st.sel.clear(); st.anc = null; st.mot = '';
    redesenhar(view);
    toast(`${total} dia${total > 1 ? 's mudados' : ' mudado'}. O Portal de cada um já mostra a escala nova.${notas.length ? ' ' + notas[0] : ''}`);
  }
  function desfazer(view) {
    const u = st.undo.pop(); if (!u) return toast('Nada para desfazer.', true);
    let n = 0;
    Object.entries(u.desfazer).forEach(([cid, exc]) => {
      const c = colabById(cid); if (!c) return;
      c.excecoes = exc; n++;
      try { registrarHist(c, 'escala', `Escala do mês: ${u.rot}`, 'Mudança desfeita', 'Desfazer na Escala do mês'); } catch (e) { self.__eng && __eng(e); }
    });
    save('colab');
    audit(`Escala do mês: desfez a mudança de ${u.total} dia(s) para ${u.rot}`);
    redesenhar(view);
    toast(`Mudança desfeita (${u.total} dia${u.total > 1 ? 's' : ''} de ${n} funcionário${n > 1 ? 's' : ''}).`);
  }

  /* ---------- liga na tela ---------- */
  const orig = vEscalaMes49;
  vEscalaMes49 = function (a) {
    const r = orig.apply(this, arguments);
    try { decorar(a); } catch (e) { self.__eng ? __eng(e) : console.warn(e); }
    return r;
  };
  window.nxEscalaEditar = { avisos, piorou, contexto, st };
})();
