/* NEXUM RH - Lista de fechamento do mês por funcionário (22/12/2026)
   Antes da folha, o RH confere funcionário por funcionário quatro itens: ponto, faltas e atrasos,
   horas extras e eSocial. Os números saem do que o sistema já calcula (pontoDoMes, revisões,
   infrações de jornada, pedidos do portal e eventos do eSocial). Cada item é marcado como conferido
   com nome e hora de quem conferiu; se o número mudar depois, o item volta a pedir conferência.
   Entra como etapa do "Fechamento do mês" (Folha > Fechamento do mês) e o botão de concluir só
   libera com a lista completa. Quem concluiu o mês aparece na lista e na impressão.
   Não envia nada ao eSocial: só mostra o que está aberto e leva à tela de prazos.
   Grava em meta/config (campo fechLista), que o RH já pode gravar: sem regra nova no Firestore.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof passosFechamento !== 'function' || typeof fechamentoGuiado !== 'function' || typeof pontoDoMes !== 'function') return;

  const svg = (p, w) => `<svg viewBox="0 0 24 24" width="${w || 16}" height="${w || 16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const IC = {
    ok: '<path d="M20 6 9 17l-5-5"/>',
    alerta: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    falta: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M10 14l4 4M14 14l-4 4"/>',
    extra: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    gov: '<path d="M3 10h18L12 4 3 10ZM5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    imp: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
    trava: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
  };
  const ITENS = [
    { k: 'p', nome: 'Ponto', ic: IC.relogio },
    { k: 'f', nome: 'Faltas e atrasos', ic: IC.falta },
    { k: 'h', nome: 'Horas extras', ic: IC.extra },
    { k: 'e', nome: 'eSocial', ic: IC.gov }
  ];

  const st = document.createElement('style');
  st.id = 'fl22-css';
  st.textContent = `
.fl22-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.fl22-top .sp{flex:1}
.fl22-resumo{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:0 0 14px}
.fl22-resumo div{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 12px;background:var(--card,#fff)}
.fl22-resumo b{display:block;font-size:20px;line-height:1.2}
.fl22-resumo span{font-size:12.5px;color:var(--mut,#5A6680)}
.fl22-barra{height:8px;border-radius:4px;background:var(--line,#E2E7F1);overflow:hidden;margin:0 0 14px}
.fl22-barra i{display:block;height:100%;background:var(--pri,#1F5FE8)}
.fl22-barra i.cheia{background:var(--ok,#0F8A5F)}
.fl22-fechado{display:flex;gap:10px;align-items:center;border-radius:12px;padding:10px 14px;margin:0 0 14px;background:var(--ok-s,#E3F6EE);color:var(--ok,#0F8A5F);font-weight:600}
.fl22-fechado svg{flex:none}
.fl22-filtros{display:flex;gap:6px;flex-wrap:wrap}
.fl22-lista{list-style:none;margin:0;padding:0}
.fl22-lista>li{border:1px solid var(--line,#E2E7F1);border-radius:12px;margin:0 0 8px;background:var(--card,#fff)}
.fl22-lin{display:flex;gap:12px;align-items:center;padding:10px 12px;cursor:pointer;width:100%;background:none;border:0;text-align:left;font:inherit;color:inherit}
.fl22-lin:focus-visible{outline:2px solid var(--pri,#1F5FE8);outline-offset:-2px;border-radius:12px}
.fl22-nome{flex:1 1 180px;min-width:0}
.fl22-nome b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fl22-nome small{color:var(--mut,#5A6680)}
.fl22-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.fl22-chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;border-radius:8px;padding:4px 8px;white-space:nowrap}
.fl22-chip svg{width:13px;height:13px;flex:none}
.fl22-s-ok{background:var(--ok-s,#E3F6EE);color:var(--ok,#0F8A5F)}
.fl22-s-conf{background:#E4EEFF;color:#1D4FC4}
.fl22-s-pend{background:var(--warn-s,#FFF4DC);color:var(--warn,#9A6200)}
.fl22-s-mudou{background:var(--bad-s,#FDECEF);color:var(--bad,#C62D46)}
.fl22-seta{flex:none;color:var(--mut,#5A6680);transition:transform .15s}
li.aberto .fl22-seta{transform:rotate(90deg)}
.fl22-det{display:none;border-top:1px solid var(--line,#E2E7F1);padding:6px 12px 12px}
li.aberto .fl22-det{display:block}
.fl22-it{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed var(--line,#E2E7F1)}
.fl22-it:last-of-type{border-bottom:0}
.fl22-it>i{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:#EEF2FB;color:#46507A}
.fl22-it>div{flex:1;min-width:0}
.fl22-it ul{margin:4px 0 0;padding-left:18px;font-size:13px;color:var(--mut,#5A6680)}
.fl22-it ul li{margin:2px 0}
.fl22-it .fl22-ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:none;max-width:46%}
.fl22-quem{font-size:12px;color:var(--mut,#5A6680);margin-top:4px}
.fl22-tudo{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding-top:10px}
.fl22-vazio{text-align:center;padding:26px 16px;color:var(--mut,#5A6680)}
@media (max-width:640px){
  .fl22-lin{flex-wrap:wrap;row-gap:8px}
  .fl22-nome{flex:1 1 0}
  .fl22-resumo{gap:8px}
  .fl22-resumo div{padding:8px 10px}
  .fl22-resumo b{font-size:17px}
  .fl22-chips{justify-content:flex-start;flex:1 1 100%;order:3}
  .fl22-it{flex-wrap:wrap}
  .fl22-it .fl22-ac{max-width:none;flex:1 1 100%;justify-content:flex-start;padding-left:44px}
}`;
  document.head.appendChild(st);

  const pode = () => { try { return podeEditar() && !(S.user && S.user.contador); } catch (e) { return false; } };
  const ult = (comp) => iso(new Date(+comp.slice(0, 4), +comp.slice(5), 0));
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const hhmm = (m) => (typeof hm === 'function' ? hm(m) : `${Math.floor(m / 60)}h${String(Math.round(m % 60)).padStart(2, '0')}`);
  const fdC = (d) => { try { return fd(d); } catch (e) { return d; } };
  const quando = (v) => { const [em, por] = String(v || '').split('|'); const d = em ? new Date(em) : null; return { por: por || '', txt: d && !isNaN(d) ? d.toLocaleDateString('pt-BR') + ' às ' + d.toTimeString().slice(0, 5) : '' }; };

  const lista = () => (S.data.config && S.data.config.fechLista) || {};
  const marcasDe = (comp, cid) => ((lista()[comp] || {})[cid]) || {};

  function gravar(comp, pares, feito) {
    const cfg = S.data.config;
    const all = { ...(cfg.fechLista || {}) };
    const mes = { ...(all[comp] || {}) };
    const quem = (S.user && S.user.nome) || '';
    const em = new Date().toISOString();
    pares.forEach(({ cid, k, sig }) => {
      const m = { ...(mes[cid] || {}) };
      if (feito) m[k] = `${em}|${quem}|${sig}`; else delete m[k];
      if (Object.keys(m).length) mes[cid] = m; else delete mes[cid];
    });
    all[comp] = mes;
    // guarda só os últimos 13 meses
    Object.keys(all).sort().reverse().slice(13).forEach((c) => delete all[c]);
    cfg.fechLista = all;
    save('config');
  }

  /* ---------- o que o sistema já calcula, por funcionário ---------- */
  function diasDoMes(c, comp) {
    const o = S.data.config, [a, m] = comp.split('-').map(Number), n = new Date(a, m, 0).getDate();
    const ini = inicioControle(), hj = hoje(), r = { impares: [], faltas: [], he: [] };
    for (let d = 1; d <= n; d++) {
      const dt = new Date(a, m - 1, d), ds = iso(dt);
      if (dt >= hj || (c.admissao && pd(c.admissao) > dt) || ds < ini) continue;
      const turno = turnoDia(c, dt, o), reg = regDia(c.id, ds), marc = reg ? (reg.marc || []).filter(Boolean).slice().sort() : [];
      if (!marc.length) { const f = emFolga(c, ds); if (turno && (!f || f === TIPOS_OCORR.suspensao)) r.faltas.push({ ds, susp: !!f }); continue; }
      if (marc.length % 2) { r.impares.push(ds); continue; }
      const trab = horasTrab(marc), prev = turno ? turnoMin(turno) : 0;
      if (prev) { if (trab - prev > 10) r.he.push({ ds, min: trab - prev, tipo: '50%' }); } else r.he.push({ ds, min: trab, tipo: '100%' });
    }
    return r;
  }

  const NOMES_ES = { sexo: 'sexo', racaCor: 'raça/cor', estCiv: 'estado civil', grauInstr: 'escolaridade', codMunic: 'código IBGE do município', nrLograd: 'número do endereço', bairro: 'bairro', tpJornada: 'tipo de jornada', cnpjSind: 'CNPJ do sindicato', motivoDesligCod: 'motivo do desligamento', cbo: 'CBO do cargo' };
  function eventosDe(c, comp) {
    let evs = [];
    try { evs = (typeof eventosESocial === 'function' ? eventosESocial() : []).filter((e) => e.c && e.c.id === c.id && !e.feito); } catch (e) { evs = []; }
    const lim = (() => { const [a, m] = comp.split('-').map(Number); return iso(new Date(a, m, 15)); })();
    return evs.filter((e) => !e.prazo || e.prazo <= lim).map((e) => {
      let falta = [];
      try { const p = typeof window.nxEsocialPreparar === 'function' ? window.nxEsocialPreparar(e) : null; falta = p && p.falta ? p.falta : []; } catch (err) { falta = []; }
      return { t: e.t, prazo: e.prazo, atrasado: e.prazo && e.prazo < iso(hoje()), falta: falta.map((f) => f[1] || NOMES_ES[f[0]] || f[0]) };
    });
  }

  function apurar(c, comp) {
    const ini = `${comp}-01`, fim = ult(comp), ontem = iso(addD(hoje(), -1)), fimAte = fim < ontem ? fim : ontem;
    let pm = {};
    try { pm = pontoDoMes(c, comp) || {}; } catch (e) { pm = {}; }
    let dias = { impares: [], faltas: [], he: [] };
    try { dias = diasDoMes(c, comp); } catch (e) { self.__eng && __eng(e); }
    let revs = [];
    try { revs = (typeof revisoesPend === 'function' ? revisoesPend() : []).filter((x) => x.r.colabId === c.id && String(x.r.data).startsWith(comp)); } catch (e) { revs = []; }
    let infr = [];
    try { infr = fimAte >= ini && typeof infracoesJornada === 'function' ? infracoesJornada(c, ini, fimAte) : []; } catch (e) { infr = []; }
    const solic = (S.data.solic || []).filter((s) => s.colabId === c.id && s.status === 'pendente');
    const solP = solic.filter((s) => s.tipo === 'ajuste_ponto');
    const solF = solic.filter((s) => ['atestado', 'justificativa', 'folga'].includes(s.tipo));
    const semPonto = !!pm.semPonto;
    let valores = null;
    try { if (typeof valoresPonto === 'function') valores = valoresPonto(c, pm, r2(num(c.salario)), { he: 'folha', faltas: true, atrasos: true }); } catch (e) { valores = null; }
    const evs = eventosDe(c, comp);

    const linhasP = [];
    if (dias.impares.length) linhasP.push({ t: `${plural(dias.impares.length, 'dia')} com batida faltando: ${dias.impares.slice(0, 6).map(fdC).join(', ')}${dias.impares.length > 6 ? '…' : ''}`, ds: dias.impares[0], aj: true });
    if (revs.length) linhasP.push({ t: `${plural(revs.length, 'marcação', 'marcações')} esperando revisão da biometria`, bio: 'revisao' });
    if (solP.length) linhasP.push({ t: `${plural(solP.length, 'pedido')} de ajuste de ponto sem resposta`, solic: true });
    if (infr.length) linhasP.push({ t: `${plural(infr.length, 'infração', 'infrações')} de jornada: ${[...new Set(infr.map((x) => x.t))].slice(0, 2).join('; ')}${new Set(infr.map((x) => x.t)).size > 2 ? '…' : ''}` });
    if (semPonto) linhasP.push({ t: 'Nenhuma batida no mês: as faltas não são descontadas na folha' });

    const linhasF = [];
    if (pm.faltas || dias.faltas.length) linhasF.push({ t: `${plural(pm.faltas || dias.faltas.length, 'falta')}${dias.faltas.length ? ': ' + dias.faltas.slice(0, 6).map((x) => fdC(x.ds) + (x.susp ? ' (suspensão)' : '')).join(', ') + (dias.faltas.length > 6 ? '…' : '') : ''}${valores && valores.faltas ? ` · desconto de ${brl(valores.faltas + valores.dsrFalta)} com o DSR` : ''}` });
    if (pm.atraso) linhasF.push({ t: `${hhmm(pm.atraso)} de atrasos no mês${valores && valores.atraso ? ` (${brl(valores.atraso)} se descontar)` : ''}` });
    if (solF.length) linhasF.push({ t: `${plural(solF.length, 'atestado ou justificativa', 'atestados ou justificativas')} esperando resposta`, solic: true });

    const linhasH = [];
    if (pm.he50) linhasH.push({ t: `${hhmm(pm.he50)} de hora extra 50%${valores && valores.he50 ? ` (${brl(valores.he50)})` : ''}` });
    if (pm.he100) linhasH.push({ t: `${hhmm(pm.he100)} de hora extra 100% (folga, domingo ou feriado)${valores && valores.he100 ? ` (${brl(valores.he100)})` : ''}` });
    if (pm.not) linhasH.push({ t: `${hhmm(pm.not)} de adicional noturno${valores && valores.not ? ` (${brl(valores.not)})` : ''}` });
    if (linhasH.length && dias.he.length) linhasH.push({ t: `Dias: ${dias.he.slice(0, 6).map((x) => `${fdC(x.ds)} ${hhmm(x.min)}`).join(', ')}${dias.he.length > 6 ? '…' : ''}` });
    if (linhasH.length && (S.data.config.folhaPonto || {}).he === 'banco') linhasH.push({ t: 'As extras estão indo para o banco de horas (configuração da folha)' });

    const linhasE = evs.map((e) => ({ t: `${e.t}: ${e.atrasado ? 'prazo venceu em ' : 'prazo '}${fdC(e.prazo)}${e.falta.length ? ` · falta: ${e.falta.slice(0, 3).join(', ')}` : ''}`, es: true }));

    const sig = {
      p: [dias.impares.length, revs.length, solP.length, infr.length, semPonto ? 1 : 0].join('.'),
      f: [pm.faltas || 0, Math.round(pm.atraso || 0), solF.length].join('.'),
      h: [Math.round(pm.he50 || 0), Math.round(pm.he100 || 0), Math.round(pm.not || 0)].join('.'),
      e: evs.map((e) => e.t + e.prazo + e.falta.length).join(',') || '0'
    };
    const linhas = { p: linhasP, f: linhasF, h: linhasH, e: linhasE };
    const marcas = marcasDe(comp, c.id);
    const itens = ITENS.map((it) => {
      const tem = linhas[it.k].length > 0, mk = marcas[it.k], q = mk ? quando(mk) : null, sigM = mk ? String(mk).split('|').slice(2).join('|') : '';
      let s = 'ok';
      if (tem) s = mk ? (sigM === sig[it.k] ? 'conf' : 'mudou') : 'pend';
      else if (mk) s = 'conf';
      return { ...it, s, linhas: linhas[it.k], sig: sig[it.k], q };
    });
    const falta = itens.filter((x) => x.s === 'pend' || x.s === 'mudou').length;
    return { c, itens, falta, ok: falta === 0 };
  }

  function pessoasDoMes(comp) {
    const fim = ult(comp), ini = `${comp}-01`;
    return S.data.colab.filter((c) => c.tipo !== 'pj' && c.status !== 'admissao' && (!c.admissao || c.admissao <= fim) && (c.status !== 'desligado' || (c.desligamento && c.desligamento >= ini)) && (typeof noEscopoLoja !== 'function' || noEscopoLoja(c)))
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }
  const apurarTodos = (comp) => pessoasDoMes(comp).map((c) => apurar(c, comp));
  window.nxFechLista = { apurarTodos, apurar };

  const ROT = { ok: 'Sem pendência', conf: 'Conferido', pend: 'Conferir', mudou: 'Mudou: conferir de novo' };
  const icS = (s) => svg(s === 'ok' || s === 'conf' ? IC.ok : IC.alerta, 13);
  const chip = (it) => `<span class="fl22-chip fl22-s-${it.s}" title="${esc(it.nome + ': ' + ROT[it.s])}">${icS(it.s)}${esc(it.nome)}</span>`;

  /* ---------- tela ---------- */
  function abrir(comp, abertoId) {
    comp = comp || compPadrao();
    const todos = apurarTodos(comp);
    const filtro = S.fl22Filtro || 'pend';
    const vis = todos.filter((x) => filtro === 'todos' || !x.ok);
    const okN = todos.filter((x) => x.ok).length, pct = todos.length ? Math.round(okN / todos.length * 100) : 100;
    const cont = (k) => todos.reduce((s, x) => s + (x.itens.find((i) => i.k === k).s === 'pend' || x.itens.find((i) => i.k === k).s === 'mudou' ? 1 : 0), 0);
    const fe = ((S.data.config.fechamentos || {})[comp]) || {};
    const ed = pode();
    const meses = [...new Set([compPadrao(), iso(hoje()).slice(0, 7), ...S.data.folhas.filter((f) => !f.tipo).map((f) => f.comp), ...Object.keys(lista())])].sort().reverse().slice(0, 12);

    const linhaItem = (x, it) => {
      const acoes = [];
      if (it.linhas.some((l) => l.aj) && ed) acoes.push(`<button class="btn sec sm" data-aj="${x.c.id}|${it.linhas.find((l) => l.aj).ds}">Ajustar batida</button>`);
      if (it.linhas.some((l) => l.bio)) acoes.push('<button class="btn ghost sm" data-bio="revisao">Revisar</button>');
      if (it.linhas.some((l) => l.solic)) acoes.push('<button class="btn ghost sm" data-go="solic">Ver pedidos</button>');
      if (it.k === 'e' && it.linhas.length) acoes.push('<button class="btn ghost sm" data-es="1">Prazos do eSocial</button>');
      if ((it.k === 'p' || it.k === 'h' || it.k === 'f') && it.linhas.length) acoes.push(`<button class="btn ghost sm" data-esp="${x.c.id}">Espelho</button>`);
      if (ed && (it.s === 'pend' || it.s === 'mudou')) acoes.push(`<button class="btn sm" data-cf="${x.c.id}|${it.k}">${svg(IC.ok, 14)} Conferido</button>`);
      if (ed && it.s === 'conf' && it.q) acoes.push(`<button class="btn ghost sm" data-des="${x.c.id}|${it.k}">Desfazer</button>`);
      const quem = it.q && (it.s === 'conf' || it.s === 'mudou') ? `<div class="fl22-quem">${it.s === 'mudou' ? 'Conferido antes' : 'Conferido'}${it.q.por ? ' por ' + esc(it.q.por) : ''}${it.q.txt ? ' em ' + esc(it.q.txt) : ''}${it.s === 'mudou' ? '; os números mudaram depois disso' : ''}</div>` : '';
      return `<div class="fl22-it"><i>${svg(it.ic, 17)}</i><div><b>${esc(it.nome)}</b> <span class="fl22-chip fl22-s-${it.s}">${icS(it.s)}${ROT[it.s]}</span>
        ${it.linhas.length ? `<ul>${it.linhas.map((l) => `<li>${esc(l.t)}</li>`).join('')}</ul>` : `<div class="hint">${{ p: 'Batidas completas, sem revisão, pedido ou infração no mês.', f: 'Nenhuma falta ou atraso no mês.', h: 'Nenhuma hora extra ou adicional noturno no mês.', e: 'Nenhum evento do eSocial em aberto para este funcionário.' }[it.k]}</div>`}${quem}</div>
        ${acoes.length ? `<div class="fl22-ac">${acoes.join('')}</div>` : ''}</div>`;
    };

    const corpo = `<div class="fl22-top"><label for="fl22-c" class="hint">Mês</label><select class="inp" id="fl22-c" style="width:auto">${opts(meses.map((m) => [m, mesRot(m)]), comp)}</select><span class="sp"></span>
        <button class="btn ghost sm" id="fl22-imp">${svg(IC.imp, 15)} Imprimir</button></div>
      ${fe.concluido ? `<div class="fl22-fechado">${svg(IC.trava, 18)}<span>Fechamento de ${esc(mesRot(comp))} concluído${fe.por ? ' por ' + esc(fe.por) : ''} em ${esc(quando(fe.concluido).txt || fdC(String(fe.concluido).slice(0, 10)))}</span></div>` : ''}
      <div class="fl22-resumo">
        <div><b>${okN} de ${todos.length}</b><span>funcionários conferidos</span></div>
        <div><b>${cont('p')}</b><span>ponto a conferir</span></div>
        <div><b>${cont('f')}</b><span>faltas e atrasos a conferir</span></div>
        <div><b>${cont('h')}</b><span>horas extras a conferir</span></div>
        <div><b>${cont('e')}</b><span>eSocial a conferir</span></div>
      </div>
      <div class="fl22-barra"><i class="${pct === 100 ? 'cheia' : ''}" style="width:${pct}%"></i></div>
      <div class="fl22-top"><div class="fl22-filtros"><button class="btn ${filtro === 'pend' ? '' : 'sec'} sm" data-fil="pend">Falta conferir (${todos.length - okN})</button><button class="btn ${filtro === 'todos' ? '' : 'sec'} sm" data-fil="todos">Todos (${todos.length})</button></div></div>
      ${vis.length ? `<ul class="fl22-lista">${vis.map((x) => `<li data-id="${x.c.id}" class="${x.c.id === abertoId ? 'aberto' : ''}"><button type="button" class="fl22-lin" aria-expanded="${x.c.id === abertoId}">${typeof avatar === 'function' ? avatar(x.c, 34) : ''}<span class="fl22-nome"><b>${esc(x.c.nome)}</b><small>${x.ok ? 'Tudo conferido' : plural(x.falta, 'item para conferir', 'itens para conferir')}${x.c.status === 'desligado' ? ' · desligado no mês' : ''}</small></span><span class="fl22-chips">${x.itens.map(chip).join('')}</span><span class="fl22-seta">${svg(IC.seta, 16)}</span></button>
          <div class="fl22-det">${x.itens.map((it) => linhaItem(x, it)).join('')}${ed && x.falta > 1 ? `<div class="fl22-tudo"><button class="btn sec sm" data-cft="${x.c.id}">${svg(IC.ok, 14)} Marcar os ${x.falta} itens como conferidos</button></div>` : ''}</div></li>`).join('')}</ul>`
        : `<div class="panel fl22-vazio"><b style="display:block;color:var(--txt);margin-bottom:4px">${todos.length ? 'Todos os funcionários estão conferidos' : 'Nenhum funcionário neste mês'}</b>${todos.length ? 'Use "Todos" para rever o que foi conferido e por quem.' : ''}</div>`}
      <p class="note">Os números vêm do ponto, das escalas, dos pedidos do portal e dos prazos do eSocial. Item sem pendência já conta como certo. Se um número mudar depois de conferido, o item volta a pedir conferência. O NEXUM não envia nada ao eSocial: o XML sai em Obrigações > Prazos do eSocial e o contador transmite.</p>`;

    modal(`Conferência do mês: ${mesRot(comp)}`, corpo, {
      size: 'lg',
      foot: `<button class="btn sec" id="fl22-volta">Voltar ao fechamento</button>${ed && todos.some((x) => !x.ok) ? `<button class="btn" id="fl22-semp">Marcar todos como conferidos</button>` : ''}`,
      onMount: (m) => {
        const refaz = (id) => abrir(comp, id);
        $('#fl22-c', m).onchange = (e) => abrir(e.target.value);
        $('#fl22-volta', m).onclick = () => { closeModal(); setTimeout(() => fechamentoGuiado(comp), 320); };
        $('#fl22-imp', m).onclick = () => imprimir(comp);
        $$('[data-fil]', m).forEach((b) => b.onclick = () => { S.fl22Filtro = b.dataset.fil; refaz(); });
        $$('.fl22-lin', m).forEach((b) => b.onclick = () => { const li = b.closest('li'); const ab = !li.classList.contains('aberto'); li.classList.toggle('aberto', ab); b.setAttribute('aria-expanded', ab); });
        const achar = (cid) => todos.find((x) => x.c.id === cid);
        $$('[data-cf]', m).forEach((b) => b.onclick = () => {
          const [cid, k] = b.dataset.cf.split('|'), x = achar(cid), it = x && x.itens.find((i) => i.k === k);
          if (!it) return;
          gravar(comp, [{ cid, k, sig: it.sig }], true);
          try { audit(`Conferiu ${it.nome.toLowerCase()} de ${x.c.nome} no fechamento de ${mesRot(comp)}`); } catch (e) { self.__eng && __eng(e); }
          refaz(cid);
        });
        $$('[data-des]', m).forEach((b) => b.onclick = () => {
          const [cid, k] = b.dataset.des.split('|'), x = achar(cid), it = x && x.itens.find((i) => i.k === k);
          gravar(comp, [{ cid, k }], false);
          try { audit(`Desfez a conferência de ${it ? it.nome.toLowerCase() : 'item'} de ${x ? x.c.nome : ''} em ${mesRot(comp)}`); } catch (e) { self.__eng && __eng(e); }
          refaz(cid);
        });
        $$('[data-cft]', m).forEach((b) => b.onclick = () => {
          const x = achar(b.dataset.cft); if (!x) return;
          const pares = x.itens.filter((i) => i.s === 'pend' || i.s === 'mudou').map((i) => ({ cid: x.c.id, k: i.k, sig: i.sig }));
          gravar(comp, pares, true);
          try { audit(`Conferiu ${pares.length} itens de ${x.c.nome} no fechamento de ${mesRot(comp)}`); } catch (e) { self.__eng && __eng(e); }
          refaz(x.c.id);
        });
        const semp = $('#fl22-semp', m);
        if (semp) semp.onclick = () => {
          const pend = todos.filter((x) => !x.ok);
          const n = pend.reduce((s, x) => s + x.falta, 0);
          confirmar(`Marcar ${plural(n, 'item', 'itens')} de ${plural(pend.length, 'funcionário')} como conferidos? Fica registrado que foi você quem conferiu. Abra cada funcionário antes, se ainda não viu os números.`, () => {
            const pares = [];
            pend.forEach((x) => x.itens.filter((i) => i.s === 'pend' || i.s === 'mudou').forEach((i) => pares.push({ cid: x.c.id, k: i.k, sig: i.sig })));
            gravar(comp, pares, true);
            try { audit(`Conferiu ${pares.length} itens de ${pend.length} funcionário(s) no fechamento de ${mesRot(comp)}`); } catch (e) { self.__eng && __eng(e); }
            toast('Itens marcados como conferidos.');
            setTimeout(() => abrir(comp), 320);
          }, 'Marcar como conferidos');
        };
        $$('[data-aj]', m).forEach((b) => b.onclick = () => { const [cid, ds] = b.dataset.aj.split('|'); closeModal(true); ajustarPonto(cid, ds, () => setTimeout(() => abrir(comp, cid), 320)); });
        $$('[data-bio]', m).forEach((b) => b.onclick = () => { closeModal(); S.bioAba = b.dataset.bio; go('bio'); });
        $$('[data-go]', m).forEach((b) => b.onclick = () => { closeModal(); S.portalAba = 'solic'; go('portal'); });
        $$('[data-es]', m).forEach((b) => b.onclick = () => { closeModal(); S.obAba = 'es'; go('obrig'); });
        $$('[data-esp]', m).forEach((b) => b.onclick = () => { const c = colabById(b.dataset.esp); if (c && typeof espelhoProf === 'function') printDoc(`Espelho de ponto ${comp} · ${c.nome}`, espelhoProf(c, comp)); });
        if (abertoId) { const li = m.querySelector(`li[data-id="${CSS.escape(abertoId)}"]`); if (li) li.scrollIntoView({ block: 'nearest' }); }
      }
    });
  }

  function imprimir(comp) {
    const todos = apurarTodos(comp), fe = ((S.data.config.fechamentos || {})[comp]) || {};
    const cel = (it) => `${it.s === 'pend' ? 'Falta conferir' : ROT[it.s]}${it.q && it.s !== 'ok' ? `<br><small>${esc(it.q.por || '')}${it.q.txt ? ' · ' + esc(it.q.txt) : ''}</small>` : ''}`;
    const html = `<h2>Conferência do fechamento · ${esc(mesRot(comp))}</h2>
      <p>${todos.filter((x) => x.ok).length} de ${todos.length} funcionários conferidos.${fe.concluido ? ` Fechamento concluído${fe.por ? ' por ' + esc(fe.por) : ''} em ${esc(quando(fe.concluido).txt)}.` : ' Fechamento ainda não concluído.'}</p>
      <table><thead><tr><th>Funcionário</th>${ITENS.map((i) => `<th>${esc(i.nome)}</th>`).join('')}</tr></thead><tbody>
      ${todos.map((x) => `<tr><td><b>${esc(x.c.nome)}</b>${x.c.cargo ? `<br><small>${esc(x.c.cargo)}</small>` : ''}</td>${x.itens.map((it) => `<td>${cel(it)}${it.linhas.length ? `<br><small>${it.linhas.map((l) => esc(l.t)).join('<br>')}</small>` : ''}</td>`).join('')}</tr>`).join('')}
      </tbody></table>
      <div class="ass"><div>${esc((fe.por) || (S.user && S.user.nome) || '')}<br><small>Responsável pelo fechamento</small></div></div>`;
    printDoc(`Conferência do fechamento ${comp}`, html);
  }

  /* ---------- etapa no Fechamento do mês ---------- */
  const _p = passosFechamento;
  passosFechamento = function (comp) {
    const l = _p.apply(this, arguments);
    try {
      const todos = apurarTodos(comp), okN = todos.filter((x) => x.ok).length;
      const pendN = todos.length - okN;
      const passo = {
        id: 'conflista', t: 'Conferir funcionário por funcionário',
        ok: pendN === 0,
        d: !todos.length ? 'Nenhum funcionário neste mês' : pendN ? `${okN} de ${todos.length} conferidos: ponto, faltas, horas extras e eSocial` : `Os ${todos.length} funcionários estão conferidos`,
        acao: [pendN ? 'Abrir a lista' : 'Ver a lista', () => setTimeout(() => abrir(comp), 320)]
      };
      const i = l.findIndex((x) => x.id === 'gerar');
      l.splice(i >= 0 ? i : 0, 0, passo);
    } catch (e) { console.warn('[NEXUM] lista de fechamento', e); }
    return l;
  };

  // mostra quem concluiu o fechamento no selo do topo
  const _g = fechamentoGuiado;
  fechamentoGuiado = function (comp) {
    const r = _g.apply(this, arguments);
    try {
      const c = comp || compPadrao(), fe = ((S.data.config.fechamentos || {})[c]) || {};
      if (fe.concluido && fe.por) {
        const pill = Array.from(document.querySelectorAll('#modal-root .pill.ok')).find((p) => /^Concluído em/.test(p.textContent));
        if (pill && !/ por /.test(pill.textContent)) pill.textContent = `${pill.textContent} por ${fe.por}`;
      }
    } catch (e) { self.__eng && __eng(e); }
    return r;
  };

  window.nxFechListaAbrir = abrir;
})();
