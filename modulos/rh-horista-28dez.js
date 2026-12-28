/* NEXUM RH · Horista no cadastro e horas na folha sem ponto (28/12/2026)
   Completa o rh-dsr-horista-20dez.js (que faz a conta do repouso de um sexto e do horista pelo ponto):
   - Cadastrar/Editar colaborador: campo "Forma de pagamento" (por mês ou por hora) e "Valor da hora".
     Para o horista, o salário do cadastro vira só referência (valor da hora x divisor da escala), como
     na tela Horistas e DSR (5x2). Aviso quando a hora fica abaixo do salário mínimo por hora.
   - Folha mensal: na linha do horista, botão para lançar as horas do mês quando a empresa não usa o ponto
     (ou para corrigir). O repouso entra como um sexto das horas normais (Portaria MTE 2.041/2026,
     art. 11, II e § 4º) e os feriados pela jornada do dia. Sem o ponto, o sistema não sabe as faltas:
     a pessoa informa as horas de repouso perdidas, se houver.
   Campos: colab.remun ('hora'), colab.valorHora (mesmos do módulo de 20/12); item.ponto.horista {manual:true}.
   Voltar: tirar a linha <script src="modulos/rh-horista-28dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof formColab !== 'function' || typeof S === 'undefined') return;
  const horista = (c) => !!(c && c.remun === 'hora' && num(c.valorHora) > 0);
  const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = (v) => (typeof brl === 'function' ? brl(v) : 'R$ ' + Number(v || 0).toFixed(2));
  const minimoHora = (div) => { try { const t = T(iso(hoje()).slice(0, 4)); return t && t.salMin ? r2(t.salMin / (div || 220)) : 0; } catch (e) { return 0; } };
  const lerHoras = (v) => { // "158:36", "158h36", "158,5" ou "158.5" -> minutos
    const s = String(v || '').trim().toLowerCase().replace(/\s/g, '');
    if (!s) return 0;
    const m = s.match(/^(\d+)[:h](\d{1,2})$/); if (m) return +m[1] * 60 + Math.min(59, +m[2]);
    const n = parseFloat(s.replace(',', '.')); return isFinite(n) && n > 0 ? Math.round(n * 60) : 0;
  };
  const hhmm = (min) => { const m = Math.max(0, Math.round(min || 0)); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

  // ---------- cadastro ----------
  function divisorForm(raiz, c) {
    try { const sel = raiz.querySelector('#f-escalaId'); const x = { ...(c || {}), escalaId: sel ? sel.value : (c && c.escalaId) }; return divisorEscala(escalaDe(x, S.data.config), iso(hoje())); } catch (e) { return 210; }
  }
  function ligarCadastro(raiz, c) {
    const sal = raiz.querySelector('#f-salario');
    if (!sal || raiz.querySelector('#f-remun')) return;
    const fld = sal.closest('.fld') || sal.parentNode;
    const ehH = horista(c) || (c && c.remun === 'hora');
    fld.insertAdjacentHTML('afterend', `<div class="fld"><label for="f-remun">Forma de pagamento</label><select class="inp" id="f-remun" name="remun"><option value="mes"${ehH ? '' : ' selected'}>Por mês (mensalista)</option><option value="hora"${ehH ? ' selected' : ''}>Por hora (horista)</option></select></div>
<div class="fld" id="f-vh-w"${ehH ? '' : ' hidden'}><label for="f-valorHora">Valor da hora (R$)</label><input class="inp" id="f-valorHora" name="valorHora" inputmode="decimal" value="${c && num(c.valorHora) ? num(c.valorHora).toFixed(2).replace('.', ',') : ''}" placeholder="0,00"><span class="hint" id="f-vh-h"></span></div>`);
    const selR = raiz.querySelector('#f-remun'), vh = raiz.querySelector('#f-valorHora'), dica = raiz.querySelector('#f-vh-h'), w = raiz.querySelector('#f-vh-w');
    const salHint = document.createElement('span'); salHint.className = 'hint'; salHint.id = 'f-sal-h28'; fld.appendChild(salHint);
    const atualizar = () => {
      const h = selR.value === 'hora'; w.hidden = !h;
      if (!h) { salHint.textContent = ''; return; }
      const div = divisorForm(raiz, c), v = num(vh.value), mh = minimoHora(div);
      if (v > 0) sal.value = r2(v * div).toFixed(2).replace('.', ',');
      salHint.textContent = `Para quem ganha por hora, o salário é só referência: valor da hora x ${div} (divisor da escala). A folha paga as horas trabalhadas, o repouso e os feriados.`;
      dica.innerHTML = v > 0 && mh && v < mh ? `<span style="color:var(--bad)">Abaixo do salário mínimo por hora (${br(mh)} com divisor ${div}).</span>` : 'O repouso semanal (um sexto das horas da semana) é pago à parte na folha.';
    };
    selR.onchange = atualizar; vh.oninput = atualizar;
    const esc = raiz.querySelector('#f-escalaId'); if (esc) esc.addEventListener('change', atualizar);
    atualizar();
    // antes do Salvar do sistema: horista precisa do valor da hora
    const btn = document.getElementById('f-salvar');
    const caixa = btn && (btn.closest('.modal') || btn.parentNode);
    if (caixa) caixa.addEventListener('click', (ev) => {
      if (!ev.target.closest || !ev.target.closest('#f-salvar') || selR.value !== 'hora') return;
      if (!(num(vh.value) > 0)) { ev.stopPropagation(); ev.preventDefault(); vh.classList.add('err'); vh.focus(); toast('Informe o valor da hora do horista.', true); return; }
      vh.value = r2(num(vh.value)).toFixed(2);
    }, true);
  }
  const origForm = formColab;
  formColab = function (id) {
    const r = origForm.apply(this, arguments);
    try { const f = document.getElementById('f-colab'); if (f) ligarCadastro(f, id ? colabById(id) : null); } catch (e) { self.__eng && __eng(e); }
    return r;
  };

  // ---------- folha: horas do horista sem ponto ----------
  function lancarHoras(f, item, refazer) {
    const c = colabById(item.colabId); if (!c) return;
    const vh = num(c.valorHora), h0 = item.ponto && item.ponto.horista;
    modal(`Horas de ${escH(c.nome.split(' ')[0])} em ${typeof mesNome === 'function' ? mesNome(f.comp) : f.comp}`, `<p class="hint" style="margin-top:0">Valor da hora: <b>${br(vh)}</b>. Use quando a empresa não marca o ponto no sistema. Se marca, prefira "Importar do ponto", que acha as faltas de cada semana sozinho.</p>
<div class="grid"><div class="fld"><label for="hz28-n">Horas normais trabalhadas no mês</label><input class="inp" id="hz28-n" placeholder="ex.: 168:00" value="${h0 ? hhmm(h0.normMin) : ''}"></div>
<div class="fld"><label for="hz28-p">Horas de semanas com falta sem motivo</label><input class="inp" id="hz28-p" placeholder="0:00" value="${h0 && h0.perdMin ? hhmm(h0.perdMin) : ''}"><span class="hint">Horas normais das semanas em que a pessoa faltou sem justificativa: essas semanas ficam sem repouso.</span></div>
<div class="fld"><label for="hz28-f">Horas de feriados em dia de trabalho</label><input class="inp" id="hz28-f" placeholder="0:00" value="${h0 && h0.ferMin ? hhmm(h0.ferMin) : ''}"><span class="hint">A jornada normal do dia de cada feriado da escala.</span></div></div>
<div id="hz28-r"></div>`, {
      size: 'sm',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="hz28-ok">Lançar na folha</button>',
      onMount: (m) => {
        const calc = () => {
          const n = lerHoras(m.querySelector('#hz28-n').value), p = Math.min(n, lerHoras(m.querySelector('#hz28-p').value)), fe = lerHoras(m.querySelector('#hz28-f').value);
          const rep = Math.round((n - p) / 6);
          return { n, p, fe, rep, vn: r2(vh * n / 60), vr: r2(vh * rep / 60), vf: r2(vh * fe / 60) };
        };
        const ver = () => { const x = calc(); m.querySelector('#hz28-r').innerHTML = `<div class="res"><div><span class="hint">Horas normais (${hhmm(x.n)})</span><b>${br(x.vn)}</b></div><div><span class="hint">Repouso semanal, um sexto (${hhmm(x.rep)})</span><b>${br(x.vr)}</b></div>${x.fe ? `<div><span class="hint">Feriados (${hhmm(x.fe)})</span><b>${br(x.vf)}</b></div>` : ''}<div class="tot"><span>Salário do mês</span><span>${br(r2(x.vn + x.vr + x.vf))}</span></div></div>`; };
        m.querySelectorAll('input').forEach((i) => { i.oninput = ver; }); ver();
        m.querySelector('#hz28-ok').onclick = () => {
          const x = calc(); if (!x.n) { toast('Informe as horas normais do mês.', true); return; }
          const pt = item.ponto || { he50: 0, he100: 0, not: 0, dsr: 0, faltas: 0, dsrFalta: 0, atraso: 0, div: divisorColab(c), divs: [], min: { dias: 0, pagaHE: true, manual: true } };
          pt.horista = { vh, normMin: x.n, valorNormal: x.vn, dsrMin: x.rep, dsrValor: x.vr, ferMin: x.fe, ferValor: x.vf, perdMin: x.p, manual: true };
          pt.dsrH = x.vr; pt.ferH = x.vf; item.ponto = pt; item.sal = r2(x.vn + x.vr + x.vf);
          save('folhas'); audit(`Lançou as horas do horista ${c.nome} na folha de ${f.comp}`);
          closeModal(); toast('Horas lançadas na folha.'); refazer && refazer();
        };
      }
    });
  }
  function decorar(raiz, f, refazer) {
    if (!f || !f.itens) return;
    const aberta = !f.fechada && (typeof podeEditar !== 'function' || podeEditar());
    raiz.querySelectorAll('tr[data-fc]').forEach((tr) => {
      if (tr.dataset.hz28) return;
      const c = colabById(tr.dataset.fc); if (!horista(c)) return;
      tr.dataset.hz28 = '1';
      const item = f.itens.find((i) => i.colabId === c.id); if (!item) return;
      const td = tr.children[1]; if (!td) return;
      const h = item.ponto && item.ponto.horista;
      td.insertAdjacentHTML('beforeend', `<div class="hint">${h ? `Horista · ${hhmm(h.normMin)} horas${h.manual ? ' (lançadas)' : ''}` : '<span style="color:var(--warn)">Horista: faltam as horas</span>'}${aberta ? ` <button class="btn ghost sm" data-hz28="${escH(c.id)}" style="padding:0 6px">${h ? 'Corrigir' : 'Lançar horas'}</button>` : ''}</div>`);
      const b = td.querySelector('[data-hz28]'); if (b) b.onclick = (ev) => { ev.stopPropagation(); lancarHoras(f, item, refazer); };
    });
  }
  if (typeof vFolhaMensal === 'function') {
    const origFM = vFolhaMensal;
    vFolhaMensal = function (a, comp) {
      const r = origFM.apply(this, arguments);
      try {
        const cp = comp || S.folhaComp, f = S.data.folhas.find((x) => !x.tipo && x.comp === cp), body = a && a.querySelector ? a.querySelector('#fo-body') : null;
        if (f && body && (f.itens || []).some((i) => horista(colabById(i.colabId)))) {
          const refazer = () => vFolhaMensal(a, cp);
          decorar(body, f, refazer);
          if (!body.__hz28) { body.__hz28 = new MutationObserver(() => { const g = S.data.folhas.find((x) => !x.tipo && x.comp === S.folhaComp); decorar(body, g, () => vFolhaMensal(a, S.folhaComp)); }); body.__hz28.observe(body, { childList: true, subtree: true }); }
        }
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }
  window.nxHorista28 = { lerHoras, minimoHora, lancarHoras };
})();
