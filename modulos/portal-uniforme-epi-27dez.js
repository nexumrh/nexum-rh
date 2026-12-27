/* NEXUM · Portal do Colaborador: Uniforme e EPI (27/12/2026)
   Pedido dela (item 10 da lista de 27/12): o funcionário pede a troca, o tamanho novo ou a reposição de uniforme
   ou EPI (por exemplo "a camisa rasgou" ou "preciso de luva nova") e acompanha até a entrega.
   Tela nova "Uniforme e EPI" (fica em Outros no menu):
   - Fazer um pedido: o que precisa (troca, tamanho novo, reposição, item que ainda não tem), o item da lista do RH
     (ou outro, escrito), o tamanho, a quantidade e o que aconteceu.
   - Meus pedidos: Pedido recebido > Em separação > Pronto para retirar > Entregue (ou Recusado, com o motivo do RH).
     Depois da entrega, o botão Assinar abre a ficha de entrega na tela Documentos.
   - Com você: o uniforme e os EPIs entregues, cada um com "Pedir troca".
   No Início aparece um quadro quando o pedido está pronto para retirar. O "Pedir troca" da tela Saúde e segurança
   também abre este pedido.
   Dados: o pedido é uma solicitação (coleção solic, tipo unif_epi), a mesma de sempre: não precisa de regra nova.
   A lista de itens e tamanhos vem da configuração da empresa (config.ue27, cadastrada pelo RH).
   Para voltar como era: tirar a linha <script src="modulos/portal-uniforme-epi-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__pue27) return;
  if (typeof go !== 'function' || typeof PNAV === 'undefined' || typeof P === 'undefined' || typeof G !== 'function' || typeof novaSolic !== 'function') return;
  window.__pue27 = 1;

  const E = (s) => esc(s);
  const ID = 'uniepi', NOME = 'Uniforme e EPI', TIPO = 'unif_epi';
  const PATH = '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0Z"/>';
  try { if (typeof ICO === 'object' && ICO && !ICO[ID]) ICO[ID] = PATH; } catch (e) { /* ok */ }
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC) TIPOS_SOLIC[TIPO] = 'Pedido de uniforme ou EPI'; } catch (e) { /* ok */ }
  try {
    const poe = (l) => {
      if (!Array.isArray(l) || l.some((x) => x[0] === ID)) return;
      const i = l.findIndex((x) => x[0] === 'perfil');
      l.splice(i >= 0 ? i : l.length, 0, [ID, NOME]);
    };
    if (typeof PNAV_TODOS !== 'undefined') poe(PNAV_TODOS);
    poe(PNAV);
  } catch (e) { /* ok */ }
  const svg = (p, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    ok: '<path d="m5 12 5 5 9-10"/>',
    epi: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/>',
    mais: '<path d="M12 5v14M5 12h14"/>'
  };

  if (!document.getElementById('pue27-css')) {
    const st = document.createElement('style');
    st.id = 'pue27-css';
    st.textContent =
      '.pu27-h{display:flex;align-items:center;gap:10px;margin:0 0 10px}.pu27-h h2{margin:0;font-size:17px;flex:1}' +
      '.pu27-h .ic{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:#EEF3FF;color:#1C3FAA;flex:none}' +
      'html.nxdark .pu27-h .ic{background:rgba(90,130,255,.16);color:#9DB6FF}' +
      '.pu27-p{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card);margin:0 0 10px}' +
      '.pu27-p.pronto{border-color:#9ED8BB;box-shadow:0 0 0 3px rgba(20,147,91,.10)}' +
      '.pu27-p .t{display:flex;gap:8px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.pu27-p .t b{font-size:15px}' +
      '.pu27-p .s{font-size:13px;color:var(--mut);margin-top:2px}' +
      '.pu27-steps{list-style:none;margin:12px 0 0;padding:0;display:flex;gap:4px}' +
      '.pu27-steps li{flex:1;min-width:0;text-align:center;font-size:11.5px;color:var(--mut);position:relative;padding-top:24px}' +
      '.pu27-steps li:before{content:"";position:absolute;top:8px;left:0;right:0;height:3px;background:var(--line);border-radius:2px}' +
      '.pu27-steps li i{position:absolute;top:1px;left:50%;transform:translateX(-50%);width:17px;height:17px;border-radius:50%;background:var(--card);border:2px solid var(--line);display:flex;align-items:center;justify-content:center;color:#fff}' +
      '.pu27-steps li.f{color:var(--txt,inherit);font-weight:600}.pu27-steps li.f:before{background:#14935B}.pu27-steps li.f i{background:#14935B;border-color:#14935B}' +
      '.pu27-steps li.at i{box-shadow:0 0 0 4px rgba(20,147,91,.18)}' +
      '.pu27-rec{margin-top:10px;border:1px solid #F3C1C9;background:#FDF0F2;color:#8A1F33;border-radius:10px;padding:8px 10px;font-size:13px}' +
      'html.nxdark .pu27-rec{background:rgba(198,45,70,.14);color:#F2A5B3;border-color:rgba(198,45,70,.4)}' +
      '.pu27-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}' +
      '.pu27-chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}' +
      '.fld .pu27-chips label{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;font-size:14px;font-weight:400;color:var(--ink,inherit)}.pu27-chips label b{font-weight:700}' +
      '.fld .pu27-chips label:has(input:checked){border-color:#1C3FAA;background:#EEF3FF}html.nxdark .pu27-chips label:has(input:checked){background:rgba(90,130,255,.16)}' +
      '.pu27-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
      '.pu27-i{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card)}' +
      '.pu27-i .x{flex:1;min-width:0}.pu27-i .x b{display:block;font-size:15px}.pu27-i .x span{display:block;font-size:13px;color:var(--mut)}' +
      '@media (max-width:560px){.pu27-steps li{font-size:10.5px}.pu27-acts .btn{flex:1}}';
    document.head.appendChild(st);
  }

  // ---------- dados ----------
  const cfg = () => P.cfg || {};
  const c0 = () => P.c || {};
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const itensRH = () => { const u = cfg().ue27 || {}; return (Array.isArray(u.itens) ? u.itens : []).filter((i) => i && i.nome).slice().sort((a, b) => (a.tipo || '').localeCompare(b.tipo || '') || a.nome.localeCompare(b.nome)); };
  const MOTIVOS = [['troca', 'Troca', 'Estragou ou gastou'], ['tamanho', 'Tamanho novo', 'Não serve mais'], ['reposicao', 'Reposição', 'Perdi ou preciso de mais'], ['novo', 'Item novo', 'Ainda não tenho']];
  const MOT_TXT = { troca: 'Troca', tamanho: 'Tamanho novo', reposicao: 'Reposição', novo: 'Item novo' };
  const ETAPAS = [['pedido', 'Pedido recebido'], ['separacao', 'Em separação'], ['pronto', 'Pronto para retirar'], ['entregue', 'Entregue']];
  const etapa = (s) => s.status === 'recusada' ? 'recusado' : (s.ue27 && s.ue27.etapa) || (s.status === 'aprovada' ? 'separacao' : 'pedido');
  const meus = () => { try { return G('solic').filter((s) => s.colabId === me() && (s.tipo === TIPO || s.tipo === 'epi_troca')).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || ''))); } catch (e) { return []; } };
  const abertos = () => meus().filter((s) => /^(pedido|separacao|pronto)$/.test(etapa(s)));
  const prontos = () => meus().filter((s) => etapa(s) === 'pronto');
  const meusDocs = () => { try { return G('docs').filter((d) => d.colabId === me()); } catch (e) { return []; } };
  const comVoce = () => (c0().epis || []).filter((e) => e && !e.devolvido);
  const dadosP = (s) => { const d = s.dados || {}; return { item: d.item || 'Item', tam: d.tam || '', qtd: Math.max(1, parseInt(d.qtd) || 1), motivo: d.motivo || (s.tipo === 'epi_troca' ? 'troca' : 'reposicao'), texto: d.texto || '' }; };
  const fdt = (v) => v ? new Date(v).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  function abrirDoc(id) {
    if (window.nxPortalSST27 && nxPortalSST27.abrirDoc) return nxPortalSST27.abrirDoc(id);
    go('docs');
    let n = 0; const tenta = () => { const el = document.querySelector(`#view [data-d="${CSS.escape(id)}"]`); if (el) el.click(); else if (++n < 12) setTimeout(tenta, 120); };
    setTimeout(tenta, 60);
  }

  // ---------- tela ----------
  function cartao(s) {
    const d = dadosP(s), et = etapa(s), iAt = ETAPAS.findIndex((x) => x[0] === et);
    const doc = s.ue27 && s.ue27.docId ? meusDocs().find((x) => x.id === s.ue27.docId) : null;
    const h = (s.ue27 && s.ue27.hist) || [];
    const quando = (k) => { const x = h.slice().reverse().find((y) => y.etapa === k); return x ? fdt(x.em) : k === 'pedido' ? fdt(s.criadoEm) : ''; };
    return `<div class="pu27-p ${et === 'pronto' ? 'pronto' : ''}"><div class="t"><div><b>${E(d.item)}${d.tam ? ` · ${E(d.tam)}` : ''}${d.qtd > 1 ? ` (${d.qtd})` : ''}</b><div class="s">${E(MOT_TXT[d.motivo] || '')}${d.texto ? ` · ${E(d.texto)}` : ''}</div></div>
      ${et === 'pronto' ? '<span class="pill ok">Pode retirar no RH</span>' : et === 'recusado' ? '<span class="pill bad">Recusado</span>' : et === 'entregue' ? '<span class="pill ok">Entregue</span>' : '<span class="pill warn">Em andamento</span>'}</div>
      ${et === 'recusado' ? `<div class="pu27-rec"><b>Resposta do RH:</b> ${E(s.resposta || 'pedido recusado')}</div>` : `<ol class="pu27-steps" aria-label="Andamento do pedido">${ETAPAS.map(([k, t], i) => `<li class="${i <= iAt ? 'f' : ''} ${i === iAt ? 'at' : ''}"${i === iAt ? ' aria-current="step"' : ''}><i>${i <= iAt ? svg(IC.ok, 11) : ''}</i>${t}${i <= iAt && quando(k) ? `<br><small>${quando(k)}</small>` : ''}</li>`).join('')}</ol>`}
      ${doc ? `<div class="pu27-acts">${doc.status === 'pendente' ? `<button class="btn sm" data-doc="${E(doc.id)}">Assinar a entrega</button>` : `<button class="btn ghost sm" data-doc="${E(doc.id)}">Ver ficha de entrega</button>`}</div>` : ''}</div>`;
  }
  function vUE(a) {
    const ab = abertos(), fim = meus().filter((s) => !/^(pedido|separacao|pronto)$/.test(etapa(s))).slice(0, 6), cv = comVoce();
    a.innerHTML = `<section class="panel"><div class="pu27-h"><span class="ic">${svg(PATH)}</span><h2>Uniforme e EPI</h2><button class="btn" id="pu-n">${svg(IC.mais, 16)} Fazer um pedido</button></div>
      <p class="hint" style="margin:0">Peça a troca de uma peça que rasgou ou gastou, um tamanho novo ou a reposição de um EPI. Você acompanha aqui até a entrega.</p></section>
    <section class="panel"><div class="pu27-h"><span class="ic">${svg(IC.lista)}</span><h2>Pedidos em andamento</h2></div>
      ${ab.length ? ab.map(cartao).join('') : '<p class="hint" style="margin:0">Nenhum pedido em andamento.</p>'}</section>
    ${fim.length ? `<section class="panel"><div class="pu27-h"><span class="ic">${svg(IC.ok)}</span><h2>Pedidos anteriores</h2></div>${fim.map(cartao).join('')}</section>` : ''}
    <section class="panel"><div class="pu27-h"><span class="ic">${svg(IC.epi)}</span><h2>Com você</h2></div>
      ${cv.length ? `<ul class="pu27-l">${cv.map((e) => `<li class="pu27-i"><div class="x"><b>${E(e.item)}${e.tam ? ` · ${E(e.tam)}` : ''}${+e.qtd > 1 ? ` (${+e.qtd})` : ''}</b><span>${e.uni ? 'Uniforme' : `EPI · CA ${E(e.ca || '—')}`} · entregue em ${fd(e.entrega)}${e.troca ? ` · troca prevista em ${fd(e.troca)}` : ''}</span></div>${abertos().some((s) => (s.dados || {}).epiId === e.id) ? '<span class="pill mut">Troca pedida</span>' : `<button class="btn sec sm" data-tr="${E(e.id)}">Pedir troca</button>`}</li>`).join('')}</ul>` : '<p class="hint" style="margin:0">Nenhuma peça registrada com você ainda.</p>'}</section>`;
    $('#pu-n', a).onclick = () => pedir({});
    $$('[data-doc]', a).forEach((b) => (b.onclick = () => abrirDoc(b.dataset.doc)));
    $$('[data-tr]', a).forEach((b) => (b.onclick = () => pedir({ troca: comVoce().find((e) => e.id === b.dataset.tr) })));
  }

  // pedir({}) | pedir({ troca: itemComVoce })
  function pedir(o) {
    o = o || {};
    const its = itensRH(), tr = o.troca || null;
    const ini = tr ? (its.find((i) => i.id === tr.estoqueId) || its.find((i) => norm(i.nome) === norm(tr.item))) : null;
    const optIt = [...its.map((i) => [i.id, `${i.nome}${i.tipo === 'epi' ? ' (EPI)' : ''}`]), ['__outro', 'Outro item (escrever)']];
    const cv = comVoce();
    modal(tr ? 'Pedir troca' : 'Pedido de uniforme ou EPI', `
      <div class="fld"><label>O que você precisa?</label><div class="pu27-chips" role="radiogroup">${MOTIVOS.map(([k, t, s]) => `<label><input type="radio" name="pu-m" value="${k}" ${k === (tr || cv.length ? 'troca' : 'novo') ? 'checked' : ''}><span><b>${t}</b><br><small class="hint">${s}</small></span></label>`).join('')}</div></div>
      ${cv.length ? `<div class="fld" id="pu-cvw" style="margin-top:10px"><label for="pu-cv">Qual peça você tem hoje</label><select class="inp" id="pu-cv">${opts([['', 'Nenhuma destas'], ...cv.map((e) => [e.id, `${e.item}${e.tam ? ' · ' + e.tam : ''} (entregue em ${fd(e.entrega)})`])], tr ? tr.id : '')}</select></div>` : ''}
      <div class="grid" style="margin-top:10px">
        <div class="fld"><label for="pu-i">Item</label><select class="inp" id="pu-i">${opts([['', 'Escolha'], ...optIt], ini ? ini.id : tr ? '__outro' : '')}</select></div>
        <div class="fld" id="pu-ow" style="display:none"><label for="pu-o">Qual item</label><input class="inp" id="pu-o" maxlength="60" value="${E(tr && !ini ? tr.item : '')}" placeholder="Ex.: bota de segurança"></div>
        <div class="fld"><label for="pu-t">Tamanho</label><select class="inp" id="pu-t"></select><input class="inp" id="pu-tl" maxlength="12" placeholder="Ex.: M ou 40" style="display:none"></div>
        <div class="fld"><label for="pu-q">Quantidade</label><input class="inp" type="number" min="1" max="5" id="pu-q" value="1"></div>
      </div>
      <div class="fld" style="margin-top:10px"><label for="pu-x">O que aconteceu</label><input class="inp" id="pu-x" maxlength="200" placeholder="Ex.: a camisa rasgou na costura"></div>
      <p class="hint" id="pu-av" style="margin:10px 0 0"></p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pu-ok">Enviar pedido</button>',
      onMount: (m) => {
        const si = $('#pu-i', m), st = $('#pu-t', m), tl = $('#pu-tl', m), av = $('#pu-av', m);
        const motivo = () => (($('[name="pu-m"]:checked', m) || {}).value || 'troca');
        const it = () => its.find((i) => i.id === si.value) || null;
        const montar = () => {
          const x = it(), outro = si.value === '__outro';
          $('#pu-ow', m).style.display = outro ? '' : 'none';
          const tams = x ? (x.tams || []).map((z) => z.t) : [];
          st.style.display = tams.length ? '' : 'none'; tl.style.display = tams.length ? 'none' : '';
          const pref = tr && tr.tam && motivo() !== 'tamanho' ? tr.tam : st.value;
          st.innerHTML = opts(tams.map((t) => { const z = x.tams.find((y) => y.t === t); return [t, `${t}${z && (+z.q || 0) <= 0 ? ' (em falta no momento)' : ''}`]; }), tams.includes(pref) ? pref : (tams.length === 1 ? tams[0] : ''));
          if (tams.length > 1 && !tams.includes(pref)) st.insertAdjacentHTML('afterbegin', '<option value="" selected>Escolha</option>');
          aviso();
        };
        const aviso = () => {
          const x = it(), z = x && (x.tams || []).find((y) => y.t === st.value);
          const dup = x && abertos().find((s) => { const d = s.dados || {}; return (d.itemId === x.id || norm(d.item) === norm(x.nome)); });
          av.textContent = dup ? `Você já tem um pedido de ${x.nome} em andamento. Se for outra peça, pode enviar assim mesmo.` : z && (+z.q || 0) <= 0 ? 'Esse tamanho está em falta agora. O RH recebe o pedido e avisa quando chegar.' : '';
        };
        si.onchange = montar; st.onchange = aviso;
        $$('[name="pu-m"]', m).forEach((r) => (r.onchange = montar));
        const cvs = $('#pu-cv', m);
        if (cvs) cvs.onchange = () => { const e = cv.find((y) => y.id === cvs.value); if (!e) return; const k = its.find((i) => i.id === e.estoqueId) || its.find((i) => norm(i.nome) === norm(e.item)); si.value = k ? k.id : '__outro'; if (!k) $('#pu-o', m).value = e.item; montar(); };
        if (tr && !ini) $('#pu-o', m).value = tr.item;
        montar();
        $('#pu-ok', m).onclick = () => {
          const x = it(), outro = si.value === '__outro';
          const nome = x ? x.nome : outro ? $('#pu-o', m).value.trim() : '';
          if (!nome) return toast('Escolha o item.', !0);
          const tam = x && (x.tams || []).length ? st.value : tl.value.trim();
          if (x && (x.tams || []).length > 1 && !tam) return toast('Escolha o tamanho.', !0);
          const mot = motivo(), txt = $('#pu-x', m).value.trim();
          if ((mot === 'troca' || mot === 'reposicao') && !txt) return toast('Conte em poucas palavras o que aconteceu.', !0);
          const ant = cvs ? cv.find((e) => e.id === cvs.value) : null;
          const q = Math.min(5, Math.max(1, parseInt($('#pu-q', m).value) || 1));
          const d = { item: nome, tam: tam || '', qtd: q, motivo: mot, texto: txt, assunto: `${MOT_TXT[mot]}: ${nome}${tam ? ` tamanho ${tam}` : ''}${q > 1 ? ` (${q})` : ''}` };
          if (x) { d.itemId = x.id; if (x.tipo !== 'epi') d.uni = true; }
          if (ant) { d.epiId = ant.id; d.ca = ant.ca || ''; }
          novaSolic(TIPO, d);
          closeModal(); toast('Pedido enviado ao RH. Acompanhe em Uniforme e EPI.');
          go(P.view === 'sst' ? 'sst' : ID);
        };
      }
    });
  }

  // ---------- navegação ----------
  const g0 = go;
  go = function (v) {
    if (v !== ID) return g0.apply(this, arguments);
    P.view = ID;
    $$('.side .nav button[data-v]').forEach((e) => e.classList.toggle('on', e.dataset.v === ID));
    $$('.bnav button').forEach((x) => x.classList.toggle('on', x.dataset.b === 'mais'));
    const t = $('#t-view'); if (t) t.textContent = NOME;
    const o = $('#view'); if (!o) return;
    o.innerHTML = '';
    try { const bl = typeof portalBloqueado === 'function' ? portalBloqueado(ID) : null; if (bl) { telaBloqueio(o, bl); const ct = $('.content'); if (ct) ct.scrollTop = 0; try { badges(); } catch (e) { /* ok */ } return; } } catch (e) { /* ok */ }
    try { vUE(o); } catch (e) { console.error('[NEXUM uniforme]', e); o.innerHTML = '<div class="panel empty"><b>Não foi possível abrir</b>Tente de novo em instantes.</div>'; }
    try { if (typeof avisoDeslig === 'function') avisoDeslig(o); } catch (e) { /* ok */ }
    const ct = $('.content'); if (ct) ct.scrollTop = 0;
    try { badges(); } catch (e) { /* ok */ }
  };

  if (typeof badges === 'function') {
    const b0 = badges;
    badges = function () {
      const r = b0.apply(this, arguments);
      try { const n = P.c ? prontos().length : 0; document.querySelectorAll(`[data-bdg="${ID}"]`).forEach((e) => (e.textContent = n || '')); } catch (e) { /* sem dados ainda */ }
      return r;
    };
  }

  if (typeof vInicio === 'function') {
    const i0 = vInicio;
    vInicio = function (a) {
      const r = i0.apply(this, arguments);
      try {
        const pr = P.c && P.c.status !== 'admissao' ? prontos() : [];
        if (pr.length && a && !a.querySelector('#pu27-ini')) {
          const d = dadosP(pr[0]);
          a.insertAdjacentHTML('afterbegin', `<section class="panel" id="pu27-ini" style="padding:12px 14px"><div class="pu27-h" style="margin:0"><span class="ic">${svg(PATH)}</span><div style="flex:1"><b>Pedido pronto para retirar</b><div class="hint">${E(d.item)}${d.tam ? ` · ${E(d.tam)}` : ''}${pr.length > 1 ? ` e mais ${pr.length - 1}` : ''}: pode retirar com o RH.</div></div><button class="btn sm" id="pu27-ver">Ver</button></div></section>`);
          const b = a.querySelector('#pu27-ver'); if (b) b.onclick = () => go(ID);
        }
      } catch (e) { /* ok */ }
      return r;
    };
  }

  window.nxPortalUE27 = { pedir, meus, abertos, etapa };
})();
