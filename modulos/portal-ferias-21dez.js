/* Portal do Colaborador: férias com aprovação do gestor e OLIVIA explicando o holerite linha por linha (20/12).
   Férias
   - "Solicitar férias" mostra, antes de enviar: período, volta ao trabalho, pagamento até 2 dias antes (art. 145 da CLT),
     valor estimado e as regras da CLT (saldo, 5 a 30 dias, divisão em até 3 partes com uma de 14 dias ou mais,
     início proibido nos 2 dias antes de feriado ou folga, venda de no máximo 10 dias). O que fere a CLT não deixa enviar.
   - O pedido vai para o gestor ou o RH (o RH vê e aprova no menu Férias ou Planejamento de férias). Aprovado, o aviso e
     o recibo chegam em Documentos para assinar, com um atalho na própria tela de Férias.
   OLIVIA e o holerite
   - A OLIVIA do chat passa a conhecer os dois últimos holerites, linha por linha, e explica por que o valor mudou.
   - "Entenda seu holerite" vira "OLIVIA explica seu holerite", com a tabela do que mudou em cada linha (funciona mesmo
     sem a IA). No holerite aberto, botão "Perguntar à OLIVIA".
   Nada aqui mexe no ponto, na biometria nem nos cálculos da folha. Voltar: tirar a linha deste arquivo no nexum_portal.html. */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof G !== 'function' || typeof modal !== 'function') return;

  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const R2 = (v) => Math.round(100 * (+v || 0)) / 100;
  const prim = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const ICO = {
    ok: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    alerta: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
    doc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    olivia: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>',
    seta: (sobe) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${sobe ? 'M12 19V5M5 12l7-7 7 7' : 'M12 5v14M19 12l-7 7-7-7'}"/></svg>`
  };

  document.head.insertAdjacentHTML('beforeend', `<style>
    .pf21-ck{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
    .pf21-ck li{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.45}
    .pf21-ck li svg{flex:none;margin-top:2px}.pf21-ck .bad{background:#FDECEC;color:#B42318}.pf21-ck .warn{background:#FFF4E5;color:#8A5A00}.pf21-ck .ok{background:#EAF7F0;color:#1E6B45}
    .pf21-res{margin-top:10px}.pf21-dt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.pf21-dt div{background:#F5F8FF;border-radius:12px;padding:8px 10px}.pf21-dt span{display:block;font-size:12px;color:var(--mut,#6B7280)}.pf21-dt b{font-size:14px}
    .hx21{width:100%;border-collapse:collapse;font-size:13px;margin:4px 0 6px}.hx21 th{font-size:11.5px;color:var(--mut,#6B7280);font-weight:600;text-align:right;padding:4px 6px;border-bottom:1px solid var(--line,#E2E7F1)}.hx21 th:first-child{text-align:left}
    .hx21 td{padding:7px 6px;border-bottom:1px solid var(--line,#E2E7F1);vertical-align:top;text-align:right;white-space:nowrap}.hx21 td:first-child{text-align:left;white-space:normal}
    .hx21 .ex{display:block;color:var(--mut,#6B7280);font-size:12px;line-height:1.45;margin-top:2px;white-space:normal}.hx21 .df{display:inline-flex;align-items:center;gap:2px;font-weight:600}.hx21 .up{color:#1E6B45}.hx21 .dn{color:#B42318}.hx21 tr.mud td:first-child b{color:var(--pri,#1F5FE8)}
    .hx21-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#F5F8FF;border-radius:14px;padding:10px 12px;margin-bottom:8px}.hx21-top b{font-size:15px}
    details.hx21-d summary{cursor:pointer;font-weight:600;margin:6px 0;color:var(--pri,#1F5FE8)}
  </style>`);

  /* =============================== FÉRIAS =============================== */
  const folgaOuFeriado = (d) => { try { return typeof turnoDia === 'function' && !turnoDia(P.c, d, P.cfg); } catch (e) { return false; } };

  function checar(p) {
    const erros = [], avisos = [], ok = [];
    const dias = Math.round(N(p.dias)), abono = !!p.abono, ini = p.inicio ? pd(p.inicio) : null;
    const st = statusFerias(P.c, G('ferias')) || {};
    const r = { erros, avisos, ok, dias, abono, st };
    if (!ini || isNaN(ini)) { erros.push('Escolha a data de início.'); return r; }
    r.fim = iso(addD(ini, dias - 1)); r.retorno = iso(addD(ini, dias)); r.pagarAte = iso(addD(ini, -2));
    if (abono && dias > 20) erros.push('Para vender 10 dias, as férias ficam com no máximo 20 dias (CLT, art. 143).');
    const usa = dias + (abono ? 10 : 0);
    if (!st.saldo) erros.push(st.proximo ? `Você ainda não tem saldo. O direito completa em ${fd(iso(st.proximo))}.` : 'Você não tem saldo de férias agora.');
    else if (usa > st.saldo) erros.push(`O pedido usa ${usa} dias, e o seu saldo é de ${st.saldo} dias.`);
    else ok.push(`Seu saldo: ${st.saldo} dias. Depois deste pedido, ficam ${st.saldo - usa}.`);
    const aq = st.aquis ? iso(st.aquis) : '';
    const ant = G('ferias').filter((f) => f.colabId === me() && aq && f.aquis === aq);
    const usadoAq = ant.reduce((t, f) => t + N(f.dias) + (f.abono ? 10 : 0), 0);
    if (st.saldo && usa <= st.saldo) {
      const periodos = ant.length + 1, sobra = Math.max(0, 30 - usadoAq - usa), tem14 = ant.some((f) => N(f.dias) >= 14) || dias >= 14;
      if (usadoAq + usa > 30) erros.push(`Neste período restam ${Math.max(0, 30 - usadoAq)} dias. Peça até esse número agora e o restante depois.`);
      else if (periodos > 3 || (sobra > 0 && periodos === 3)) erros.push('As férias podem ser divididas em no máximo 3 partes (CLT, art. 134). Junte os dias que faltam neste pedido.');
      else if (sobra > 0 && sobra < 5) erros.push(`Sobrariam ${sobra} dias, e cada parte das férias precisa ter pelo menos 5 dias (CLT, art. 134).`);
      else if (!tem14 && sobra < 14) erros.push('Uma das partes das férias precisa ter pelo menos 14 dias seguidos (CLT, art. 134). Aumente este pedido.');
      else if (sobra > 0) ok.push(`Você vai dividir as férias: sobram ${sobra} dias para depois.${!tem14 ? ' A próxima parte precisa ter pelo menos 14 dias.' : ''}`);
    }
    if ([1, 2].some((k) => folgaOuFeriado(addD(ini, k)))) erros.push(`As férias não podem começar em ${fd(p.inicio)}, porque um dos 2 dias seguintes é folga ou feriado (CLT, art. 134). Escolha outro dia.`);
    const antec = diffD(hoje(), ini);
    if (antec < 1) erros.push('Escolha uma data a partir de amanhã.');
    else if (antec < 30) avisos.push(`Faltam ${antec} dias. A empresa costuma avisar as férias com 30 dias de antecedência (CLT, art. 135), então pedidos em cima da hora dependem da aprovação.`);
    if (st.limite && addD(ini, dias - 1) > st.limite) avisos.push(`O prazo para tirar estas férias vai até ${fd(iso(st.limite))}. Parte do pedido passa dessa data.`);
    if (G('solic').some((s) => s.colabId === me() && s.tipo === 'ferias' && s.status === 'pendente')) avisos.push('Você já tem um pedido de férias aguardando resposta.');
    return r;
  }

  function abrirPedido(tela) {
    const st = statusFerias(P.c, G('ferias')) || {};
    const max = Math.max(5, Math.min(30, st.saldo || 30));
    const op = []; for (let d = max; d >= 5; d--) op.push([d, `${d} dias`]);
    let ini = addD(hoje(), 35); for (let i = 0; i < 10 && [1, 2].some((k) => folgaOuFeriado(addD(ini, k))); i++) ini = addD(ini, 1);
    modal('Pedir férias', `<div class="grid">
        <div class="fld"><label for="pf21-i">Primeiro dia de férias</label><input class="inp" type="date" id="pf21-i" value="${iso(ini)}" min="${iso(addD(hoje(), 1))}"></div>
        <div class="fld"><label for="pf21-d">Quantos dias</label><select class="inp" id="pf21-d">${op.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div></div>
      <label class="check"><input type="checkbox" id="pf21-ab"> Vender 10 dias (abono pecuniário)</label>
      <label class="check"><input type="checkbox" id="pf21-13"> Receber a 1ª parcela do 13º junto</label>
      <div class="fld"><label for="pf21-o">Observação</label><input class="inp" id="pf21-o" maxlength="200" placeholder="Opcional, por exemplo: viagem marcada"></div>
      <div id="pf21-r"></div>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pf21-ok">Enviar pedido</button>',
      onMount: (m) => {
        const ler = () => {
          const ab = m.querySelector('#pf21-ab').checked; let d = +m.querySelector('#pf21-d').value;
          if (ab && d > 20) { m.querySelector('#pf21-d').value = 20; d = 20; }
          return { inicio: m.querySelector('#pf21-i').value, dias: d, abono: ab, adiant13: m.querySelector('#pf21-13').checked };
        };
        const pintar = () => {
          const p = ler(), ck = checar(p);
          let val = '';
          try {
            const t = calcFerias(P.c, p.dias, p.abono, p.adiant13);
            val = `<div class="res pf21-res"><div class="h"><span>Valor estimado</span><span></span></div><div><span>Férias + 1/3</span><span>${brl(R2(t.v + t.terco))}</span></div>${p.abono ? `<div><span>Abono + 1/3</span><span>${brl(R2(t.ab + t.abT))}</span></div>` : ''}${t.d13 ? `<div><span>1ª parcela do 13º</span><span>${brl(t.d13)}</span></div>` : ''}<div><span>Descontos (INSS e IRRF)</span><span>− ${brl(R2(t.inss + t.irrf))}</span></div><div class="tot"><span>Líquido estimado</span><span>${brl(t.liq)}</span></div></div><p class="hint" style="margin:6px 0 0">O RH confirma o valor no recibo. Comissões e horas extras dos últimos 12 meses podem aumentar o valor.</p>`;
          } catch (e) { self.__eng && __eng(e); }
          m.querySelector('#pf21-r').innerHTML = (ck.fim ? `<div class="pf21-dt"><div><span>Férias</span><b>${fd(p.inicio)} a ${fd(ck.fim)}</b></div><div><span>Volta ao trabalho</span><b>${fd(ck.retorno)}</b></div><div><span>Pagamento até</span><b>${fd(ck.pagarAte)}</b></div><div><span>Quem aprova</span><b>Seu gestor ou o RH</b></div></div>` : '')
            + `<ul class="pf21-ck">${ck.erros.map((t) => `<li class="bad">${ICO.x}<span>${t}</span></li>`).join('')}${ck.avisos.map((t) => `<li class="warn">${ICO.alerta}<span>${t}</span></li>`).join('')}${ck.ok.map((t) => `<li class="ok">${ICO.ok}<span>${t}</span></li>`).join('')}</ul>` + val;
          m.querySelector('#pf21-ok').disabled = !!ck.erros.length;
          return { p, ck };
        };
        m.querySelectorAll('input,select').forEach((el) => { el.addEventListener('input', pintar); el.addEventListener('change', pintar); });
        pintar();
        m.querySelector('#pf21-ok').onclick = () => {
          const { p, ck } = pintar();
          if (ck.erros.length) return toast(ck.erros[0], true);
          novaSolic('ferias', { ...p, obs: m.querySelector('#pf21-o').value.trim(), pagarAte: ck.pagarAte });
          closeModal(true); toast('Pedido de férias enviado. A resposta aparece aqui em Férias.');
          try { vFerias(tela); } catch (e) { self.__eng && __eng(e); }
        };
      }
    });
  }

  function minhasSolic(tela) {
    const sec = [...tela.querySelectorAll('section.panel')].find((s) => /Minhas solicitações/.test((s.querySelector('h2') || {}).textContent || ''));
    if (!sec) return;
    const lista = G('solic').filter((s) => s.colabId === me() && s.tipo === 'ferias').sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
    const docsPend = G('docs').filter((d) => d.colabId === me() && d.status === 'pendente' && /^(Aviso|Recibo) de férias/.test(d.titulo || '')).length;
    sec.innerHTML = `<h2>Meus pedidos de férias</h2><ul class="list">${lista.map((s) => {
      const o = s.dados || {}, fim = o.inicio ? fd(iso(addD(pd(o.inicio), N(o.dias) - 1))) : '';
      const pill = s.status === 'aprovada' ? '<span class="pill ok">Aprovado</span>' : s.status === 'recusada' ? '<span class="pill bad">Recusado</span>' : '<span class="pill warn">Aguardando aprovação</span>';
      const det = s.status === 'pendente' ? 'Seu gestor ou o RH vai responder aqui.' : s.resposta ? E(s.resposta) : '';
      return `<li><div class="t"><div>${fd(o.inicio)} a ${fim} · ${o.dias} dias${o.abono ? ' + venda de 10' : ''}${o.adiant13 ? ' · 13º junto' : ''}</div><div>Pedido em ${fdt(s.criadoEm)}${det ? ' · ' + det : ''}</div></div>${pill}</li>`;
    }).join('')}</ul>${docsPend ? `<div class="row end" style="margin-top:12px"><button class="btn" id="pf21-docs">${ICO.doc}Assinar aviso e recibo (${docsPend})</button></div>` : ''}`;
    const b = sec.querySelector('#pf21-docs'); if (b) b.onclick = () => go('docs');
  }

  if (typeof vFerias === 'function') {
    const base = vFerias;
    vFerias = function (a) {
      const r = base.apply(this, arguments);
      try {
        const b = a.querySelector('#fe-sol');
        if (b) { b.textContent = 'Pedir férias'; b.onclick = () => abrirPedido(a); }
        minhasSolic(a);
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }

  /* =========================== HOLERITE: LINHA POR LINHA =========================== */
  const meus = () => G('holerites').filter((h) => h.colabId === me() && h.comp).sort((a, b) => a.comp.localeCompare(b.comp));
  const anterior = (h) => meus().filter((x) => x.comp < h.comp).pop() || null;

  function linhas(h) {
    const it = (h && h.item) || {}, f = folhaItem(it);
    return { f, it, l: linhasHolerite(it, f).map(([cod, desc, ref, v, d]) => ({ cod: String(cod), desc: String(desc), ref: String(ref || ''), v: R2(v), d: R2(d), val: R2(v ? v : -d) })) };
  }
  const chave = (x) => x.cod + '|' + x.desc.toLowerCase();

  function porQue(cod, desc, a, b, A, B) {
    const ref = a && a.ref ? ` (${a.ref})` : '';
    const mudou = b && a ? (Math.abs(a.val - b.val) >= 0.01) : true;
    const pt = A.it.ponto || {}, ptb = (B && B.it.ponto) || {};
    switch (cod) {
      case '101': {
        const fa = N(pt.faltasN), fb = N(ptb.faltasN);
        if (b && mudou && N(A.it.sal) !== N(B.it.sal)) return `Salário do mês${ref}. Mudou porque o salário base passou de ${brl(N(B.it.sal))} para ${brl(N(A.it.sal))} (reajuste, novo cargo ou mês incompleto, como admissão, afastamento ou férias).`;
        return `Salário do mês. A referência mostra os dias pagos${fa ? `: 30 menos ${fa} falta(s)` : ''}.${b && fa !== fb ? ` No mês anterior foram ${fb} falta(s).` : ''}`;
      }
      case '010': return 'Comissões e adicionais variáveis lançados pelo RH neste mês. Mudam conforme as vendas e o que foi combinado.';
      case '020': return 'Adicionais fixos, como gratificação, insalubridade ou periculosidade.';
      case '050': return `Horas extras pagas com 50% a mais (CLT, art. 59)${pt.he50h ? `: ${String(pt.he50h).replace('.', ',')} hora(s) neste mês` : ''}${b && ptb.he50h ? `, contra ${String(ptb.he50h).replace('.', ',')} no mês anterior` : ''}.`;
      case '051': return `Horas extras com 100% a mais, de domingos ou feriados trabalhados sem folga para compensar${pt.he100h ? ` (${String(pt.he100h).replace('.', ',')} hora(s))` : ''}.`;
      case '052': return 'Adicional noturno: pelo menos 20% a mais nas horas entre 22h e 5h (CLT, art. 73).';
      case '053': return 'Reflexo das horas extras e adicionais no descanso semanal remunerado (Lei 605/1949 e Súmula 172 do TST). Sobe e desce junto com as horas extras.';
      case '650': return 'Salário-família: valor pago pelo INSS por filho de até 14 anos, para quem ganha até o limite da lei.';
      case '660': return 'Reembolso de despesas que você pagou pela empresa. Não tem INSS nem Imposto de Renda.';
      case '201': return `Faltas sem justificativa aceita${pt.faltasN ? `: ${pt.faltasN} dia(s)` : ''}. Atestado entregue no prazo não é descontado.`;
      case '202': return 'Quem falta sem justificativa na semana perde o descanso remunerado daquela semana (Lei 605/1949, art. 6º).';
      case '203': return 'Atrasos e saídas antes do horário, acima da tolerância de 10 minutos por dia (CLT, art. 58).';
      case '204': return 'Dias de afastamento pelo INSS. A partir do 16º dia, quem paga é o INSS, não a empresa.';
      case '973': return `INSS, a contribuição para a sua aposentadoria. É calculado por faixas, sobre o total de ganhos menos faltas e atrasos${a && a.ref ? `, e neste mês deu ${a.ref} do total` : ''}. Se os ganhos mudam, o INSS muda junto.`;
      case '987': return 'Imposto de Renda retido na fonte, calculado sobre os ganhos menos o INSS, os dependentes e a pensão. Desde 2026, quem ganha até R$ 5.000 por mês fica isento, e há desconto parcial até R$ 7.350 (Lei 15.270/2025).';
      case '310': return 'Pensão alimentícia determinada pela Justiça, repassada pela empresa.';
      case '320': return 'Sua parte no vale-refeição, vale-alimentação ou plano de saúde.';
      case '330': return 'Contribuição assistencial ao sindicato, quando prevista na convenção coletiva e você não se opôs.';
      case '390': return 'Adiantamento (vale) pago no meio do mês e outros descontos que você autorizou.';
    }
    const t = desc.toLowerCase();
    if (/consign|cr[eé]dito do trabalhador/.test(t)) return 'Parcela do empréstimo consignado (Crédito do Trabalhador) que você contratou.';
    if (/compra/.test(t)) return 'Compra com desconto em folha que você autorizou.';
    if (/caixa|quebra/.test(t)) return 'Diferença de caixa descontada conforme o acordo assinado.';
    if (+cod >= 21 && +cod < 50) return 'Adicional lançado pelo RH neste mês.';
    return a && a.d ? 'Desconto lançado pelo RH neste mês.' : 'Valor lançado pelo RH neste mês.';
  }

  function comparar(h, ant) {
    const A = linhas(h), B = ant ? linhas(ant) : null;
    const mapB = new Map(B ? B.l.map((x) => [chave(x), x]) : []), vistos = new Set(), rows = [];
    A.l.forEach((a) => { const b = mapB.get(chave(a)) || null; vistos.add(chave(a)); rows.push({ cod: a.cod, desc: a.desc, a, b }); });
    if (B) B.l.forEach((b) => { if (!vistos.has(chave(b))) rows.push({ cod: b.cod, desc: b.desc, a: null, b }); });
    rows.forEach((r) => {
      r.atual = r.a ? r.a.val : 0; r.antes = r.b ? r.b.val : 0; r.dif = R2(r.atual - r.antes);
      r.tipo = (r.a || r.b).v ? 'p' : 'd';
      r.ex = porQue(r.cod, r.desc, r.a, r.b, A, B);
    });
    const liq = R2(A.f.liq), liqAnt = B ? R2(B.f.liq) : null;
    return { mes: mesNome(h.comp), mesAnt: ant ? mesNome(ant.comp) : '', rows, liq, liqAnt, difLiq: B ? R2(liq - liqAnt) : null, bruto: R2(A.f.bruto), desc: R2(A.f.desc), fgts: R2(A.f.fgts), fgtsAnt: B ? R2(B.f.fgts) : null,
      mudancas: B ? rows.filter((r) => Math.abs(r.dif) >= 0.01).sort((x, y) => Math.abs(y.dif) - Math.abs(x.dif)) : [] };
  }

  const sinal = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + brl(Math.abs(v));
  
  function textoComparacao(c) {
    const out = [];
    if (c.liqAnt == null) {
      out.push(`Seu holerite de ${c.mes}: ganhos de ${brl(c.bruto)}, descontos de ${brl(c.desc)} e líquido de ${brl(c.liq)}. Não há holerite anterior para comparar.`);
      c.rows.forEach((r) => out.push(`- ${r.desc} (${brl(Math.abs(r.atual))}): ${r.ex}`));
    } else {
      const d = c.difLiq;
      out.push(Math.abs(d) < 0.01 ? `Seu líquido de ${c.mes} foi ${brl(c.liq)}, igual ao de ${c.mesAnt}.` : `Seu líquido de ${c.mes} foi ${brl(c.liq)}, ${brl(Math.abs(d))} ${d > 0 ? 'a mais' : 'a menos'} que em ${c.mesAnt} (${brl(c.liqAnt)}).`);
      if (c.mudancas.length) {
        out.push('O que mudou, do que mais pesou para o que menos pesou:');
        c.mudancas.slice(0, 8).forEach((r) => {
          const nolq = r.dif > 0 ? 'aumenta' : 'diminui';
          out.push(`- ${r.desc}: de ${brl(Math.abs(r.antes))} para ${brl(Math.abs(r.atual))} (${r.tipo === 'p' ? 'ganho' : 'desconto'}; isso ${nolq} o líquido). ${r.ex}`);
        });
      } else out.push('Nenhuma linha mudou de valor.');
    }
    if (c.fgts) out.push(`FGTS do mês: ${brl(c.fgts)}. A empresa deposita na sua conta do FGTS; esse valor não sai do seu salário.`);
    return out.join('\n');
  }

  function tabelaHtml(c) {
    const lin = (r) => {
      const df = c.liqAnt == null ? '' : Math.abs(r.dif) < 0.01 ? '<span class="hint">igual</span>' : `<span class="df ${r.dif > 0 ? 'up' : 'dn'}" title="${r.dif > 0 ? 'Aumenta' : 'Diminui'} o líquido">${ICO.seta(Math.abs(r.atual) > Math.abs(r.antes))}${brl(Math.abs(r.dif))}</span>`;
      return `<tr class="${Math.abs(r.dif) >= 0.01 && c.liqAnt != null ? 'mud' : ''}"><td><b>${E(r.desc)}</b>${r.a && r.a.ref ? ` <span class="hint">${E(r.a.ref)}</span>` : ''}<span class="ex">${E(r.ex)}</span></td>${c.liqAnt != null ? `<td>${r.b ? (r.tipo === 'd' ? '− ' : '') + brl(Math.abs(r.antes)) : '—'}</td>` : ''}<td>${r.a ? (r.tipo === 'd' ? '− ' : '') + brl(Math.abs(r.atual)) : '—'}</td>${c.liqAnt != null ? `<td>${df}</td>` : ''}</tr>`;
    };
    const ord = c.liqAnt == null ? c.rows : [...c.mudancas, ...c.rows.filter((r) => Math.abs(r.dif) < 0.01)];
    const topo = c.liqAnt == null ? `<div class="hx21-top"><span>Líquido de ${E(c.mes)}</span><b>${brl(c.liq)}</b></div>`
      : `<div class="hx21-top"><span>Líquido: ${brl(c.liqAnt)} em ${E(c.mesAnt)}, ${brl(c.liq)} em ${E(c.mes)}</span><b class="${c.difLiq >= 0 ? 'up' : 'dn'}" style="color:${c.difLiq >= 0 ? '#1E6B45' : '#B42318'}">${sinal(c.difLiq)}</b></div>`;
    return `${topo}<details class="hx21-d"${window.innerWidth >= 640 ? ' open' : ''}><summary>Linha por linha${c.liqAnt != null ? ` (${c.mudancas.length} mudou)` : ''}</summary><div style="max-height:30vh;overflow:auto"><table class="hx21"><thead><tr><th>Linha do holerite</th>${c.liqAnt != null ? `<th>${E(c.mesAnt.split(' ')[0])}</th>` : ''}<th>${E(c.mes.split(' ')[0])}</th>${c.liqAnt != null ? '<th>Diferença</th>' : ''}</tr></thead><tbody>${ord.map(lin).join('')}</tbody></table></div>
      ${c.fgts ? `<p class="hint" style="margin:4px 0 0">FGTS do mês: ${brl(c.fgts)}, depositado pela empresa. Não sai do seu salário.</p>` : ''}</details>`;
  }

  window.HOL21 = { comparar, textoComparacao, checarFerias: checar };

  // a IA da tela do holerite passa a receber cada linha e o que mudou
  if (typeof resumoHolerite === 'function') {
    const base = resumoHolerite;
    resumoHolerite = function (h) {
      const o = base.apply(this, arguments);
      try {
        const c = comparar(h, anterior(h));
        o.linhasDoHolerite = c.rows.map((r) => ({ linha: r.desc, codigo: r.cod, referencia: r.a ? r.a.ref : '', valor: r.a ? Math.abs(r.atual) : 0, tipo: r.tipo === 'p' ? 'ganho' : 'desconto' }));
        if (c.liqAnt != null) o.mudancasEmRelacaoAoMesAnterior = c.mudancas.map((r) => ({ linha: r.desc, antes: Math.abs(r.antes), agora: Math.abs(r.atual), tipo: r.tipo === 'p' ? 'ganho' : 'desconto', explicacao: r.ex }));
      } catch (e) { self.__eng && __eng(e); }
      return o;
    };
  }

  // sem IA (sem internet ou IA fora do ar): a OLIVIA responde com a conta linha por linha
  let holAtual = null;
  if (typeof iaPortal === 'function') {
    const base = iaPortal;
    iaPortal = async function (msgs, sis) {
      const r = await base.apply(this, arguments);
      if (r || !holAtual || !/^Você explica holerites/.test(String(sis || ''))) return r;
      try { return textoComparacao(comparar(holAtual, anterior(holAtual))); } catch (e) { return r; }
    };
  }
  if (typeof explicarHolerite === 'function') {
    const base = explicarHolerite;
    explicarHolerite = function (h) {
      holAtual = h;
      const r = base.apply(this, arguments);
      try {
        const m = document.querySelector('#modal-root .modal') || document.querySelector('#modal-root');
        const cx = m && m.querySelector('#hx-c');
        if (cx && !m.querySelector('.hx21-top')) {
          cx.insertAdjacentHTML('beforebegin', tabelaHtml(comparar(h, anterior(h))));
          const tt = m.querySelector('.modal-h h3');
          if (tt && /Entenda seu holerite/.test(tt.textContent)) tt.textContent = tt.textContent.replace('Entenda seu holerite', 'OLIVIA explica seu holerite');
          const hint = [...m.querySelectorAll('p.hint')].find((p) => /Respostas da IA/.test(p.textContent));
          if (hint) hint.textContent = 'A OLIVIA usa só os números do seu holerite. Se achar que há erro, fale com o RH pelo chat ou recuse o holerite com o motivo.';
        }
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }

  if (typeof ligarHoleriteIA === 'function') {
    const base = ligarHoleriteIA;
    ligarHoleriteIA = function (a) {
      const r = base.apply(this, arguments);
      try {
        const p = a.querySelector('#hx-p');
        if (p) {
          const b = p.querySelector('b'); if (b) b.textContent = 'OLIVIA explica seu holerite';
          const hn = p.querySelector('.hint'); if (hn) hn.textContent = 'Linha por linha, com o que mudou em relação ao mês anterior e por quê.';
          const go2 = p.querySelector('#hx-go'); if (go2) go2.textContent = 'Explicar';
        }
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }

  // no holerite aberto: botão "Perguntar à OLIVIA"
  document.addEventListener('click', (ev) => {
    const li = ev.target.closest && ev.target.closest('[data-hc]');
    if (!li) return;
    const h = G('holerites').find((x) => x.id === li.dataset.hc);
    if (!h) return;
    setTimeout(() => {
      const pr = document.querySelector('#modal-root #hl-pr');
      if (!pr || pr.parentNode.querySelector('#hl-ol21')) return;
      pr.insertAdjacentHTML('beforebegin', `<button class="btn sec" id="hl-ol21">${ICO.olivia}Perguntar à OLIVIA</button>`);
      pr.parentNode.querySelector('#hl-ol21').onclick = () => { closeModal(true); setTimeout(() => explicarHolerite(h), 60); };
    }, 60);
  }, true);

  /* =========================== OLIVIA DO CHAT =========================== */
  if (typeof atdSistema === 'function') {
    const base = atdSistema;
    atdSistema = function () {
      let s = base.apply(this, arguments);
      try {
        s = s.replace('Férias (pedir)', 'Férias (pedir férias: o pedido vai para o gestor ou o RH aprovar; aprovado, o aviso e o recibo chegam em Documentos para assinar)');
        const hs = meus(), h = hs[hs.length - 1];
        if (h) {
          const c = comparar(h, anterior(h));
          s += `\nHolerites do funcionário, já calculados pelo sistema (use só estes números):\n${textoComparacao(c)}\nQuando perguntarem por que o salário, o líquido ou um desconto veio diferente: comece pelo líquido dos dois meses e explique as linhas que mudaram, da que mais pesou para a que menos pesou, uma por linha, em palavras simples. Se a pessoa achar que há erro, sugira "Falar com o RH" ou recusar o holerite com o motivo. No fim, diga que o detalhe completo está em Holerites, no botão Explicar da OLIVIA.`;
        }
      } catch (e) { self.__eng && __eng(e); }
      return s;
    };
  }

  const ehPerguntaHolerite = (t) => {
    const e = ' ' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() + ' ';
    return /(holerite|contracheque|salario|liquido|pagamento|desconto|inss|irrf|imposto)/.test(e) && /(diferente|menor|maior|mudou|diminuiu|aumentou|caiu|subiu|por que|porque|explica|linha|veio|desconto)/.test(e) && !/(quando recebo|que dia|data de pagamento|adiantamento|assin)/.test(e);
  };
  if (typeof assistente === 'function') {
    const base = assistente;
    assistente = function (t) {
      try {
        if (ehPerguntaHolerite(t)) {
          const hs = meus(), h = hs[hs.length - 1];
          if (h) return textoComparacao(comparar(h, anterior(h))) + '\n\nO detalhe de cada linha está em Holerites, no botão Explicar. Se achar que há erro, escreva "falar com o RH".';
        }
      } catch (e) { self.__eng && __eng(e); }
      return base.apply(this, arguments);
    };
  }

  try {
    if (typeof ATD_ASS !== 'undefined' && ATD_ASS.holerite && !ATD_ASS.holerite.q.includes('Por que meu salário veio diferente este mês?'))
      ATD_ASS.holerite.q.unshift('Por que meu salário veio diferente este mês?');
    if (typeof ATD_ASS !== 'undefined' && ATD_ASS.ferias) ATD_ASS.ferias.c += ', aprovação do gestor, aviso e recibo de férias';
  } catch (e) { self.__eng && __eng(e); }
})();
