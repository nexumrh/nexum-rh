/* NEXUM RH · Pedidos de uniforme e EPI com estoque por tamanho (27/12/2026)
   Pedido dela (itens 8 e 10 da lista de 27/12): o funcionário pede pelo Portal a troca, um tamanho novo ou a reposição
   de uniforme ou EPI e acompanha até a entrega; o RH vê os pedidos com o estoque por tamanho e, ao entregar,
   a entrega fica registrada na ficha de EPI da pessoa e vai para o Portal para assinar.
   Entra como aba "Uniforme e EPI" na tela Saúde e segurança (rota sst, rh-sst-27dez.js), com três partes:
   - Pedidos: o que o pessoal pediu, com o que tem no estoque no tamanho pedido. Separar, Avisar que está pronto
     (mensagem no chat do Portal), Entregar e Recusar. "Entregar sem pedido" para a entrega feita no balcão.
   - Estoque: itens de uniforme e de EPI com a grade de tamanhos, quantidade e mínimo; entrada (compra) e acerto de contagem.
     EPI cadastrado aqui também entra no Catálogo de EPIs da aba EPI.
   - Movimentação: entradas, entregas e acertos (últimos 200).
   A entrega grava no cadastro do funcionário (colab.epis, a mesma ficha de EPI da aba EPI), com tamanho (tam),
   uni = true quando é uniforme, estoqueId e pedidoId; a troca marca o item antigo como devolvido.
   Dados: pedidos na coleção solic (tipo unif_epi, campo ue27 com a etapa e o histórico); estoque em config.ue27
   {itens[{id, tipo uniforme|epi, nome, ca, caVal, vidaDias, tams[{t, q, min}]}], mov[]}. Sem regra nova no Firebase.
   Voltar: tirar a linha <script src="modulos/rh-uniforme-epi-27dez.js"> do index.html e do src/rh/index.modelo.html.
   Os pedidos continuam em Pedidos (solicitações) e as entregas continuam na ficha de EPI. */
