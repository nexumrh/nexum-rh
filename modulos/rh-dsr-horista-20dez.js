/* NEXUM RH - DSR pela regra nova e horistas na 5x2 (20/12/2026)
   Portaria MTE 2.041/2026 (DOU 23/11/2026), que regulamenta a EC 141/2026:
   - art. 11, § 7º: o reflexo das horas extras habituais e das demais parcelas variáveis no repouso
     corresponde a um sexto do valor dessas parcelas apurado na semana;
   - art. 11, II e § 4º: para quem ganha por hora, os dois repousos da semana são pagos juntos,
     como um sexto das horas normais trabalhadas na semana;
   - art. 10, §§ 4º e 5º: o valor da hora é ajustado para manter a remuneração mensal, pela média
     dos 12 meses antes de 16/12/2026 (ou do contrato, se for menor);
   - art. 12: perde o repouso quem falta sem motivo; valor único para os dois repousos (sem desconto em dobro);
     semana de segunda a domingo (§ 4º); repouso e feriado no mesmo dia não se acumulam (§ 3º).
   Vale para os dias a partir de 16/12/2026. Os dias antes continuam com a conta antiga (Súmula 172 do TST).
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof pontoDoMes !== 'function' || typeof valoresPonto !== 'function' || typeof LEI5X2 === 'undefined' || typeof S === 'undefined') return;
  const INI = LEI5X2.ini42;
  const FONTE = 'Portaria MTE 2.041/2026, arts. 10 a 12';
  const ico = (n, t) => (typeof nxIco === 'function' ? nxIco(n, t) : '');
  const horista = (c) => !!(c && c.remun === 'hora' && num(c.valorHora) > 0);
  window.nxEhHorista = horista;
  const segunda = (d) => iso(addD(d, -((d.getDay() + 6) % 7)));
  const domingo = (d) => iso(addD(d, -d.getDay()));
  const trabalharia = (c, d, cfg) => {
    const x = c.excecoes && c.excecoes[iso(d)]; if (x) return !x.folga;
    const e = escalaDoDia(c, d, cfg); if (!e || e.tipo === '12x36') return false;
    return !!(e.dias || [])[d.getDay()];
  };
  // 28/12: jornada normal do dia pela escala (para o feriado do horista: Lei 605/1949, art. 7º, b, e arts. 8º e 9º)
  const minTurnoEscala = (c, d, cfg) => {
    const x = c.excecoes && c.excecoes[iso(d)]; if (x) return x.folga ? 0 : turnoMin(x);
    const e = escalaDoDia(c, d, cfg); if (!e || e.tipo === '12x36') return 0;
    const t = (e.dias || [])[d.getDay()]; return t ? turnoMin(t) : 0;
  };
  // falta sem motivo num dia (mesma regra do pontoDoMes): dia com turno, sem marcação e sem férias/atestado/licença
  const faltou = (c, d, cfg, hj) => {
    const s = iso(d); if (d >= hj || pd(c.admissao) > d || s < inicioControle()) return false;
    const reg = regDia(c.id, s); if (reg && reg.marc && reg.marc.length) return false;
    const p = turnoDia(c, d, cfg), f = emFolga(c, s);
    return !!(p && (!f || f === TIPOS_OCORR.suspensao));
  };

  // ---------- conta por dia, com a semana de segunda a domingo ----------
  function extra(a, comp, d) {
    const o = S.data.config, [t, s] = comp.split('-').map(Number), n = new Date(t, s, 0).getDate(), ini = inicioControle(), hj = hoje();
    const r6 = { porDiv: {}, uteisVelho: 0, repousosVelho: 0, temNovo: false, temVelho: false };
    const fVelho = new Set(), fNovo = new Set(), hz = { normMin: 0, semanas: {}, faltas: new Set(), feriados: [] };
    for (let k = 1; k <= n; k++) {
      const dia = new Date(t, s - 1, k), c = iso(dia), novo = c >= INI, p = turnoDia(a, dia, o), sem = segunda(dia);
      if (novo) r6.temNovo = true; else { r6.temVelho = true; if (dia.getDay() === 0 || feriado(c, o)) r6.repousosVelho++; else r6.uteisVelho++; }
      if (dia >= hj || pd(a.admissao) > dia || c < ini) continue;
      // 28/12: feriado em dia de trabalho da escala é pago ao horista pela jornada normal do dia,
      // trabalhado ou não (se trabalhar, as horas entram também como extra de 100%: Súmula 146 do TST)
      if (!p && feriado(c, o, a) && trabalharia(a, dia, o)) { const fm = minTurnoEscala(a, dia, o); if (fm) hz.feriados.push({ sem, data: c, min: fm }); }
      const reg = regDia(a.id, c), u = reg ? reg.marc.slice().sort() : [];
      if (!u.length) {
        const f = emFolga(a, c);
        if (p && (!f || f === TIPOS_OCORR.suspensao)) { (novo ? fNovo : fVelho).add(novo ? sem : domingo(dia)); hz.faltas.add(sem); }
        continue;
      }
      if (u.length % 2) continue;
      const v = horasTrab(u), b = p ? turnoMin(p) : 0, norm = b ? Math.min(v, b) : 0;
      (hz.semanas[sem] || (hz.semanas[sem] = { norm: 0 })).norm += norm; hz.normMin += norm;
      if (!novo) continue;
      const x = divisorEscala(escalaDoDia(a, dia, o), c), g = r6.porDiv[x] || (r6.porDiv[x] = { he50: 0, he100: 0, not: 0 });
      if (b) { if (v - b > 10) g.he50 += v - b; } else g.he100 += v;
      g.not += noturnoMin(u);
    }
    d.r6 = r6;
    if (r6.temNovo && (d.dias || d.pend)) {
      // semana que começou na regra antiga e terminou na nova conta uma vez só
      let junta = 0; fNovo.forEach((k) => { if (fVelho.has(iso(addD(pd(k), -1)))) junta++; });
      d.semanasFalta = fVelho.size + fNovo.size - junta;
    }
    if (horista(a)) {
      // 28/12: a semana que começa ou termina no mês vizinho é uma só (art. 12, § 4º): falta nos dias do outro mês também tira o repouso
      const pri = new Date(t, s - 1, 1), ult = new Date(t, s - 1, n);
      for (let dd = pd(segunda(pri)); dd < pri; dd = addD(dd, 1)) if (faltou(a, dd, o, hj)) hz.faltas.add(segunda(dd));
      for (let dd = addD(ult, 1); dd.getDay() !== 1; dd = addD(dd, 1)) if (faltou(a, dd, o, hj)) hz.faltas.add(segunda(dd));
      let dsrMin = 0, ferMin = 0, ferPerd = 0;
      Object.entries(hz.semanas).forEach(([k, w]) => { if (!hz.faltas.has(k)) dsrMin += w.norm / 6; });
      hz.feriados.forEach((f) => { if (!hz.faltas.has(f.sem)) ferMin += f.min; else ferPerd++; });
      d.hz = { normMin: Math.round(hz.normMin), dsrMin: Math.round(dsrMin), ferMin: Math.round(ferMin), semanasSemRepouso: [...hz.faltas].filter((k) => hz.semanas[k]).length, feriados: hz.feriados.length - ferPerd, feriadosPerdidos: ferPerd };
    }
    return d;
  }
  const origPDM = pontoDoMes;
  pontoDoMes = function (a, comp) {
    const d = origPDM.apply(this, arguments);
    try { extra(a, comp, d); } catch (e) { self.__eng && __eng(e); }
    return d;
  };

  // ---------- valores ----------
  const origVP = valoresPonto;
  valoresPonto = function (a, e, o, t) {
    const r = origVP.apply(this, arguments);
    try {
      const x = e.r6, hor = horista(a), vh = num(a.valorHora), paga = r.min ? r.min.pagaHE !== false : t.he !== 'banco';
      if (hor) { // horista: a hora é a do cadastro, não salário dividido pelo divisor
        r.he50 = paga ? r2(1.5 * vh * (e.he50 || 0) / 60) : 0; r.he100 = paga ? r2(2 * vh * (e.he100 || 0) / 60) : 0; r.not = r2(0.2 * vh * (e.not || 0) / 52.5);
        r.faltas = 0; r.dsrFalta = 0; r.atraso = 0;
      }
      const tot = r.he50 + r.he100 + r.not;
      if (x && x.temNovo) {
        const val = (div, k) => (hor ? vh : o / +div) * (x.porDiv[div][k] || 0);
        let novo = 0;
        Object.keys(x.porDiv).forEach((div) => { if (+div > 0) novo += (paga ? 1.5 * val(div, 'he50') / 60 + 2 * val(div, 'he100') / 60 : 0) + 0.2 * val(div, 'not') / 52.5; });
        novo = Math.min(novo, tot); const velho = Math.max(0, tot - novo);
        r.dsr = r2((x.uteisVelho ? velho / x.uteisVelho * x.repousosVelho : 0) + novo / 6);
        r.dsrRegra = x.temVelho ? 'mista' : 'sexto';
      } else if (hor) r.dsr = e.uteis ? r2(tot / e.uteis * e.repousos) : 0;
      if (hor && e.hz) {
        r.horista = { vh, normMin: e.hz.normMin, valorNormal: r2(vh * e.hz.normMin / 60), dsrMin: e.hz.dsrMin, dsrValor: r2(vh * e.hz.dsrMin / 60), ferMin: e.hz.ferMin || 0, ferValor: r2(vh * (e.hz.ferMin || 0) / 60), semanasSemRepouso: e.hz.semanasSemRepouso, feriados: e.hz.feriados, feriadosPerdidos: e.hz.feriadosPerdidos || 0 };
      }
    } catch (err) { self.__eng && __eng(err); }
    return r;
  };

  // ---------- folha e holerite do horista ----------
  function ajustarHoristas(f) {
    let n = 0;
    (f.itens || []).forEach((i) => { const h = i.ponto && i.ponto.horista; if (h) { i.sal = r2(h.valorNormal + h.dsrValor + num(h.ferValor)); i.ponto.dsrH = h.dsrValor; i.ponto.ferH = num(h.ferValor); n++; } });
    if (n) save('folhas');
    return n;
  }
  if (typeof importarPonto === 'function') {
    const origIP = importarPonto;
    importarPonto = function (f, cb) {
      // 28/12: horas lançadas à mão (rh-horista-28dez.js) não são apagadas por um ponto vazio
      const manuais = {}; (f.itens || []).forEach((i) => { const h = i.ponto && i.ponto.horista; if (h && h.manual) manuais[i.colabId] = JSON.parse(JSON.stringify(i.ponto)); });
      const r = origIP.call(this, f, function () { try { (f.itens || []).forEach((i) => { const h = i.ponto && i.ponto.horista, m = manuais[i.colabId]; if (m && (!h || !h.normMin)) i.ponto = { ...i.ponto, horista: m.horista, dsrH: m.dsrH, ferH: m.ferH }; }); const n = ajustarHoristas(f); if (n) toast(`Valores do ponto lançados. ${n} horista${n > 1 ? 's' : ''}: salário pelas horas trabalhadas e repouso pago à parte.`); } catch (e) { self.__eng && __eng(e); } return cb && cb.apply(this, arguments); });
      try {
        const hs = (f.itens || []).map((i) => colabById(i.colabId)).filter(horista);
        const box = document.getElementById('ip-p');
        if (box && hs.length) box.insertAdjacentHTML('beforebegin', `<p class="note" style="margin-top:0">${ico('relogio', 16)} ${hs.length} horista${hs.length > 1 ? 's' : ''} (${esc(hs.map((c) => c.nome.split(' ')[0]).join(', '))}): o salário do mês vira as horas normais trabalhadas vezes o valor da hora mais os repousos (o holerite mostra as duas linhas), como um sexto das horas normais de cada semana sem falta (${FONTE}). Faltas e atrasos não são descontados, porque a hora não trabalhada já não é paga.</p>`);
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }
  // O repouso do horista entra no salário do item (horas normais + repouso), para que o Portal e o
  // holerite publicado, que usam a conta própria da folha, cheguem ao mesmo total. Aqui no RH o holerite separa as duas linhas.
  if (typeof linhasHolerite === 'function') {
    const origLH = linhasHolerite;
    linhasHolerite = function (a) {
      const l = origLH.apply(this, arguments), p = (a && a.ponto) || {}, h = p.horista;
      if (h && (num(p.dsrH) || num(p.ferH))) {
        const i = l.findIndex((x) => x[0] === '101');
        if (i >= 0) {
          const extra = [];
          if (num(p.dsrH)) extra.push(['105', 'Repouso semanal remunerado (horista)', hm(h.dsrMin).replace('h', ':'), num(p.dsrH), 0]);
          if (num(p.ferH)) extra.push(['106', 'Feriados remunerados (horista)', hm(h.ferMin || 0).replace('h', ':'), num(p.ferH), 0]);
          l[i] = ['101', 'Horas normais', hm(h.normMin).replace('h', ':'), r2(l[i][3] - num(p.dsrH) - num(p.ferH)), 0];
          l.splice(i + 1, 0, ...extra);
        }
      }
      return l;
    };
  }

  // ---------- tela: Horistas e DSR ----------
  const ID = 'horistas', TITULO = 'Horistas e DSR na 5x2';
  const elegiveis = () => ativos().filter((c) => c.tipo !== 'pj' && c.tipo !== 'estagio').sort((a, b) => a.nome.localeCompare(b.nome));
  function media12(c) {
    const fim = INI.slice(0, 7), ini = iso(addM(pd(INI.slice(0, 7) + '-01'), -12)).slice(0, 7), adm = (c.admissao || '').slice(0, 7);
    const meses = S.data.folhas.filter((f) => !f.tipo && f.comp >= ini && f.comp < fim && (!adm || f.comp >= adm)).map((f) => (f.itens || []).find((i) => i.colabId === c.id)).filter(Boolean);
    if (!meses.length) return null;
    const soma = meses.reduce((s, i) => { try { return s + folhaItem(i).bruto; } catch (e) { return s; } }, 0);
    return { media: r2(soma / meses.length), meses: meses.length };
  }
  const divAtual = (c) => divisorColab(c, iso(hoje()));
  function render(el) {
    const pode = typeof podeEditar === 'function' ? podeEditar() && can('admin', 'rh') : true, lista = elegiveis(), hs = lista.filter(horista);
    el.innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">${ico('relogio')} O que mudou no repouso semanal</h2>
<p style="margin:0 0 6px">Desde ${fd(INI)}, o repouso sobre horas extras, adicional noturno e outras parcelas que variam é <b>um sexto</b> do valor dessas parcelas na semana (de segunda a domingo). O NEXUM já faz essa conta ao importar o ponto na folha. Os dias antes de ${fd(INI)} seguem a conta antiga (dias úteis e domingos e feriados).</p>
<p style="margin:0 0 6px">Quem ganha por hora recebe os dois repousos juntos, como um sexto das horas normais trabalhadas na semana. Quem falta sem motivo perde o repouso daquela semana, uma vez só, mas continua com as duas folgas.</p>
<p class="hint" style="margin:0">Fonte: ${FONTE}. Confira com o contador e com a convenção da categoria, que pode ter regra melhor para o funcionário.</p></section>
<div class="kpis"><div class="kpi"><b>${hs.length}</b><span>horistas</span></div><div class="kpi"><b>${lista.length - hs.length}</b><span>mensalistas</span></div><div class="kpi"><b>${fd(INI)}</b><span>começo da regra nova</span></div></div>
<section class="panel"><h2 style="margin:0 0 6px">Quem ganha por hora</h2>
<p class="hint" style="margin:0 0 10px">O valor da hora tem de manter o que a pessoa ganhava por mês. O NEXUM sugere a média dos holerites dos 12 meses antes de ${fd(INI)} dividida pelo divisor da escala (210 para 42 horas, 200 para 40 horas).</p>
<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Forma de pagamento</th><th class="n">Valor da hora</th><th class="n">Média de 12 meses</th><th class="n">Hora sugerida</th><th></th></tr></thead><tbody>
${lista.map((c) => { const m = media12(c), dv = divAtual(c), sug = m ? r2(m.media / dv) : null; return `<tr data-hz="${esc(c.id)}"><td><b>${esc(c.nome)}</b><div class="hint">${esc(c.cargo || '')} · divisor ${dv}</div></td>
<td><select class="inp" data-hz-f style="width:auto" ${pode ? '' : 'disabled'}>${opts([['mes', 'Por mês'], ['hora', 'Por hora']], c.remun === 'hora' ? 'hora' : 'mes')}</select></td>
<td class="n"><input class="inp" data-hz-v type="number" step="0.01" min="0" value="${num(c.valorHora) ? num(c.valorHora).toFixed(2) : ''}" placeholder="0,00" style="width:110px;text-align:right" ${pode ? '' : 'disabled'} aria-label="Valor da hora de ${esc(c.nome)}"></td>
<td class="n">${m ? `${brl(m.media)}<div class="hint">${m.meses} ${m.meses > 1 ? 'meses' : 'mês'}</div>` : '<span class="hint">Sem holerites</span>'}</td>
<td class="n">${sug ? brl(sug) : '—'}</td><td>${sug && pode ? `<button class="btn ghost sm" data-hz-u="${sug}">Usar</button>` : ''}</td></tr>`; }).join('')}
</tbody></table></div>
${pode ? '<div class="row" style="gap:10px;margin-top:10px"><button class="btn" id="hz-s">Salvar</button><span class="hint">Para o horista, o salário do cadastro vira o valor da hora vezes o divisor (só para estimativas). A folha usa as horas batidas no ponto.</span></div>' : ''}
</section>
<section class="panel"><h2 style="margin:0 0 6px">Simulador do repouso</h2>
<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end"><div class="fld" style="margin:0"><label for="hz-h">Horas normais na semana</label><input class="inp" id="hz-h" type="number" step="0.5" min="0" value="42" style="width:120px"></div>
<div class="fld" style="margin:0"><label for="hz-vh">Valor da hora</label><input class="inp" id="hz-vh" type="number" step="0.01" min="0" value="11.52" style="width:120px"></div>
<div class="fld" style="margin:0"><label for="hz-x">Horas extras e adicionais da semana (R$)</label><input class="inp" id="hz-x" type="number" step="0.01" min="0" value="120" style="width:150px"></div></div>
<div id="hz-r" style="margin-top:10px"></div></section>`;
    const sim = () => {
      const h = num($('#hz-h', el).value), vh = num($('#hz-vh', el).value), x = num($('#hz-x', el).value);
      $('#hz-r', el).innerHTML = `<div class="res"><div><span class="hint">Repouso do horista (${hm(h * 60 / 6)})</span><b>${brl(r2(h / 6 * vh))}</b></div><div><span class="hint">Repouso sobre extras e adicionais (um sexto)</span><b>${brl(r2(x / 6))}</b></div><div><span class="hint">Total da semana com repousos</span><b>${brl(r2(h * vh + h / 6 * vh + x + x / 6))}</b></div></div>`;
    };
    ['#hz-h', '#hz-vh', '#hz-x'].forEach((s) => { $(s, el).oninput = sim; }); sim();
    $$('[data-hz-u]', el).forEach((b) => { b.onclick = () => { const tr = b.closest('tr'); $('[data-hz-v]', tr).value = (+b.dataset.hzU).toFixed(2); $('[data-hz-f]', tr).value = 'hora'; }; });
    const sv = $('#hz-s', el); if (sv) sv.onclick = () => {
      let n = 0, erro = '';
      $$('[data-hz]', el).forEach((tr) => {
        const c = colabById(tr.dataset.hz); if (!c) return;
        const f = $('[data-hz-f]', tr).value, v = r2(num($('[data-hz-v]', tr).value));
        if (f === 'hora' && !(v > 0)) { erro = erro || c.nome; return; }
        const antes = JSON.stringify([c.remun || 'mes', num(c.valorHora)]);
        if (f === 'hora') { c.remun = 'hora'; c.valorHora = v; c.salario = r2(v * divAtual(c)); } else { delete c.remun; }
        if (JSON.stringify([c.remun || 'mes', num(c.valorHora)]) !== antes) { n++; if (typeof registrarHist === 'function') try { registrarHist(c, 'remuneracao', antes, f === 'hora' ? `Por hora: ${brl(v)}` : 'Por mês', 'Portaria MTE 2.041/2026', iso(hoje())); } catch (e) { /* segue */ } }
      });
      if (erro) return toast(`Informe o valor da hora de ${erro}.`, !0);
      if (n) { save('colab'); audit(`Horistas e DSR: alterou a forma de pagamento de ${n} funcionário(s)`); }
      toast(n ? 'Salvo.' : 'Nada mudou.'); render(el);
    };
  }
  if (typeof VIEWS65 !== 'undefined') VIEWS65[ID] = [TITULO, render];
  try {
    if (typeof ICO !== 'undefined') ICO[ID] = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M8 20h8"/>';
    if (typeof NAV !== 'undefined' && !NAV.some((n) => n[0] === ID)) { const j = NAV.findIndex((n) => n[0] === 'conv'); NAV.splice(j >= 0 ? j + 1 : NAV.length, 0, [ID, 'Horistas e DSR (5x2)', typeof R_RH !== 'undefined' ? R_RH : ['admin', 'rh'], 'FINANCEIRO']); }
  } catch (e) { self.__eng && __eng(e); }
  window.nxDsr5x2 = { horista, media12, ajustarHoristas };
})();
