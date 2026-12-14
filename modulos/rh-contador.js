/* Item 14: painel do contador com várias empresas num login só.
   O painel do contador já lista as empresas e tem a aba de revenda. Aqui entra a "Situação das empresas": uma linha por
   empresa com o que o escritório precisa olhar no mês (folha do mês anterior fechada ou não, admissões e desligamentos
   que vão para o eSocial, férias que começam nos próximos 30 dias, atestados e afastamentos), busca por nome e planilha
   com o resumo de todas. Só lê: usa o mesmo acesso de leitura que o botão Entrar já usa. */
(function () {
  'use strict';
  if (typeof painelContador !== 'function' || typeof CT === 'undefined') return;
  const cache = new Map(); // tid -> {em, r}
  const VALIDADE = 5 * 60 * 1000;
  const mesAnt = () => iso(addD(new Date(hoje().getFullYear(), hoje().getMonth(), 1), -1)).slice(0, 7);
  const mesAtu = () => iso(hoje()).slice(0, 7);
  const dec = (d) => (typeof FB !== 'undefined' && FB.dec ? FB.dec(d.data()) : d.data());

  async function resumoEmpresa(tid) {
    const c = cache.get(tid);
    if (c && Date.now() - c.em < VALIDADE) return c.r;
    const base = FB.db.collection('tenants').doc(tid), h = iso(hoje()), em30 = iso(addD(hoje(), 30)), ini = mesAtu() + '-01';
    const [col, fol, fer, oc] = await Promise.all([
      base.collection('colab').get(),
      base.collection('folhas').where('comp', 'in', [mesAnt(), mesAtu()]).get(),
      base.collection('ferias').where('inicio', '>=', h).where('inicio', '<=', em30).get(),
      base.collection('ocorr').where('data', '>=', ini).get(),
    ]);
    const colab = col.docs.map(dec), folhas = fol.docs.map(dec);
    const noMes = (d) => String(d || '').slice(0, 7) === mesAtu();
    const statusFolha = (comp) => { const f = folhas.find((x) => x.comp === comp && x.tipo !== '13'); return !f ? 'nao' : f.fechada ? 'fechada' : 'aberta'; };
    const r = {
      ativos: colab.filter((x) => x.status !== 'desligado' && x.status !== 'admissao').length,
      folhaAnt: statusFolha(mesAnt()), folhaAtu: statusFolha(mesAtu()),
      admissoes: colab.filter((x) => noMes(x.admissao) && x.status !== 'admissao').length,
      emAdmissao: colab.filter((x) => x.status === 'admissao').length,
      deslig: colab.filter((x) => x.status === 'desligado' && noMes(x.desligamento)).length,
      ferias: fer.docs.length,
      afast: oc.docs.map(dec).filter((x) => /atest|afast|licen|acident|matern|patern/i.test(String(x.tipo || ''))).length,
    };
    cache.set(tid, { em: Date.now(), r });
    return r;
  }
  window.nxResumoEmpresa = resumoEmpresa;

  const PILL = { fechada: ['ok', 'Fechada'], aberta: ['warn', 'Aberta'], nao: ['bad', 'Não iniciada'] };
  const pill = (s) => `<span class="pill ${PILL[s][0]}">${PILL[s][1]}</span>`;
  const n = (v, cls) => (v ? `<b${cls ? ` style="color:var(--${cls})"` : ''}>${v}</b>` : '<span class="hint">0</span>');
  const atencao = (r) => (r.folhaAnt !== 'fechada' ? 1 : 0) + (r.admissoes || r.deslig || r.emAdmissao ? 1 : 0) + (r.ferias ? 1 : 0);

  async function montar(sec, empresas) {
    const corpo = sec.querySelector('#nx-ct-tb'), resumo = sec.querySelector('#nx-ct-res');
    const linhas = new Map();
    corpo.innerHTML = empresas.map((e) => `<tr data-nxct="${nxEsc(e.tid)}" data-nome="${nxEsc(normCab(e.nome))}"><td><b>${nxEsc(e.nome)}</b><div class="hint">Código ${nxEsc(e.tid)}</div></td><td colspan="6" class="hint">Carregando…</td><td></td></tr>`).join('');
    const fila = empresas.slice();
    const trabalhar = async () => {
      while (fila.length) {
        const e = fila.shift(), tr = corpo.querySelector(`[data-nxct="${CSS.escape(e.tid)}"]`);
        try {
          const r = await resumoEmpresa(e.tid); linhas.set(e.tid, { e, r });
          if (tr) tr.innerHTML = `<td><b>${nxEsc(e.nome)}</b><div class="hint">Código ${nxEsc(e.tid)}</div></td><td class="n">${r.ativos}</td><td>${pill(r.folhaAnt)}</td><td>${pill(r.folhaAtu)}</td><td class="n">${n(r.admissoes + r.emAdmissao, 'pri')}${r.emAdmissao ? `<div class="hint">${r.emAdmissao} em admissão</div>` : ''}</td><td class="n">${n(r.deslig, 'bad')}</td><td class="n">${n(r.ferias, 'warn')}${r.afast ? `<div class="hint">${r.afast} atestado(s) ou afastamento(s)</div>` : ''}</td><td><button class="btn sm" data-nxce="${nxEsc(e.tid)}">Entrar</button></td>`;
        } catch (err) {
          linhas.set(e.tid, { e, erro: true });
          if (tr) tr.innerHTML = `<td><b>${nxEsc(e.nome)}</b><div class="hint">Código ${nxEsc(e.tid)}</div></td><td colspan="6"><span class="pill bad" style="white-space:normal">${err && err.code === 'permission-denied' ? 'A empresa tirou o seu acesso ou a licença dela está bloqueada' : 'Não foi possível ler agora'}</span></td><td></td>`;
        }
        if (tr) { const b = tr.querySelector('[data-nxce]'); if (b) b.onclick = () => { const o = document.querySelector(`[data-ce="${CSS.escape(b.dataset.nxce)}"]`); o && o.click(); }; }
      }
    };
    await Promise.all([trabalhar(), trabalhar(), trabalhar(), trabalhar()]);
    const ok = [...linhas.values()].filter((x) => x.r);
    const abertas = ok.filter((x) => x.r.folhaAnt !== 'fechada').length, mov = ok.reduce((t, x) => t + x.r.admissoes + x.r.emAdmissao + x.r.deslig, 0), fer = ok.reduce((t, x) => t + x.r.ferias, 0);
    resumo.innerHTML = `<div class="kpi"><b>${ok.reduce((t, x) => t + x.r.ativos, 0)}</b><span>funcionários ativos</span></div><div class="kpi"><b>${abertas}</b><span>folha${abertas === 1 ? '' : 's'} de ${mesNome(mesAnt())} sem fechar</span></div><div class="kpi"><b>${mov}</b><span>admissões e desligamentos no mês</span></div><div class="kpi"><b>${fer}</b><span>férias nos próximos 30 dias</span></div>`;
    // ordem: quem precisa de atenção primeiro
    [...corpo.querySelectorAll('tr')].sort((a, b) => { const ra = (linhas.get(a.dataset.nxct) || {}).r, rb = (linhas.get(b.dataset.nxct) || {}).r; return (rb ? atencao(rb) : 9) - (ra ? atencao(ra) : 9); }).forEach((tr) => corpo.appendChild(tr));
    sec.querySelector('#nx-ct-csv').disabled = !ok.length;
    sec.querySelector('#nx-ct-csv').onclick = () => {
      const st = { fechada: 'fechada', aberta: 'aberta', nao: 'não iniciada' }, q = (v) => `"${String(v).replace(/"/g, '""')}"`;
      const cab = ['Empresa', 'Código', 'Funcionários ativos', `Folha ${mesAnt()}`, `Folha ${mesAtu()}`, 'Admissões no mês', 'Em admissão', 'Desligamentos no mês', 'Férias nos próximos 30 dias', 'Atestados e afastamentos no mês'];
      const ls = [...linhas.values()].map((x) => (x.r ? [x.e.nome, x.e.tid, x.r.ativos, st[x.r.folhaAnt], st[x.r.folhaAtu], x.r.admissoes, x.r.emAdmissao, x.r.deslig, x.r.ferias, x.r.afast] : [x.e.nome, x.e.tid, 'sem acesso']).map(q).join(';'));
      nxBaixar(`situacao_empresas_${iso(hoje())}.csv`, '﻿' + cab.map(q).join(';') + '\r\n' + ls.join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
    };
  }

  const p0 = painelContador;
  painelContador = async function (a, e) {
    const r = await p0.apply(this, arguments);
    try {
      if (CT.aba !== 'emp') return r;
      const botoes = [...document.querySelectorAll('[data-ce]')];
      if (!botoes.length) return r;
      const empresas = botoes.map((b) => { const card = b.closest('.ct-emp'); return { tid: b.dataset.ce, nome: (card && card.querySelector('b') ? card.querySelector('b').textContent : b.dataset.ce) }; });
      const alvo = botoes[0].closest('section.panel');
      if (!alvo || document.getElementById('nx-ct-sit')) return r;
      alvo.insertAdjacentHTML('beforebegin', `<section class="panel" id="nx-ct-sit"><div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:10px"><h2 style="margin:0;flex:1;min-width:200px">Situação das empresas</h2>${empresas.length > 5 ? '<input class="inp" id="nx-ct-q" placeholder="Buscar empresa" style="max-width:220px">' : ''}<button class="btn ghost sm" id="nx-ct-at">Atualizar</button><button class="btn sec sm" id="nx-ct-csv" disabled>${nxIco('baixar', 16)} Planilha</button></div>
        <div class="kpis" id="nx-ct-res" style="margin-bottom:12px"></div>
        <div class="tbl-wrap"><table><thead><tr><th>Empresa</th><th class="n">Ativos</th><th>Folha de ${nxEsc(mesNome(mesAnt()))}</th><th>Folha de ${nxEsc(mesNome(mesAtu()))}</th><th class="n">Admissões</th><th class="n">Desligamentos</th><th class="n">Férias em 30 dias</th><th></th></tr></thead><tbody id="nx-ct-tb"></tbody></table></div>
        <p class="hint" style="margin:10px 0 0">As empresas que pedem atenção aparecem primeiro. Admissões e desligamentos do mês vão para o eSocial; férias que começam em 30 dias precisam de aviso e recibo.</p></section>`);
      const sec = document.getElementById('nx-ct-sit');
      const q = sec.querySelector('#nx-ct-q');
      if (q) q.oninput = () => { const t = normCab(q.value); sec.querySelectorAll('#nx-ct-tb tr').forEach((tr) => { tr.style.display = !t || tr.dataset.nome.includes(t) ? '' : 'none'; }); };
      sec.querySelector('#nx-ct-at').onclick = () => { cache.clear(); montar(sec, empresas); };
      montar(sec, empresas);
    } catch (err) { console.warn('[NEXUM contador]', err); }
    return r;
  };
})();