(function () {
  'use strict';
  if (window.__ue27) return;
  if (typeof S === 'undefined' || typeof enviarDoc !== 'function' || !window.nxSST27) return;
  window.__ue27 = 1;

  const E = (s) => esc(s);
  const eng = (e) => { try { self.__eng && __eng(e); } catch (x) { /* ok */ } };
  const TIPO = 'unif_epi';
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC) TIPOS_SOLIC[TIPO] = 'Pedido de uniforme ou EPI'; } catch (e) { /* ok */ }

  const SV = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const I = {
    camisa: '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0Z"/>',
    caixa: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    seta: '<path d="M7 17 17 7M7 7h10v10"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'
  };

  if (!document.getElementById('ue27-css')) {
    const st = document.createElement('style');
    st.id = 'ue27-css';
    st.textContent = [
      '.ue27-sub{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px;border-bottom:1px solid var(--line);padding-bottom:10px}',
      '.ue27-sub button{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:var(--mut,#5A6680);font:inherit;font-weight:600;padding:7px 12px;border-radius:10px;cursor:pointer}',
      '.ue27-sub button.on{background:#EEF3FF;color:#1C3FAA}html.nxdark .ue27-sub button.on{background:rgba(90,130,255,.16);color:#9DB6FF}',
      '.ue27-it{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 10px;background:var(--card);display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}',
      '.ue27-it .t{flex:1;min-width:220px}.ue27-it .t h3{margin:0;font-size:15.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ue27-it .t .meta{font-size:13px;color:var(--mut,#5A6680);margin:2px 0 8px}',
      '.ue27-tm{display:flex;flex-wrap:wrap;gap:6px}',
      '.ue27-tm span{display:inline-flex;flex-direction:column;align-items:center;min-width:46px;border:1px solid var(--line);border-radius:10px;padding:4px 8px;font-size:12px;color:var(--mut,#5A6680)}',
      '.ue27-tm span b{font-size:16px;color:var(--txt,#14213D)}.ue27-tm span.baixo{border-color:#F2D49B;background:#FFF8EA}.ue27-tm span.baixo b{color:#B26A00}',
      '.ue27-tm span.zero{border-color:#F3C1C9;background:#FDF0F2}.ue27-tm span.zero b{color:#C62D46}',
      'html.nxdark .ue27-tm span.baixo{background:rgba(242,180,80,.12)}html.nxdark .ue27-tm span.zero{background:rgba(198,45,70,.14)}',
      '.ue27-b{display:flex;gap:6px;flex-wrap:wrap}',
      '.ue27-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}',
      '.ue27-g .fld label{font-size:12.5px}',
      '.ue27-st{font-size:12.5px;color:var(--mut,#5A6680)}.ue27-st b.ok{color:#14935B}.ue27-st b.bad{color:#C62D46}.ue27-st b.warn{color:#B26A00}',
      '.ue27-ped td{vertical-align:top}.ue27-ped .sm2{display:block;font-size:12.5px;color:var(--mut,#5A6680);margin-top:2px}',
      '@media (max-width:720px){.ue27-it .t{min-width:0}.ue27-b{width:100%}.ue27-b .btn{flex:1}}'
    ].join('');
    document.head.appendChild(st);
  }

  // ---------- utilidades ----------
  const cfg = () => S.data.config || {};
  const hj = () => iso(hoje());
  const fdt = (v) => v ? new Date(v).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const ehEditor = () => { try { return podeEditar(); } catch (e) { return false; } };
  const portalOk = (c) => !!(c && c.portal && c.portal.ativo);
  const pill = (cl, t) => `<span class="pill ${cl}">${E(t)}</span>`;
  const clt = () => ativos().filter((c) => c.tipo !== 'pj').sort((a, b) => a.nome.localeCompare(b.nome));
  const loja = (c) => { const l = (cfg().lojas || []).find((x) => x.id === c.loja); return l ? l.nome : ''; };
  const quem = () => (S.user && S.user.nome) || 'RH';
  const chat = (c, txt) => { try { nxSST27.chatRH(c, txt); } catch (e) { eng(e); } };

  const GRADES = {
    roupa: ['PP', 'P', 'M', 'G', 'GG', 'XG'],
    calcado: ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'],
    luva: ['P', 'M', 'G', 'GG'],
    unico: ['Único']
  };
  const GRADE_TXT = [['roupa', 'Roupa (PP ao XG)'], ['calcado', 'Calçado (34 ao 46)'], ['luva', 'Luva (P ao GG)'], ['unico', 'Tamanho único'], ['outra', 'Outra (escrever)']];
  const MOTIVOS = { troca: 'Troca (estragou ou gastou)', tamanho: 'Tamanho novo', reposicao: 'Reposição (perdeu ou precisa de mais)', novo: 'Item que ainda não tem' };
  const ETAPAS = [['pedido', 'Pedido recebido'], ['separacao', 'Em separação'], ['pronto', 'Pronto para retirar'], ['entregue', 'Entregue']];
  const ET_TXT = { pedido: ['warn', 'Novo pedido'], separacao: ['mut', 'Em separação'], pronto: ['ok', 'Pronto para retirar'], entregue: ['ok', 'Entregue'], recusado: ['bad', 'Recusado'] };

  // ---------- estoque ----------
  const estoque = () => { const u = cfg().ue27 || {}; return { itens: Array.isArray(u.itens) ? u.itens : [], mov: Array.isArray(u.mov) ? u.mov : [] }; };
  function salvarEst(x, txt) {
    S.data.config.ue27 = { itens: x.itens, mov: x.mov.slice(-200) };
    save('config');
    if (txt) audit(txt);
  }
  const itemPor = (x, id, nome) => x.itens.find((i) => i.id === id) || (nome ? x.itens.find((i) => norm(i.nome) === norm(nome)) : null) || null;
  const tamDe = (it, t) => (it && Array.isArray(it.tams) ? it.tams.find((z) => norm(z.t) === norm(t)) : null) || null;
  const qtdEm = (it, t) => { const z = tamDe(it, t); return z ? +z.q || 0 : 0; };
  const baixo = (z) => (+z.q || 0) <= 0 ? 'zero' : (+z.min && +z.q <= +z.min ? 'baixo' : '');
  const itensBaixos = () => estoque().itens.filter((i) => (i.tams || []).some((z) => +z.min && (+z.q || 0) <= +z.min));
  function mexer(x, it, t, q, motivo, extra) {
    let z = tamDe(it, t);
    if (!z) { z = { t: t || 'Único', q: 0, min: 0 }; it.tams = [...(it.tams || []), z]; }
    z.q = Math.max(0, (+z.q || 0) + q);
    x.mov.push({ id: uid(), em: new Date().toISOString(), por: quem(), itemId: it.id, nome: it.nome, t: z.t, q, saldo: z.q, motivo, ...(extra || {}) });
  }
  // EPI cadastrado no estoque também vai para o Catálogo de EPIs da aba EPI (para a entrega comum preencher o CA)
  function noCatalogo(it) {
    if (it.tipo !== 'epi' || !it.ca) return;
    const cat = Array.isArray(cfg().sstEpis) ? cfg().sstEpis.slice() : [];
    const k = cat.find((y) => norm(y.nome) === norm(it.nome));
    if (k) Object.assign(k, { ca: it.ca, caVal: it.caVal || k.caVal || '', vidaDias: +it.vidaDias || +k.vidaDias || 0 });
    else cat.push({ id: uid(), nome: it.nome, ca: it.ca, caVal: it.caVal || '', vidaDias: +it.vidaDias || 0 });
    S.data.config.sstEpis = cat;
  }

  // ---------- pedidos ----------
  const ehPedido = (s) => s && (s.tipo === TIPO || s.tipo === 'epi_troca');
  const pedidos = () => (S.data.solic || []).filter(ehPedido).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
  const etapa = (s) => s.status === 'recusada' ? 'recusado' : (s.ue27 && s.ue27.etapa) || (s.status === 'aprovada' ? 'separacao' : 'pedido');
  const aberto = (s) => /^(pedido|separacao|pronto)$/.test(etapa(s));
  const dadosP = (s) => {
    const d = s.dados || {};
    return { item: d.item || 'Item', tam: d.tam || '', qtd: Math.max(1, parseInt(d.qtd) || 1), motivo: d.motivo || (s.tipo === 'epi_troca' ? 'troca' : 'reposicao'), texto: d.texto || '', epiId: d.epiId || '', itemId: d.itemId || '', uni: !!d.uni };
  };
  function marcar(s, et, obs) {
    const h = (s.ue27 && s.ue27.hist) || [];
    s.ue27 = { ...(s.ue27 || {}), etapa: et, hist: [...h, { etapa: et, em: new Date().toISOString(), por: quem(), obs: obs || '' }] };
    if (et !== 'recusado' && et !== 'pedido' && s.status === 'pendente') Object.assign(s, { status: 'aprovada', decididoEm: new Date().toISOString(), decididoPor: quem() });
  }
  const contar = () => { const ps = pedidos(); return { novos: ps.filter((s) => etapa(s) === 'pedido').length, sep: ps.filter((s) => etapa(s) === 'separacao').length, pronto: ps.filter((s) => etapa(s) === 'pronto').length, baixos: itensBaixos().length }; };

  // ---------- ficha de uniforme (o EPI usa a ficha da aba EPI) ----------
  function fichaUniHtml(c, regs) {
    const emp = cfg().empresa || {};
    const linhas = regs.map((i) => `<tr><td>${E(i.item)}</td><td>${E(i.tam || '—')}</td><td class="n">${+i.qtd || 1}</td><td>${fd(i.entrega)}</td><td>${i.troca ? fd(i.troca) : '—'}</td></tr>`).join('');
    const ini = typeof partesCLT === 'function' ? partesCLT(c, emp) : `<p><b>${E(c.nome)}</b>, CPF ${E(c.cpf || '—')}</p>`;
    const cl = [
      'O(A) EMPREGADO(A) declara ter recebido gratuitamente do EMPREGADOR as peças de uniforme relacionadas acima, em perfeito estado e no tamanho indicado.',
      'Compromete-se a usar o uniforme durante o trabalho, conforme o padrão definido pela empresa (CLT, art. 456-A), e a zelar pela sua conservação.',
      'A higienização do uniforme é de responsabilidade do(a) EMPREGADO(A), salvo quando exigir procedimento ou produto diferente dos usados nas peças de uso comum (CLT, art. 456-A, parágrafo único).',
      'Compromete-se a avisar o EMPREGADOR quando a peça estragar ou não servir mais e a devolver as peças no desligamento ou na troca.'
    ];
    return `<h2>Ficha de entrega de uniforme</h2>${ini}<table><thead><tr><th>Peça</th><th>Tamanho</th><th class="n">Qtd.</th><th>Entrega</th><th>Troca prevista</th></tr></thead><tbody>${linhas}</tbody></table>${typeof clausulas === 'function' ? clausulas(cl) : cl.map((x) => `<p>${x}</p>`).join('')}${typeof assinCLT === 'function' ? assinCLT(c, emp, 'Empregado(a)', !1) : ''}`;
  }

  // ---------- tela ----------
  let ULT = null;
  function render(b) {
    ULT = b;
    const sub = S.ue27Sub || 'ped', n = contar();
    b.innerHTML = `<div class="sst27-cards">
        <button class="sst27-card ${n.novos ? 'warn' : 'ok'}" data-ir="ped"><b>${n.novos}</b><span>Pedidos novos</span></button>
        <button class="sst27-card" data-ir="ped"><b>${n.sep}</b><span>Em separação</span></button>
        <button class="sst27-card ok" data-ir="ped"><b>${n.pronto}</b><span>Prontos para retirar</span></button>
        <button class="sst27-card ${n.baixos ? 'bad' : 'ok'}" data-ir="est"><b>${n.baixos}</b><span>Itens no mínimo ou abaixo</span></button>
      </div>
      <div class="ue27-sub" role="tablist">${[['ped', 'Pedidos', I.lista], ['est', 'Estoque por tamanho', I.caixa], ['mov', 'Movimentação', I.seta]].map(([k, t, ic]) => `<button role="tab" class="${k === sub ? 'on' : ''}" aria-selected="${k === sub}" data-sub="${k}">${SV(ic, 16)}${t}</button>`).join('')}</div><div id="ue27-c"></div>`;
    $$('[data-sub]', b).forEach((x) => (x.onclick = () => { S.ue27Sub = x.dataset.sub; render(b); }));
    $$('[data-ir]', b).forEach((x) => (x.onclick = () => { S.ue27Sub = x.dataset.ir; render(b); }));
    const c = $('#ue27-c', b);
    try { ({ ped: vPedidos, est: vEstoque, mov: vMov })[sub](c); } catch (e) { eng(e); console.error('[NEXUM uniforme]', e); c.innerHTML = '<div class="panel empty"><b>Não foi possível abrir</b>Tente de novo.</div>'; }
  }
  const recarregar = () => { if (ULT && document.body.contains(ULT)) render(ULT); else { try { nxSST27.recarregar(); } catch (e) { /* ok */ } } };

  function vPedidos(c) {
    const ed = ehEditor(), x = estoque(), f = S.ue27F || 'abertos';
    const todos = pedidos();
    const vis = todos.filter((s) => f === 'todos' || (f === 'abertos' && aberto(s)) || (f === 'entregues' && etapa(s) === 'entregue') || (f === 'recusados' && etapa(s) === 'recusado'));
    c.innerHTML = `<div class="sst27-row"><span class="hint">O funcionário pede pelo Portal (Uniforme e EPI) e acompanha cada passo. Ao entregar, a entrega entra na ficha de EPI dele e vai para o Portal para assinar.</span><span class="sp"></span>${ed ? `<button class="btn sec sm" id="ue-av">${SV(I.mais, 16)} Entregar sem pedido</button>` : ''}</div>
      <div class="sst27-row"><label class="hint" for="ue-f">Mostrar</label><select class="inp" id="ue-f" style="width:auto">${opts([['abertos', 'Em aberto'], ['entregues', 'Entregues'], ['recusados', 'Recusados'], ['todos', 'Todos']], f)}</select></div>
      ${vis.length ? `<div class="tbl-wrap"><table class="ue27-ped"><thead><tr><th>Funcionário</th><th>Pedido</th><th>Motivo</th><th>No estoque</th><th>Situação</th><th></th></tr></thead><tbody>${vis.map((s) => {
        const co = colabById(s.colabId) || { nome: '—' }, d = dadosP(s), et = etapa(s), [cl, tx] = ET_TXT[et];
        const it = itemPor(x, d.itemId, d.item), q = it ? qtdEm(it, d.tam || 'Único') : null;
        const est = !it ? '<span class="ue27-st">Item fora do estoque</span>' : `<span class="ue27-st"><b class="${q >= d.qtd ? 'ok' : q > 0 ? 'warn' : 'bad'}">${q}</b> no tamanho ${E(d.tam || 'Único')}</span>`;
        const acoes = !ed || !aberto(s) ? '' : `${et === 'pedido' ? `<button class="btn ghost sm" data-sep="${E(s.id)}">Separar</button>` : ''}${et !== 'pronto' ? `<button class="btn ghost sm" data-pr="${E(s.id)}">Avisar que está pronto</button>` : ''}<button class="btn sm" data-en="${E(s.id)}">Entregar</button><button class="btn ghost sm" data-rc="${E(s.id)}">Recusar</button>`;
        return `<tr><td><b>${E(co.nome)}</b><span class="sm2">${E([co.cargo, loja(co)].filter(Boolean).join(' · '))}</span></td><td>${E(d.item)}${d.tam ? ` · ${E(d.tam)}` : ''}${d.qtd > 1 ? ` (${d.qtd})` : ''}<span class="sm2">Pedido em ${fdt(s.criadoEm)}</span></td><td>${E(MOTIVOS[d.motivo] || d.motivo)}${d.texto ? `<span class="sm2">${E(d.texto)}</span>` : ''}</td><td>${est}</td><td>${pill(cl, tx)}${et === 'recusado' && s.resposta ? `<span class="sm2">${E(s.resposta)}</span>` : ''}</td><td style="white-space:nowrap">${acoes}</td></tr>`;
      }).join('')}</tbody></table></div>` : `<div class="panel empty"><b>${todos.length ? 'Nada nesta lista' : 'Nenhum pedido ainda'}</b>${todos.length ? 'Escolha outro filtro.' : 'Quando alguém pedir uniforme ou EPI pelo Portal, o pedido aparece aqui com o estoque do tamanho.'}</div>`}`;
    const sel = $('#ue-f', c); sel.onchange = () => { S.ue27F = sel.value; recarregar(); };
    const av = $('#ue-av', c); if (av) av.onclick = () => entregar({});
    const ach = (id) => (S.data.solic || []).find((s) => s.id === id);
    $$('[data-sep]', c).forEach((bt) => (bt.onclick = () => { const s = ach(bt.dataset.sep); if (!s) return; marcar(s, 'separacao'); save('solic'); audit(`Separou pedido de uniforme/EPI de ${(colabById(s.colabId) || {}).nome || ''}`); toast('Pedido em separação. O funcionário vê no Portal.'); recarregar(); }));
    $$('[data-pr]', c).forEach((bt) => (bt.onclick = () => {
      const s = ach(bt.dataset.pr); if (!s) return; const co = colabById(s.colabId), d = dadosP(s);
      marcar(s, 'pronto'); save('solic');
      if (co && portalOk(co)) chat(co, `O seu pedido de ${d.item}${d.tam ? ` tamanho ${d.tam}` : ''} está pronto. Pode retirar com o RH.`);
      audit(`Avisou que o pedido de ${d.item} de ${co ? co.nome : ''} está pronto`); toast('Pronto para retirar. O funcionário foi avisado pelo chat do Portal.'); recarregar();
    }));
    $$('[data-en]', c).forEach((bt) => (bt.onclick = () => entregar({ pedidoId: bt.dataset.en })));
    $$('[data-rc]', c).forEach((bt) => (bt.onclick = () => recusar(ach(bt.dataset.rc))));
  }

  function recusar(s) {
    if (!s) return;
    const co = colabById(s.colabId) || { nome: '' }, d = dadosP(s);
    modal(`Recusar pedido · ${co.nome}`, `<p style="margin-top:0">${E(d.item)}${d.tam ? ` · ${E(d.tam)}` : ''}</p><div class="fld"><label for="rc-m">Motivo (o funcionário vê no Portal)</label><textarea class="inp" id="rc-m" rows="3" maxlength="300" placeholder="Ex.: a troca da camisa é a cada 6 meses; a sua foi entregue em novembro"></textarea></div>`, {
      size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn danger" id="rc-ok">Recusar pedido</button>',
      onMount: (m) => ($('#rc-ok', m).onclick = () => {
        const mot = $('#rc-m', m).value.trim(); if (!mot) return toast('Escreva o motivo.', !0);
        marcar(s, 'recusado', mot);
        Object.assign(s, { status: 'recusada', resposta: mot, decididoEm: new Date().toISOString(), decididoPor: quem() });
        save('solic'); audit(`Recusou pedido de ${d.item} de ${co.nome}`); closeModal(); toast('Pedido recusado.'); recarregar();
      })
    });
  }

  // entregar({ pedidoId }) | entregar({ colabId, troca: epiAntigo }) | entregar({})
  function entregar(o) {
    o = o || {};
    if (!ehEditor()) return toast('Seu perfil não pode registrar entregas.', !0);
    const x = estoque(), ped = o.pedidoId ? (S.data.solic || []).find((s) => s.id === o.pedidoId) : null;
    const d = ped ? dadosP(ped) : null;
    const cid = ped ? ped.colabId : o.colabId || '';
    const co0 = cid ? colabById(cid) : null;
    const antigoId = (d && d.epiId) || (o.troca && o.troca.id) || '';
    const antigo = co0 && antigoId ? (co0.epis || []).find((e) => e.id === antigoId && !e.devolvido) : null;
    const it0 = (d && itemPor(x, d.itemId, d.item)) || (o.troca && itemPor(x, o.troca.estoqueId, o.troca.item)) || null;
    const tam0 = (d && d.tam) || (o.troca && o.troca.tam) || '';
    if (!x.itens.length && !ped && !o.troca) return toast('Cadastre os itens em Estoque por tamanho antes.', !0);
    const optItens = x.itens.map((i) => [i.id, `${i.nome} (${i.tipo === 'epi' ? 'EPI' : 'uniforme'})`]);
    const nomeLivre = !it0 ? ((d && d.item) || (o.troca && o.troca.item) || '') : '';
    modal(o.troca ? 'Trocar item' : 'Entregar uniforme ou EPI', `
      <div class="grid">
        <div class="fld"><label for="ue-c">Funcionário</label>${co0 ? `<input class="inp" value="${E(co0.nome)}" disabled>` : `<select class="inp" id="ue-c">${opts([['', 'Escolha'], ...clt().map((c) => [c.id, c.nome])], '')}</select>`}</div>
        <div class="fld"><label for="ue-d">Data da entrega</label><input class="inp" type="date" id="ue-d" value="${hj()}"></div>
      </div>
      ${d ? `<p class="hint" style="margin:8px 0 0">Pedido: ${E(d.item)}${d.tam ? ` · ${E(d.tam)}` : ''}${d.qtd > 1 ? ` (${d.qtd})` : ''} · ${E(MOTIVOS[d.motivo] || '')}${d.texto ? ` · ${E(d.texto)}` : ''}</p>` : ''}
      <div class="grid" style="margin-top:10px">
        <div class="fld"><label for="ue-i">Item do estoque</label><select class="inp" id="ue-i">${opts([['', nomeLivre ? `Fora do estoque: ${nomeLivre}` : 'Escolha'], ...optItens], it0 ? it0.id : '')}</select></div>
        <div class="fld"><label for="ue-t">Tamanho</label><select class="inp" id="ue-t"></select></div>
        <div class="fld"><label for="ue-q">Quantidade</label><input class="inp" type="number" min="1" max="50" id="ue-q" value="${d ? d.qtd : (+(o.troca && o.troca.qtd) || 1)}"></div>
      </div>
      <div class="grid" id="ue-epi" style="margin-top:10px">
        <div class="fld"><label for="ue-ca">Nº do CA</label><input class="inp" id="ue-ca" inputmode="numeric"></div>
        <div class="fld"><label for="ue-cv">Validade do CA</label><input class="inp" type="date" id="ue-cv"></div>
      </div>
      <div class="grid" style="margin-top:10px"><div class="fld"><label for="ue-tr">Troca prevista</label><input class="inp" type="date" id="ue-tr"></div></div>
      <p class="ue27-st" id="ue-sd" style="margin:8px 0 0"></p>
      ${antigo ? `<label class="row hint" style="margin-top:10px;gap:8px"><input type="checkbox" id="ue-dv" checked> Registrar a devolução do item antigo (${E(antigo.item)}${antigo.tam ? ` · ${E(antigo.tam)}` : ''}, entregue em ${fd(antigo.entrega)})</label>` : ''}
      <label class="row hint" style="margin-top:8px;gap:8px"><input type="checkbox" id="ue-p" checked> Mandar a ficha para o funcionário assinar no Portal (quem não tem Portal assina a ficha impressa)</label>`, {
      size: 'lg',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ue-ok">Registrar entrega</button>',
      onMount: (m) => {
        const si = $('#ue-i', m), st = $('#ue-t', m), sd = $('#ue-sd', m);
        const itAtual = () => itemPor(estoque(), si.value);
        const montar = (prim) => {
          const it = itAtual();
          const tams = it ? (it.tams || []).map((z) => z.t) : [tam0 || 'Único'];
          if (prim && tam0 && !tams.some((t) => norm(t) === norm(tam0))) tams.push(tam0);
          const atual = prim ? (tams.find((t) => norm(t) === norm(tam0)) || tams[0]) : (tams.includes(st.value) ? st.value : tams[0]);
          st.innerHTML = opts(tams.map((t) => [t, it ? `${t} (${qtdEm(it, t)} no estoque)` : t]), atual);
          const epi = it ? it.tipo === 'epi' : !(d ? d.uni : o.troca && o.troca.uni);
          $('#ue-epi', m).style.display = epi ? '' : 'none';
          if (it && epi) { $('#ue-ca', m).value = it.ca || $('#ue-ca', m).value; $('#ue-cv', m).value = it.caVal || $('#ue-cv', m).value; }
          else if (!it && o.troca && prim) { $('#ue-ca', m).value = o.troca.ca || ''; $('#ue-cv', m).value = o.troca.caVal || ''; }
          const dias = it ? +it.vidaDias : 0;
          if (dias) $('#ue-tr', m).value = iso(addD(pd($('#ue-d', m).value || hj()), dias));
          saldo();
        };
        const saldo = () => {
          const it = itAtual(), q = Math.max(1, parseInt($('#ue-q', m).value) || 1);
          if (!it) { sd.innerHTML = 'Item fora do estoque: a entrega fica registrada na ficha, sem baixa no estoque.'; return; }
          const t = qtdEm(it, st.value);
          sd.innerHTML = t >= q ? `No estoque: <b class="ok">${t}</b> no tamanho ${E(st.value)}. Depois da entrega ficam ${t - q}.` : `No estoque: <b class="bad">${t}</b> no tamanho ${E(st.value)}. Registre a entrada do item em Estoque por tamanho, ou entregue assim mesmo (o estoque fica em 0).`;
        };
        si.onchange = () => montar(false); st.onchange = saldo; $('#ue-q', m).oninput = saldo;
        $('#ue-d', m).onchange = () => { const it = itAtual(); if (it && +it.vidaDias) $('#ue-tr', m).value = iso(addD(pd($('#ue-d', m).value || hj()), +it.vidaDias)); };
        montar(true);
        $('#ue-ok', m).onclick = () => {
          const co = co0 || colabById(($('#ue-c', m) || {}).value);
          if (!co) return toast('Escolha o funcionário.', !0);
          const it = itAtual(), data = $('#ue-d', m).value || hj(), tam = st.value || '', q = Math.max(1, parseInt($('#ue-q', m).value) || 1);
          const epi = it ? it.tipo === 'epi' : $('#ue-epi', m).style.display !== 'none';
          const nome = it ? it.nome : nomeLivre;
          if (!nome) return toast('Escolha o item.', !0);
          const ca = $('#ue-ca', m).value.trim(), caVal = $('#ue-cv', m).value, troca = $('#ue-tr', m).value;
          if (epi && !ca) return toast('Informe o número do CA do EPI.', !0);
          const fazer = () => {
            const reg = { id: uid(), item: nome, ca: epi ? ca : '', qtd: q, entrega: data, caVal: epi ? caVal : '', troca, validade: troca, tam };
            if (!epi) reg.uni = true;
            if (it) reg.estoqueId = it.id;
            if (ped) reg.pedidoId = ped.id;
            if (antigo && $('#ue-dv', m) && $('#ue-dv', m).checked) Object.assign(antigo, { devolvido: true, devolvidoEm: data, motivo: 'Troca' });
            const port = $('#ue-p', m).checked && portalOk(co);
            if (port) reg.docId = enviarDoc(co, `Entrega de ${epi ? 'EPI' : 'uniforme'}: ${nome}${tam && tam !== 'Único' ? ` (${tam})` : ''}`, epi ? nxSST27.fichaEpiHtml(co, [reg]) : fichaUniHtml(co, [reg]), 'documento', !0);
            co.epis = [...(co.epis || []), reg];
            save('colab');
            if (it) {
              const xx = estoque(), itx = itemPor(xx, it.id);
              mexer(xx, itx, tam, -q, ped ? 'Entrega de pedido' : 'Entrega', { colabId: co.id, pessoa: co.nome });
              salvarEst(xx);
            }
            if (ped) { marcar(ped, 'entregue'); ped.ue27.entregaId = reg.id; ped.ue27.docId = reg.docId || ''; ped.ue27.entregueEm = data; save('solic'); }
            audit(`Entregou ${nome}${tam ? ` tamanho ${tam}` : ''} (${q}) a ${co.nome}${ped ? ' (pedido do Portal)' : ''}`);
            closeModal();
            toast(port ? 'Entrega registrada na ficha e enviada ao Portal para assinar.' : 'Entrega registrada na ficha. Imprima a ficha para assinar.');
            if (!port) printDoc(`Ficha de entrega · ${co.nome}`, epi ? nxSST27.fichaEpiHtml(co, [reg]) : fichaUniHtml(co, [reg]));
            recarregar();
          };
          const t = it ? qtdEm(it, tam) : q;
          const avisos = [];
          if (t < q) avisos.push(`O estoque mostra ${t} no tamanho ${E(tam)}.`);
          if (epi && caVal && caVal < data) avisos.push('O CA está vencido na data da entrega. Só entregue se o EPI foi fabricado dentro da validade do CA.');
          if (avisos.length) return confirmar(`${avisos.join(' ')} Registrar a entrega mesmo assim?`, fazer, 'Registrar');
          fazer();
        };
      }
    });
  }

  function vEstoque(c) {
    const ed = ehEditor(), x = estoque(), cat = Array.isArray(cfg().sstEpis) ? cfg().sstEpis : [];
    const faltaImport = cat.filter((k) => !itemPor(x, null, k.nome)).length;
    const lista = x.itens.slice().sort((a, b) => (a.tipo || '').localeCompare(b.tipo || '') || a.nome.localeCompare(b.nome));
    c.innerHTML = `<div class="sst27-row"><span class="hint">Cada item tem a sua grade de tamanhos. Ponha o mínimo de cada tamanho para o sistema avisar quando for hora de comprar. A entrega tira do estoque sozinha.</span><span class="sp"></span>${ed ? `${faltaImport ? `<button class="btn ghost sm" id="ue-imp">Trazer ${faltaImport} EPI(s) do catálogo</button>` : ''}<button class="btn" id="ue-nv">${SV(I.mais, 16)} Novo item</button>` : ''}</div>
      ${lista.length ? lista.map((it) => `<div class="ue27-it"><span class="sst27-ic" style="color:#1C3FAA">${SV(it.tipo === 'epi' ? '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/>' : I.camisa, 22)}</span><div class="t"><h3>${E(it.nome)} ${pill(it.tipo === 'epi' ? 'mut' : 'ok', it.tipo === 'epi' ? 'EPI' : 'Uniforme')}</h3><div class="meta">${it.tipo === 'epi' ? `CA ${E(it.ca || '—')}${it.caVal ? ` · CA válido até ${fd(it.caVal)}` : ''}` : 'Uniforme'}${+it.vidaDias ? ` · troca a cada ${+it.vidaDias} dias` : ''} · total ${(it.tams || []).reduce((a, z) => a + (+z.q || 0), 0)}</div>
        <div class="ue27-tm">${(it.tams || []).map((z) => `<span class="${baixo(z)}" title="${+z.min ? `Mínimo ${+z.min}` : 'Sem mínimo'}">${E(z.t)}<b>${+z.q || 0}</b></span>`).join('')}</div></div>
        ${ed ? `<div class="ue27-b"><button class="btn sm" data-ent="${E(it.id)}">Entrada</button><button class="btn ghost sm" data-cnt="${E(it.id)}">Acertar contagem</button><button class="btn ghost sm" data-ed="${E(it.id)}">Editar</button></div>` : ''}</div>`).join('')
      : `<div class="panel empty"><b>Nenhum item no estoque</b>Cadastre as peças de uniforme (camisa, calça, jaleco) e os EPIs com a grade de tamanhos. Depois é só dar entrada quando comprar.</div>`}`;
    const nv = $('#ue-nv', c); if (nv) nv.onclick = () => modalItem();
    const imp = $('#ue-imp', c); if (imp) imp.onclick = () => {
      const xx = estoque();
      cat.filter((k) => !itemPor(xx, null, k.nome)).forEach((k) => xx.itens.push({ id: uid(), tipo: 'epi', nome: k.nome, ca: k.ca || '', caVal: k.caVal || '', vidaDias: +k.vidaDias || 0, tams: [{ t: 'Único', q: 0, min: 0 }] }));
      salvarEst(xx, 'Trouxe os EPIs do catálogo para o estoque'); toast('EPIs do catálogo no estoque. Ajuste a grade e dê entrada.'); recarregar();
    };
    $$('[data-ed]', c).forEach((bt) => (bt.onclick = () => modalItem(bt.dataset.ed)));
    $$('[data-ent]', c).forEach((bt) => (bt.onclick = () => modalQtd(bt.dataset.ent, 'entrada')));
    $$('[data-cnt]', c).forEach((bt) => (bt.onclick = () => modalQtd(bt.dataset.cnt, 'contagem')));
  }

  function modalItem(id) {
    const x = estoque(), it = id ? itemPor(x, id) : null;
    const tams = it ? (it.tams || []) : GRADES.roupa.map((t) => ({ t, q: 0, min: 0 }));
    const grade = (lst) => lst.map((z) => `<div class="fld" data-tm="${E(z.t)}"><label>${E(z.t)}</label><input class="inp" type="number" min="0" data-q value="${+z.q || 0}" aria-label="Quantidade do tamanho ${E(z.t)}"><input class="inp" type="number" min="0" data-min value="${+z.min || ''}" placeholder="Mínimo" aria-label="Mínimo do tamanho ${E(z.t)}" style="margin-top:4px"></div>`).join('');
    modal(it ? `Editar ${it.nome}` : 'Novo item no estoque', `
      <div class="grid">
        <div class="fld"><label for="it-n">Nome</label><input class="inp" id="it-n" maxlength="60" value="${E(it ? it.nome : '')}" placeholder="Ex.: Camisa polo da loja"></div>
        <div class="fld"><label for="it-ti">Tipo</label><select class="inp" id="it-ti">${opts([['uniforme', 'Uniforme'], ['epi', 'EPI']], it ? it.tipo : 'uniforme')}</select></div>
        <div class="fld"><label for="it-v">Trocar a cada (dias)</label><input class="inp" type="number" min="0" id="it-v" value="${it && +it.vidaDias ? +it.vidaDias : ''}" placeholder="Opcional"></div>
      </div>
      <div class="grid" id="it-epi" style="margin-top:10px"><div class="fld"><label for="it-ca">Nº do CA</label><input class="inp" id="it-ca" inputmode="numeric" value="${E(it ? it.ca || '' : '')}"></div><div class="fld"><label for="it-cv">Validade do CA</label><input class="inp" type="date" id="it-cv" value="${E(it ? it.caVal || '' : '')}"></div></div>
      <div class="sst27-sec">Grade de tamanhos</div>
      <div class="sst27-row"><select class="inp" id="it-g" style="width:auto"><option value="">Trocar a grade por...</option>${opts(GRADE_TXT, '')}</select><input class="inp" id="it-o" placeholder="Tamanhos separados por vírgula" style="display:none;flex:1"></div>
      <p class="hint" style="margin:0 0 6px">Em cada tamanho: quantidade em estoque e, embaixo, o mínimo (opcional).</p>
      <div class="ue27-g" id="it-tm">${grade(tams)}</div>`, {
      size: 'lg',
      foot: `${it ? '<button class="btn ghost" id="it-rm" style="margin-right:auto">Tirar do estoque</button>' : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="it-ok">Salvar</button>`,
      onMount: (m) => {
        const ti = $('#it-ti', m), ep = () => ($('#it-epi', m).style.display = ti.value === 'epi' ? '' : 'none');
        ti.onchange = ep; ep();
        const g = $('#it-g', m), oo = $('#it-o', m), box = $('#it-tm', m);
        const atuais = () => $$('[data-tm]', box).map((el) => ({ t: el.dataset.tm, q: parseInt($('[data-q]', el).value) || 0, min: parseInt($('[data-min]', el).value) || 0 }));
        const trocar = (lst) => { const old = atuais(); box.innerHTML = grade(lst.map((t) => old.find((z) => norm(z.t) === norm(t)) || { t, q: 0, min: 0 })); };
        g.onchange = () => { if (g.value === 'outra') { oo.style.display = ''; oo.focus(); } else if (g.value) { oo.style.display = 'none'; trocar(GRADES[g.value]); } };
        oo.onchange = () => { const l = oo.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 30); if (l.length) trocar(l); };
        const rm = $('#it-rm', m);
        if (rm) rm.onclick = () => confirmar(`Tirar "${E(it.nome)}" do estoque? As entregas já feitas continuam nas fichas.`, () => { const xx = estoque(); xx.itens = xx.itens.filter((i) => i.id !== it.id); salvarEst(xx, `Tirou ${it.nome} do estoque de uniforme e EPI`); recarregar(); }, 'Tirar', !0);
        $('#it-ok', m).onclick = () => {
          const nome = $('#it-n', m).value.trim(); if (!nome) return toast('Escreva o nome do item.', !0);
          const xx = estoque();
          if (xx.itens.some((i) => norm(i.nome) === norm(nome) && (!it || i.id !== it.id))) return toast('Já existe um item com esse nome.', !0);
          const novo = atuais(); if (!novo.length) return toast('Escolha a grade de tamanhos.', !0);
          const tipo = ti.value;
          const reg = { id: it ? it.id : uid(), tipo, nome, ca: tipo === 'epi' ? $('#it-ca', m).value.trim() : '', caVal: tipo === 'epi' ? $('#it-cv', m).value : '', vidaDias: parseInt($('#it-v', m).value) || 0, tams: novo };
          const ant = it ? itemPor(xx, it.id) : null;
          novo.forEach((z) => { const q0 = ant ? qtdEm(ant, z.t) : 0; if (z.q !== q0) xx.mov.push({ id: uid(), em: new Date().toISOString(), por: quem(), itemId: reg.id, nome, t: z.t, q: z.q - q0, saldo: z.q, motivo: it ? 'Acerto no cadastro' : 'Estoque inicial' }); });
          if (ant) Object.assign(ant, reg); else xx.itens.push(reg);
          noCatalogo(reg);
          salvarEst(xx, `${it ? 'Editou' : 'Cadastrou'} ${nome} no estoque de uniforme e EPI`);
          closeModal(); toast('Item salvo.'); recarregar();
        };
      }
    });
  }

  function modalQtd(id, modo) {
    const x = estoque(), it = itemPor(x, id); if (!it) return;
    const ent = modo === 'entrada';
    modal(`${ent ? 'Entrada no estoque' : 'Acertar contagem'} · ${it.nome}`, `<p class="hint" style="margin-top:0">${ent ? 'Quanto chegou de cada tamanho (compra ou peça devolvida em bom estado).' : 'Quanto tem de verdade em cada tamanho, contado na prateleira.'}</p>
      <div class="ue27-g">${(it.tams || []).map((z) => `<div class="fld"><label>${E(z.t)}${ent ? ` (tem ${+z.q || 0})` : ''}</label><input class="inp" type="number" min="0" data-qt="${E(z.t)}" value="${ent ? '' : +z.q || 0}" placeholder="0"></div>`).join('')}</div>
      ${ent ? `<div class="fld" style="margin-top:10px"><label for="qt-m">Origem</label><select class="inp" id="qt-m">${opts([['Compra', 'Compra'], ['Devolução em bom estado', 'Devolução em bom estado'], ['Outra', 'Outra']], 'Compra')}</select></div>` : ''}
      <div class="fld" style="margin-top:10px"><label for="qt-o">Observação (opcional)</label><input class="inp" id="qt-o" maxlength="120" placeholder="${ent ? 'Ex.: nota fiscal 1234' : 'Ex.: contagem de fim de mês'}"></div>`, {
      foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="qt-ok">${ent ? 'Dar entrada' : 'Salvar contagem'}</button>`,
      onMount: (m) => ($('#qt-ok', m).onclick = () => {
        const xx = estoque(), itx = itemPor(xx, id), ob = $('#qt-o', m).value.trim();
        let mudou = 0;
        $$('[data-qt]', m).forEach((el) => {
          const v = parseInt(el.value); if (isNaN(v) || v < 0) return;
          const q = ent ? v : v - qtdEm(itx, el.dataset.qt);
          if (!q) return;
          mexer(xx, itx, el.dataset.qt, q, ent ? $('#qt-m', m).value : 'Acerto de contagem', ob ? { obs: ob } : null); mudou++;
        });
        if (!mudou) return toast(ent ? 'Informe a quantidade de ao menos um tamanho.' : 'Nada mudou.', !ent);
        salvarEst(xx, `${ent ? 'Deu entrada' : 'Acertou a contagem'} de ${itx.nome} no estoque`);
        closeModal(); toast(ent ? 'Entrada registrada.' : 'Contagem salva.'); recarregar();
      })
    });
  }

  function vMov(c) {
    const mv = estoque().mov.slice().reverse();
    c.innerHTML = mv.length ? `<div class="tbl-wrap"><table><thead><tr><th>Quando</th><th>Item</th><th>Tamanho</th><th class="n">Qtd.</th><th class="n">Ficou</th><th>Motivo</th><th>Por</th></tr></thead><tbody>${mv.map((v) => `<tr><td>${fdt(v.em)}</td><td>${E(v.nome)}</td><td>${E(v.t)}</td><td class="n" style="color:${v.q < 0 ? '#C62D46' : '#14935B'}">${v.q > 0 ? '+' : ''}${v.q}</td><td class="n">${v.saldo == null ? '—' : v.saldo}</td><td>${E(v.motivo)}${v.pessoa ? ` · ${E(v.pessoa)}` : ''}${v.obs ? `<span class="ue27-st" style="display:block">${E(v.obs)}</span>` : ''}</td><td>${E(v.por || '')}</td></tr>`).join('')}</tbody></table></div><p class="hint">Mostra as últimas 200 movimentações.</p>`
      : '<div class="panel empty"><b>Sem movimentação ainda</b>Entradas, entregas e acertos de contagem aparecem aqui.</div>';
  }

  // ---------- ganchos ----------
  window.nxSST27Abas = [...(Array.isArray(window.nxSST27Abas) ? window.nxSST27Abas.filter((a) => a.k !== 'ue') : []), {
    k: 'ue', t: 'Uniforme e EPI', ic: I.camisa,
    n: () => { const n = contar(); return n.novos + n.sep; },
    render
  }];
  if (typeof aplicarSolic === 'function') {
    const ap0 = aplicarSolic;
    aplicarSolic = function (s) {
      if (s && (s.tipo === TIPO || s.tipo === 'epi_troca') && !(s.ue27 && s.ue27.etapa && s.ue27.etapa !== 'pedido')) {
        marcar(s, 'separacao');
        return 'Pedido aprovado e em separação. Registre a entrega em Saúde e segurança > Uniforme e EPI.';
      }
      return ap0.apply(this, arguments);
    };
  }
  if (typeof alertasDP2 === 'function') {
    const al0 = alertasDP2;
    alertasDP2 = function () {
      const r = al0.apply(this, arguments);
      try {
        const n = contar();
        if (n.novos) r.push({ p: 3, t: `${n.novos} pedido(s) de uniforme ou EPI`, s: 'Aguardando o RH em Saúde e segurança', cls: 'warn', v: 'sst' });
        if (n.baixos) r.push({ p: 4, t: `${n.baixos} item(ns) de uniforme ou EPI no estoque mínimo`, s: 'Hora de comprar', cls: 'warn', v: 'sst' });
      } catch (e) { eng(e); }
      return r;
    };
  }

  window.nxUE27 = { entregar, estoque, pedidos, etapa, contar, fichaUniHtml, abrir: () => { S.ue27Sub = 'ped'; nxSST27.abrir('ue'); } };
})();
