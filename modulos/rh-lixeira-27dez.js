/* NEXUM RH - Lixeira com restauração (27/12/2026)
   Tudo o que o RH apaga de funcionários, ponto (o dia inteiro ou uma batida), documentos do Portal,
   férias e ocorrências (advertência, suspensão, atestado, falta, elogio) fica 30 dias na Lixeira e volta com 1 clique.
   - Onde: Ferramentas > Lixeira (admin e RH). Logo depois de apagar aparece "Desfazer" no rodapé da tela.
   - Como funciona: o RH grava tudo por Store.set (save). Antes de gravar, este módulo compara a lista antiga
     com a nova e guarda o que saiu em tenants/{empresa}/lixeira/{id} (no modo demonstração, no próprio aparelho).
     Uma batida retirada de um dia (ajuste ou anulação) também vai para a Lixeira.
   - Depois de 30 dias o registro é apagado de vez (o RH confere ao abrir e a tela Lixeira também).
   - O Painel do Dono abre a mesma Lixeira de qualquer empresa (adm-nexum: lixeira-empresas-27dez.js).
   - Regras do Firestore: as atuais já deixam admin, RH e gestor gravar a coleção lixeira. Nada a colar.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). O que já está na
   Lixeira continua no banco; o Painel do Dono ainda consegue restaurar. */
