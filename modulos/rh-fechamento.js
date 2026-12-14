/* NEXUM RH - lista 2 (14/12): fechamento do mês com FGTS Digital e DCTFWeb, e retroativo do reajuste da convenção */
(function () {
  'use strict';
  const proxMes = (comp) => { const [a, m] = comp.split('-').map(Number); const d = new Date(a, m, 1); return d; };
  const venc = (comp, dia) => { const d = proxMes(comp); d.setDate(dia); return iso(d); };
  const fech = (comp) => ((S.data.config && S.data.config.fechamentos) || {})[comp] || {};

  /* ---------- 1. Fechamento do mês: FGTS Digital e DCTFWeb ---------- */
  function marcar(comp, k, nome, site, venceTxt) {
    const f = fech(comp)[k];
    modal(nome + ' de ' + mesRot(comp), `<p class="hint" style="margin:0 0 10px">${venceTxt} A emissão e o pagamento são feitos no site oficial${site ? ` (<a href="${site}" target="_blank" rel="noopener">abrir o site</a>)` : ''}; aqui você só registra que já foi feito.</p>
      ${f ? `<p><span class="pill ok">Registrado em ${fd(String(f.em).slice(0, 10))}${f.por ? ' por ' + esc(f.por) : ''}</span>${f.valor ? ' · valor ' + brl(f.valor) : ''}</p>` : ''}
      <div class="grid"><div class="fld"><label for="fx-d">Pago em</label><input class="inp" type="date" id="fx-d" value="${esc((f && f.pago) || iso(hoje()))}"></div><div class="fld"><label for="fx-v">Valor (opcional)</label><input class="inp" id="fx-v" inputmode="decimal" placeholder="0,00" value="${f && f.valor ? String(f.valor).replace('.', ',') : ''}"></div></div>`,
      { foot: `<button class="btn sec" data-close>Fechar</button>${f ? '<button class="btn ghost" id="fx-x">Desfazer</button>' : ''}<button class="btn" id="fx-ok">${f ? 'Salvar' : 'Marcar como pago'}</button>`, onMount: (m) => {
        const grava = (v) => { const all = { ...((S.data.config && S.data.config.fechamentos) || {}) }; const at = { ...(all[comp] || {}) }; if (v) at[k] = v; else delete at[k]; all[comp] = at; S.data.config.fechamentos = all; save('config'); audit(`${v ? 'Registrou' : 'Desfez'} ${nome} de ${mesRot(comp)}`); closeModal(); setTimeout(() => fechamentoGuiado(comp), 320); };
        $('#fx-ok', m).onclick = () => grava({ em: new Date().toISOString(), por: S.user && S.user.nome, pago: $('#fx-d', m).value || iso(hoje()), valor: num($('#fx-v', m).value) || 0 });
        const x = $('#fx-x', m); if (x) x.onclick = () => grava(null);
      } });
  }
  if (typeof passosFechamento === 'function') {
    const _p = passosFechamento;
    passosFechamento = function (comp) {
      const l = _p.apply(this, arguments);
      try {
        const f = fech(comp), hj = iso(hoje()), vF = venc(comp, 20), vD = venc(comp, 15), vDarf = venc(comp, 20);
        const st = (x, v) => x ? `Pago em ${fd(x.pago || String(x.em).slice(0, 10))}${x.valor ? ' · ' + brl(x.valor) : ''}` : hj > v ? `Venceu em ${fd(v)}: confira com o contador` : `Vence em ${fd(v)}`;
        const novos = [
          { id: 'fgtsd', t: 'Pagar a guia do FGTS Digital', ok: !!f.fgtsd, d: st(f.fgtsd, vF), acao: [f.fgtsd ? 'Ver' : 'Marcar como pago', () => setTimeout(() => marcar(comp, 'fgtsd', 'Guia do FGTS Digital', 'https://fgtsdigital.sistema.gov.br', `A guia do FGTS Digital de ${mesRot(comp)} vence no dia 20 do mês seguinte (${fd(vF)}); se cair em dia sem expediente bancário, o pagamento é antecipado.`), 320)] },
          { id: 'dctf', t: 'Transmitir a DCTFWeb e pagar o DARF', ok: !!f.dctf, d: f.dctf ? st(f.dctf, vDarf) : hj > vD ? `Prazo de transmissão era ${fd(vD)}: confira com o contador` : `Transmitir até ${fd(vD)}; o DARF vence em ${fd(vDarf)}`, acao: [f.dctf ? 'Ver' : 'Marcar como feito', () => setTimeout(() => marcar(comp, 'dctf', 'DCTFWeb e DARF', 'https://cav.receita.fazenda.gov.br', `A DCTFWeb de ${mesRot(comp)} é transmitida até o dia 15 do mês seguinte (${fd(vD)}) e o DARF vence no dia 20 (${fd(vDarf)}). Normalmente quem transmite é o contador.`), 320)] }
        ];
        const i = l.findIndex((x) => x.id === 'assin'); l.splice(i >= 0 ? i : l.length, 0, ...novos);
      } catch (e) { console.warn('[NEXUM] fechamento', e); }
      return l;
    };
  }

  /* ---------- 2. Retroativo do reajuste da convenção ---------- */
  function calcRetro(rj) {
    const vig = rj.vig || rj.em, vc = String(vig).slice(0, 7), dia = +String(vig).slice(8, 10) || 1;
    const quem = S.data.colab.map((c) => { const h = (c.historico || []).filter((x) => x.tipo === 'salario' && String(x.data) === String(vig) && /convenção/i.test(x.motivo || '')).pop(); return h ? { c, de: num(h.de), para: num(h.para) } : null; }).filter(Boolean);
    const abertas = S.data.folhas.filter((f) => !f.tipo && !f.fechada).map((f) => f.comp).sort();
    return { vig, vc, dia, quem, abertas };
  }
  function linhas(r, alvo) {
    return r.quem.map(({ c, de, para }) => {
      const meses = S.data.folhas.filter((f) => !f.tipo && f.comp >= r.vc && f.comp !== alvo && (!alvo || f.comp < alvo)).sort((a, b) => a.comp.localeCompare(b.comp)).map((f) => {
        const it = (f.itens || []).find((x) => x.colabId === c.id); if (!it) return null;
        const dif = Math.max(0, para - num(it.sal)); if (!dif) return null;
        const frac = f.comp === r.vc && r.dia > 1 ? Math.max(0, 31 - r.dia) / 30 : 1;
        return { comp: f.comp, v: r2(dif * frac) };
      }).filter(Boolean);
      return { c, de, para, meses, total: r2(meses.reduce((s, x) => s + x.v, 0)) };
    }).filter((x) => x.total > 0);
  }
  function abrirRetro() {
    const rjs = ((conv() || {}).reajustes || []).slice().reverse();
    if (!rjs.length) return toast('Nenhum reajuste da convenção foi aplicado ainda. Use "Aplicar reajuste em lote" primeiro.', true);
    const desenha = (ix, alvo) => {
      const rj = rjs[ix], r = calcRetro(rj); alvo = alvo != null ? alvo : r.abertas[r.abertas.length - 1] || '';
      const ls = linhas(r, alvo), tot = r2(ls.reduce((s, x) => s + x.total, 0)), ja = rj.retro;
      const fAlvo = S.data.folhas.find((f) => !f.tipo && f.comp === alvo), salVelho = fAlvo ? r.quem.filter((q) => { const it = (fAlvo.itens || []).find((x) => x.colabId === q.c.id); return it && num(it.sal) < q.para; }).length : 0;
      modal('Retroativo do reajuste', `<div class="grid"><div class="fld"><label for="rt-r">Reajuste</label><select class="inp" id="rt-r">${rjs.map((x, i) => `<option value="${i}" ${i === ix ? 'selected' : ''}>${esc(String(x.perc).replace('.', ','))}% com vigência em ${fd(x.vig || x.em)} (${x.n} pessoa${x.n > 1 ? 's' : ''})</option>`).join('')}</select></div>
        <div class="fld"><label for="rt-f">Lançar na folha de</label><select class="inp" id="rt-f">${r.abertas.length ? r.abertas.map((c) => `<option value="${c}" ${c === alvo ? 'selected' : ''}>${mesRot(c)}</option>`).join('') : '<option value="">Nenhuma folha aberta</option>'}</select></div></div>
        ${ja ? `<p><span class="pill ok">Retroativo já lançado na folha de ${mesRot(ja.comp)} em ${fd(String(ja.em).slice(0, 10))} (${brl(ja.total)})</span></p>` : ''}
        ${ls.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">Salário anterior</th><th class="n">Novo</th><th>Meses com o salário antigo</th><th class="n">Retroativo</th></tr></thead><tbody>${ls.map((x) => `<tr><td><b>${esc(x.c.nome)}</b></td><td class="n">${brl(x.de)}</td><td class="n">${brl(x.para)}</td><td>${x.meses.map((m) => `${mesRot(m.comp)} ${brl(m.v)}`).join('<br>')}</td><td class="n"><b>${brl(x.total)}</b></td></tr>`).join('')}</tbody><tfoot><tr><td colspan="4"><b>Total</b></td><td class="n"><b>${brl(tot)}</b></td></tr></tfoot></table></div>`
          : `<p class="hint">Nenhuma diferença a pagar: não há folha ${alvo ? 'anterior à de ' + mesRot(alvo) + ' ' : ''}desde ${fd(r.vig)} com o salário antigo.</p>`}
        ${salVelho ? `<label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="rt-s" checked> Atualizar também o salário de ${salVelho} pessoa${salVelho > 1 ? 's' : ''} na folha de ${mesRot(alvo)}, que foi gerada com o valor antigo</label>` : ''}
        <p class="note" style="margin-top:10px">O retroativo entra em Adicionais da folha escolhida, com INSS, IRRF e FGTS calculados junto com o mês. No primeiro mês, se a vigência não começa no dia 1, a diferença é proporcional aos dias. Reflexos em férias, 13º e rescisões já pagos não entram aqui: confira com o contador.</p>`,
        { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button>${ls.length ? '<button class="btn sec" id="rt-csv">Baixar planilha</button>' : ''}${podeEditar() && ls.length && fAlvo && !fAlvo.fechada && !ja ? `<button class="btn" id="rt-ok">Lançar ${brl(tot)} na folha de ${mesRot(alvo)}</button>` : ''}`, onMount: (m) => {
          $('#rt-r', m).onchange = (e) => desenha(+e.target.value);
          $('#rt-f', m).onchange = (e) => desenha(ix, e.target.value);
          const csv = $('#rt-csv', m); if (csv) csv.onclick = () => { const t = ['Funcionário;Salário anterior;Novo;Meses;Retroativo', ...ls.map((x) => [x.c.nome, x.de, x.para, x.meses.map((q) => q.comp + ' ' + q.v).join(' / '), x.total].map((v) => typeof v === 'number' ? String(v).replace('.', ',') : '"' + String(v).replace(/"/g, '""') + '"').join(';'))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv' })); a.download = `retroativo_${r.vc}.csv`; a.click(); };
          const ok = $('#rt-ok', m); if (ok) ok.onclick = () => {
            const at = $('#rt-s', m) && $('#rt-s', m).checked;
            ls.forEach((x) => { const it = fAlvo.itens.find((i) => i.colabId === x.c.id); if (!it) return; it.adic = r2(num(it.adic) + x.total); it.retroConv = r2(num(it.retroConv) + x.total); });
            if (at) r.quem.forEach((q) => { const it = fAlvo.itens.find((i) => i.colabId === q.c.id); if (it && num(it.sal) < q.para) it.sal = q.para; });
            const lan = ls.filter((x) => fAlvo.itens.some((i) => i.colabId === x.c.id)), tl = r2(lan.reduce((s, x) => s + x.total, 0));
            const cv = conv(), lista = (cv.reajustes || []).map((x) => x === rj || (x.em === rj.em && x.vig === rj.vig && x.perc === rj.perc) ? { ...x, retro: { comp: alvo, em: new Date().toISOString(), total: tl, n: lan.length } } : x);
            S.data.config.convencao = { ...cv, reajustes: lista };
            save('folhas'); save('config'); audit(`Lançou o retroativo do reajuste de ${rj.perc}% (${brl(tl)}, ${lan.length} pessoa(s)) na folha de ${mesRot(alvo)}`);
            closeModal(); toast(`Retroativo de ${brl(tl)} lançado em Adicionais na folha de ${mesRot(alvo)}.`);
          };
        } });
    };
    desenha(0);
  }
  window.nxAbrirRetro = abrirRetro;
  if (typeof vConv === 'function') {
    const _v = vConv;
    vConv = function (a) {
      const r = _v.apply(this, arguments);
      try { const b = a && a.querySelector('#cv-rj'); if (b && !a.querySelector('#cv-rt')) { b.insertAdjacentHTML('afterend', ' <button class="btn sec" id="cv-rt">Calcular retroativo</button>'); a.querySelector('#cv-rt').onclick = abrirRetro; } } catch (e) { console.warn('[NEXUM] retroativo', e); }
      return r;
    };
  }
})();
