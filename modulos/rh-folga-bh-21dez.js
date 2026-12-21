/* NEXUM RH: aprovar a folga que o colaborador pede pelo Portal com o saldo do banco de horas (21/12).
   - O pedido chega como pedido de Folga (Caixa de entrada e Solicitações), com "com o banco de horas" no resumo.
   - Ao decidir, o RH vê o saldo de hoje, quanto sai do banco e como fica depois. A regra do desconto
     (jornada do dia ou 8h fixas) pode ser trocada ali mesmo e passa a valer para os próximos pedidos
     (fica em config.folgaBH.debito; o padrão é a jornada do dia, igual ao cálculo do banco de horas).
   - Aprovar: o saldo é conferido de novo (8h ou mais e cobrindo o dia), o dia vira folga na escala e o banco
     ganha o débito "Folga compensada em dd/mm". Recusar: nada muda no saldo.
   Nada aqui mexe no ponto, na biometria nem no cálculo do banco de horas.
   Voltar: tirar a linha deste arquivo no index.html (e em src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof extraDecisao !== 'function' || typeof validarDecisao !== 'function'
    || typeof aplicarFolgaTroca !== 'function' || typeof extratoBH !== 'function' || typeof turnoDia !== 'function') return;

  const MIN_PEDIR = 480; // 8 horas
  const ehBH = (a) => !!(a && a.tipo === 'folga' && a.dados && a.dados.bh);
  const modoCfg = () => (((S.data.config || {}).folgaBH || {}).debito === '8h' ? '8h' : 'jornada');
  const deb = (modo, t) => (modo === '8h' ? MIN_PEDIR : turnoMin(t));
  const saldoDe = (c) => extratoBH(c.id, S.data.ponto, S.data.bh, c, S.data.config).saldo;
  const podeRegra = () => { try { return podeEditar() && can('admin', 'rh'); } catch (e) { return false; } };

  document.head.insertAdjacentHTML('beforeend', `<style>
    .fbh21r{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 12px;margin:0 0 12px;background:#F8FAFF}
    .fbh21r h4{margin:0 0 8px;font-size:14px}
    .fbh21r .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fbh21r .g div{background:#fff;border:1px solid var(--line,#E2E7F1);border-radius:10px;padding:7px 9px}
    .fbh21r .g span{display:block;font-size:12px;color:var(--mut,#6B7280)}.fbh21r .g b{font-size:15px}
    .fbh21r .bad{color:#B42318}.fbh21r .al{margin:8px 0 0;padding:7px 9px;border-radius:8px;background:#FDECEC;color:#B42318;font-size:13px}
    .fbh21r .fld{margin:10px 0 0}.fbh21r p.hint{margin:8px 0 0}
  </style>`);

  function caixa(a) {
    const c = colabById(a.colabId), o = a.dados || {};
    if (!c) return '<p class="hint">Funcionário não encontrado.</p>';
    const t = turnoDia(c, pd(o.dia), S.data.config);
    if (!t) return `<div class="fbh21r"><h4>Folga com o banco de horas</h4><div class="al">Esse dia já é de folga na escala, então não há o que compensar. Recuse o pedido e explique ao funcionário.</div></div>`;
    const saldo = saldoDe(c), m = modoCfg(), dj = turnoMin(t);
    const valores = (mm) => { const d = deb(mm, t); return { d, depois: saldo - d, falta: saldo < MIN_PEDIR || saldo < d }; };
    const v = valores(m);
    const sel = podeRegra()
      ? `<div class="fld"><label for="fbh-modo">Quanto sai do banco</label><select class="inp" id="fbh-modo" data-saldo="${saldo}" data-jor="${dj}">
          <option value="jornada" ${m === 'jornada' ? 'selected' : ''}>A jornada desse dia (${hm(dj)})</option>
          <option value="8h" ${m === '8h' ? 'selected' : ''}>8h00 fixas por folga</option></select></div>`
      : '';
    return `<div class="fbh21r"><h4>Folga com o banco de horas</h4>
      <div class="g"><div><span>Saldo hoje</span><b>${hm(saldo)}</b></div><div><span>Sai do banco</span><b id="fbh-d">${hm(v.d)}</b></div><div><span>Fica depois</span><b id="fbh-f" class="${v.depois < 0 ? 'bad' : ''}">${hm(v.depois)}</b></div></div>
      <p class="hint">Jornada nesse dia: ${t.ent} às ${t.sai}${t.int ? `, ${+t.int} min de intervalo` : ''}. Pedido feito com saldo de ${hm(+o.saldo || 0)}.</p>
      ${sel}
      <div class="al" id="fbh-al" style="${v.falta ? '' : 'display:none'}">O saldo de hoje não cobre essa folga (precisa de 8h00 ou mais e cobrir o dia). Recuse o pedido e explique ao funcionário.</div>
      <p class="hint">Ao aprovar, o dia vira folga na escala e o banco ganha o débito "Folga compensada em ${fd(o.dia)}". Ao recusar, o saldo fica como está. Banco de horas conforme o acordo de compensação da empresa (CLT, art. 59, §§ 2º e 5º).</p></div>`;
  }

  document.addEventListener('change', (ev) => {
    const s = ev.target;
    if (!s || s.id !== 'fbh-modo') return;
    const saldo = +s.dataset.saldo || 0, d = s.value === '8h' ? MIN_PEDIR : (+s.dataset.jor || 0), dep = saldo - d;
    const b1 = document.getElementById('fbh-d'), b2 = document.getElementById('fbh-f'), al = document.getElementById('fbh-al');
    if (b1) b1.textContent = hm(d);
    if (b2) { b2.textContent = hm(dep); b2.classList.toggle('bad', dep < 0); }
    if (al) al.style.display = saldo < MIN_PEDIR || saldo < d ? '' : 'none';
  });

  const exBase = extraDecisao;
  extraDecisao = function (a) {
    try { if (ehBH(a)) return caixa(a); } catch (e) { self.__eng && __eng(e); }
    return exBase.apply(this, arguments);
  };

  const vaBase = validarDecisao;
  validarDecisao = function (a, m) {
    if (!ehBH(a)) return vaBase.apply(this, arguments);
    const c = colabById(a.colabId), o = a.dados;
    if (!c) { toast('Funcionário não encontrado.', true); return false; }
    const t = turnoDia(c, pd(o.dia), S.data.config);
    if (!t) { toast('Esse dia já é de folga na escala. Recuse o pedido e explique ao funcionário.', true); return false; }
    const sel = m && m.querySelector ? m.querySelector('#fbh-modo') : null;
    const modo = sel ? (sel.value === '8h' ? '8h' : 'jornada') : modoCfg();
    const d = deb(modo, t), saldo = saldoDe(c);
    if (saldo < MIN_PEDIR || saldo < d) {
      toast(`O saldo de ${String(c.nome || '').split(' ')[0]} hoje é ${hm(saldo)} e não cobre ${hm(d)}. Recuse o pedido e explique.`, true);
      return false;
    }
    if (sel && podeRegra() && modo !== modoCfg()) {
      S.data.config.folgaBH = { ...(S.data.config.folgaBH || {}), debito: modo };
      save('config');
      try { audit(`Mudou o desconto da folga pelo banco de horas para ${modo === '8h' ? '8h fixas' : 'a jornada do dia'}`); } catch (e) { self.__eng && __eng(e); }
    }
    o.descontarBH = false; // o débito desta folga é lançado abaixo, com o motivo próprio
    o.debitoMin = d; o.modo = modo;
    return true;
  };

  const apBase = aplicarFolgaTroca;
  aplicarFolgaTroca = function (a) {
    if (!ehBH(a)) return apBase.apply(this, arguments);
    const c = colabById(a.colabId), o = a.dados;
    const t = c ? turnoDia(c, pd(o.dia), S.data.config) : null;
    const d = +o.debitoMin || (t ? deb(modoCfg(), t) : 0);
    o.descontarBH = false;
    const msg = apBase.apply(this, arguments);
    if (!c || !d) return msg;
    try {
      if (!(S.data.bh || []).some((x) => x.solicId === a.id)) {
        S.data.bh.push({ id: uid(), colabId: c.id, data: o.dia, min: -d, desc: `Folga compensada em ${fd(o.dia)}`, por: S.user.nome, solicId: a.id, tipo: 'folga' });
        save('bh');
      }
      o.min = d;
      if (c.excecoes && c.excecoes[o.dia]) { c.excecoes[o.dia].motivo = 'Folga compensada com o banco de horas' + (o.motivo ? ': ' + o.motivo : ''); save('colab'); }
      audit(`Aprovou folga de ${c.nome} em ${fd(o.dia)} com ${hm(d)} do banco de horas`);
    } catch (e) { self.__eng && __eng(e); }
    return `${msg} ${hm(d)} saíram do banco de horas.`;
  };

  const rsBase = resumoSolic;
  resumoSolic = function (s) {
    const r = rsBase.apply(this, arguments);
    try { if (ehBH(s)) return `${r} · com o banco de horas (${hm(+s.dados.min || 0)})`; } catch (e) { self.__eng && __eng(e); }
    return r;
  };

  window.FOLGA_BH21_RH = { caixa, MIN_PEDIR };
})();
