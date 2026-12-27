/* Portal do Colaborador: documentos que o RH pediu, enviados pela câmera (27/12/2026).
   - Em Documentos aparece "Documentos que o RH pediu", com o prazo e a situação de cada um:
     aguardando você, recebido (o RH vai conferir), aprovado, ou recusado com o motivo (aí é só mandar de novo).
   - "Enviar pela câmera": fotografa a folha, o Portal recorta, endireita e manda em PDF (até 4 páginas).
   - No Início, cada pedido em aberto entra em "Para fazer"; o número aparece em Documentos.
   O envio é uma solicitação (coleção solic de sempre, tipo 'documento'), como o atestado: não precisa de regra nova.
   Depende de modulos/nx-scanner-27dez.js. Não mexe no ponto nem na biometria.
   Voltar: tirar a linha <script src="modulos/portal-documentos-camera-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__pdc27 || !window.nxScanner || typeof G !== 'function' || typeof novaSolic !== 'function' || typeof me !== 'function') return;
  window.__pdc27 = 1;

  const TP_PED = 'pedido_doc', TP_RESP = 'documento';
  const R_PED = 'Documento pedido pelo RH', R_RESP = 'Documento enviado ao RH';
  const SC = window.nxScanner;
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const fdx = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—');
  const hojeIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const svg = (p, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    rel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    env: '<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>'
  };
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC) { TIPOS_SOLIC[TP_PED] = R_PED; TIPOS_SOLIC[TP_RESP] = R_RESP; } } catch (e) { /* ok */ }

  const css = document.createElement('style');
  css.textContent = '.pd27{border-color:var(--pri,#5B47E0)}.pd27 h2{margin:0 0 4px;display:flex;gap:8px;align-items:center}' +
    '.pd27-l{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}' +
    '.pd27-i{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card)}' +
    '.pd27-ic{flex:none;width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#FFF4E0;color:#8A5300}' +
    '.pd27-ic.ok{background:#E6F6EE;color:#14935B}.pd27-ic.rec{background:#EEF3FF;color:#1C3FAA}.pd27-ic.bad{background:#FDECEF;color:#C62D46}' +
    'html.nxdark .pd27-ic{background:rgba(242,180,80,.14);color:#F4CD8A}html.nxdark .pd27-ic.ok{background:rgba(20,147,91,.18);color:#7FD8AE}html.nxdark .pd27-ic.rec{background:rgba(90,130,255,.16);color:#9DB6FF}html.nxdark .pd27-ic.bad{background:rgba(198,45,70,.18);color:#FF9DAE}' +
    '.pd27-t{flex:1;min-width:0}.pd27-t b{display:block;font-size:15px}.pd27-t span{display:block;font-size:13px;color:var(--mut);margin-top:2px}' +
    '.pd27-t span.s{font-weight:600}.pd27-t span.s.ok{color:var(--ok,#14935B)}.pd27-t span.s.rec{color:#1C3FAA}.pd27-t span.s.bad{color:var(--bad,#C62D46)}.pd27-t span.s.esp{color:#8A5300}' +
    'html.nxdark .pd27-t span.s.rec{color:#9DB6FF}html.nxdark .pd27-t span.s.esp{color:#F4CD8A}' +
    '.pd27-b{flex:none;display:flex;gap:6px}.pd27-b .btn{display:inline-flex;gap:6px;align-items:center}' +
    '@media (max-width:560px){.pd27-i{flex-wrap:wrap}.pd27-b{width:100%}.pd27-b .btn{flex:1;justify-content:center}}' +
    '.pd27-env{display:flex;gap:10px;align-items:center;border-radius:12px;padding:10px 12px;background:#EEF3FF;color:#1C3FAA;font-size:13.5px;margin:0 0 10px}html.nxdark .pd27-env{background:rgba(90,130,255,.14);color:#C9D7FF}';
  document.head.appendChild(css);

  const meus = () => { try { return G('solic').filter((s) => s.colabId === me()); } catch (e) { return []; } };
  const respostas = (pid) => meus().filter((s) => s.tipo === TP_RESP && (s.dados || {}).pedidoId === pid).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
  // pedidos em aberto + concluídos nos últimos 30 dias
  function pedidos() {
    const lim = new Date(Date.now() - 30 * 864e5).toISOString();
    return meus().filter((s) => s.tipo === TP_PED && (s.status === 'aberto' || (s.status === 'entregue' && String(s.entregueEm || s.criadoEm || '') >= lim)))
      .sort((a, b) => (a.status === 'aberto' ? 0 : 1) - (b.status === 'aberto' ? 0 : 1) || String((a.dados || {}).prazo || '').localeCompare(String((b.dados || {}).prazo || '')));
  }
  function situacao(p) {
    const d = p.dados || {}, r = respostas(p.id)[0];
    if (p.status === 'entregue' || (r && /aprov/.test(r.status))) return { k: 'ok', t: 'Aprovado pelo RH', envia: false };
    if (r && r.status === 'pendente') return { k: 'rec', t: `Recebido em ${fdx(r.criadoEm)}. O RH vai conferir.`, envia: false };
    if (r && /recus/.test(r.status)) return { k: 'bad', t: `O RH recusou${r.resposta ? ': ' + String(r.resposta).replace(/[.!\s]+$/, '') : ''}. Envie de novo.`, envia: true };
    if (d.prazo && d.prazo < hojeIso()) return { k: 'bad', t: `O prazo era ${fdx(d.prazo)}. Envie assim que puder.`, envia: true };
    return { k: 'esp', t: `Envie até ${fdx(d.prazo)}`, envia: true };
  }
  const aEnviar = () => pedidos().filter((p) => p.status === 'aberto' && situacao(p).envia);

  async function enviar(p, depois) {
    const d = p.dados || {};
    const res = await SC.abrir({ titulo: d.titulo || 'Enviar documento', maxPaginas: 4 });
    if (!res) return;
    try {
      novaSolic(TP_RESP, {
        pedidoId: p.id, docTipo: d.docTipo || 'outro', titulo: d.titulo || 'Documento', paginas: res.paginas,
        texto: d.titulo || 'Documento',
        anexo: { nome: String(d.titulo || 'documento').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80) + '.pdf', tipo: 'application/pdf', data: res.pdf }
      });
      toast('Documento enviado. O RH vai conferir e você vê aqui quando for aprovado.');
    } catch (e) {
      console.warn('[NEXUM] enviar documento', e);
      toast('Não consegui enviar agora. Confira a internet e tente de novo.', true);
    }
    if (depois) setTimeout(depois, 60);
  }

  function painel(view) {
    if (!view || view.querySelector('#pd27')) return;
    const ps = pedidos(); if (!ps.length) return;
    const sec = document.createElement('section');
    sec.className = 'panel pd27'; sec.id = 'pd27';
    const n = aEnviar().length;
    sec.innerHTML = `<h2>${svg(I.doc, 20)} Documentos que o RH pediu</h2><p class="hint" style="margin:0">${n ? `Falta${n > 1 ? 'm' : ''} ${n}. Fotografe a folha inteira, em cima de uma mesa, com boa luz: o Portal recorta e manda em PDF.` : 'Tudo enviado. Você vê aqui quando o RH aprovar.'}</p>
      <ul class="pd27-l">${ps.map((p) => {
        const s = situacao(p), d = p.dados || {};
        const ic = s.k === 'ok' ? I.ok : s.k === 'rec' ? I.rel : s.k === 'bad' ? I.alerta : I.doc;
        return `<li class="pd27-i"><span class="pd27-ic ${s.k === 'esp' ? '' : s.k}">${svg(ic, 22)}</span><span class="pd27-t"><b>${E(d.titulo || 'Documento')}</b>${d.obs ? `<span>${E(d.obs)}</span>` : ''}<span class="s ${s.k}">${E(s.t)}</span></span>
          ${s.envia ? `<span class="pd27-b"><button type="button" class="btn sm" data-pd27="${E(p.id)}">${svg(I.cam, 16)} Enviar pela câmera</button></span>` : ''}</li>`;
      }).join('')}</ul>`;
    const ref = view.querySelector(':scope > .nxa-tabs') || view.querySelector(':scope > #nxa-dp');
    if (ref) ref.after(sec); else view.prepend(sec);
    sec.querySelectorAll('[data-pd27]').forEach((b) => b.onclick = () => {
      const p = pedidos().find((x) => x.id === b.dataset.pd27);
      if (p) enviar(p, () => { try { if (P.view === 'docs') go('docs'); else { sec.remove(); painel(view); } badges(); } catch (e) { /* ok */ } });
    });
  }

  // Documentos: o quadro entra no topo
  if (typeof vDocs === 'function') {
    const vd0 = vDocs;
    vDocs = function (el, cat) {
      const r = vd0.apply(this, arguments);
      try { if (cat !== 'contrato') painel(el); } catch (e) { console.warn('[NEXUM] pd27', e); }
      return r;
    };
  }
  // Início: cada pedido em aberto vira um item de "Para fazer"
  if (typeof vInicio === 'function') {
    const vi0 = vInicio;
    vInicio = function (el) {
      const r = vi0.apply(this, arguments);
      try {
        const l = aEnviar(); if (!l.length || !el || el.querySelector('[data-pd27a]')) return r;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'alert warn'; b.dataset.pd27a = '1';
        b.innerHTML = `<span style="flex:1"><b>${l.length === 1 ? 'O RH pediu um documento:' : `O RH pediu ${l.length} documentos:`}</b> ${E(l.map((p) => (p.dados || {}).titulo || 'Documento').join(', '))}. Envie pela câmera em Documentos.</span>`;
        b.onclick = () => go('docs');
        const pf = el.querySelector('#pf36');
        if (pf) {
          b.insertAdjacentHTML('afterbegin', `<span class="pf36-i">${svg(I.doc, 18)}</span>`);
          const h = pf.querySelector('h2'); h ? h.after(b) : pf.appendChild(b);
          const nn = pf.querySelector('.pf36-n'); if (nn) nn.textContent = pf.querySelectorAll('.alert').length;
        } else {
          b.style.marginBottom = '12px';
          const hello = el.querySelector(':scope > .hello');
          hello ? hello.after(b) : el.prepend(b);
        }
      } catch (e) { console.warn('[NEXUM] pd27 inicio', e); }
      return r;
    };
  }
  // número em Documentos
  if (typeof pendencias === 'function') {
    const pe0 = pendencias;
    pendencias = function () {
      const r = pe0.apply(this, arguments);
      try { const n = aEnviar().length; if (n && r && r.badge) { r.badge.docs = (r.badge.docs || 0) + n; r.pedidosDoc = n; } } catch (e) { /* ok */ }
      return r;
    };
  }
  // Minhas solicitações: o pedido do RH não é pedido da pessoa; o envio aparece como Recebido / Aprovado
  if (typeof vSolic === 'function') {
    const vs0 = vSolic;
    vSolic = function (el) {
      const r = vs0.apply(this, arguments);
      try {
        el.querySelectorAll('li').forEach((li) => {
          const t = li.querySelector('.t > div'); if (!t) return;
          if (t.textContent === R_PED) { li.remove(); return; }
          if (t.textContent === R_RESP) { const p = li.querySelector(':scope > .pill'); if (p && /warn/.test(p.className)) p.textContent = 'Recebido'; }
        });
        const ul = el.querySelector('ul.list');
        if (ul && !ul.children.length) { const sec = ul.closest('.panel'); if (sec) sec.outerHTML = '<div class="panel empty"><b>Nenhuma solicitação ainda</b>Peça ajuste de ponto, 2ª via, declaração ou adiantamento por aqui.</div>'; }
      } catch (e) { /* ok */ }
      return r;
    };
  }
  if (typeof resumoSolic === 'function') {
    const rs0 = resumoSolic;
    resumoSolic = function (a) {
      try {
        const d = (a && a.dados) || {};
        if (a && a.tipo === TP_RESP) return `${d.titulo || 'Documento'}${d.paginas ? ` · ${d.paginas} página${d.paginas > 1 ? 's' : ''} em PDF` : ''}`;
        if (a && a.tipo === TP_PED) return `${d.titulo || 'Documento'} · prazo ${fdx(d.prazo)}`;
      } catch (e) { /* ok */ }
      return rs0.apply(this, arguments);
    };
  }

  window.nxPedidosDoc = { pedidos, situacao, aEnviar, enviar };
})();
