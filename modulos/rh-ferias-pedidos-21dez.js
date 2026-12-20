/* NEXUM RH: pedidos de férias pelo Portal, com aprovação do gestor e aviso e recibo prontos (20/12).
   - Férias e Planejamento de férias ganham o quadro "Pedidos de férias pelo Portal". O gestor vê só os pedidos das
     lojas dele (as mesmas lojas do cadastro do usuário); RH e administrador veem todos. Somente leitura só consulta.
   - Ao aprovar: o registro de férias é criado (o mesmo que o RH já criava) e o Aviso de férias e o Recibo de férias
     vão prontos para o Portal do funcionário assinar (Documentos). O mesmo acontece quando o RH aprova pelo menu
     Portal do Colaborador (modal de sempre).
   - Conferências da CLT antes de aprovar: aviso com 30 dias (art. 135), pagamento até 2 dias antes (art. 145),
     fracionamento em até 3 períodos, um com 14 dias ou mais e os outros com 5 ou mais (art. 134, § 1º), início
     proibido nos 2 dias antes de feriado ou folga (art. 134, § 3º), saldo, prazo de concessão (art. 137), abono de
     no máximo 10 dias (art. 143) e o limite de pessoas de férias por loja do Planejamento de férias.
   - O gestor não vê valores (ele já não vê salários no RH). A média das variáveis (art. 142) só o RH informa.
   Não mexe em cálculo de folha, ponto nem biometria. Sem regras novas do Firestore (gestor já grava solic, ferias e docs).
   Voltar: tirar a linha deste arquivo no index.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function' || typeof statusFerias !== 'function') return;

  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const ehRH = () => typeof can === 'function' && can('admin', 'rh');
  const podeDecidir = () => typeof can === 'function' && can('admin', 'rh', 'gestor') && (typeof podeEditar !== 'function' || podeEditar());
  const prim = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const ICO = {
    ok: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    alerta: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
    doc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>'
  };

  /* ---------- conferências da CLT ---------- */
  function lojaInfo(c) { return ((S.data.config.lojas || []).find((l) => l.id === (c && c.loja)) || null); }

  function checar(c, p, ignorarId) {
    const erros = [], avisos = [], ok = [];
    const dias = Math.round(N(p.dias)), abono = !!p.abono;
    const ini = p.inicio ? pd(p.inicio) : null;
    const r = { erros, avisos, ok, dias, abono, st: {} };
    if (!c) { erros.push('Funcionário não encontrado.'); return r; }
    const st = r.st = statusFerias(c) || {};
    if (!ini || isNaN(ini)) { erros.push('Escolha a data de início.'); return r; }
    const fim = addD(ini, dias - 1), retorno = addD(ini, dias), pagarAte = addD(ini, -2);
    Object.assign(r, { fim: iso(fim), retorno: iso(retorno), pagarAte: iso(pagarAte), aquis: st.aquis ? iso(st.aquis) : c.admissao });

    if (dias < 5 || dias > 30) erros.push('Cada período de férias precisa ter de 5 a 30 dias.');
    if (abono && dias > 20) erros.push('Com o abono (venda de 10 dias), as férias ficam com no máximo 20 dias (art. 143 da CLT).');

    const usa = dias + (abono ? 10 : 0);
    if (!st.saldo) erros.push(st.txt === 'Em aquisição' ? `Ainda não há saldo: o direito completa em ${st.aquis ? fd(iso(addM(st.aquis, 12))) : '—'}.` : 'Sem saldo de férias para este período.');
    else if (usa > st.saldo) erros.push(`O pedido usa ${usa} dias, e o saldo é de ${st.saldo} dias.`);
    else ok.push(`Saldo: ${st.saldo} dias. Depois do pedido, ficam ${st.saldo - usa}.`);

    // fracionamento (art. 134, § 1º): até 3 períodos; um com pelo menos 14 dias; os demais com pelo menos 5
    const anteriores = (S.data.ferias || []).filter((f) => f.colabId === c.id && f.id !== ignorarId && r.aquis && f.aquis === r.aquis);
    const usadoAq = anteriores.reduce((t, f) => t + N(f.dias) + (f.abono ? 10 : 0), 0);
    if (st.saldo && usa <= st.saldo && usadoAq + usa > 30) erros.push(`Neste período aquisitivo restam ${Math.max(0, 30 - usadoAq)} dias. Peça no máximo esse número agora e o restante depois.`);
    else if (st.saldo && usa <= st.saldo) {
      const periodos = anteriores.length + 1, sobra = Math.max(0, 30 - usadoAq - usa);
      const tem14 = anteriores.some((f) => N(f.dias) >= 14) || dias >= 14;
      if (periodos > 3) erros.push('As férias deste período aquisitivo já foram divididas em 3 partes, o máximo da CLT (art. 134, § 1º).');
      else if (sobra > 0 && periodos === 3) erros.push(`Este seria o 3º período e ainda sobrariam ${sobra} dias. Pela CLT, as férias podem ser divididas em no máximo 3 partes (art. 134, § 1º).`);
      else if (sobra > 0 && sobra < 5) erros.push(`Sobrariam ${sobra} dias, e cada período precisa ter pelo menos 5 dias (art. 134, § 1º).`);
      else if (!tem14 && sobra < 14) erros.push('Um dos períodos precisa ter pelo menos 14 dias seguidos (art. 134, § 1º). Com este pedido, isso não cabe mais no saldo.');
      else if (periodos > 1 || sobra > 0) ok.push(`Férias divididas: este é o ${periodos}º período deste período aquisitivo.${!tem14 ? ' O próximo precisa ter pelo menos 14 dias.' : ''}`);
    }

    // início proibido nos 2 dias antes de feriado ou folga (art. 134, § 3º)
    try {
      if (typeof feriasInicioVedado === 'function' && feriasInicioVedado(c, p.inicio))
        erros.push(`As férias não podem começar em ${fd(p.inicio)}, porque um dos 2 dias seguintes é feriado ou folga (art. 134, § 3º). Escolha outro dia de início.`);
    } catch (e) { self.__eng && __eng(e); }

    // aviso com 30 dias (art. 135) e pagamento até 2 dias antes (art. 145)
    const antec = diffD(hoje(), ini);
    if (antec < 0) erros.push('A data de início já passou.');
    else if (antec < 30) avisos.push(`Faltam ${antec} dias para o início. O aviso de férias deve ser dado com 30 dias de antecedência (art. 135). Como o pedido partiu do funcionário, o aviso registra isso.`);
    else ok.push(`Aviso com ${antec} dias de antecedência (mínimo de 30, art. 135).`);
    if (pagarAte < hoje()) avisos.push(`O pagamento deveria sair até ${fd(iso(pagarAte))} (2 dias antes do início, art. 145). Atrasar o pagamento obriga a pagar as férias em dobro (Súmula 450 do TST).`);
    else ok.push(`Pagamento até ${fd(iso(pagarAte))} (2 dias antes do início, art. 145).`);

    // prazo de concessão (art. 137)
    if (st.limite && fim > st.limite) avisos.push(`Termina depois do prazo de concessão (${fd(iso(st.limite))}). Os dias depois desse prazo são pagos em dobro (art. 137).`);

    // quantas pessoas da mesma loja já estão de férias no período (limite do Planejamento de férias)
    try {
      const lj = lojaInfo(c), max = N(lj && lj.maxFerias) || 1, a = iso(ini), b = iso(fim);
      const juntos = (S.data.ferias || []).filter((f) => {
        if (f.colabId === c.id || f.id === ignorarId) return false;
        const o = colabById(f.colabId);
        if (!o || (o.loja || '') !== (c.loja || '') || o.status === 'desligado') return false;
        const ff = iso(addD(pd(f.inicio), N(f.dias) - 1));
        return f.inicio <= b && ff >= a;
      }).map((f) => colabById(f.colabId).nome.split(' ')[0]);
      if (juntos.length >= max) avisos.push(`${lj ? E(lj.nome) : 'A equipe'} já tem ${juntos.length} pessoa(s) de férias nesse período (${E([...new Set(juntos)].join(', '))}). O limite combinado é ${max}.`);
    } catch (e) { self.__eng && __eng(e); }
    return r;
  }

  function calcular(c, p, media) {
    const m = Math.max(0, N(media));
    const base = m ? { ...c, salario: r2(N(c.salario) + m) } : c;
    return { ...calcFerias(base, Math.round(N(p.dias)), !!p.abono, !!p.adiant13), media: m, base: r2(N(c.salario) + m) };
  }

  /* ---------- aviso e recibo ---------- */
  const CSS = '<style>.f21d{font-family:Arial,Helvetica,sans-serif;color:#1B2436;font-size:13px;line-height:1.55}.f21d h2{text-align:center;font-size:16px;letter-spacing:.04em;margin:0 0 4px}.f21d .sub{text-align:center;color:#556;font-size:11.5px;margin:0 0 14px}.f21d table{width:100%;border-collapse:collapse;margin:10px 0}.f21d td,.f21d th{border:1px solid #C9CFDB;padding:6px 8px;text-align:left;vertical-align:top}.f21d th{background:#F1F4FA;font-weight:600}.f21d td.n,.f21d th.n{text-align:right;white-space:nowrap}.f21d .tot td{font-weight:700;background:#F7F9FC}.f21d .ass{display:flex;gap:30px;margin-top:34px}.f21d .ass div{flex:1;border-top:1px solid #333;padding-top:4px;text-align:center;font-size:11.5px}.f21d .nt{font-size:11.5px;color:#445;margin:8px 0}@media (max-width:560px){.f21d{font-size:12px}.f21d td,.f21d th{padding:5px 6px}.f21d .ass{gap:14px}}</style>';

  function cabecalho(c) {
    const emp = S.data.config.empresa || {};
    return `<table><tr><th style="width:26%">Empregador</th><td>${E(emp.nome || (S.tenant && S.tenant.nome) || '')}${emp.cnpj ? ` · CNPJ ${E(emp.cnpj)}` : ''}</td></tr>
      <tr><th>Empregado</th><td>${E(c.nome)}${c.cpf ? ` · CPF ${E(c.cpf)}` : ''}</td></tr>
      <tr><th>Cargo</th><td>${E(c.cargo || '—')}${c.admissao ? ` · admitido(a) em ${fd(c.admissao)}` : ''}</td></tr></table>`;
  }
  const local = () => { const emp = S.data.config.empresa || {}; return `${E(emp.cidade || '')}${emp.cidade ? ', ' : ''}${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}`; };

  function docAviso(c, rec, extra) {
    const aq = rec.aquis ? pd(rec.aquis) : null, aqFim = aq ? iso(addD(addM(aq, 12), -1)) : '';
    const fim = iso(addD(pd(rec.inicio), rec.dias - 1)), ret = iso(addD(pd(rec.inicio), rec.dias));
    const antec = diffD(hoje(), pd(rec.inicio));
    return `${CSS}<div class="f21d"><h2>AVISO DE FÉRIAS</h2><p class="sub">Arts. 129 a 145 da Consolidação das Leis do Trabalho (CLT)</p>${cabecalho(c)}
      <p>Comunicamos que as suas férias serão concedidas conforme abaixo:</p>
      <table><tr><th style="width:42%">Período aquisitivo</th><td>${aq ? `${fd(rec.aquis)} a ${fd(aqFim)}` : '—'}</td></tr>
      <tr><th>Período de gozo</th><td><b>${fd(rec.inicio)} a ${fd(fim)}</b> (${rec.dias} dias corridos)${extra && extra.periodo > 1 ? ` · ${extra.periodo}º período deste período aquisitivo (art. 134, § 1º)` : ''}</td></tr>
      <tr><th>Retorno ao trabalho</th><td>${fd(ret)}</td></tr>
      <tr><th>Abono pecuniário (venda de 10 dias)</th><td>${rec.abono ? 'Sim, 10 dias, a pedido do empregado (art. 143)' : 'Não'}</td></tr>
      <tr><th>1ª parcela do 13º salário junto</th><td>${rec.adiant13 ? 'Sim, a pedido do empregado' : 'Não'}</td></tr>
      <tr><th>Pagamento das férias</th><td>Até <b>${fd(rec.pagarAte)}</b> (2 dias antes do início, art. 145)</td></tr></table>
      ${antec < 30 && extra && extra.pedido ? `<p class="nt">Aviso dado com ${Math.max(0, antec)} dias de antecedência porque as férias foram pedidas pelo empregado pelo Portal em ${fd(extra.pedido)}.</p>` : '<p class="nt">Aviso dado com pelo menos 30 dias de antecedência (art. 135).</p>'}
      <p>${local()}</p><div class="ass"><div>${E((S.data.config.empresa || {}).nome || 'Empregador')}</div><div>Ciente: ${E(c.nome)}</div></div></div>`;
  }

  function docRecibo(c, rec) {
    const t = rec.calc || calcFerias(c, rec.dias, !!rec.abono, !!rec.adiant13), fim = iso(addD(pd(rec.inicio), rec.dias - 1));
    const L = (d, ref, v, x) => `<tr><td>${d}${ref ? ` (${ref})` : ''}</td><td class="n">${v ? brl(v) : ''}</td><td class="n">${x ? brl(x) : ''}</td></tr>`;
    const prov = r2(N(t.v) + N(t.terco) + N(t.ab) + N(t.abT) + N(t.d13)), desc = r2(N(t.inss) + N(t.irrf));
    return `${CSS}<div class="f21d"><h2>RECIBO DE FÉRIAS</h2><p class="sub">Art. 145 da CLT</p>${cabecalho(c)}
      <p>Férias de <b>${fd(rec.inicio)} a ${fd(fim)}</b> (${rec.dias} dias), período aquisitivo iniciado em ${rec.aquis ? fd(rec.aquis) : '—'}.${t.media ? ` Base: salário mais a média das variáveis dos últimos 12 meses (${brl(t.media)}), art. 142.` : ''}</p>
      <table><tr><th>Descrição</th><th class="n">Proventos</th><th class="n">Descontos</th></tr>
      ${L('Férias', `${rec.dias} dias`, t.v)}${L('1/3 constitucional sobre as férias', '', t.terco)}
      ${rec.abono ? L('Abono pecuniário (art. 143)', '10 dias', t.ab) + L('1/3 sobre o abono', '', t.abT) : ''}
      ${N(t.d13) ? L('1ª parcela do 13º salário', '', t.d13) : ''}
      ${L('INSS', '', 0, t.inss)}${L('Imposto de Renda (IRRF)', '', 0, t.irrf)}
      <tr class="tot"><td>Totais</td><td class="n">${brl(prov)}</td><td class="n">${brl(desc)}</td></tr>
      <tr class="tot"><td>Valor líquido</td><td class="n" colspan="2">${brl(t.liq)}</td></tr></table>
      <p class="nt">${rec.abono ? 'O abono pecuniário e o seu 1/3 não têm desconto de INSS nem de IRRF. ' : ''}O pagamento é feito até ${fd(rec.pagarAte)}, 2 dias antes do início das férias (art. 145).</p>
      <p>Declaro que recebi de ${E((S.data.config.empresa || {}).nome || 'meu empregador')} o valor líquido acima, referente às minhas férias.</p>
      <p>${local()}</p><div class="ass"><div>${E((S.data.config.empresa || {}).nome || 'Empregador')}</div><div>${E(c.nome)}</div></div></div>`;
  }

  /* ---------- aprovar: registro + aviso + recibo no Portal ---------- */
  function aprovar(solic, media) {
    const c = colabById(solic.colabId), o = solic.dados || {};
    const ck = checar(c, o);
    if (ck.erros.length) return { erro: ck.erros[0] };
    const periodo = (S.data.ferias || []).filter((f) => f.colabId === c.id && f.aquis === ck.aquis).length + 1;
    const rec = {
      id: uid(), colabId: c.id, inicio: o.inicio, dias: ck.dias, abono: !!o.abono, adiant13: !!o.adiant13,
      aquis: ck.aquis, calc: calcular(c, o, media), pagarAte: ck.pagarAte, solicId: solic.id,
      aprovadoEm: new Date().toISOString(), aprovadoPor: S.user.nome, aprovadoPapel: S.user.role
    };
    S.data.ferias.push(rec);
    let enviados = 0;
    try {
      rec.avisoDoc = enviarDoc(c, `Aviso de férias (${fd(rec.inicio)} a ${fd(ck.fim)})`, docAviso(c, rec, { periodo, pedido: solic.criadoEm }), 'documento', true);
      rec.reciboDoc = enviarDoc(c, `Recibo de férias (${fd(rec.inicio)} a ${fd(ck.fim)})`, docRecibo(c, rec), 'documento', true);
      enviados = 2;
    } catch (e) { self.__eng && __eng(e); }
    save('ferias');
    solic.dados = { ...o, feriasId: rec.id, pagarAte: rec.pagarAte };
    try { audit(`Aprovou as férias de ${c.nome} (${fd(rec.inicio)} a ${fd(ck.fim)}) e enviou o aviso e o recibo ao Portal`); } catch (e) { self.__eng && __eng(e); }
    const portalOk = c.portal && c.portal.ativo;
    return { rec, msg: `Férias aprovadas. ${enviados ? (portalOk ? 'O aviso e o recibo foram para o Portal de ' + prim(c.nome) + ' assinar.' : 'O aviso e o recibo estão em Contratos e documentos (o funcionário ainda não tem acesso ao Portal).') : 'Gere o aviso e o recibo em Férias.'} Pague até ${fd(rec.pagarAte)}.` };
  }

  function respostaPadrao(r) {
    return r ? `Férias aprovadas de ${fd(r.inicio)} a ${fd(iso(addD(pd(r.inicio), r.dias - 1)))}. O aviso e o recibo estão em Documentos para você assinar. O pagamento sai até ${fd(r.pagarAte)}.` : '';
  }

  /* ---------- tela de decisão ---------- */
  function blocoChecagem(ck) {
    const li = (cls, ic, t) => `<li class="f21-${cls}">${ic}<span>${t}</span></li>`;
    return `<ul class="f21-ck">${ck.erros.map((t) => li('bad', ICO.x, t)).join('')}${ck.avisos.map((t) => li('warn', ICO.alerta, t)).join('')}${ck.ok.map((t) => li('ok', ICO.ok, t)).join('')}</ul>`;
  }

  function blocoValores(c, o) {
    if (!ehRH()) return '<p class="hint">Os valores aparecem para o RH e no recibo que vai ao funcionário.</p>';
    return `<div class="fld" style="margin-top:10px"><label for="f21-med">Média das variáveis dos últimos 12 meses (comissões, horas extras, adicionais), art. 142</label><input class="inp" id="f21-med" type="number" step="0.01" min="0" value="0"></div><div id="f21-val"></div>`;
  }
  function pintarValores(box, c, o) {
    const v = box.querySelector('#f21-val'); if (!v) return;
    const t = calcular(c, o, (box.querySelector('#f21-med') || {}).value);
    v.innerHTML = `<div class="res"><div><span>Férias + 1/3</span><span>${brl(r2(t.v + t.terco))}</span></div>${o.abono ? `<div><span>Abono + 1/3</span><span>${brl(r2(t.ab + t.abT))}</span></div>` : ''}${N(t.d13) ? `<div><span>1ª parcela do 13º</span><span>${brl(t.d13)}</span></div>` : ''}<div><span>INSS e IRRF</span><span>− ${brl(r2(t.inss + t.irrf))}</span></div><div class="tot"><span>Líquido do recibo</span><span>${brl(t.liq)}</span></div></div>`;
  }

  function decidir(solic, depois) {
    const c = colabById(solic.colabId), o = solic.dados || {};
    if (!c) return toast('Funcionário não encontrado.', true);
    const ck = checar(c, o);
    modal(`Férias de ${c.nome}`, `<div class="res" style="margin-bottom:12px">
        <div><span class="hint">Período pedido</span><b>${fd(o.inicio)} a ${fd(ck.fim)} (${ck.dias} dias)</b></div>
        <div><span class="hint">Volta ao trabalho</span><span>${fd(ck.retorno)}</span></div>
        <div><span class="hint">Vender 10 dias (abono)</span><span>${o.abono ? 'Sim' : 'Não'}</span></div>
        <div><span class="hint">1ª parcela do 13º junto</span><span>${o.adiant13 ? 'Sim' : 'Não'}</span></div>
        <div><span class="hint">Pedido em</span><span>${new Date(solic.criadoEm).toLocaleString('pt-BR')}</span></div>
        ${o.obs ? `<div><span class="hint">Observação</span><span>${E(o.obs)}</span></div>` : ''}</div>
      <h3 style="margin:4px 0 6px;font-size:14px">Conferência da CLT</h3>${blocoChecagem(ck)}${blocoValores(c, o)}
      <div class="fld" style="margin-top:12px"><label for="f21-r">Resposta ao funcionário</label><textarea class="inp" id="f21-r" placeholder="Opcional ao aprovar. Ao recusar, explique o motivo e, se puder, sugira outra data."></textarea></div>
      <p class="hint" style="margin:6px 0 0">${ICO.doc} Ao aprovar, o Aviso de férias e o Recibo de férias vão prontos para o Portal de ${E(prim(c.nome))} assinar.</p>`, {
      size: 'lg',
      foot: `<button class="btn sec" id="f21-no" style="color:var(--bad)">Recusar</button><button class="btn" id="f21-ok"${ck.erros.length ? ' disabled title="Corrija os pontos em vermelho antes de aprovar"' : ''}>Aprovar e enviar aviso e recibo</button>`,
      onMount: (m) => {
        const med = m.querySelector('#f21-med');
        if (med) { med.oninput = () => pintarValores(m, c, o); pintarValores(m, c, o); }
        m.querySelector('#f21-ok').onclick = () => {
          if (solic.status !== 'pendente') return toast('Este pedido já foi decidido.', true);
          const r = aprovar(solic, med ? med.value : 0);
          if (r.erro) return toast(r.erro, true);
          Object.assign(solic, { status: 'aprovada', resposta: m.querySelector('#f21-r').value.trim() || respostaPadrao(r.rec), decididoEm: new Date().toISOString(), decididoPor: S.user.nome });
          save('solic'); closeModal(); toast(r.msg); try { atualizarBadge(); } catch (e) { self.__eng && __eng(e); }
          depois && depois();
        };
        m.querySelector('#f21-no').onclick = () => {
          const t = m.querySelector('#f21-r').value.trim();
          if (t.length < 5) return toast('Explique o motivo da recusa na resposta ao funcionário.', true);
          if (solic.status !== 'pendente') return toast('Este pedido já foi decidido.', true);
          Object.assign(solic, { status: 'recusada', resposta: t, decididoEm: new Date().toISOString(), decididoPor: S.user.nome });
          save('solic');
          try { audit(`Recusou as férias de ${c.nome} (${fd(o.inicio)}, ${o.dias} dias)`); } catch (e) { self.__eng && __eng(e); }
          closeModal(); toast('Pedido recusado. O funcionário vê a resposta no Portal.');
          try { atualizarBadge(); } catch (e) { self.__eng && __eng(e); }
          depois && depois();
        };
      }
    });
  }

  /* ---------- quadro de pedidos ---------- */
  function pedidos() {
    return (S.data.solic || []).filter((s) => s.tipo === 'ferias' && s.status === 'pendente').filter((s) => {
      const c = colabById(s.colabId); return c && (typeof noEscopoLoja !== 'function' || noEscopoLoja(c));
    }).sort((a, b) => String((a.dados || {}).inicio).localeCompare(String((b.dados || {}).inicio)));
  }
  function decididosRecentes() {
    const lim = iso(addD(hoje(), -30));
    return (S.data.solic || []).filter((s) => s.tipo === 'ferias' && s.status !== 'pendente' && String(s.decididoEm || '').slice(0, 10) >= lim).filter((s) => {
      const c = colabById(s.colabId); return c && (typeof noEscopoLoja !== 'function' || noEscopoLoja(c));
    }).sort((a, b) => String(b.decididoEm).localeCompare(String(a.decididoEm))).slice(0, 5);
  }

  function quadro(box, redesenhar) {
    if (!box || box.querySelector('#f21-q')) return;
    const lista = pedidos(), dec = decididosRecentes(), pode = podeDecidir();
    if (!lista.length && !dec.length && !can('gestor')) return;
    const linha = (s) => {
      const c = colabById(s.colabId), o = s.dados || {}, ck = checar(c, o);
      const sit = ck.erros.length ? `<span class="pill bad">${ck.erros.length} ponto(s) a corrigir</span>` : ck.avisos.length ? `<span class="pill warn">conferir</span>` : '<span class="pill ok">dentro da CLT</span>';
      const lj = lojaInfo(c);
      return `<li><div class="f21-ic">${ICO.cal}</div><div class="t"><div><b>${E(c.nome)}</b>${lj ? ` <span class="hint">· ${E(lj.nome)}</span>` : ''}</div><div>${fd(o.inicio)} a ${fd(ck.fim)} · ${ck.dias} dias${o.abono ? ' + venda de 10' : ''}${o.adiant13 ? ' · 13º junto' : ''} · pedido em ${fd(String(s.criadoEm).slice(0, 10))}</div></div>${sit}${pode ? `<button class="btn sm" data-f21="${E(s.id)}">Decidir</button>` : ''}</li>`;
    };
    const ld = (s) => {
      const c = colabById(s.colabId), o = s.dados || {};
      return `<li><div class="t"><div>${E(c.nome)} · ${fd(o.inicio)}, ${o.dias} dias</div><div>${s.status === 'aprovada' ? 'Aprovado' : 'Recusado'} por ${E(s.decididoPor || '—')} em ${fd(String(s.decididoEm).slice(0, 10))}</div></div><span class="pill ${s.status === 'aprovada' ? 'ok' : 'bad'}">${s.status === 'aprovada' ? 'Aprovado' : 'Recusado'}</span></li>`;
    };
    box.insertAdjacentHTML('afterbegin', `<section class="panel" id="f21-q"><div class="panel-head"><h2>Pedidos de férias pelo Portal</h2>${lista.length ? `<span class="pill warn">${lista.length} aguardando</span>` : ''}<span class="sp"></span></div>
      <p class="hint" style="margin:0 0 8px">${can('gestor') ? 'Pedidos da sua equipe. ' : ''}Ao aprovar, o aviso e o recibo de férias vão prontos para o funcionário assinar no Portal. Pague até 2 dias antes do início (art. 145).</p>
      ${lista.length ? `<ul class="list f21-l">${lista.map(linha).join('')}</ul>` : '<div class="empty" style="padding:14px">Nenhum pedido aguardando.</div>'}
      ${dec.length ? `<details style="margin-top:10px"><summary class="hint" style="cursor:pointer">Decididos nos últimos 30 dias (${dec.length})</summary><ul class="list">${dec.map(ld).join('')}</ul></details>` : ''}</section>`);
    box.querySelectorAll('[data-f21]').forEach((b) => b.onclick = () => {
      const s = (S.data.solic || []).find((x) => x.id === b.dataset.f21); if (s) decidir(s, redesenhar);
    });
  }

  /* botão "Enviar aviso e recibo ao Portal" nos registros de férias já lançados (menu Férias) */
  function botoesEnvio(box) {
    if (!ehRH() || !podeDecidir()) return;
    box.querySelectorAll('[data-rec]').forEach((b) => {
      const r = (S.data.ferias || []).find((f) => f.id === b.dataset.rec);
      if (!r || r.avisoDoc || b.parentNode.querySelector('[data-f21env]') || r.inicio < iso(hoje())) return;
      const c = colabById(r.colabId); if (!c) return;
      b.insertAdjacentHTML('afterend', ` <button class="btn ghost sm" data-f21env="${E(r.id)}" title="Envia o aviso e o recibo para ${E(prim(c.nome))} assinar no Portal">${ICO.doc} Enviar ao Portal</button>`);
    });
    box.querySelectorAll('[data-f21env]').forEach((b) => b.onclick = () => {
      const r = (S.data.ferias || []).find((f) => f.id === b.dataset.f21env), c = r && colabById(r.colabId);
      if (!r || !c) return;
      const fim = iso(addD(pd(r.inicio), r.dias - 1));
      if (!r.pagarAte) r.pagarAte = iso(addD(pd(r.inicio), -2));
      if (!r.calc) r.calc = calcFerias(c, r.dias, !!r.abono, !!r.adiant13);
      r.avisoDoc = enviarDoc(c, `Aviso de férias (${fd(r.inicio)} a ${fd(fim)})`, docAviso(c, r, {}), 'documento', true);
      r.reciboDoc = enviarDoc(c, `Recibo de férias (${fd(r.inicio)} a ${fd(fim)})`, docRecibo(c, r), 'documento', true);
      save('ferias'); b.remove(); toast(`Aviso e recibo enviados ao Portal de ${prim(c.nome)}.`);
    });
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
    .f21-ck{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
    .f21-ck li{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.45}
    .f21-ck li svg{flex:none;margin-top:2px}.f21-ck .f21-bad{background:var(--bad-s,#FDECEC);color:var(--bad,#C62828)}
    .f21-ck .f21-warn{background:var(--warn-s,#FFF4E5);color:#8A5A00}.f21-ck .f21-ok{background:var(--ok-s,#EAF7F0);color:#1E6B45}
    .f21-l li{display:flex;align-items:center;gap:12px}.f21-l .t{flex:1;min-width:0}
    .f21-ic{width:36px;height:36px;border-radius:10px;background:var(--pri-s,#EEF3FD);color:var(--pri,#1250D4);display:grid;place-items:center;flex:none}
  </style>`);

  /* ---------- ganchos ---------- */
  if (typeof vFerias === 'function') {
    const base = vFerias;
    vFerias = function (a) { const r = base.apply(this, arguments); try { quadro(a, () => go('ferias')); botoesEnvio(a); } catch (e) { self.__eng && __eng(e); } return r; };
  }
  if (typeof vPlanFer === 'function') {
    const base = vPlanFer;
    vPlanFer = function (a) { const r = base.apply(this, arguments); try { quadro(a, () => vPlanFer(a)); } catch (e) { self.__eng && __eng(e); } return r; };
  }
  // menu Portal do Colaborador (modal de sempre): mesma conferência e o mesmo envio do aviso e do recibo
  if (typeof extraDecisao === 'function') {
    const base = extraDecisao;
    extraDecisao = function (s) {
      if (s && s.tipo === 'ferias') { try { const c = colabById(s.colabId); return blocoChecagem(checar(c, s.dados || {})) + blocoValores(c, s.dados || {}); } catch (e) { self.__eng && __eng(e); } }
      return base.apply(this, arguments);
    };
  }
  if (typeof validarDecisao === 'function') {
    const base = validarDecisao;
    validarDecisao = function (s, m) {
      if (s && s.tipo === 'ferias') {
        const ck = checar(colabById(s.colabId), s.dados || {});
        if (ck.erros.length) { toast(ck.erros[0], true); return false; }
        s.__f21med = m && m.querySelector('#f21-med') ? m.querySelector('#f21-med').value : 0;
        return true;
      }
      return base.apply(this, arguments);
    };
  }
  if (typeof aplicarSolic === 'function') {
    const base = aplicarSolic;
    aplicarSolic = function (s) {
      if (s && s.tipo === 'ferias') {
        const r = aprovar(s, s.__f21med); delete s.__f21med;
        if (r.erro) return r.erro;
        return r.msg;
      }
      return base.apply(this, arguments);
    };
  }
  window.FER21 = { checar, aprovar, docAviso, docRecibo, calcular, pedidos, decidir };
})();
