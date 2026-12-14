/* Item 15: vale-refeição, vale-alimentação e benefício flexível com controle de recarga.
   Antes o benefício aparecia só como desconto na folha. Agora, em Benefícios, cada benefício pode ser marcado como
   cartão com recarga (operadora e tipo). A tela "Recargas do mês" mostra quanto carregar para cada pessoa na
   competência, já sem os dias de férias e afastamento (benefício por dia), com a opção de descontar as faltas do mês
   anterior, permite ajustar valor a valor, gera o pedido em planilha (um arquivo por operadora) e registra a recarga
   feita no cadastro de cada pessoa, com data e quem fez. Não envia nada para operadora e não faz pagamento. */
(function () {
  'use strict';
  if (typeof vBeneficios !== 'function' || typeof calcBenef !== 'function') return;
  const OPERADORAS = ['Alelo', 'Pluxee (Sodexo)', 'Ticket', 'VR Benefícios', 'Flash', 'Caju', 'Swile', 'iFood Benefícios', 'Outra'];
  const TIPOS = [['refeicao', 'Vale-refeição'], ['alimentacao', 'Vale-alimentação'], ['flexivel', 'Benefício flexível (multibenefícios)'], ['outro', 'Outro cartão']];
  const pode = () => typeof podeEditar === 'function' && podeEditar() && can('admin', 'rh');
  const cartoes = () => benefs().filter((b) => b.recarga && b.recarga.cartao);
  const compPadrao = () => { const h = hoje(); return iso(h.getDate() >= 15 ? addM(new Date(h.getFullYear(), h.getMonth(), 1), 1) : h).slice(0, 7); };
  const compAnterior = (c) => iso(addM(pd(c + '-01'), -1)).slice(0, 7);
  const feita = (c, comp, bid) => (c.recargas || []).find((r) => r.comp === comp && r.b === bid);
  const ajustes = {}; // `${comp}|${bid}|${colabId}` -> valor digitado

  function faltasDoMes(c, comp) {
    try { const d = pontoDoMes(c, comp); return d && !d.semPonto ? +d.faltas || 0 : 0; } catch (e) { return 0; }
  }
  function linhas(b, comp, descFaltas) {
    return ativos().filter((c) => c.tipo !== 'pj' && (c.benefAdesao || {})[b.id]).sort((a, z) => a.nome.localeCompare(z.nome)).map((c) => {
      const x = calcBenef(c, comp).find((y) => y.b.id === b.id) || { custo: 0, dias: 0 };
      let valor = x.custo, faltas = 0;
      if (descFaltas && b.porDia) { faltas = faltasDoMes(c, compAnterior(comp)); valor = Math.max(0, r2(valor - faltas * num(b.valor))); }
      const k = `${comp}|${b.id}|${c.id}`, ja = feita(c, comp, b.id);
      if (ja) valor = ja.v; else if (ajustes[k] != null) valor = ajustes[k];
      return { c, dias: x.dias, faltas, valor, ja, k };
    });
  }

  function editarCartao(b, voltar) {
    const r = b.recarga || {};
    modal(`Recarga: ${b.nome}`, `<label class="row" style="gap:8px;margin-bottom:12px"><input type="checkbox" id="nx-bc-on" ${r.cartao ? 'checked' : ''}> <span><b>É um cartão com recarga</b><br><span class="hint">Vale-refeição, vale-alimentação ou benefício flexível pago por uma operadora.</span></span></label>
      <div class="grid"><div class="fld"><label for="nx-bc-op">Operadora</label><select class="inp" id="nx-bc-op">${opts(OPERADORAS.map((o) => [o, o]), r.operadora || OPERADORAS[0])}</select></div>
      <div class="fld"><label for="nx-bc-tp">Tipo</label><select class="inp" id="nx-bc-tp">${opts(TIPOS, r.tipo || 'refeicao')}</select></div>
      <div class="fld"><label for="nx-bc-dia">Dia em que a recarga cai</label><input class="inp" type="number" min="1" max="31" id="nx-bc-dia" value="${r.dia || ''}" placeholder="Ex.: 25"></div></div>
      <p class="hint" style="margin-bottom:0">O pedido de recarga é feito no site da operadora. O NEXUM calcula os valores, gera a planilha e guarda o registro de cada recarga.</p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="nx-bc-ok">Salvar</button>',
      onMount: (m) => {
        $('#nx-bc-ok', m).onclick = () => {
          const nova = { cartao: $('#nx-bc-on', m).checked, operadora: $('#nx-bc-op', m).value, tipo: $('#nx-bc-tp', m).value, dia: Math.min(31, Math.max(0, parseInt($('#nx-bc-dia', m).value) || 0)) || null };
          S.data.config.beneficios = benefs().map((x) => (x.id === b.id ? Object.assign({}, x, { recarga: nova }) : x));
          save('config'); audit(`Configurou a recarga do benefício ${b.nome}`); closeModal(); voltar();
        };
      },
    });
  }

  function painel(a, voltar) {
    const lista = cartoes(), ed = pode();
    const comp = S.nxRecComp || compPadrao(), desc = S.nxRecFaltas !== false;
    const nomeTipo = (t) => (TIPOS.find((x) => x[0] === t) || TIPOS[3])[1];
    let html = `<section class="panel" id="nx-rec"><div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:6px"><span style="color:var(--pri)">${nxIco('cartao', 22)}</span><h2 style="margin:0;flex:1;min-width:180px">Recargas do mês</h2>
      <label class="hint" for="nx-rec-c">Competência</label><input class="inp" type="month" id="nx-rec-c" value="${comp}" style="width:auto">
      <label class="row hint" style="gap:6px"><input type="checkbox" id="nx-rec-f" ${desc ? 'checked' : ''}> Descontar faltas de ${nxEsc(mesNome(compAnterior(comp)))}</label></div>`;
    if (!lista.length) {
      html += `<p class="hint" style="margin:0">Nenhum benefício está marcado como cartão com recarga. Use o botão <b>Recarga</b> no benefício de vale-refeição, vale-alimentação ou flexível para controlar as recargas aqui.</p></section>`;
    } else {
      let geral = 0, pend = 0;
      html += lista.map((b) => {
        const ls = linhas(b, comp, desc), tot = r2(ls.reduce((s, l) => s + l.valor, 0)), falta = ls.filter((l) => !l.ja);
        geral += tot; pend += falta.length;
        return `<div style="margin-top:12px"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="flex:1">${nxEsc(b.nome)} <span class="hint">· ${nxEsc(nomeTipo(b.recarga.tipo))} · ${nxEsc(b.recarga.operadora || '')}${b.recarga.dia ? ` · cai no dia ${b.recarga.dia}` : ''}</span></b>
          ${falta.length ? `<span class="pill warn">${falta.length} a recarregar</span>` : ls.length ? '<span class="pill ok">Tudo recarregado</span>' : ''}</div>
          ${ls.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th>${b.porDia ? '<th class="n">Dias</th><th class="n">Faltas</th>' : ''}<th class="n">Valor da recarga</th><th>Situação</th></tr></thead><tbody>${ls.map((l) => `<tr><td>${nxEsc(l.c.nome)}</td>${b.porDia ? `<td class="n">${l.dias}</td><td class="n">${l.faltas || '—'}</td>` : ''}<td class="n">${l.ja || !ed ? `<b>${brl(l.valor)}</b>` : `<input class="inp" type="number" step="0.01" min="0" data-nxrv="${nxEsc(l.k)}" value="${l.valor.toFixed(2)}" style="width:110px;text-align:right">`}</td><td>${l.ja ? `<span class="pill ok">Recarregado em ${fd(l.ja.em.slice(0, 10))}</span>` : '<span class="pill warn">Pendente</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">Ninguém aderiu a este benefício ainda.</p>'}
          <div class="row" style="gap:8px;margin-top:6px"><span class="hint" style="flex:1">Total de ${nxEsc(mesNome(comp))}: <b>${brl(tot)}</b></span>${ed && falta.length ? `<button class="btn sm" data-nxrok="${nxEsc(b.id)}">${nxIco('ok', 16)} Marcar ${falta.length} como recarregado${falta.length === 1 ? '' : 's'}</button>` : ''}</div></div>`;
      }).join('');
      html += `<div class="row" style="gap:8px;margin-top:14px;border-top:1px solid var(--line);padding-top:12px;flex-wrap:wrap"><span style="flex:1">Total das recargas: <b>${brl(geral)}</b>${pend ? ` · ${pend} pendente${pend === 1 ? '' : 's'}` : ''}</span><button class="btn sec sm" id="nx-rec-csv">${nxIco('baixar', 16)} Pedido de recarga (planilha)</button></div>
        <p class="hint" style="margin:8px 0 0">Cada operadora tem o seu modelo de importação. A planilha traz CPF, nome, nascimento, matrícula e valor; ajuste as colunas ao modelo da operadora se ela pedir outra ordem.</p></section>`;
    }
    a.insertAdjacentHTML('afterbegin', html);
    const sec = a.querySelector('#nx-rec');
    sec.querySelector('#nx-rec-c').onchange = (e) => { if (/^\d{4}-\d{2}$/.test(e.target.value)) { S.nxRecComp = e.target.value; voltar(); } };
    sec.querySelector('#nx-rec-f').onchange = (e) => { S.nxRecFaltas = e.target.checked; voltar(); };
    sec.querySelectorAll('[data-nxrv]').forEach((i) => (i.onchange = () => { ajustes[i.dataset.nxrv] = Math.max(0, r2(num(i.value))); voltar(); }));
    sec.querySelectorAll('[data-nxrok]').forEach((btn) => (btn.onclick = () => {
      const b = lista.find((x) => x.id === btn.dataset.nxrok), ls = linhas(b, comp, desc).filter((l) => !l.ja);
      const tot = r2(ls.reduce((s, l) => s + l.valor, 0));
      confirmar(`Registrar a recarga de ${nxEsc(b.nome)} de ${nxEsc(mesNome(comp))} para ${ls.length} pessoa(s), total de ${brl(tot)}? Faça isso depois que o pedido estiver pago na operadora.`, () => {
        const em = new Date().toISOString(), por = S.user.nome;
        ls.forEach((l) => { const c = colabById(l.c.id); c.recargas = [{ comp, b: b.id, nome: b.nome, v: l.valor, em, por }].concat((c.recargas || []).filter((r) => !(r.comp === comp && r.b === b.id))).slice(0, 36); delete ajustes[l.k]; });
        save('colab'); audit(`Registrou a recarga de ${b.nome} de ${comp}: ${ls.length} pessoa(s), ${brl(tot)}`);
        toast('Recarga registrada.'); voltar();
      }, 'Registrar');
    }));
    const csv = sec.querySelector('#nx-rec-csv');
    if (csv) csv.onclick = () => {
      const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`, por = {};
      lista.forEach((b) => linhas(b, comp, desc).filter((l) => l.valor > 0).forEach((l) => {
        const op = b.recarga.operadora || 'Operadora';
        (por[op] = por[op] || []).push([String(l.c.cpf || '').replace(/\D/g, ''), l.c.nome, l.c.nascimento ? fd(l.c.nascimento) : '', l.c.matricula || '', l.valor.toFixed(2).replace('.', ','), b.nome, nomeTipo(b.recarga.tipo)]);
      }));
      const cab = ['CPF', 'Nome', 'Data de nascimento', 'Matrícula', 'Valor', 'Benefício', 'Tipo'];
      const arqs = Object.keys(por).map((op) => ({ nome: `recarga_${normCab(op)}_${comp}.csv`, conteudo: '﻿' + [cab].concat(por[op]).map((r) => r.map(q).join(';')).join('\r\n') + '\r\n' }));
      if (!arqs.length) return toast('Nenhum valor a recarregar nesta competência.', !0);
      if (arqs.length === 1) nxBaixar(arqs[0].nome, arqs[0].conteudo, 'text/csv;charset=utf-8');
      else nxBaixar(`recargas_${comp}.zip`, nxZip(arqs), 'application/zip');
      audit(`Baixou o pedido de recarga de ${comp}`);
    };
  }

  const vb0 = vBeneficios;
  vBeneficios = function (a) {
    const r = vb0.apply(this, arguments);
    try {
      const voltar = () => vBeneficios(a);
      if (pode()) benefs().forEach((b) => {
        const del = a.querySelector(`[data-bx="${CSS.escape(b.id)}"]`), head = del ? del.parentElement : null;
        if (head && !head.querySelector('[data-nxbc]')) {
          del.insertAdjacentHTML('beforebegin', `<button class="btn sec sm" data-nxbc="${nxEsc(b.id)}">${nxIco('cartao', 16)} Recarga</button>`);
          head.querySelector('[data-nxbc]').onclick = () => editarCartao(b, voltar);
        }
      });
      painel(a, voltar);
    } catch (e) { console.warn('[NEXUM benefícios]', e); }
    return r;
  };
})();
