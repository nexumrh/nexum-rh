/* NEXUM RH: folga fixa na semana e sábado trabalhado na escala 5x2, no cadastro do funcionário (21/12/2026).
   - Em Funcionários > Cadastrar ou Editar, quando a escala escolhida é de segunda a sexta (as 5x2), aparece
     "Folgas da escala": "Sábado e domingo" (como já era) ou "Domingo e um dia fixo na semana", com o dia da folga
     e o horário do sábado (igual aos outros dias, ou outro horário).
   - Com folga fixa, o funcionário passa a ter uma escala só dele (id f5x2_<funcionário>, em config.escalas, como o
     horário individual pess_), com o domingo e o dia escolhido de folga e o sábado trabalhado. O que ele cumpria antes
     fica guardado até ontem (colab.escalaHist), como já acontece em qualquer troca de escala.
   - colab.folga5x2 = { base, folga (1=seg ... 5=sex), sab: { ent, sai, int } } guarda a escolha para abrir de novo.
   - O ponto, a folha, o banco de horas, a Escala do mês e o Portal leem a escala do jeito de sempre (escalaDe/escalaDoDia).
   - "Usar horário individual" continua valendo acima de tudo: se estiver marcado, a folga fixa não é aplicada.
   Sem regra nova no Firestore (a escala vai em config, como o horário individual). Não mexe no ponto nem na biometria.
   Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof listaEscalas !== 'function' || typeof aplicarHorario !== 'function' || typeof TURNO !== 'function') return;
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const PRE = 'f5x2_';
  const cfg = () => S.data.config || {};
  const esc_ = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const min = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const hm = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
  const turnoMin_ = (t) => { try { return typeof turnoMin === 'function' ? turnoMin(t) : Math.max(0, min(t.sai) - min(t.ent) - (+t.int || 0)); } catch (e) { return 0; } };
  const achar = (id) => listaEscalas(cfg()).find((e) => e && e.id === id) || null;
  /* escala de segunda a sexta, folga no sábado e no domingo */
  const segSex = (e) => !!(e && e.tipo === 'semanal' && Array.isArray(e.dias) && !e.dias[0] && !e.dias[6] && [1, 2, 3, 4, 5].every((d) => e.dias[d]));
  const turnoBase = (e) => (e.dias || []).find(Boolean) || TURNO('08:00', '17:00');

  document.head.insertAdjacentHTML('beforeend', `<style id="f5x2-css">
    .f5x2{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:12px 14px;background:#F8FAFF}
    .f5x2 .t{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13.5px;margin:0 0 10px;color:var(--txt,#141B2E)}
    .f5x2 .t svg{color:var(--pri,#1F5FE8)}
    .f5x2 .op{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
    .f5x2 label.c{display:flex;gap:10px;align-items:flex-start;border:1.5px solid var(--line,#E2E7F1);border-radius:10px;padding:10px 12px;background:#fff;cursor:pointer;font-size:13px;line-height:1.35}
    .f5x2 label.c b{display:block;font-size:13.5px;margin-bottom:2px}
    .f5x2 label.c span{color:var(--mut,#5B6478)}
    .f5x2 label.c:has(input:checked){border-color:var(--pri,#1F5FE8);box-shadow:0 0 0 3px rgba(31,95,232,.12)}
    .f5x2 label.c input{margin-top:2px;accent-color:var(--pri,#1F5FE8)}
    .f5x2 .cfg{display:none;margin-top:12px;gap:10px 14px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
    .f5x2.fx .cfg{display:grid}
    .f5x2 .cfg .lb{display:block;font-size:12.5px;font-weight:600;margin:0 0 4px;color:var(--txt,#141B2E)}
    .f5x2 .sab{grid-column:1/-1;display:none;gap:10px 14px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}
    .f5x2.sx .sab{display:grid}
    .f5x2 .res{grid-column:1/-1;margin:2px 0 0;padding:10px 12px;border:1px solid var(--line,#E2E7F1);border-radius:10px;background:#fff;font-size:12.5px;color:var(--mut,#5B6478)}
    .f5x2 .res.av{color:#B45309}
    .f5x2 .sem{display:flex;justify-content:flex-start;gap:6px;margin-top:8px;flex-wrap:wrap}.f5x2 .sem i{flex:0 0 auto}
    .f5x2 .sem i{font-style:normal;font-size:11.5px;font-weight:700;border-radius:7px;padding:4px 8px;background:#E8EEFC;color:#1E3A8A}
    .f5x2 .sem i.f{background:#F1F3F7;color:#8A92A6}
  </style>`);

  const ICO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>';

  let st = null; /* o que está aberto no formulário */

  function montar(sel) {
    if (sel.dataset.f5x2) return;
    sel.dataset.f5x2 = '1';
    const fld = sel.closest('.fld') || sel.parentElement;
    if (!fld) return;
    /* quem está sendo editado: a escala atual do formulário diz */
    const atualId = sel.value, atual = achar(atualId);
    const c = atual && atual.pessoal && String(atualId).startsWith(PRE) ? (S.data.colab || []).find((x) => x.id === atual.pessoal) : null;
    const fx = c && c.folga5x2 ? c.folga5x2 : null;
    st = { sel, snapId: atualId, snap: atual ? JSON.parse(JSON.stringify(atual)) : null, colabId: c ? c.id : null };
    if (fx && achar(fx.base)) sel.value = fx.base; /* no select aparece a escala de base */
    /* as escalas de folga fixa de cada pessoa não aparecem na lista */
    [...sel.options].forEach((o) => { if (String(o.value).startsWith(PRE) && o.value !== sel.value) o.remove(); });
    const base = achar(sel.value) || {};
    const tb = turnoBase(base);
    const sab = (fx && fx.sab) || { ent: tb.ent, sai: tb.sai, int: tb.int };
    const igual = !fx || !fx.sab || (fx.sab.ent === tb.ent && fx.sab.sai === tb.sai && +fx.sab.int === +tb.int);
    const box = document.createElement('div');
    box.className = 'fld full f5x2' + (fx ? ' fx' : '') + (fx && !igual ? ' sx' : '');
    box.id = 'f5x2';
    box.innerHTML = `<div class="t">${ICO}Folgas da escala</div>
      <div class="op">
        <label class="c"><input type="radio" name="f5x2-m" value="padrao" ${fx ? '' : 'checked'}><div><b>Sábado e domingo</b><span>Trabalha de segunda a sexta, como está na escala.</span></div></label>
        <label class="c"><input type="radio" name="f5x2-m" value="fixa" ${fx ? 'checked' : ''}><div><b>Domingo e um dia fixo na semana</b><span>Trabalha no sábado e folga sempre no mesmo dia da semana.</span></div></label>
      </div>
      <div class="cfg">
        <div><span class="lb">Folga fixa na semana</span><select class="inp" id="f5x2-d">${[1, 2, 3, 4, 5].map((d) => `<option value="${d}" ${fx && +fx.folga === d ? 'selected' : ''}>${DIAS[d]}</option>`).join('')}</select></div>
        <div><span class="lb">Horário do sábado</span><select class="inp" id="f5x2-sh"><option value="igual" ${igual ? 'selected' : ''}>Igual aos outros dias</option><option value="outro" ${igual ? '' : 'selected'}>Outro horário</option></select></div>
        <div class="sab">
          <div><span class="lb">Entrada no sábado</span><input class="inp" type="time" id="f5x2-se" value="${esc_(sab.ent)}"></div>
          <div><span class="lb">Saída no sábado</span><input class="inp" type="time" id="f5x2-ss" value="${esc_(sab.sai)}"></div>
          <div><span class="lb">Intervalo (minutos)</span><input class="inp" type="number" min="0" step="5" id="f5x2-si" value="${+sab.int || 0}"></div>
        </div>
        <div class="res" id="f5x2-r"></div>
      </div>`;
    fld.insertAdjacentElement('afterend', box);
    const q = (s) => box.querySelector(s);
    const atualizar = () => {
      const b = achar(sel.value);
      const ok = segSex(b);
      box.style.display = ok ? '' : 'none';
      const fixa = q('input[value="fixa"]').checked;
      box.classList.toggle('fx', fixa);
      box.classList.toggle('sx', fixa && q('#f5x2-sh').value === 'outro');
      if (!ok || !fixa) return;
      if (q('#f5x2-sh').value === 'igual') { const t = turnoBase(b); q('#f5x2-se').value = t.ent; q('#f5x2-ss').value = t.sai; q('#f5x2-si').value = +t.int || 0; }
      const e = montarEscala(b, ler(box), null);
      const tot = e ? e.dias.reduce((a, t) => a + (t ? turnoMin_(t) : 0), 0) : 0;
      let lim = 2520; try { lim = typeof limiteSemanalMin === 'function' ? limiteSemanalMin() : lim; } catch (er) { /* padrão 42h */ }
      const r = q('#f5x2-r');
      r.classList.toggle('av', tot > lim);
      r.innerHTML = `Trabalha 5 dias, ${hm(tot)} por semana${tot > lim ? ` (acima do limite de ${hm(lim)} da lei)` : ''}. Folgas: domingo e ${DIAS[+q('#f5x2-d').value].toLowerCase()}.`
        + `<div class="sem">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<i class="${e && e.dias[d] ? '' : 'f'}" title="${e && e.dias[d] ? 'Trabalha ' + e.dias[d].ent + ' às ' + e.dias[d].sai : 'Folga'}">${DIAS[d].slice(0, 3)}</i>`).join('')}</div>`;
    };
    box.addEventListener('input', atualizar);
    box.addEventListener('change', atualizar);
    sel.addEventListener('change', atualizar);
    atualizar();
  }

  function ler(box) {
    const q = (s) => box.querySelector(s);
    if (!q('input[value="fixa"]') || !q('input[value="fixa"]').checked) return null;
    return { folga: +q('#f5x2-d').value, sab: { ent: q('#f5x2-se').value, sai: q('#f5x2-ss').value, int: +q('#f5x2-si').value || 0 } };
  }

  function montarEscala(base, esc, c) {
    if (!segSex(base) || !esc) return null;
    const dias = base.dias.map((t) => (t ? { ...t } : null));
    dias[esc.folga] = null;
    dias[6] = TURNO(esc.sab.ent, esc.sab.sai, +esc.sab.int || 0);
    const nome = c ? `${base.nome}: ${String(c.nome || '').split(' ')[0]} folga ${DIAS[esc.folga].toLowerCase()} e domingo` : base.nome;
    return { id: c ? PRE + c.id : PRE + 'novo', nome, tipo: 'semanal', pessoal: c ? c.id : '', base: base.id, folgaFixa: esc.folga, dias };
  }

  const _apl = aplicarHorario;
  aplicarHorario = function (c) {
    const r = _apl.apply(this, arguments);
    try { aplicar(c); } catch (e) { self.__eng && __eng(e); console.warn(e); }
    return r;
  };

  function aplicar(c) {
    const box = document.getElementById('f5x2');
    if (!c || !box || !st) return;
    const cf = cfg();
    if (c.horario && c.horario.ativo) return; /* horário individual manda */
    const esc = box.style.display === 'none' ? null : ler(box);
    const base = achar(c.escalaId);
    const ontem = iso(addD(hoje(), -1));
    const veio = st.snap; /* a escala que ele tinha ao abrir o formulário */
    if (esc && segSex(base)) {
      if (!esc.sab.ent || !esc.sab.sai || esc.sab.sai <= esc.sab.ent) { toast('Confira a entrada e a saída do sábado. A folga fixa não foi aplicada.', true); return; }
      const nova = montarEscala(base, esc, c);
      cf.escalas && cf.escalas.length || (cf.escalas = JSON.parse(JSON.stringify(ESCALAS_PADRAO)));
      cf.escalas = [...cf.escalas.filter((e) => e.id !== nova.id), nova];
      c.escalaId = nova.id;
      c.folga5x2 = { base: base.id, folga: esc.folga, sab: esc.sab };
    } else if (c.folga5x2) {
      delete c.folga5x2;
    } else {
      return; /* nada da folga fixa: o cadastro já fez tudo */
    }
    /* histórico: a escala de antes vale até ontem, se mudou de verdade */
    const agora = achar(c.escalaId);
    const mesma = veio && agora && JSON.stringify(veio.dias || []) === JSON.stringify(agora.dias || []) && veio.tipo === agora.tipo;
    const novo = !!(c.criadoEm && Date.now() - Date.parse(c.criadoEm) < 15000);
    if (!novo) {
      if (mesma) {
        c.escalaHist = (c.escalaHist || []).filter((h) => !(h && h.ate === ontem && h.esc && h.esc.id === veio.id));
      } else if (veio && !(c.escalaHist || []).some((h) => h && h.ate === ontem)) {
        c.escalaHist = [...(c.escalaHist || []).filter((h) => h && h.ate < ontem), { ate: ontem, esc: veio }];
      }
    }
    try { save('config'); } catch (e) { self.__eng && __eng(e); }
  }

  /* o formulário do funcionário abre num modal: monta o quadro quando o select da escala aparece */
  let pend = false;
  const olhar = () => { const s = document.getElementById('f-escalaId'); if (s && !s.dataset.f5x2) montar(s); };
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; olhar(); }); })
    .observe(document.body, { childList: true, subtree: true });
  olhar();
})();
