/* NEXUM RH · Férias no automático (28/12/2026)
   1) Prazo de verdade para não pagar em dobro: além do limite do período concessivo (CLT, art. 137), calcula
      o último dia para COMEÇAR as férias (limite menos os dias em aberto, sem cair nos 2 dias antes de folga ou
      feriado, art. 134, § 3º), o último dia para AVISAR (30 dias antes, art. 135) e o pagamento (2 dias antes, art. 145).
   2) Avisa o RH e o gestor (só as lojas dele): faixa no Dashboard e no Painel do RH, itens no quadro de alertas
      (alertasGerais, que também alimenta o Meu dia), Vencimentos (itensVencimento) e o sino de notificações.
      Também avisa quando férias já programadas terminam depois do prazo (os dias de fora são pagos em dobro).
   3) Calendário de férias sugerido por loja: espalha as férias de quem tem saldo (e de quem completa o período
      nos próximos 12 meses) sem passar do prazo, respeitando quantas pessoas da loja podem sair juntas
      (lojas[].maxFerias, o mesmo limite do Planejamento de férias), a cobertura mínima da loja (lojas[].minimo)
      e deixando pelo menos 1 pessoa de cada função trabalhando. Botão "Programar" abre o Programar férias já
      preenchido. Só sugere: nada é gravado sem o RH confirmar no formulário de sempre.
   Configuração em config.feriasAuto {antecedencia (dias, padrão 60), minFuncao (padrão 1), maxSemLoja}.
   Sem regra nova do Firestore. Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof statusFerias !== 'function' || typeof vFerias !== 'function' || typeof modal !== 'function') return;
  const eng = (e) => { try { self.__eng && __eng(e); } catch (x) { /* nada */ } };
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const fdD = (d) => (d ? fd(iso(d)) : '—');
  const curto = (d) => (d ? d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '—');
  const prim = (n) => String(n || '').trim().split(/\s+/).slice(0, 2).join(' ');
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const H = 430; // dias olhados para a frente no calendário

  const cfg = () => Object.assign({ antecedencia: 60, minFuncao: 1, maxSemLoja: 0 }, (S.data.config && S.data.config.feriasAuto) || {});
  const ehRH = () => typeof can === 'function' && can('admin', 'rh');
  const vePrazos = () => S.user && typeof can === 'function' && can('admin', 'rh', 'gestor');
  const podeProgramar = () => ehRH() && (typeof podeEditar !== 'function' || podeEditar());
  const cltAtivos = () => (typeof ativos === 'function' ? ativos() : []).filter((c) => c.tipo !== 'pj' && c.admissao);
  const lojaDe = (id) => (S.data.config.lojas || []).find((l) => l.id === id) || null;
  const nomeLoja = (id) => { const l = lojaDe(id); return l ? l.nome : (id ? id : 'Sem loja'); };
  const funcao = (c) => String(c.cargo || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).map((w) => (w.length > 3 ? w.replace(/a$/, 'o') : w)).join(' '); // Vendedora = Vendedor

  const SVG = {
    cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M8 14h2M14 14h2M8 18h2"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    imp: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  };
  const ico = (k, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[k]}</svg>`;

  /* ---------------- prazos de cada pessoa ---------------- */
  const vedCache = new Map();
  function vedado(c, d) {
    const k = c.id + '|' + iso(d);
    if (!vedCache.has(k)) { let v = false; try { v = typeof feriasInicioVedado === 'function' && !!feriasInicioVedado(c, iso(d)); } catch (e) { eng(e); } vedCache.set(k, v); }
    return vedCache.get(k);
  }
  function ultimoInicioDe(c, limite, dias) {
    let d = addD(limite, -(dias - 1));
    for (let i = 0; i < 10 && vedado(c, d); i++) d = addD(d, -1);
    return d;
  }
  function tomados(c) { return (S.data.ferias || []).filter((f) => f.colabId === c.id).reduce((a, f) => a + N(f.dias) + (f.abono ? 10 : 0), 0); }

  // situação de quem tem saldo em aberto (dias não programados)
  function prazo(c) {
    let s; try { s = statusFerias(c); } catch (e) { eng(e); return null; }
    if (!s || !s.saldo || s.saldo <= 0 || !s.limite) return null;
    const limite = s.limite instanceof Date ? s.limite : pd(s.limite);
    if (!limite) return null;
    const tm = tomados(c), resto = Math.min(s.saldo, 30 * (Math.floor(tm / 30) + 1) - tm) || Math.min(30, s.saldo);
    const ultimoInicio = ultimoInicioDe(c, limite, resto), avisarAte = addD(ultimoInicio, -30), pagarAte = addD(ultimoInicio, -2);
    const h = hoje(), dAviso = diffD(h, avisarAte);
    let etapa;
    if (limite < h) etapa = 'vencida';
    else if (ultimoInicio < h) etapa = 'dobro';
    else if (avisarAte < h) etapa = 'atrasado';
    else if (dAviso <= 15) etapa = 'urgente';
    else if (dAviso <= Math.max(1, N(cfg().antecedencia) || 60)) etapa = 'atencao';
    else etapa = 'ok';
    const diasDobro = etapa === 'vencida' ? resto : etapa === 'dobro' ? Math.max(0, diffD(limite, addD(h, resto - 1))) : 0;
    return { c, saldo: s.saldo, resto, limite, ultimoInicio, avisarAte, pagarAte, etapa, dAviso, diasDobro, aquis: s.aquis };
  }

  // férias já programadas que terminam depois do prazo do período delas
  function programadasForaDoPrazo() {
    const h = iso(hoje()), out = [], ids = new Set(cltAtivos().map((c) => c.id));
    (S.data.ferias || []).forEach((f) => {
      if (!ids.has(f.colabId) || !f.inicio || !f.aquis) return;
      const fim = addD(pd(f.inicio), N(f.dias) - 1); if (iso(fim) < h) return;
      const lim = addD(addM(pd(f.aquis), 24), -1);
      if (fim > lim) out.push({ c: colabById(f.colabId), f, lim, fim, dias: Math.min(N(f.dias), diffD(lim, fim)) });
    });
    return out.filter((x) => x.c);
  }

  const TXT = {
    vencida: (p) => `O prazo acabou em ${fdD(p.limite)}: os ${p.resto} dias já são pagos em dobro (art. 137). Conceda o quanto antes.`,
    dobro: (p) => `Mesmo começando agora, ${p.diasDobro} dia(s) passam do prazo de ${fdD(p.limite)} e serão pagos em dobro (art. 137).`,
    atrasado: (p) => `O aviso com 30 dias devia ter saído até ${fdD(p.avisarAte)}. Começando até ${fdD(p.ultimoInicio)} não há dobro.`,
    urgente: (p) => `Avisar até ${fdD(p.avisarAte)} e começar até ${fdD(p.ultimoInicio)} (${p.resto} dias), para não pagar em dobro.`,
    atencao: (p) => `Avisar até ${fdD(p.avisarAte)} e começar até ${fdD(p.ultimoInicio)} (${p.resto} dias), para não pagar em dobro.`,
    ok: (p) => `Começar até ${fdD(p.ultimoInicio)}.`,
  };
  const ROT = { vencida: 'Vencidas', dobro: 'Já passa do prazo', atrasado: 'Aviso atrasado', urgente: 'Avisar em até 15 dias', atencao: 'Avisar em breve', ok: 'No prazo' };
  const CLS = { vencida: 'bad', dobro: 'bad', atrasado: 'bad', urgente: 'warn', atencao: 'warn', ok: 'ok' };
  const ORD = { vencida: 0, dobro: 1, atrasado: 2, urgente: 3, atencao: 4, ok: 5 };

  function pendentes() {
    const l = cltAtivos().map(prazo).filter((p) => p && p.etapa !== 'ok');
    l.sort((a, b) => ORD[a.etapa] - ORD[b.etapa] || a.avisarAte - b.avisarAte);
    return l;
  }

  /* ---------------- calendário sugerido ---------------- */
  function maxJuntos(lojaId, n) {
    const l = lojaDe(lojaId);
    if (l) return Math.max(1, N(l.maxFerias) || 1);
    return Math.max(1, N(cfg().maxSemLoja) || Math.ceil(n / 8));
  }

  // o que cada pessoa precisa tirar: saldo em aberto (até 2 períodos) e o próximo período que completa em 12 meses
  function necessidades(c) {
    const out = [], h = hoje();
    const p = prazo(c);
    if (p) {
      out.push({ c, dias: p.resto, ultimoInicio: p.ultimoInicio, limite: p.limite, desde: h, p, tipo: 'saldo' });
      const sobra = Math.min(30, p.saldo - p.resto);
      if (sobra > 0) { const lim2 = addD(addM(p.limite, 12), 0); out.push({ c, dias: sobra, ultimoInicio: ultimoInicioDe(c, lim2, sobra), limite: lim2, desde: h, tipo: 'saldo2' }); }
    } else {
      try {
        const s = statusFerias(c), adm = pd(c.admissao); if (!s || !adm || s.saldo) return out;
        const anos = anosEntre(adm, h), completa = addM(adm, 12 * (anos + 1)), lim = addD(addM(adm, 12 * (anos + 2)), -1);
        // só quem não tem nada programado para esse período e completa nos próximos 12 meses
        const jaTem = (S.data.ferias || []).some((f) => f.colabId === c.id && f.inicio && pd(f.inicio) >= completa);
        if (!jaTem && diffD(h, completa) <= 365) out.push({ c, dias: 30, ultimoInicio: ultimoInicioDe(c, lim, 30), limite: lim, desde: completa, tipo: 'proximo' });
      } catch (e) { eng(e); }
    }
    return out;
  }

  function planejar(lojaFiltro) {
    const h = hoje(), cf = cfg(), minF = Math.max(0, Math.round(N(cf.minFuncao)));
    const todos = cltAtivos(), grupos = new Map();
    todos.forEach((c) => { const k = c.loja || ''; if (lojaFiltro != null && lojaFiltro !== '*' && k !== lojaFiltro) return; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(c); });
    const res = [];
    grupos.forEach((membros, lojaId) => {
      const n = membros.length, max = maxJuntos(lojaId, n), minimo = N((lojaDe(lojaId) || {}).minimo);
      const porFunc = new Map(); membros.forEach((c) => porFunc.set(funcao(c), (porFunc.get(funcao(c)) || 0) + 1));
      const fora = new Array(H).fill(0), foraF = new Map(), ocup = new Map();
      const marca = (c, ini, dias, quem) => {
        const fk = funcao(c); if (!foraF.has(fk)) foraF.set(fk, new Array(H).fill(0));
        for (let k = 0; k < dias; k++) { const d = diffD(h, addD(ini, k)); if (d < 0 || d >= H) continue; fora[d]++; foraF.get(fk)[d]++; }
        if (!ocup.has(c.id)) ocup.set(c.id, []); ocup.get(c.id).push({ i: ini, f: addD(ini, dias - 1), quem });
      };
      const ids = new Set(membros.map((c) => c.id));
      (S.data.ferias || []).forEach((f) => { if (ids.has(f.colabId) && f.inicio) marca(colabById(f.colabId), pd(f.inicio), Math.max(1, N(f.dias)), 'prog'); });
      const nec = membros.flatMap(necessidades).sort((a, b) => a.ultimoInicio - b.ultimoInicio);
      const linhas = [];
      nec.forEach((x) => {
        const c = x.c, fk = funcao(c), nf = porFunc.get(fk) || 1, dias = Math.max(1, x.dias);
        const temPrazo30 = diffD(h, x.ultimoInicio) >= 30;
        let ini0 = Math.max(diffD(h, x.desde), temPrazo30 ? 30 : 3);
        const ultimo = diffD(h, x.ultimoInicio);
        const cabe = (s, regraFuncao, semMin) => {
          if (s + dias > H) return false;
          for (let k = s; k < s + dias; k++) {
            if (fora[k] + 1 > max) return false;
            if (minimo && !semMin && n - (fora[k] + 1) < minimo) return false;
            if (regraFuncao && nf >= 2 && ((foraF.get(fk) || [])[k] || 0) + 1 > Math.max(0, nf - Math.max(1, minF))) return false;
          }
          return true;
        };
        const nota = (s) => { let t = 0; for (let k = s; k < s + dias; k++) t += fora[k]; return t; };
        const busca = (de, ate, regraFuncao, semMin) => {
          let m = null;
          for (let s = de; s <= ate && s + dias <= H; s++) {
            if (!cabe(s, regraFuncao, semMin)) continue;
            const d = addD(h, s); if (vedado(c, d)) continue;
            const v = nota(s); if (!m || v < m.v) m = { s, v }; if (v === 0) break;
          }
          return m;
        };
        let obs = [], achou = null;
        if (ultimo >= ini0) achou = busca(ini0, ultimo, true);
        if (!achou && ultimo >= ini0) { achou = busca(ini0, ultimo, false); if (achou && nf >= 2) obs.push(`a função ${c.cargo || ''} fica sem ninguém nesses dias`); }
        if (!achou) {
          const de = Math.min(ini0, Math.max(3, ultimo + 1));
          achou = busca(Math.max(3, de), H - dias, true) || busca(Math.max(3, de), H - dias, false);
          if (achou) { const dd = Math.max(0, diffD(x.limite, addD(h, achou.s + dias - 1))); if (dd > 0) obs.push(`${dd} dia(s) depois do prazo, pagos em dobro`); }
        }
        if (!achou && minimo) {
          achou = busca(ini0 <= ultimo ? ini0 : 3, ini0 <= ultimo ? ultimo : H - dias, true, true) || busca(3, H - dias, false, true);
          if (achou) { obs.push(`a loja fica abaixo do mínimo de ${minimo} pessoas trabalhando`); const dd = Math.max(0, diffD(x.limite, addD(h, achou.s + dias - 1))); if (dd > 0) obs.push(`${dd} dia(s) depois do prazo, pagos em dobro`); }
        }
        if (achou) {
          const ini = addD(h, achou.s);
          if (diffD(h, ini) < 30) obs.push('aviso com menos de 30 dias (art. 135)');
          if (nf === 1) obs.push(`única pessoa na função${c.cargo ? ' ' + c.cargo : ''}: combine quem cobre`);
          marca(c, ini, dias, 'sug');
          linhas.push({ x, c, ini, fim: addD(ini, dias - 1), dias, obs });
        } else {
          linhas.push({ x, c, ini: null, fim: null, dias, obs: ['não coube no ano com os limites da loja: aumente quantos podem sair juntos'] });
        }
      });
      res.push({ lojaId, nome: nomeLoja(lojaId), membros, max, minimo, linhas, ocup });
    });
    res.sort((a, b) => (a.lojaId ? 0 : 1) - (b.lojaId ? 0 : 1) || a.nome.localeCompare(b.nome));
    return res;
  }

  /* ---------------- telas ---------------- */
  const st = document.createElement('style');
  st.textContent = `.fa28-fx{padding:14px 18px;border-left:4px solid var(--warn,#C98A00)}.fa28-fx.bad{border-left-color:var(--bad,#C62D46)}
.fa28-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.fa28-h h2{margin:0;font-size:17px;flex:1;display:flex;gap:8px;align-items:center}.fa28-h h2 svg{color:var(--warn,#C98A00)}.fa28-fx.bad .fa28-h h2 svg{color:var(--bad,#C62D46)}
.fa28-l{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}.fa28-l li{display:flex;gap:10px;align-items:baseline;font-size:14px;line-height:1.45}.fa28-l li b{white-space:nowrap}
.fa28-btn{display:inline-flex;gap:6px;align-items:center}.fa28-t{width:100%;border-collapse:collapse;font-size:13.5px}.fa28-t th{font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);text-align:left;padding:6px 8px;border-bottom:1px solid var(--line)}
.fa28-t td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}.fa28-t td small{display:block;color:var(--mut);font-size:12px}.fa28-ob{color:var(--warn,#9A6700);font-size:12.5px}.fa28-ob.bad{color:var(--bad,#C62D46)}
.fa28-loja{margin:18px 0 6px;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.fa28-loja h3{margin:0;font-size:16px}.fa28-loja span{color:var(--mut);font-size:12.5px}
.fa28-g{width:100%;border-collapse:separate;border-spacing:2px;font-size:12px;margin:6px 0 4px}.fa28-g th{font-weight:600;color:var(--mut);font-size:11px;text-transform:uppercase}.fa28-g td:first-child{white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis;padding-right:8px}
.fa28-c{height:18px;border-radius:4px;background:var(--bg2,#F1F5F9)}.fa28-c.p{background:#2563EB}.fa28-c.s{background:repeating-linear-gradient(135deg,#60A5FA 0 4px,#DBEAFE 4px 8px)}.fa28-c.p.s{background:#2563EB}
.fa28-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--mut);margin:4px 0 8px}.fa28-leg i{display:inline-block;width:14px;height:10px;border-radius:3px;margin-right:5px;vertical-align:middle}
.fa28-cf{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px 16px;margin:8px 0}.fa28-cf label{display:flex;flex-direction:column;gap:4px;font-size:13px}.fa28-cf .inp{width:100%}
.fa28-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.fa28-top .inp{width:auto;min-width:180px}.fa28-res{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 10px}
.fa28-k{border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-size:13px}.fa28-k b{font-size:20px;display:block}
@media(max-width:700px){.fa28-g{display:none}.fa28-t td,.fa28-t th{padding:6px 4px}}`;
  document.head.appendChild(st);

  function faixa(el) {
    if (!el || !vePrazos() || el.querySelector('#fa28-fx')) return;
    const l = pendentes(), fpr = programadasForaDoPrazo();
    if (!l.length && !fpr.length) return;
    const ruim = l.some((p) => CLS[p.etapa] === 'bad') || fpr.length;
    const itens = [
      ...fpr.slice(0, 2).map((x) => `<li><b>${E(prim(x.c.nome))}</b><span>Férias programadas de ${fd(x.f.inicio)} passam ${x.dias} dia(s) do prazo de ${fdD(x.lim)} (pagos em dobro).</span></li>`),
      ...l.slice(0, Math.max(0, 4 - Math.min(2, fpr.length))).map((p) => `<li><b>${E(prim(p.c.nome))}</b><span>${E(TXT[p.etapa](p))}</span></li>`),
    ];
    const total = l.length + fpr.length;
    const html = `<section class="panel fa28-fx ${ruim ? 'bad' : ''}" id="fa28-fx"><div class="fa28-h"><h2>${ico('sino', 18)} Férias: prazos para avisar</h2>
      <span class="hint">${total} ${total > 1 ? 'pessoas pedem' : 'pessoa pede'} atenção</span>
      <button class="btn sm fa28-btn" type="button" data-fa28="cal">${ico('cal')} Calendário sugerido</button><button class="btn ghost sm" type="button" data-fa28="ver">Ver todos</button></div>
      <ul class="fa28-l">${itens.join('')}</ul></section>`;
    const ref = el.querySelector('#al-p') || el.querySelector('.kpis');
    if (ref) ref.insertAdjacentHTML('afterend', html); else el.insertAdjacentHTML('afterbegin', html);
    const box = el.querySelector('#fa28-fx');
    box.querySelector('[data-fa28="cal"]').onclick = () => abrirCalendario();
    box.querySelector('[data-fa28="ver"]').onclick = () => listaPrazos();
  }

  function listaPrazos() {
    const l = pendentes(), fpr = programadasForaDoPrazo();
    const linhas = [
      ...fpr.map((x) => `<tr><td><b>${E(x.c.nome)}</b><small>${E(x.c.cargo || '')} · ${E(nomeLoja(x.c.loja))}</small></td><td><span class="pill bad">Programada fora do prazo</span></td><td>Férias de ${fd(x.f.inicio)} a ${fdD(x.fim)}: ${x.dias} dia(s) depois de ${fdD(x.lim)}, pagos em dobro. Antecipe o início em Férias.</td></tr>`),
      ...l.map((p) => `<tr><td><b>${E(p.c.nome)}</b><small>${E(p.c.cargo || '')} · ${E(nomeLoja(p.c.loja))}</small></td><td><span class="pill ${CLS[p.etapa]}">${E(ROT[p.etapa])}</span></td><td>${E(TXT[p.etapa](p))}<small>Saldo: ${p.saldo} dias · prazo do período: ${fdD(p.limite)} · pagar até ${fdD(p.pagarAte)}</small></td></tr>`),
    ];
    modal('Férias: prazos para avisar', linhas.length
      ? `<p class="hint" style="margin-top:0">Para não pagar em dobro, as férias precisam terminar até o fim do período concessivo (CLT, art. 137). O aviso sai com 30 dias de antecedência (art. 135) e o pagamento até 2 dias antes do início (art. 145).</p><div class="tbl-wrap"><table class="fa28-t"><thead><tr><th>Funcionário</th><th>Situação</th><th>O que fazer</th></tr></thead><tbody>${linhas.join('')}</tbody></table></div>`
      : '<div class="empty"><b>Tudo em dia</b>Ninguém com prazo de férias perto.</div>', {
      size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn fa28-btn" id="fa28-lc">${ico('cal')} Calendário sugerido</button>`,
      onMount: (m) => { m.querySelector('#fa28-lc').onclick = () => abrirCalendario(); },
    });
  }

  function gradeLoja(g) {
    const h = hoje(), meses = [...Array(12)].map((_, k) => new Date(h.getFullYear(), h.getMonth() + k, 1));
    const sug = new Map(); g.linhas.forEach((l) => { if (l.ini) { if (!sug.has(l.c.id)) sug.set(l.c.id, []); sug.get(l.c.id).push({ i: l.ini, f: l.fim }); } });
    const cruza = (a, i, f) => a.i <= f && i <= a.f;
    const linhas = g.membros.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => {
      const prog = (g.ocup.get(c.id) || []).filter((o) => o.quem === 'prog'), sg = sug.get(c.id) || [];
      if (!prog.length && !sg.length) return '';
      return `<tr><td title="${E(c.nome)}">${E(prim(c.nome))}</td>${meses.map((m) => { const f = new Date(m.getFullYear(), m.getMonth() + 1, 0); const p = prog.some((o) => cruza(o, m, f)), s = sg.some((o) => cruza(o, m, f)); return `<td><div class="fa28-c ${p ? 'p' : ''} ${s ? 's' : ''}"></div></td>`; }).join('')}</tr>`;
    }).join('');
    return linhas ? `<div class="tbl-wrap"><table class="fa28-g"><thead><tr><th></th>${meses.map((m) => `<th>${MES[m.getMonth()]}${m.getMonth() === 0 || m === meses[0] ? `<br>${String(m.getFullYear()).slice(2)}` : ''}</th>`).join('')}</tr></thead><tbody>${linhas}</tbody></table></div>` : '';
  }

  function corpoCalendario(lojaSel) {
    const plano = planejar(lojaSel), cf = cfg();
    const tot = plano.reduce((a, g) => a + g.linhas.length, 0), comObs = plano.reduce((a, g) => a + g.linhas.filter((l) => l.obs.some((o) => /dobro|não coube|sem ninguém|abaixo do mínimo/.test(o))).length, 0);
    const lojasCfg = [...(S.data.config.lojas || [])];
    const conf = ehRH() && (typeof podeEditar !== 'function' || podeEditar()) ? `<details class="fa28-pl"><summary class="hint" style="cursor:pointer;padding:4px 0"><b>Regras do calendário</b> (quantos podem sair juntos, função, aviso)</summary>
      <div class="fa28-cf">${lojasCfg.map((l) => `<label>${E(l.nome)}: até quantas pessoas de férias ao mesmo tempo<input class="inp" type="number" min="1" max="50" data-fa28mx="${E(l.id)}" value="${Math.max(1, N(l.maxFerias) || 1)}"></label>`).join('')}
      ${cltAtivos().some((c) => !c.loja) ? `<label>Sem loja: até quantas pessoas ao mesmo tempo<input class="inp" type="number" min="0" max="50" id="fa28-msl" value="${N(cf.maxSemLoja) || ''}" placeholder="automático"></label>` : ''}
      <label>Mínimo de pessoas da mesma função trabalhando<input class="inp" type="number" min="1" max="10" id="fa28-mf" value="${Math.max(1, N(cf.minFuncao) || 1)}"></label>
      <label>Avisar quantos dias antes do prazo do aviso<input class="inp" type="number" min="7" max="180" id="fa28-ant" value="${N(cf.antecedencia) || 60}"></label></div>
      <button class="btn sm" id="fa28-sv">Salvar regras</button> <span class="hint">O limite por loja é o mesmo do Planejamento de férias e dos pedidos pelo Portal.</span></details>` : '';
    const secoes = plano.filter((g) => g.linhas.length || gradeLoja(g)).map((g) => {
      const linhas = g.linhas.map((l) => {
        const urg = l.x.p ? `<small>${E(ROT[l.x.p.etapa])} · começar até ${fdD(l.x.ultimoInicio)}</small>` : `<small>${l.x.tipo === 'proximo' ? `Completa o período em ${fdD(l.x.desde)}` : 'Segundo período em aberto'} · começar até ${fdD(l.x.ultimoInicio)}</small>`;
        const ob = l.obs.length ? `<div class="fa28-ob ${l.obs.some((o) => /dobro|não coube/.test(o)) ? 'bad' : ''}">${E(l.obs.join('; '))}</div>` : '';
        const bt = l.ini && podeProgramar() ? `<button class="btn sec sm" data-fa28p="${E(l.c.id)}|${iso(l.ini)}|${l.dias}">Programar</button>` : '';
        return `<tr><td><b>${E(l.c.nome)}</b><small>${E(l.c.cargo || '')}</small></td><td>${l.dias} dias${urg}</td><td>${l.ini ? `<b>${fdD(l.ini)} a ${fdD(l.fim)}</b><small>${addD(l.ini, -30) < hoje() ? 'Avisar hoje' : `Avisar até ${fdD(addD(l.ini, -30))}`} · pagar até ${fdD(addD(l.ini, -2))}</small>` : '<span class="pill bad">Sem data</span>'}${ob}</td><td style="text-align:right">${bt}</td></tr>`;
      }).join('');
      return `<div class="fa28-loja"><h3>${E(g.nome)}</h3><span>${g.membros.length} pessoa(s) · até ${g.max} de férias ao mesmo tempo${g.minimo ? ` · mínimo de ${g.minimo} trabalhando` : ''}</span></div>
        ${gradeLoja(g)}${linhas ? `<div class="tbl-wrap"><table class="fa28-t"><thead><tr><th>Funcionário</th><th>Dias</th><th>Sugestão</th><th></th></tr></thead><tbody>${linhas}</tbody></table></div>` : '<p class="hint">Ninguém com férias a programar nos próximos 12 meses.</p>'}`;
    }).join('');
    const lojas = [['*', 'Todas as lojas'], ...((S.data.config.lojas || []).filter((l) => cltAtivos().some((c) => c.loja === l.id)).map((l) => [l.id, l.nome])), ...(cltAtivos().some((c) => !c.loja) ? [['', 'Sem loja']] : [])];
    return `<div class="fa28-top"><select class="inp" id="fa28-lj" aria-label="Loja">${lojas.map(([v, t]) => `<option value="${E(v)}" ${String(v) === String(lojaSel) ? 'selected' : ''}>${E(t)}</option>`).join('')}</select>
      <span class="hint" style="flex:1">Sugestão para quem tem saldo e para quem completa o período nos próximos 12 meses, sem passar do prazo e sem deixar a função vazia. Nada é gravado até você programar.</span></div>
      <div class="fa28-res"><div class="fa28-k"><b>${tot}</b>férias sugeridas</div><div class="fa28-k"><b>${pendentes().length}</b>com prazo de aviso perto</div><div class="fa28-k" style="${comObs ? 'border-color:var(--bad,#C62D46)' : ''}"><b>${comObs}</b>precisam de atenção</div></div>
      ${conf}
      <div class="fa28-leg"><span><i style="background:#2563EB"></i>Já programadas</span><span><i style="background:repeating-linear-gradient(135deg,#60A5FA 0 4px,#DBEAFE 4px 8px)"></i>Sugestão</span></div>
      ${secoes || '<div class="empty"><b>Nada a programar</b>Ninguém com férias para os próximos 12 meses.</div>'}
      <p class="note">As datas evitam começar nos 2 dias antes de folga ou feriado (art. 134, § 3º). Férias divididas: um período com 14 dias ou mais e os outros com 5 ou mais (art. 134, § 1º).</p>`;
  }

  function programar(id, ini, dias) {
    closeModal();
    try { go('ferias'); } catch (e) { eng(e); }
    let t = 0;
    const tenta = () => {
      const b = document.getElementById('f-prog');
      if (!b) { if (t++ < 20) return setTimeout(tenta, 100); return toast('Abra Férias e use Programar férias.', true); }
      b.click();
      setTimeout(() => {
        const m = document.querySelector('#modal-root .modal'); if (!m) return;
        const set = (sel, v) => { const x = m.querySelector(sel); if (x) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } };
        set('#fe-c', id); set('#fe-i', ini); set('#fe-d', String(Math.min(30, Math.max(5, dias))));
      }, 80);
    };
    setTimeout(tenta, 120);
  }

  function abrirCalendario(lojaSel) {
    let sel = lojaSel == null ? '*' : lojaSel;
    vedCache.clear();
    modal('Calendário de férias sugerido', `<div id="fa28-cb">${corpoCalendario(sel)}</div>`, {
      size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn ghost fa28-btn" id="fa28-imp">${ico('imp')} Imprimir</button>`,
      onMount: (m) => {
        const ligar = () => {
          const s = m.querySelector('#fa28-lj'); if (s) s.onchange = () => { sel = s.value; m.querySelector('#fa28-cb').innerHTML = corpoCalendario(sel); ligar(); };
          m.querySelectorAll('[data-fa28p]').forEach((b) => (b.onclick = () => { const [id, ini, dias] = b.dataset.fa28p.split('|'); programar(id, ini, +dias); }));
          const sv = m.querySelector('#fa28-sv');
          if (sv) sv.onclick = () => {
            const mudou = [];
            m.querySelectorAll('[data-fa28mx]').forEach((i) => { const l = lojaDe(i.dataset.fa28mx), v = Math.max(1, Math.min(50, parseInt(i.value) || 1)); if (l && N(l.maxFerias || 1) !== v) { l.maxFerias = v; mudou.push(`${l.nome}: ${v}`); } });
            const fa = Object.assign({}, S.data.config.feriasAuto || {});
            const msl = m.querySelector('#fa28-msl'); if (msl) fa.maxSemLoja = Math.max(0, Math.min(50, parseInt(msl.value) || 0));
            fa.minFuncao = Math.max(1, Math.min(10, parseInt(m.querySelector('#fa28-mf').value) || 1));
            fa.antecedencia = Math.max(7, Math.min(180, parseInt(m.querySelector('#fa28-ant').value) || 60));
            S.data.config.feriasAuto = fa; save('config');
            audit(`Férias no automático: regras do calendário salvas${mudou.length ? ' (' + mudou.join(', ') + ')' : ''}`);
            toast('Regras salvas.'); m.querySelector('#fa28-cb').innerHTML = corpoCalendario(sel); ligar();
          };
        };
        ligar();
        m.querySelector('#fa28-imp').onclick = () => {
          const h = m.querySelector('#fa28-cb').cloneNode(true);
          h.querySelectorAll('.fa28-top,.fa28-res,details,button,.fa28-g').forEach((x) => x.remove());
          try { printDoc('Calendário de férias sugerido', `<h2>Calendário de férias sugerido</h2>${h.innerHTML.replace(/<small>/g, '<br><small>')}`); } catch (e) { eng(e); }
        };
      },
    });
  }

  /* ---------------- ganchos nas telas e nos alertas ---------------- */
  const vf = vFerias;
  vFerias = function (a) {
    const r = vf.apply(this, arguments);
    try {
      const h = a && a.querySelector ? a.querySelector('.panel-head') : null;
      if (h && vePrazos() && !h.querySelector('#f-cal28')) {
        const b = document.createElement('button'); b.className = 'btn ghost fa28-btn'; b.id = 'f-cal28'; b.type = 'button'; b.innerHTML = ico('cal') + ' Calendário sugerido'; b.style.marginRight = '8px';
        b.onclick = () => abrirCalendario();
        const ref = h.querySelector('#f-ano') || h.querySelector('#f-prog'); ref ? h.insertBefore(b, ref) : h.appendChild(b);
      }
      faixa(a);
    } catch (e) { eng(e); }
    return r;
  };
  if (typeof vPlanFer === 'function') {
    const vp = vPlanFer;
    vPlanFer = function (a) {
      const r = vp.apply(this, arguments);
      try {
        const row = a && a.querySelector ? a.querySelector('.row') : null;
        if (row && vePrazos() && !row.querySelector('#pf-cal28')) {
          const b = document.createElement('button'); b.className = 'btn sm fa28-btn'; b.id = 'pf-cal28'; b.type = 'button'; b.innerHTML = ico('cal') + ' Calendário sugerido';
          b.onclick = () => abrirCalendario(); const p = row.querySelector('#pf-p'); p ? p.insertAdjacentElement('afterend', b) : row.appendChild(b);
        }
      } catch (e) { eng(e); }
      return r;
    };
  }
  if (typeof vDash === 'function') { const o = vDash; vDash = function (el) { const r = o.apply(this, arguments); try { if (S.user && S.user.role !== 'ponto') faixa(el); } catch (e) { eng(e); } return r; }; }
  if (typeof vDono === 'function') { const o = vDono; vDono = function (el) { const r = o.apply(this, arguments); try { faixa(el); } catch (e) { eng(e); } return r; }; }

  if (typeof alertasGerais === 'function') {
    const ag = alertasGerais;
    alertasGerais = function () {
      let r = ag.apply(this, arguments);
      try {
        const l = pendentes(); if (!l.length && !programadasForaDoPrazo().length) return r;
        const nomes = new Set(l.map((p) => p.c.nome));
        r = r.filter((a) => !(a.v === 'ferias' && /^Férias (vencidas|a conceder): /.test(a.t || '') && nomes.has(String(a.t).replace(/^Férias (vencidas|a conceder): /, ''))));
        l.forEach((p) => r.push({ p: CLS[p.etapa] === 'bad' ? -1 : p.dAviso, t: `Férias de ${p.c.nome}: ${ROT[p.etapa].toLowerCase()}`, s: TXT[p.etapa](p), cls: CLS[p.etapa], v: 'ferias' }));
        programadasForaDoPrazo().forEach((x) => r.push({ p: -1, t: `Férias de ${x.c.nome} passam do prazo`, s: `${x.dias} dia(s) depois de ${fdD(x.lim)} serão pagos em dobro. Antecipe o início.`, cls: 'bad', v: 'ferias' }));
        r.sort((a, b) => (a.p ?? 0) - (b.p ?? 0));
      } catch (e) { eng(e); }
      return r;
    };
  }
  if (typeof itensVencimento === 'function') {
    const iv = itensVencimento;
    itensVencimento = function () {
      let r = iv.apply(this, arguments);
      try {
        const mapa = new Map(cltAtivos().map(prazo).filter(Boolean).map((p) => [p.c.id, p]));
        r = r.map((i) => {
          if (i.tipo !== 'Férias' || !i.c || !mapa.has(i.c.id)) return i;
          const p = mapa.get(i.c.id), data = iso(p.avisarAte < hoje() ? p.ultimoInicio : p.avisarAte);
          return Object.assign({}, i, { tipo: p.avisarAte < hoje() ? 'Férias (começar até)' : 'Férias (avisar até)', data, d: diffD(hoje(), pd(data)), txt: TXT[p.etapa](p) });
        });
        // quem ainda não entrou na janela de 90 dias do limite, mas já precisa ser avisado
        mapa.forEach((p) => { if (p.etapa !== 'ok' && !r.some((i) => i.c === p.c && /^Férias/.test(i.tipo))) { const data = iso(p.avisarAte < hoje() ? p.ultimoInicio : p.avisarAte); r.push({ c: p.c, tipo: 'Férias (avisar até)', data, txt: TXT[p.etapa](p), acao: ['ferias'], d: diffD(hoje(), pd(data)) }); } });
        r.sort((a, b) => a.d - b.d);
      } catch (e) { eng(e); }
      return r;
    };
  }

  // sino: um aviso só, que volta quando alguém novo entra numa etapa (não repete a mesma lista)
  function notificarPrazos() {
    try {
      if (!S.tenant || !vePrazos() || typeof notificar !== 'function' || !S.data || !S.data.colab) return;
      const l = pendentes(), fpr = programadasForaDoPrazo();
      if (!l.length && !fpr.length) return;
      const assin = [...l.map((p) => p.c.id + ':' + p.etapa + ':' + iso(p.limite)), ...fpr.map((x) => 'p' + x.f.id + ':' + x.f.inicio)].sort().join(',');
      let hsh = 0; for (let i = 0; i < assin.length; i++) hsh = (hsh * 31 + assin.charCodeAt(i)) | 0;
      const ruins = l.filter((p) => CLS[p.etapa] === 'bad').length + fpr.length, tot = l.length + fpr.length;
      const nomes = [...fpr.map((x) => prim(x.c.nome)), ...l.map((p) => `${prim(p.c.nome)} (${p.avisarAte < hoje() ? 'começar até ' + curto(p.ultimoInicio) : 'avisar até ' + curto(p.avisarAte)})`)].slice(0, 4).join(', ');
      notificar({ id: 'fa28_' + (hsh >>> 0).toString(36), tipo: 'alerta', titulo: ruins ? `Férias: ${ruins} ${ruins > 1 ? 'pessoas' : 'pessoa'} perto de pagar em dobro` : `Férias: ${tot} ${tot > 1 ? 'pessoas precisam' : 'pessoa precisa'} de aviso`, texto: nomes + (tot > 4 ? ` e mais ${tot - 4}` : ''), rota: 'ferias', botao: 'Abrir Férias' });
    } catch (e) { eng(e); }
  }
  setTimeout(notificarPrazos, 9000);
  setInterval(notificarPrazos, 36e5);

  window.nxFeriasAuto = { prazo, pendentes, planejar, programadasForaDoPrazo, abrirCalendario, listaPrazos, notificarPrazos };
})();