(function () {
  'use strict';
  if (window.__nxLixeira27) return; window.__nxLixeira27 = 1;
  if (typeof S === 'undefined' || typeof Store === 'undefined' || typeof VIEWS65 === 'undefined' || typeof NAV === 'undefined') return;

  const ID = 'lixeira', TITULO = 'Lixeira', DIAS = 30, MAX_ENTRADA = 700000;
  const COLS = {
    colab: { nome: 'Funcionário', plural: 'funcionários', filtro: 'colab' },
    ponto: { nome: 'Ponto', plural: 'dias de ponto', filtro: 'ponto' },
    docs: { nome: 'Documento', plural: 'documentos', filtro: 'docs' },
    ferias: { nome: 'Férias', plural: 'registros de férias', filtro: 'ferias' },
    ocorr: { nome: 'Ocorrência', plural: 'ocorrências', filtro: 'ocorr' },
  };
  const FILTROS = [['', 'Tudo'], ['colab', 'Funcionários'], ['ponto', 'Ponto e batidas'], ['docs', 'Documentos'], ['ferias', 'Férias'], ['ocorr', 'Advertências e ocorrências']];
  const ico = (p, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    lixo: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>',
    colab: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ponto: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    docs: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    ferias: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
    ocorr: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    volta: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const novoId = () => 'lx' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const fdata = (d) => { try { return d ? (typeof fd === 'function' ? fd(d) : d) : '—'; } catch (e) { return d || '—'; } };
  const fhora = (s) => { try { return new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const nomeColab = (id) => { try { const c = (S.data.colab || []).find((x) => x && x.id === id); return c ? c.nome : ''; } catch (e) { return ''; } };
  const pode = () => !!(S.user && ['admin', 'rh'].includes(S.user.role));
  const fbOn = () => typeof FB_ON !== 'undefined' && FB_ON && typeof FB !== 'undefined' && FB.db && FB.tid && S.tenant && FB.tid === S.tenant.id;
  const listaMarc = (r) => (r && Array.isArray(r.marc) ? r.marc.filter(Boolean) : []);
  const juntar = (l) => (l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]);

  // ---------- resumo de cada registro ----------
  function resumoItem(col, d) {
    d = d || {}; const quem = col === 'colab' ? d.nome || 'sem nome' : nomeColab(d.colabId) || 'funcionário excluído';
    if (col === 'colab') return `Funcionário ${quem}${d.cargo ? ' (' + d.cargo + ')' : ''}`;
    if (col === 'ponto') { const m = listaMarc(d); return `Ponto de ${quem} em ${fdata(d.data)}${m.length ? ' (' + m.join(', ') + ')' : ''}`; }
    if (col === 'docs') return `Documento "${d.titulo || 'sem título'}" de ${quem}`;
    if (col === 'ferias') return `Férias de ${quem}${d.inicio ? ' a partir de ' + fdata(d.inicio) : ''}${d.dias ? ' (' + d.dias + ' dias)' : ''}`;
    if (col === 'ocorr') { const t = (typeof TIPOS_OCORR !== 'undefined' && TIPOS_OCORR[d.tipo]) || d.tipo || 'Ocorrência'; return `${t} de ${quem}${d.data ? ' em ' + fdata(d.data) : ''}`; }
    return (COLS[col] || {}).nome || col;
  }
  const resumoBatida = (b) => `${b.marcs.length > 1 ? 'Batidas' : 'Batida'} ${juntar(b.marcs)} de ${nomeColab(b.colabId) || 'funcionário excluído'} em ${fdata(b.data)}`;

  // ---------- onde a lixeira fica ----------
  const chaveLocal = () => `nexum:${S.tenant.id}:lixeira27`;
  const lerLocal = () => { try { return JSON.parse(localStorage.getItem(chaveLocal())) || []; } catch (e) { return []; } };
  const gravarLocal = (l) => { try { localStorage.setItem(chaveLocal(), JSON.stringify(l)); return true; } catch (e) { return false; } };
  const B = {
    guardar(ent) {
      if (fbOn()) {
        const d = { ...ent };
        try { if (firebase.firestore.Timestamp && firebase.firestore.Timestamp.fromDate) d.expira = firebase.firestore.Timestamp.fromDate(new Date(ent.expiraEm)); } catch (e) { }
        return FB.col('lixeira').doc(ent.id).set(d);
      }
      const l = lerLocal(); l.unshift(ent); return gravarLocal(l) ? Promise.resolve() : Promise.reject(new Error('Armazenamento do aparelho cheio.'));
    },
    async listar() {
      if (fbOn()) { const s = await FB.col('lixeira').orderBy('apagadoEm', 'desc').limit(500).get(); return s.docs.map((x) => { const d = x.data(); delete d.expira; return { ...d, id: x.id }; }); }
      return lerLocal();
    },
    async ler(id) {
      if (fbOn()) { const x = await FB.col('lixeira').doc(id).get(); if (!x.exists) return null; const d = x.data(); delete d.expira; return { ...d, id: x.id }; }
      return lerLocal().find((x) => x.id === id) || null;
    },
    async apagar(id) {
      if (fbOn()) return FB.col('lixeira').doc(id).delete();
      gravarLocal(lerLocal().filter((x) => x.id !== id));
    },
  };

  // ---------- guardar o que saiu ----------
  const avisos = [];
  function empacotar(col, tipo, itens, resumos, colabIds) {
    // separa em pedaços que cabem num documento do Firestore
    const grupos = []; let atual = [], tam = 0;
    itens.forEach((it, i) => { const t = JSON.stringify(it).length; if (atual.length && tam + t > MAX_ENTRADA) { grupos.push(atual); atual = []; tam = 0; } atual.push(i); tam += t; });
    if (atual.length) grupos.push(atual);
    const agora = new Date(), exp = new Date(agora.getTime() + DIAS * 864e5);
    let por = (S.user && S.user.nome) || '', uidPor = '';
    try { uidPor = (FB.auth && FB.auth.currentUser && FB.auth.currentUser.uid) || ''; } catch (e) { }
    return grupos.map((g) => {
      const rs = g.map((i) => resumos[i]);
      const nomeCol = COLS[col] || { plural: 'registros' };
      const resumo = rs.length === 1 ? rs[0] : (tipo === 'batida' ? `${g.reduce((s, i) => s + itens[i].marcs.length, 0)} batidas retiradas do ponto` : `${rs.length} ${nomeCol.plural}`) + ': ' + rs.slice(0, 3).join('; ') + (rs.length > 3 ? '; e mais ' + (rs.length - 3) : '');
      return {
        id: novoId(), col, tipo, origem: 'rh', qtd: g.length, resumo: resumo.slice(0, 500),
        resumos: rs.slice(0, 50).map((x) => String(x).slice(0, 200)),
        colabIds: [...new Set(g.map((i) => colabIds[i]).filter(Boolean))].slice(0, 50),
        itens: JSON.stringify(g.map((i) => itens[i])),
        apagadoEm: agora.toISOString(), apagadoPor: por, apagadoPorUid: uidPor, papel: (S.user && S.user.role) || '',
        expiraEm: exp.toISOString(),
      };
    });
  }

  function diferenca(col, velho, novo) {
    if (!Array.isArray(velho) || !Array.isArray(novo) || !velho.length) return [];
    const ids = new Map(novo.filter((x) => x && x.id != null).map((x) => [String(x.id), x]));
    const saiu = velho.filter((x) => x && x.id != null && !ids.has(String(x.id)));
    const ents = [];
    if (saiu.length) ents.push(...empacotar(col, 'registro', saiu.map(clone), saiu.map((d) => resumoItem(col, d)), saiu.map((d) => (col === 'colab' ? d.id : d.colabId))));
    if (col === 'ponto') {
      const bats = [];
      velho.forEach((v) => {
        if (!v || v.id == null) return; const n = ids.get(String(v.id)); if (!n) return;
        const mv = listaMarc(v); if (!mv.length) return;
        const mn = listaMarc(n); const tirou = mv.filter((m) => !mn.includes(m));
        if (!tirou.length) return;
        const ev = {}; tirou.forEach((m) => { if (v.ev && v.ev[m]) ev[m] = clone(v.ev[m]); });
        bats.push({ docId: String(v.id), colabId: v.colabId, data: v.data, marcs: tirou, ev, antes: mv });
      });
      if (bats.length) ents.push(...empacotar('ponto', 'batida', bats, bats.map(resumoBatida), bats.map((b) => b.colabId)));
    }
    return ents;
  }

  // o que foi para a Lixeira nesta sessão: se voltar pelo botão Desfazer do sistema, sai da Lixeira
  const recentes = [];
  function conferirVoltas(col, lista) {
    if (!recentes.length || !Array.isArray(lista)) return;
    const porId = new Map(lista.filter((x) => x && x.id != null).map((x) => [String(x.id), x]));
    for (let i = recentes.length - 1; i >= 0; i--) {
      const ent = recentes[i]; if (ent.col !== col) continue;
      let itens = []; try { itens = JSON.parse(ent.itens); } catch (e) { }
      const voltou = ent.tipo === 'batida'
        ? itens.every((b) => { const r = porId.get(String(b.docId)); return r && b.marcs.every((m) => listaMarc(r).includes(m)); })
        : itens.every((d) => porId.has(String(d.id)));
      if (voltou) { recentes.splice(i, 1); B.apagar(ent.id).catch(() => { }); }
    }
  }

  let restaurando = 0;
  const setOrig = Store.set;
  Store.set = function (tid, col, lista) {
    let ents = [];
    try {
      if (!restaurando && COLS[col] && S.tenant && tid === S.tenant.id && S.user && !S.user.contador) {
        conferirVoltas(col, lista);
        const velho = (fbOn() && FB.tid === tid) ? FB.cache[col] : (() => { try { return JSON.parse(localStorage.getItem(`nexum:${tid}:${col}`)) || []; } catch (e) { return []; } })();
        ents = diferenca(col, velho, lista);
        ents.forEach((ent) => { recentes.push(ent); if (recentes.length > 40) recentes.shift(); });
        ents.forEach((ent) => B.guardar(ent).catch((e) => { console.warn('[NEXUM lixeira]', e); toast('Atenção: não consegui guardar na Lixeira o que foi apagado (' + ((e && (e.code || e.message)) || 'erro') + ').', true); }));
      }
    } catch (e) { self.__eng && __eng(e); ents = []; }
    const r = setOrig.apply(this, arguments);
    if (ents.length) setTimeout(() => aviso(ents), 80);
    return r;
  };

  // ---------- "Desfazer" logo depois de apagar ----------
  function aviso(ents) {
    try {
      document.querySelectorAll('.lx27-snack').forEach((x) => x.remove());
      // o sistema já mostra "Desfazer" (10 segundos) para exclusões: só acrescenta a Lixeira nele
      const ub = document.querySelector('.undo-bar');
      if (ub && ents.every((e) => e.tipo !== 'batida')) {
        if (!ub.querySelector('.lx27-ub')) {
          const sp = ub.querySelector('span'); if (sp) sp.insertAdjacentHTML('beforeend', `<small class="lx27-ub"> Fica ${DIAS} dias na Lixeira.</small>`);
          if (pode()) { const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'lx27-ubb'; bt.textContent = 'Ver Lixeira'; bt.onclick = () => { ub.remove(); go(ID); }; const d = ub.querySelector('button'); if (d) d.after(bt); else ub.appendChild(bt); }
        }
        return;
      }
      avisos.length = 0; avisos.push(...ents);
      const n = ents.reduce((s, e) => s + (e.tipo === 'batida' ? JSON.parse(e.itens).reduce((t, b) => t + b.marcs.length, 0) : e.qtd), 0);
      const txt = ents.length === 1 && ents[0].qtd === 1 ? (ents[0].tipo === 'batida' ? 'A batida retirada foi para a Lixeira.' : 'Foi para a Lixeira.') : `${n} ${ents.some((e) => e.tipo === 'batida') && ents.every((e) => e.tipo === 'batida') ? 'batidas foram' : 'itens foram'} para a Lixeira.`;
      const el = document.createElement('div'); el.className = 'lx27-snack'; el.setAttribute('role', 'status');
      el.innerHTML = `${ico(I.lixo, 18)}<span><b>${E(txt)}</b> Fica ${DIAS} dias e volta com 1 clique.</span><button type="button" class="lx27-sb" data-lxs="desf">Desfazer</button>${pode() ? '<button type="button" class="lx27-sb lx27-sg" data-lxs="ver">Ver Lixeira</button>' : ''}<button type="button" class="lx27-sx" aria-label="Fechar">${ico(I.x, 16)}</button>`;
      document.body.appendChild(el);
      const fechar = () => el.remove(); const t = setTimeout(fechar, 10000);
      el.querySelector('.lx27-sx').onclick = () => { clearTimeout(t); fechar(); };
      el.querySelector('[data-lxs="desf"]').onclick = async (ev) => {
        ev.currentTarget.disabled = true; clearTimeout(t);
        try { let ok = 0; for (const ent of ents) { await restaurar(ent, true); ok++; } fechar(); toast(ok > 1 ? 'Tudo voltou.' : 'Pronto, voltou.'); refazerTela(); }
        catch (e) { ev.currentTarget.disabled = false; erroRestaurar(e); }
      };
      const v = el.querySelector('[data-lxs="ver"]'); if (v) v.onclick = () => { fechar(); go(ID); };
    } catch (e) { self.__eng && __eng(e); }
  }

  // ---------- restaurar ----------
  function erroRestaurar(e) {
    const c = (e && (e.code || e.message)) || '';
    toast(/permission/i.test(c) ? 'O Firebase não deixou restaurar. Se for um funcionário, o limite de funcionários do plano pode estar cheio.' : 'Não foi possível restaurar: ' + c, true);
  }
  async function restaurar(ent, rapido) {
    const col = ent.col; if (!COLS[col]) throw new Error('Tipo de registro desconhecido.');
    const itens = typeof ent.itens === 'string' ? JSON.parse(ent.itens) : ent.itens || [];
    const atual = S.data[col] || (S.data[col] = []);
    const porId = (id) => atual.find((x) => x && String(x.id) === String(id));
    const grav = []; let pulados = 0;
    const juntaMarc = (r, marcs, ev) => { r.marc = [...new Set([...listaMarc(r), ...marcs])].sort(); if (ev && Object.keys(ev).length) { r.ev = { ...(r.ev || {}) }; Object.keys(ev).forEach((m) => { r.ev[m] = ev[m]; }); } return r; };
    if (ent.tipo === 'batida') {
      itens.forEach((b) => {
        const ex = porId(b.docId) || atual.find((x) => x && x.colabId === b.colabId && x.data === b.data);
        grav.push(ex ? juntaMarc(clone(ex), b.marcs, b.ev) : juntaMarc({ id: b.docId, colabId: b.colabId, data: b.data, marc: [] }, b.marcs, b.ev));
      });
    } else {
      itens.forEach((d) => {
        if (!d || d.id == null) return;
        if (porId(d.id)) { pulados++; return; }
        if (col === 'ponto') { const ex = atual.find((x) => x && x.colabId === d.colabId && x.data === d.data); if (ex) { grav.push(juntaMarc(clone(ex), listaMarc(d), d.ev)); return; } }
        grav.push(clone(d));
      });
    }
    if (grav.length) {
      if (fbOn()) {
        for (let i = 0; i < grav.length; i += 400) { const bt = FB.db.batch(); grav.slice(i, i + 400).forEach((r) => bt.set(FB.col(col).doc(String(r.id)), FB.enc(r))); await bt.commit(); }
        const c = FB.cache[col] || (FB.cache[col] = []);
        grav.forEach((r) => { const j = c.findIndex((x) => x && String(x.id) === String(r.id)); if (j >= 0) c[j] = clone(r); else c.push(clone(r)); });
      }
      grav.forEach((r) => { const j = atual.findIndex((x) => x && String(x.id) === String(r.id)); if (j >= 0) atual[j] = r; else atual.push(r); });
      if (!fbOn()) { restaurando++; try { setOrig.call(Store, S.tenant.id, col, atual); } finally { restaurando--; } }
      if (col === 'colab' && typeof sincDiretorio === 'function') { try { sincDiretorio(); } catch (e) { } }
      try { if (typeof FB !== 'undefined' && FB.notificar && fbOn()) FB.notificar(col); } catch (e) { }
    }
    await B.apagar(ent.id);
    try { audit(`Restaurou da Lixeira: ${String(ent.resumo || '').slice(0, 180)}`); } catch (e) { }
    return { gravados: grav.length, pulados };
  }

  // ---------- apagar de vez o que passou de 30 dias ----------
  async function limparVencidos(lista) {
    const agora = new Date().toISOString();
    const venc = (lista || []).filter((e) => e && e.expiraEm && e.expiraEm < agora);
    for (const e of venc) { try { await B.apagar(e.id); } catch (er) { break; } }
    return venc.length;
  }
  let limpoPara = '';
  async function limpezaAoAbrir() {
    if (!S.tenant || !S.user || !pode() || limpoPara === S.tenant.id) return;
    limpoPara = S.tenant.id;
    try {
      if (fbOn()) {
        let q = FB.col('lixeira');
        try { q = q.where('expira', '<', firebase.firestore.Timestamp.now()); } catch (e) { }
        const s = await q.limit(200).get();
        await limparVencidos(s.docs.map((x) => ({ ...x.data(), id: x.id })));
      } else await limparVencidos(lerLocal());
    } catch (e) { console.warn('[NEXUM lixeira] limpeza', e); }
  }
  setInterval(() => { try { limpezaAoAbrir(); } catch (e) { } }, 20000);
  setTimeout(() => { try { limpezaAoAbrir(); } catch (e) { } }, 6000);

  // ---------- tela ----------
  const st = () => (S.lx27 = S.lx27 || { f: '', q: '' });
  function refazerTela() { try { if (S.view === ID) { const el = document.getElementById('view'); if (el) render(el); } else if (S.view && typeof go === 'function' && !document.querySelector('#modal-root .ov')) go(S.view); } catch (e) { } }
  const diasRestam = (e) => Math.max(0, Math.ceil((new Date(e.expiraEm) - new Date()) / 864e5));
  const icoDe = (e) => (e.tipo === 'batida' ? I.ponto : I[e.col] || I.lixo);
  const rotDe = (e) => (e.tipo === 'batida' ? 'Batida' : (COLS[e.col] || {}).nome || 'Registro');

  async function render(el) {
    if (!pode()) { el.innerHTML = '<div class="panel empty"><b>Sem acesso</b>Só o administrador e o RH abrem a Lixeira.</div>'; return; }
    el.innerHTML = '<div class="lx27"><div class="panel empty"><b>Abrindo a Lixeira…</b></div></div>';
    let lista = [];
    try { lista = await B.listar(); } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível abrir a Lixeira</b>${E((e && (e.code || e.message)) || '')}</div>`; return; }
    const vencidos = await limparVencidos(lista);
    if (vencidos) { const agora = new Date().toISOString(); lista = lista.filter((e) => !(e.expiraEm && e.expiraEm < agora)); }
    S.lx27lista = lista;
    desenhar(el);
  }
  function desenhar(el) {
    const s = st(), lista = S.lx27lista || [];
    const cont = {}; lista.forEach((e) => { cont[e.col] = (cont[e.col] || 0) + 1; });
    const q = s.q.trim().toLowerCase();
    const vis = lista.filter((e) => (!s.f || e.col === s.f) && (!q || (String(e.resumo || '') + ' ' + (e.apagadoPor || '')).toLowerCase().includes(q)));
    const breve = lista.filter((e) => diasRestam(e) <= 5).length;
    el.innerHTML = `<div class="lx27">
  <section class="lx27-hero">
    <div class="lx27-hi">${ico(I.lixo, 26)}</div>
    <div class="lx27-ht"><h2>Lixeira</h2><p>O que for apagado de funcionários, ponto, documentos, férias e ocorrências fica aqui por ${DIAS} dias e volta com 1 clique. Depois disso é apagado de vez.</p></div>
    <div class="lx27-hn"><div><b>${lista.length}</b><span>na Lixeira</span></div><div><b>${breve}</b><span>somem em até 5 dias</span></div></div>
  </section>
  <div class="lx27-bar">
    <div class="lx27-ch" role="tablist" aria-label="Filtrar por tipo">${FILTROS.map(([k, t]) => `<button type="button" role="tab" aria-selected="${s.f === k}" class="${s.f === k ? 'on' : ''}" data-lxf="${k}">${E(t)}<i>${k ? cont[k] || 0 : lista.length}</i></button>`).join('')}</div>
    <label class="lx27-q">${ico(I.busca, 16)}<input class="inp" id="lx27-q" type="search" placeholder="Buscar por nome ou por quem apagou" value="${E(s.q)}"></label>
  </div>
  ${vis.length ? `<ul class="lx27-l">${vis.map((e) => {
      const d = diasRestam(e);
      return `<li class="lx27-i lx27-c-${E(e.tipo === 'batida' ? 'batida' : e.col)}">
      <div class="lx27-ic">${ico(icoDe(e), 20)}</div>
      <div class="lx27-tx"><div class="lx27-t">${E(e.resumo)}</div>
        <div class="lx27-m"><span class="lx27-tag">${E(rotDe(e))}${e.qtd > 1 ? ' · ' + e.qtd : ''}</span>Apagado ${e.apagadoPor ? 'por ' + E(e.apagadoPor) + ' ' : ''}em ${E(fhora(e.apagadoEm))}${e.origem === 'painel' ? ' · pelo atendimento NEXUM' : ''}</div></div>
      <div class="lx27-dd ${d <= 5 ? 'lx27-urg' : ''}">${d <= 0 ? 'Some hoje' : d === 1 ? 'Some amanhã' : 'Some em ' + d + ' dias'}</div>
      <div class="lx27-ac"><button type="button" class="btn ghost sm" data-lxd="${E(e.id)}">Detalhes</button><button type="button" class="btn sm" data-lxr="${E(e.id)}">${ico(I.volta, 15)}Restaurar</button></div>
    </li>`;
    }).join('')}</ul>` : `<div class="panel empty lx27-vz">${ico(I.lixo, 34)}<b>${lista.length ? 'Nada com esse filtro' : 'A Lixeira está vazia'}</b>${lista.length ? 'Troque o filtro ou a busca.' : 'Quando alguém apagar um funcionário, uma batida, um documento, férias ou uma ocorrência, o registro aparece aqui por ' + DIAS + ' dias.'}</div>`}
  <p class="lx27-nota">${ico(I.info, 15)}Cada restauração fica nos Logs de Auditoria. Se o mesmo registro já existir de novo no sistema, ele é mantido como está.</p>
</div>`;
    el.querySelectorAll('[data-lxf]').forEach((b) => (b.onclick = () => { st().f = b.dataset.lxf; desenhar(el); }));
    const qi = el.querySelector('#lx27-q');
    if (qi) qi.oninput = () => { st().q = qi.value; const p = qi.selectionStart; desenhar(el); const n = el.querySelector('#lx27-q'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (e) { } } };
    el.querySelectorAll('[data-lxr]').forEach((b) => (b.onclick = () => acaoRestaurar(el, b.dataset.lxr, b)));
    el.querySelectorAll('[data-lxd]').forEach((b) => (b.onclick = () => detalhes(el, b.dataset.lxd)));
  }
  async function acaoRestaurar(el, id, b) {
    const e = (S.lx27lista || []).find((x) => x.id === id); if (!e) return;
    if (b) b.disabled = true;
    try {
      const atual = await B.ler(id); if (!atual) { toast('Esse registro já saiu da Lixeira.', true); return render(el); }
      const r = await restaurar(atual);
      toast(r.pulados && !r.gravados ? 'Já estava no sistema. Saiu da Lixeira.' : r.pulados ? `Voltou. ${r.pulados} já estava${r.pulados > 1 ? 'm' : ''} no sistema.` : 'Pronto, voltou para o sistema.');
      S.lx27lista = (S.lx27lista || []).filter((x) => x.id !== id); desenhar(el);
    } catch (er) { if (b) b.disabled = false; erroRestaurar(er); }
  }
  function linhasDetalhe(e) {
    let itens = []; try { itens = JSON.parse(e.itens || '[]'); } catch (er) { }
    if (e.tipo === 'batida') return itens.map((b) => `<li>${E(resumoBatida(b))}<small>Batidas do dia antes: ${E((b.antes || []).join(', ') || '—')}</small></li>`).join('');
    return itens.slice(0, 200).map((d) => `<li>${E(resumoItem(e.col, d))}${e.col === 'colab' ? `<small>${E([d.cpf ? 'CPF ' + d.cpf : '', d.admissao ? 'admissão ' + fdata(d.admissao) : '', d.status === 'desligado' ? 'desligado' : ''].filter(Boolean).join(' · '))}</small>` : ''}</li>`).join('') + (itens.length > 200 ? `<li>e mais ${itens.length - 200}</li>` : '');
  }
  function detalhes(el, id) {
    const e = (S.lx27lista || []).find((x) => x.id === id); if (!e) return;
    modal('Na Lixeira', `<div class="lx27-det"><p style="margin:0 0 10px"><b>${E(e.resumo)}</b></p>
      <div class="res"><div><span class="hint">Apagado por</span><span>${E(e.apagadoPor || '—')}</span></div><div><span class="hint">Quando</span><span>${E(fhora(e.apagadoEm))}</span></div><div><span class="hint">Apagado de vez em</span><span>${E(fhora(e.expiraEm))}</span></div></div>
      <h4>O que volta ao restaurar</h4><ul class="lx27-dl">${linhasDetalhe(e)}</ul></div>`,
    { size: 'sm', foot: `<button class="btn ghost danger" id="lx27-del">Apagar de vez</button><span class="sp"></span><button class="btn sec" data-close>Fechar</button><button class="btn" id="lx27-res">Restaurar</button>`, onMount: (m) => {
      m.querySelector('#lx27-res').onclick = () => { closeModal(); acaoRestaurar(el, id); };
      m.querySelector('#lx27-del').onclick = () => confirmar(`Apagar de vez <b>${E(e.resumo)}</b>? Depois disso não dá mais para restaurar.`, async () => {
        try { await B.apagar(id); audit(`Apagou de vez da Lixeira: ${String(e.resumo || '').slice(0, 180)}`); toast('Apagado de vez.'); S.lx27lista = (S.lx27lista || []).filter((x) => x.id !== id); desenhar(el); }
        catch (er) { toast('Não foi possível apagar: ' + ((er && (er.code || er.message)) || ''), true); }
      }, 'Apagar de vez', true);
    } });
  }

  // ---------- texto da confirmação de excluir funcionário ----------
  if (typeof confirmar === 'function') {
    const cOrig = confirmar;
    confirmar = function (msg) {
      const a = [...arguments];
      try {
        if (typeof msg === 'string' && msg.includes('Excluir definitivamente o cadastro de')) a[0] = msg.replace('Excluir definitivamente o cadastro de', 'Excluir o cadastro de') + `<br><span class="hint" style="display:block;margin-top:8px">O cadastro fica ${DIAS} dias na Lixeira e volta com 1 clique.</span>`;
        else if (typeof msg === 'string' && /^(Excluir este registro( de férias)?\?|Cancelar o envio deste documento\?)/.test(msg)) a[0] = msg + `<br><span class="hint" style="display:block;margin-top:8px">Fica ${DIAS} dias na Lixeira e volta com 1 clique.</span>`;
      } catch (e) { }
      return cOrig.apply(this, a);
    };
  }

  // ---------- estilo ----------
  const css = document.createElement('style'); css.id = 'lx27-css';
  css.textContent = `.lx27{max-width:1100px}
.lx27-hero{position:relative;overflow:hidden;display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(150deg,#0A1A45,#122C6E 60%,#1A3F96);color:#fff;border-radius:18px;padding:22px 24px;margin-bottom:16px}
.lx27-hi{width:50px;height:50px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.13);flex:none}
.lx27-ht{flex:1;min-width:240px}.lx27-ht h2{margin:0 0 4px;color:#fff;font-size:21px}.lx27-ht p{margin:0;color:#C9D6F5;font-size:13.5px;line-height:1.5;max-width:620px}
.lx27-hn{display:flex;gap:10px}.lx27-hn div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:13px;padding:10px 14px;min-width:104px}.lx27-hn b{display:block;font-size:22px;line-height:1.15}.lx27-hn span{font-size:12px;color:#C9D6F5}
.lx27-bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.lx27-ch{display:flex;gap:6px;flex-wrap:wrap;flex:1}.lx27-ch button{all:unset;cursor:pointer;display:inline-flex;gap:7px;align-items:center;padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--txt);font-size:13px;font-weight:600}
.lx27-ch button i{font-style:normal;font-size:11.5px;background:var(--line2,rgba(0,0,0,.05));color:var(--mut);border-radius:999px;padding:1px 7px}
.lx27-ch button.on{background:var(--pri,#2E6BE6);border-color:var(--pri,#2E6BE6);color:#fff}.lx27-ch button.on i{background:rgba(255,255,255,.22);color:#fff}.lx27-ch button:focus-visible{outline:2px solid var(--pri,#2E6BE6);outline-offset:2px}
.lx27-q{position:relative;display:flex;align-items:center;min-width:260px}.lx27-q svg{position:absolute;left:11px;color:var(--mut)}.lx27-q .inp{padding-left:34px!important;width:100%}
.lx27-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.lx27-i{display:grid;grid-template-columns:auto 1fr auto auto;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.lx27-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s,#E8EFFD);color:var(--pri,#2E6BE6)}
.lx27-c-colab .lx27-ic{background:#EAF1FF;color:#1F5BD8}.lx27-c-ponto .lx27-ic,.lx27-c-batida .lx27-ic{background:#E9F7F0;color:#178A55}.lx27-c-docs .lx27-ic{background:#F2EEFF;color:#6A45D8}.lx27-c-ferias .lx27-ic{background:#FFF5E6;color:#C07A10}.lx27-c-ocorr .lx27-ic{background:#FDECEF;color:#C62D46}
.lx27-tx{min-width:0}.lx27-t{font-weight:600;font-size:14.5px;line-height:1.4;word-break:break-word}.lx27-m{font-size:12.5px;color:var(--mut);margin-top:3px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.lx27-tag{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--txt);background:var(--line2,rgba(0,0,0,.05));border-radius:6px;padding:2px 7px}
.lx27-dd{font-size:12.5px;color:var(--mut);white-space:nowrap}.lx27-urg{color:var(--bad,#C62D46);font-weight:600}
.lx27-ac{display:flex;gap:6px}.lx27-ac .btn{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
.lx27-vz svg{display:block;margin:0 auto 10px;color:var(--mut)}
.lx27-nota{display:flex;gap:7px;align-items:center;font-size:12.5px;color:var(--mut);margin:14px 2px 0}
.lx27-det h4{margin:16px 0 6px;font-size:13px}.lx27-dl{margin:0;padding-left:18px;max-height:260px;overflow:auto;font-size:13.5px;line-height:1.5}.lx27-dl small{display:block;color:var(--mut);font-size:12px}
.lx27-snack{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:61;display:flex;gap:10px;align-items:center;background:#0E1B3D;color:#fff;padding:10px 10px 10px 16px;border-radius:14px;box-shadow:0 10px 30px rgba(10,23,51,.35);max-width:calc(100% - 24px);font-size:13.5px;line-height:1.4}
.lx27-snack>svg{flex:none;color:#9DB8FF}.lx27-snack span{flex:1}.lx27-snack b{font-weight:700}
.lx27-sb{all:unset;cursor:pointer;font-weight:700;color:#0E1B3D;background:#fff;border-radius:9px;padding:7px 12px;white-space:nowrap}.lx27-sg{background:rgba(255,255,255,.14);color:#fff}
.lx27-sb:focus-visible,.lx27-sx:focus-visible{outline:2px solid #9DB8FF;outline-offset:2px}.lx27-sb:disabled{opacity:.6;cursor:default}
.lx27-sx{all:unset;cursor:pointer;color:#C9D6F5;display:grid;place-items:center;width:28px;height:28px;border-radius:8px}
.lx27-ub{font-size:12.5px;color:#BFD0F5;font-weight:500}.undo-bar .lx27-ubb{background:rgba(255,255,255,.14)!important}
@media(max-width:760px){.undo-bar .lx27-ubb{display:none}.lx27-ub{display:block}.lx27-i{grid-template-columns:auto 1fr;gap:10px}.lx27-dd{grid-column:2}.lx27-ac{grid-column:1/-1;justify-content:flex-end}.lx27-hn{width:100%}.lx27-hn div{flex:1}.lx27-q{min-width:0;width:100%}
.lx27-snack{flex-wrap:wrap}.lx27-snack span{flex-basis:calc(100% - 60px)}}`;
  document.head.appendChild(css);

  VIEWS65[ID] = [TITULO, render];
  try {
    if (typeof ICO !== 'undefined') ICO[ID] = I.lixo;
    if (!NAV.some((n) => n[0] === ID)) { let j = NAV.findIndex((n) => n[0] === 'audit'); if (j < 0) j = NAV.findIndex((n) => n[0] === 'config'); NAV.splice(j >= 0 ? j : NAV.length, 0, [ID, TITULO, typeof R_RH !== 'undefined' ? R_RH : ['admin', 'rh'], 'FERRAMENTAS']); }
  } catch (e) { self.__eng && __eng(e); }
  window.nxLixeira = { restaurar, listar: () => B.listar(), diferenca, DIAS };
})();
