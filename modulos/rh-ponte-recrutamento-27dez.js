/* =====================================================================
   NEXUM RH: ponte com o NEXUM Recrutamento e Seleção (27/12/2026, pedido da Wevellen)
   Funciona com a mesma chave de "Admissão > Conectar ao Recrutamento".

   1) Vaga de substituição: quando o RH registra uma demissão, quando sai um aviso prévio
      ou quando o fim da experiência de alguém está chegando, o NEXUM RH prepara um resumo
      com o cargo, a loja e o salário. O Recrutamento mostra a sugestão e abre a vaga com 1 clique.
   2) Recrutamento interno: a vaga marcada como interna no Recrutamento aparece no Portal do
      Colaborador (Vagas internas, tela que já existia). O funcionário se candidata, o pedido
      chega em Pedidos e o gestor atual aprova. Aprovado, vai para o Recrutamento.
      O andamento que o recrutador marca (entrevista, aprovado, não seguiu) volta para o pedido
      e o funcionário vê no Portal.
   3) Permanência dos contratados: para o relatório "De onde vêm os melhores contratados", manda
      ao Recrutamento só a data de admissão e de saída de cada pessoa, com nome e CPF trocados por
      um código (hash). O Recrutamento compara com quem ele aprovou.

   4) Avaliação da experiência (28/12/2026): junto com cada contratado vai só a nota (0 a 10) de cada
      marco (45 e 90 dias; 30 e 60 dos registros antigos), a recomendação, a decisão do RH e um resumo
      curto com os critérios mais fortes e os que precisam melhorar. Não vai o texto que o avaliador
      escreveu, nem o nome do gerente, nem dado pessoal.

   Grava em tenants/{empresa}/rsPonte/{chave} (só quem tem a chave lê) e lê tenants/{empresa}/rsRet.
   Precisa das regras da COLAR-TUDO-27-dez-v18 (item 2). Sem elas o Recrutamento não lê o resumo.
   Não mexe em biometria, ponto ou folha.
   Voltar: tirar a linha <script src="modulos/rh-ponte-recrutamento-27dez.js"> do index.html
   e do src/rh/index.modelo.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rhPonteRS27) return;
  window.__rhPonteRS27 = true;
  const eng = (e) => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const tx = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hojeIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const somaDias = (isoD, n) => { const [a, m, d] = String(isoD).slice(0, 10).split('-').map(Number); const x = new Date(a, m - 1, d + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const entreDias = (a, b) => Math.round((new Date(String(b).slice(0, 10) + 'T12:00') - new Date(String(a).slice(0, 10) + 'T12:00')) / 864e5);
  const dataBR = (s) => { try { return new Date(String(s).slice(0, 10) + 'T12:00:00').toLocaleDateString('pt-BR'); } catch (e) { return s; } };
  const numero = (v) => { if (typeof v === 'number') return v; const s = String(v || '').replace(/[^\d,.-]/g, ''); return parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) || 0; };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const rsVaga = (id) => /^rs_/.test(String(id || ''));
  const VERSAO = 2;
  const P = { token: null, lido: 0, ult: '', ocupado: false, erro: '', em: '', retLido: 0 };

  const pronto = () => typeof FB_ON !== 'undefined' && FB_ON && typeof FB !== 'undefined' && FB.tid && typeof S !== 'undefined' && S && S.user && S.data && Array.isArray(S.data.colab) && !S.user.contador;
  const podeMontar = () => pronto() && ['admin', 'rh', 'gestor'].includes(S.user.role);
  const cfg = () => (S.data && S.data.config) || {};
  const lojaNome = (id) => ((cfg().lojas || []).find((l) => l && l.id === id) || {}).nome || '';
  const curto = (nome) => { const p = String(nome || '').trim().split(/\s+/).filter(Boolean); return p.length ? p[0] + (p.length > 1 ? ' ' + p[p.length - 1][0].toUpperCase() + '.' : '') : ''; };
  const tipoContrato = (t) => ({ clt: 'CLT', experiencia: 'CLT', estagio: 'Estágio', aprendiz: 'Jovem aprendiz', pj: 'PJ', temporario: 'Temporário', intermitente: 'Intermitente' }[t] || 'CLT');

  async function lerToken() {
    if (P.token && Date.now() - P.lido < 10 * 60e3) return P.token;
    try {
      const d = await FB.db.doc(`tenants/${FB.tid}/integ/rh`).get();
      P.token = d.exists && typeof (d.data() || {}).token === 'string' && d.data().token.length >= 16 ? d.data().token : null;
    } catch (e) { P.token = null; }
    P.lido = Date.now();
    return P.token;
  }
  async function hash(s) {
    if (!s || !(window.crypto && crypto.subtle)) return '';
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nexum-ponte|' + s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }

  /* ---------- 1) vagas de substituição ---------- */
  function substituicoes() {
    const hj = hojeIso(), out = [], ja = new Set();
    const add = (c, motivo, data) => {
      const id = `${motivo}_${c.id}_${data}`; if (ja.has(id)) return; ja.add(id);
      out.push({ id, motivo, data, quem: curto(c.nome), cargo: String(c.cargo || '').slice(0, 120), depto: String(c.depto || '').slice(0, 80), lojaId: String(c.loja || ''), loja: lojaNome(c.loja).slice(0, 120), salario: Math.round(numero(c.salario) * 100) / 100, contrato: tipoContrato(c.tipo) });
    };
    (S.data.colab || []).forEach((c) => {
      try {
        if (!c || c.tipo === 'pj' || !c.cargo) return;
        // demissão registrada (saiu há até 45 dias) ou aviso prévio trabalhado (sai nos próximos 60 dias)
        if (c.status === 'desligado' && c.desligamento) {
          const d = entreDias(hj, c.desligamento);
          if (d > 0 && d <= 60) add(c, 'aviso', c.desligamento);
          else if (d <= 0 && d >= -45) add(c, 'demissao', c.desligamento);
          return;
        }
        if (c.status === 'admissao') return;
        // aviso prévio entregue pelo Portal ou impresso, ainda sem o desligamento registrado
        const av = (S.data.docs || []).filter((x) => x && x.colabId === c.id && /aviso pr[eé]vio|pedido de demiss/i.test(String(x.titulo || '')) && x.enviadoEm && entreDias(String(x.enviadoEm).slice(0, 10), hj) <= 35)
          .sort((a, b) => String(b.enviadoEm).localeCompare(String(a.enviadoEm)))[0];
        if (av) { add(c, 'aviso', somaDias(String(av.enviadoEm).slice(0, 10), 30)); return; }
        // fim da experiência (45 ou 90 dias) nos próximos 15 dias, sem avaliação que mande efetivar
        if (c.tipo === 'experiencia' && c.admissao) {
          const avs = (S.data.avaliacoes || []).filter((a) => a && a.colabId === c.id);
          [['45', 44], ['90', 89]].forEach(([fase, n]) => {
            const fim = somaDias(c.admissao, n), d = entreDias(hj, fim);
            if (d < 0 || d > 15) return;
            const a = avs.find((x) => String(x.fase) === fase), rec = a ? String(a.recomendacao || '') : '';
            if (/efetivar|prorrogar/.test(rec)) return;
            if (fase === '45' && !/encerrar/.test(rec)) return; // aos 45 dias o normal é prorrogar; só sugere se a avaliação mandou encerrar
            add(c, 'experiencia', fim);
          });
        }
      } catch (e) { eng(e); }
    });
    return out.sort((a, b) => a.data.localeCompare(b.data)).slice(0, 80);
  }

  /* ---------- 2) candidaturas internas para vagas do Recrutamento ---------- */
  function gestorDe(c) {
    try {
      if (typeof orgArvore !== 'function' || !c) return '';
      const { filhos } = orgArvore();
      for (const k of Object.keys(filhos || {})) { if (k !== 'raiz' && (filhos[k] || []).some((x) => x.id === c.id)) { const g = (S.data.colab || []).find((x) => x.id === k); return g ? g.nome : ''; } }
    } catch (e) { eng(e); }
    return '';
  }
  function internos() {
    const out = [];
    (S.data.solic || []).forEach((s) => {
      try {
        if (!s || !['vaga_interna', 'indicacao'].includes(s.tipo) || !rsVaga((s.dados || {}).vagaId)) return;
        const c = (S.data.colab || []).find((x) => x.id === s.colabId); if (!c) return;
        const st = s.status === 'aprovada' || s.status === 'aprovado' ? 'aprovada' : s.status === 'recusada' || s.status === 'recusado' ? 'recusada' : 'pendente';
        const d = s.dados || {}, base = { sid: String(s.id), tipo: s.tipo, vaga: String(d.vagaId), vagaTitulo: String(d.titulo || '').slice(0, 120), status: st, em: String(s.criadoEm || '').slice(0, 25), loja: lojaNome(c.loja).slice(0, 120) };
        if (s.tipo === 'vaga_interna') {
          Object.assign(base, { nome: String(c.nome || '').slice(0, 160), cargo: String(c.cargo || '').slice(0, 120), desde: String(c.admissao || '').slice(0, 10), gestor: gestorDe(c).slice(0, 160) });
          if (st === 'aprovada') Object.assign(base, { tel: String(c.telefone || '').slice(0, 30), email: String(c.email || '').slice(0, 160), motivo: String(d.motivo || '').slice(0, 1200), aprovadoPor: String(s.decididoPor || s.respondidaPor || '').slice(0, 120), aprovadoEm: String(s.decididoEm || s.respondidaEm || '').slice(0, 25) });
        } else {
          Object.assign(base, { nome: String(d.nome || '').slice(0, 160), indicadoPor: String(c.nome || '').slice(0, 160) });
          if (st === 'aprovada') Object.assign(base, { tel: String(d.telefone || '').slice(0, 30), relacao: String(d.relacao || '').slice(0, 120), motivo: String(d.obs || '').slice(0, 1200), aprovadoPor: String(s.decididoPor || s.respondidaPor || '').slice(0, 120), aprovadoEm: String(s.decididoEm || s.respondidaEm || '').slice(0, 25) });
        }
        out.push(base);
      } catch (e) { eng(e); }
    });
    return out.sort((a, b) => b.em.localeCompare(a.em)).slice(0, 150);
  }

  /* ---------- 4) avaliação da experiência: só a nota, a recomendação e um resumo curto ---------- */
  const CRIT_EXP = { pontualidade: 'Pontualidade', desempenho: 'Desempenho', atendimento: 'Atendimento ao cliente', servico: 'Qualidade do serviço', cordialidade: 'Cordialidade', iniciativa: 'Iniciativa', normas: 'Normas e postura', organizacao: 'Organização' };
  const CRIT_RH = ['Pontualidade', 'Qualidade do trabalho', 'Atendimento ao cliente', 'Trabalho em equipe', 'Normas', 'Iniciativa e aprendizado'];
  const recCurta = (r) => /encerrar/.test(r || '') ? 'encerrar' : /acompanh/.test(r || '') ? 'acompanhar' : /efetivar/.test(r || '') ? 'efetivar' : /prorrogar/.test(r || '') ? 'prorrogar' : '';
  function resumoCrit(pares) {
    const l = pares.filter((x) => x[1] >= 1 && x[1] <= 5);
    if (l.length < 2) return '';
    const fortes = l.filter((x) => x[1] >= 4).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]);
    const fracos = l.filter((x) => x[1] <= 2).sort((a, b) => a[1] - b[1]).slice(0, 2).map((x) => x[0]);
    return [fortes.length ? 'Pontos fortes: ' + fortes.join(', ') : '', fracos.length ? 'A melhorar: ' + fracos.join(', ') : ''].filter(Boolean).join('. ').slice(0, 160);
  }
  let expLido = 0;
  async function carregarExp() {
    try { if (typeof exp51Carregar === 'function' && Date.now() - expLido > 3 * 60e3) { expLido = Date.now(); await exp51Carregar(); } } catch (e) { eng(e); }
  }
  function avaliacoesDe(c) {
    const por = {};
    const pega = (x) => { if (!x || ![30, 45, 60, 90].includes(x.m)) return; const o = por[x.m]; if (!o || String(x.em) > String(o.em)) por[x.m] = x; };
    try {
      const l = (typeof EXP51 !== 'undefined' && Array.isArray(EXP51.l)) ? EXP51.l : [];
      l.forEach((a) => {
        if (!a || a.colabId !== c.id || a.status !== 'respondida') return;
        const notas = a.notas || {};
        pega({ m: +a.marco, n: Math.round((+a.media || 0) * 10) / 10, r: recCurta(a.recomendacao), d: recCurta(a.decisao), f: 'g', em: String(a.respondidoEm || a.criadoEm || '').slice(0, 10), s: resumoCrit(Object.keys(CRIT_EXP).map((k) => [CRIT_EXP[k], +notas[k] || 0])) });
      });
    } catch (e) { eng(e); }
    try {
      (S.data.avaliacoes || []).forEach((a) => {
        if (!a || a.colabId !== c.id) return;
        const m = +a.fase; if (![45, 90].includes(m)) return;
        const notas = Array.isArray(a.notas) ? a.notas : [];
        const x = { m, n: Math.round((+a.media || 0) * 2 * 10) / 10, r: recCurta(a.recomendacao), d: '', f: 'rh', em: String(a.em || '').slice(0, 10), s: resumoCrit(CRIT_RH.map((t, i) => [t, +notas[i] || 0])) };
        const o = por[m];
        // a do gerente vale mais; a do RH entra quando não houver a do gerente no mesmo marco
        if (!o || (o.f !== 'g' && String(x.em) > String(o.em))) por[m] = x;
      });
    } catch (e) { eng(e); }
    return Object.values(por).sort((a, b) => a.m - b.m).map((x) => { const o = { m: x.m, n: x.n, f: x.f, em: x.em }; if (x.r) o.r = x.r; if (x.d) o.d = x.d; if (x.s) o.s = x.s; return o; });
  }

  /* ---------- 3) permanência: admissão e saída, com nome e CPF em código ---------- */
  async function contratados() {
    const lim = somaDias(hojeIso(), -800), out = [];
    await carregarExp();
    for (const c of (S.data.colab || [])) {
      try {
        if (!c || c.tipo === 'pj' || !c.admissao || c.admissao < lim || c.status === 'admissao') continue;
        const cpf = String(c.cpf || '').replace(/\D/g, ''), adm = (S.data.admis || []).find((a) => a && a.colabId === c.id);
        out.push({ c: cpf.length === 11 ? await hash('cpf:' + cpf) : '', n: await hash('nome:' + norm(c.nome)), adm: c.admissao, desl: c.status === 'desligado' ? String(c.desligamento || '') : '', rs: adm && /recrutamento/i.test(String(adm.origem || '')) ? 1 : 0, ref: String(c.rsRef || (adm && adm.rsRef) || '').slice(0, 200) });
        const av = avaliacoesDe(c); if (av.length) out[out.length - 1].av = av;
      } catch (e) { eng(e); }
    }
    return out.slice(0, 1500);
  }

  async function montar() {
    return { tid: FB.tid, v: VERSAO, subst: substituicoes(), internos: internos(), contratados: await contratados(), lojas: (cfg().lojas || []).filter((l) => l && l.id && l.nome).map((l) => ({ id: l.id, nome: String(l.nome).slice(0, 120) })).slice(0, 60) };
  }

  async function sincronizar(forcar) {
    if (P.ocupado || !podeMontar()) return false;
    P.ocupado = true;
    try {
      const tok = await lerToken(); if (!tok) { P.erro = 'sem-chave'; return false; }
      const d = await montar(), chave = JSON.stringify(d), k = `nexum:ponteRS:${FB.tid}`;
      if (!forcar && (P.ult === chave || localStorage.getItem(k) === String(chave.length) + ':' + (await hash(chave)))) { P.ult = chave; return true; }
      await FB.db.doc(`tenants/${FB.tid}/rsPonte/${tok}`).set({ ...d, em: new Date().toISOString(), por: String(S.user.nome || '').slice(0, 120) });
      P.ult = chave; P.em = new Date().toISOString(); P.erro = '';
      try { localStorage.setItem(k, String(chave.length) + ':' + (await hash(chave))); } catch (e) { /* cheio */ }
      return true;
    } catch (e) { P.erro = (e && e.code) || 'falhou'; eng(e); return false; }
    finally { P.ocupado = false; }
  }

  /* ---------- andamento que o Recrutamento devolve (tenants/{t}/rsRet) ---------- */
  const ST_RET = { analise: 'em análise no Recrutamento', entrevista: 'entrevista marcada', aprovado: 'aprovado no processo seletivo', nao: 'não seguiu no processo seletivo' };
  async function retornos() {
    if (!podeMontar() || Date.now() - P.retLido < 5 * 60e3) return;
    P.retLido = Date.now();
    try {
      const sn = await FB.db.collection(`tenants/${FB.tid}/rsRet`).get(); let mudou = false;
      sn.docs.forEach((doc) => {
        const r = doc.data() || {}, s = (S.data.solic || []).find((x) => x && String(x.id) === String(r.sid));
        if (!s || !ST_RET[r.status] || (s.rsRet && s.rsRet.em === r.em)) return;
        s.rsRet = { status: r.status, em: String(r.em || ''), obs: String(r.obs || '').slice(0, 400) };
        const linha = `Recrutamento: ${ST_RET[r.status]}${r.obs ? '. ' + String(r.obs).slice(0, 300) : ''}`;
        s.resposta = s.resposta && !/^Recrutamento:/.test(s.resposta) ? `${s.resposta}\n${linha}` : linha;
        mudou = true;
      });
      if (mudou && typeof save === 'function') { save('solic'); try { audit('Recebeu do Recrutamento o andamento de candidaturas internas'); } catch (e) { eng(e); } }
    } catch (e) { eng(e); }
  }

  /* ---------- pedidos de vaga interna do Recrutamento: aprovar envia ao Recrutamento ---------- */
  if (typeof aplicarSolic === 'function') {
    const _ap = aplicarSolic;
    aplicarSolic = function (a) { // eslint-disable-line no-global-assign
      try {
        if (a && ['vaga_interna', 'indicacao'].includes(a.tipo) && rsVaga((a.dados || {}).vagaId)) {
          a.rsEnviado = { em: new Date().toISOString(), por: (S.user && S.user.nome) || '' };
          setTimeout(() => sincronizar(true), 1500);
          return a.tipo === 'vaga_interna' ? 'Candidatura aprovada. Ela segue para o NEXUM Recrutamento e Seleção, e o recrutador continua o processo.' : 'Indicação aprovada. Ela segue para o NEXUM Recrutamento e Seleção.';
        }
      } catch (e) { eng(e); }
      return _ap.apply(this, arguments);
    };
  }
  if (typeof extraDecisao === 'function') {
    const _ed = extraDecisao;
    extraDecisao = function (a) { // eslint-disable-line no-global-assign
      let h = '';
      try { h = _ed.apply(this, arguments) || ''; } catch (e) { eng(e); }
      try {
        if (a && a.tipo === 'vaga_interna' && rsVaga((a.dados || {}).vagaId)) {
          const c = typeof colabById === 'function' ? colabById(a.colabId) : null, g = gestorDe(c);
          h += `<div class="hint" style="border:1px solid var(--line,#E2E1EC);border-radius:10px;padding:10px 12px;margin:0 0 12px">Vaga aberta no NEXUM Recrutamento e Seleção.${c ? ` ${tx(c.nome)} trabalha como ${tx(c.cargo || 'sem cargo')}${lojaNome(c.loja) ? ' na ' + tx(lojaNome(c.loja)) : ''}${c.admissao ? ` desde ${dataBR(c.admissao)}` : ''}.` : ''}${g ? ` Gestor atual pelo organograma: <b>${tx(g)}</b>.` : ''} Quem aprova é o gestor atual. Ao aprovar, a candidatura vai para o recrutador com o motivo que o funcionário escreveu.</div>`;
        } else if (a && a.tipo === 'indicacao' && rsVaga((a.dados || {}).vagaId)) {
          h += '<div class="hint" style="border:1px solid var(--line,#E2E1EC);border-radius:10px;padding:10px 12px;margin:0 0 12px">Vaga aberta no NEXUM Recrutamento e Seleção. Ao aprovar, a indicação vai para o recrutador.</div>';
        }
      } catch (e) { eng(e); }
      return h;
    };
  }

  /* ---------- guarda o vínculo com o Recrutamento quando a admissão começa por "Aprovados no Recrutamento" ---------- */
  let pendRef = null;
  if (typeof novaAdmissao === 'function') {
    const _na = novaAdmissao;
    novaAdmissao = function (o) { // eslint-disable-line no-global-assign
      try { const r = o && o.admRecId && (S.data.admRec || []).find((x) => x && x.id === o.admRecId); pendRef = r && r.appRef ? { ref: String(r.appRef), nome: String(r.nome || '') } : null; } catch (e) { pendRef = null; }
      return _na.apply(this, arguments);
    };
  }
  if (typeof save === 'function') {
    const _sv = save;
    save = function (col) { // eslint-disable-line no-global-assign
      try {
        if (col === 'admis' && pendRef) {
          const a = (S.data.admis || []).slice().reverse().find((x) => x && !x.rsRef && /recrutamento/i.test(String(x.origem || '')) && norm(x.nome) === norm(pendRef.nome));
          if (a) { a.rsRef = pendRef.ref; pendRef = null; }
        }
        if (col === 'colab') (S.data.admis || []).forEach((a) => { if (a && a.rsRef && a.colabId) { const c = (S.data.colab || []).find((x) => x.id === a.colabId); if (c && !c.rsRef) c.rsRef = a.rsRef; } });
      } catch (e) { eng(e); }
      const r = _sv.apply(this, arguments);
      try { if (['colab', 'solic', 'docs', 'admis', 'avaliacoes'].includes(col)) { clearTimeout(P.tm); P.tm = setTimeout(() => sincronizar(false), 4000); } } catch (e) { eng(e); }
      return r;
    };
  }

  function ciclo() { if (!podeMontar()) return; sincronizar(false); retornos(); }
  setTimeout(ciclo, 6000);
  setInterval(ciclo, 5 * 60e3);
  window.nxPonteRS = { montar, sincronizar, retornos, substituicoes, internos, avaliacoesDe, estado: () => ({ conectado: !!P.token, erro: P.erro, em: P.em }) };
})();
