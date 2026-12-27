/* NEXUM · Portal do Colaborador: Saúde e segurança (27/12/2026)
   Tela nova "Saúde e segurança" (fica em Outros no menu) para o funcionário ver o que é dele:
   - Exames (ASO): próximo exame periódico, último resultado e a guia de exame enviada pelo RH.
   - EPIs que estão com ele: CA, entrega, troca prevista e a ficha de entrega para assinar.
     O botão Assinar abre o mesmo documento da tela Documentos, com a assinatura de sempre (foto).
     O botão "Pedir troca" manda um pedido ao RH (Solicitações, tipo Troca de EPI).
   - Treinamentos de NR feitos, validade e o certificado para assinar.
   - No Início aparece um quadro quando há ficha de EPI ou certificado para assinar ou algo vencendo em 30 dias.
   Só lê o cadastro do próprio funcionário e os documentos dele. Não mexe em ponto, biometria, assinatura
   nem em regras do Firebase (o pedido de troca usa a coleção solic de sempre).
   Para voltar como era: tirar a linha <script src="modulos/portal-sst-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__psst27) return;
  if (typeof go !== 'function' || typeof PNAV === 'undefined' || typeof P === 'undefined' || typeof G !== 'function') return;
  window.__psst27 = 1;

  const E = (s) => esc(s);
  const ID = 'sst', NOME = 'Saúde e segurança';
  const PATH = '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="M12 9v6M9 12h6"/>';
  try { if (typeof ICO === 'object' && ICO && !ICO[ID]) ICO[ID] = PATH; } catch (e) { /* ok */ }
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC && !TIPOS_SOLIC.epi_troca) TIPOS_SOLIC.epi_troca = 'Troca de EPI'; } catch (e) { /* ok */ }
  // entra no menu (PNAV_TODOS é a lista de onde o menu é refeito no login; no plano só ponto ela fica de fora)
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
    aso: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
    epi: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    trein: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'
  };

  if (!document.getElementById('psst27-css')) {
    const st = document.createElement('style');
    st.id = 'psst27-css';
    st.textContent =
      '.ps27-h{display:flex;align-items:center;gap:10px;margin:0 0 10px}.ps27-h h2{margin:0;font-size:17px}' +
      '.ps27-h .ic{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:#EEF3FF;color:#1C3FAA;flex:none}' +
      'html.nxdark .ps27-h .ic{background:rgba(90,130,255,.16);color:#9DB6FF}' +
      '.ps27-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
      '.ps27-i{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card)}' +
      '.ps27-t{flex:1;min-width:0}.ps27-t>b{display:block;font-size:15px}.ps27-t>span{display:block;font-size:13px;color:var(--mut);margin-top:2px}.ps27-t>span .pill{margin-top:4px}' +
      '.ps27-b{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}' +
      '@media (max-width:560px){.ps27-i{flex-wrap:wrap}.ps27-b{width:100%}.ps27-b .btn{flex:1}}' +
      '.ps27-big{font-size:22px;font-weight:700;margin:2px 0}' +
      '.ps27-av{border:1px solid #F2D49B;background:#FFF8EA;color:#6B4400;border-radius:12px;padding:10px 12px;font-size:13.5px;margin:0 0 12px}' +
      'html.nxdark .ps27-av{background:rgba(242,180,80,.12);color:#F4CD8A;border-color:rgba(242,180,80,.35)}';
    document.head.appendChild(st);
  }

  // ---------- contas (as mesmas do RH) ----------
  const cfg = () => P.cfg || {};
  const c0 = () => P.c || {};
  const TIPOS = { admissional: 'Admissional', periodico: 'Periódico', retorno: 'Retorno ao trabalho', mudanca: 'Mudança de risco', demissional: 'Demissional' };
  const inapto = (a) => a && (a.apto === false || a.resultado === 'inapto');
  const dd = (d) => diffD(hoje(), pd(d));
  const quando = (d) => { const n = dd(d); return n < 0 ? `venceu há ${-n} dia${n === -1 ? '' : 's'}` : n === 0 ? 'vence hoje' : `vence em ${n} dia${n === 1 ? '' : 's'}`; };
  const pill = (cl, t) => `<span class="pill ${cl}">${E(t)}</span>`;
  const lista = (c) => (c.asos || []).filter((a) => a && a.data).slice().sort((a, b) => b.data.localeCompare(a.data));
  function mesesDe(c) { const s = c.sst || {}, ex = +cfg().asoMeses || 12; return +s.asoMeses || (s.exposto ? ex : (+cfg().asoMesesDemais || ex)); }
  function proximoASO(c) {
    const u = lista(c).find((a) => a.tipo !== 'demissional'), base = u ? u.data : c.asoData || '';
    if (u && u.proximo) return { data: u.proximo, base, ult: u };
    if (base) return { data: iso(addM(pd(base), mesesDe(c))), base, ult: u };
    return { data: '', base: '', ult: null };
  }
  const meusDocs = () => { try { return G('docs').filter((d) => d.colabId === me()); } catch (e) { return []; } };
  const docPorId = (id) => meusDocs().find((d) => d.id === id) || null;
  const trocaDe = (e) => e.troca || e.validade || '';
  function docEpi(e) { if (e.docId) return docPorId(e.docId); return meusDocs().find((d) => /^Entrega de EPI/.test(d.titulo || '') && String(d.titulo).includes(e.item)) || null; }
  const pedidoTroca = (e) => { try { return G('solic').find((s) => s.colabId === me() && (s.dados || {}).epiId === e.id && ((s.tipo === 'epi_troca' && s.status === 'pendente') || (s.tipo === 'unif_epi' && s.status !== 'recusada' && !(s.ue27 && /^(entregue|recusado)$/.test(s.ue27.etapa))))); } catch (x) { return null; } };
  function stTreino(r) { if (!r.validade) return 'ok'; const n = dd(r.validade); return n < 0 ? 'vencido' : n <= 30 ? 'vence' : 'ok'; }
  function ultimosTreinos(c) {
    const m = {};
    (c.treinosNR || []).filter((r) => r && r.data).forEach((r) => { const k = r.tid || r.nome; if (!m[k] || r.data > m[k].data) m[k] = r; });
    return Object.values(m).sort((a, b) => String(a.nr || '').localeCompare(String(b.nr || ''), 'pt-BR', { numeric: true }));
  }
  function pendencias() {
    const c = c0(), out = [];
    const p = proximoASO(c);
    if (p.data && dd(p.data) <= 30) out.push(`Exame periódico ${quando(p.data)}`);
    (c.epis || []).filter((e) => !e.devolvido).forEach((e) => { const d = docEpi(e); if (d && d.status === 'pendente') out.push(`Ficha do EPI "${e.item}" para assinar`); const t = trocaDe(e); if (t && dd(t) <= 7) out.push(`Troca do EPI "${e.item}" ${dd(t) < 0 ? 'atrasada' : 'chegando'}`); });
    ultimosTreinos(c).forEach((r) => { const d = r.docId && docPorId(r.docId); if (d && d.status === 'pendente') out.push(`Certificado de ${r.nr || 'treinamento'} para assinar`); else if (stTreino(r) !== 'ok') out.push(`Treinamento ${r.nr || r.nome} ${quando(r.validade)}`); });
    return [...new Set(out)];
  }

  // abre o documento na tela Documentos, onde a assinatura de sempre acontece
  function abrirDoc(id) {
    const d = docPorId(id);
    if (!d) return toast('Documento não encontrado. Procure em Documentos.', !0);
    go(d.categoria === 'contrato' ? 'contratos' : 'docs');
    let n = 0;
    const tenta = () => { const el = document.querySelector(`#view [data-d="${CSS.escape(id)}"]`); if (el) el.click(); else if (++n < 12) setTimeout(tenta, 120); };
    setTimeout(tenta, 60);
  }

  // ---------- tela ----------
  function vSSTP(a) {
    const c = c0(), ls = lista(c), p = proximoASO(c), u = ls[0];
    const guias = meusDocs().filter((d) => d.categoria === 'exame').sort((x, y) => String(y.enviadoEm || '').localeCompare(String(x.enviadoEm || ''))).slice(0, 2);
    const epis = (c.epis || []).filter((e) => !e.devolvido);
    const trs = ultimosTreinos(c);
    const pend = pendencias();
    a.innerHTML = `${pend.length ? `<div class="ps27-av"><b>Para você ver:</b> ${pend.map(E).join(' · ')}</div>` : ''}
    <section class="panel"><div class="ps27-h"><span class="ic">${svg(IC.aso)}</span><h2>Exame ocupacional (ASO)</h2></div>
      ${p.data ? `<div class="hint">Próximo exame periódico</div><div class="ps27-big">${fd(p.data)}</div>${dd(p.data) <= 30 ? pill(dd(p.data) < 0 ? 'bad' : 'warn', quando(p.data)) : pill('ok', 'Em dia')}` : '<p class="hint" style="margin:0">O RH ainda não registrou o seu exame. Quando houver, a data do próximo aparece aqui.</p>'}
      ${u ? `<p class="hint" style="margin:10px 0 0">Último exame: ${E(TIPOS[u.tipo] || 'Exame')} em ${fd(u.data)} · ${inapto(u) ? 'inapto' : 'apto'}${u.clinica ? ' · ' + E(u.clinica) : ''}</p>` : ''}
      ${guias.length ? `<ul class="ps27-l" style="margin-top:10px">${guias.map((d) => `<li class="ps27-i"><div class="ps27-t"><b>${E(d.titulo)}</b><span>Enviada em ${fd(String(d.enviadoEm || '').slice(0, 10))}${d.exame && d.exame.ate ? ` · compareça até ${fd(d.exame.ate)}` : ''}</span></div><div class="ps27-b"><button class="btn sec sm" data-doc="${E(d.id)}">Ver guia</button></div></li>`).join('')}</ul>` : ''}
      <p class="hint" style="margin:10px 0 0">O exame é pago pela empresa. Depois de fazer, envie a foto do ASO pela guia, em Documentos.</p></section>
    <section class="panel"><div class="ps27-h"><span class="ic">${svg(IC.epi)}</span><h2>${epis.some((e) => e.uni) ? 'Uniforme e EPIs com você' : 'EPIs com você'}</h2></div>
      ${epis.length ? `<ul class="ps27-l">${epis.map((e) => {
        const d = docEpi(e), t = trocaDe(e), pt = pedidoTroca(e);
        const ass = d ? (d.status === 'assinado' ? pill('ok', 'Ficha assinada') : d.status === 'recusado' ? pill('bad', 'Ficha recusada') : pill('warn', 'Ficha para assinar')) : '';
        return `<li class="ps27-i"><div class="ps27-t"><b>${E(e.item)}${e.tam ? ` · ${E(e.tam)}` : ''}${+e.qtd > 1 ? ` (${+e.qtd})` : ''}</b><span>${e.uni ? 'Uniforme' : `CA ${E(e.ca || '—')}`} · entregue em ${fd(e.entrega)}${t ? ` · troca ${dd(t) < 0 ? 'prevista desde' : 'prevista em'} ${fd(t)}` : ''}</span><span>${ass} ${pt ? pill('mut', 'Troca pedida') : ''}</span></div><div class="ps27-b">${d && d.status === 'pendente' ? `<button class="btn sm" data-doc="${E(d.id)}">Assinar</button>` : d ? `<button class="btn ghost sm" data-doc="${E(d.id)}">Ver ficha</button>` : ''}${pt ? '' : `<button class="btn sec sm" data-tr="${E(e.id)}">Pedir troca</button>`}</div></li>`;
      }).join('')}</ul>
      <p class="hint" style="margin:10px 0 0">Pela NR-6, use o EPI só para o trabalho, guarde e conserve, e avise o RH se ele estragar ou sumir. O EPI é gratuito.</p>` : '<p class="hint" style="margin:0">Nenhum EPI registrado com você.</p>'}</section>
    <section class="panel"><div class="ps27-h"><span class="ic">${svg(IC.trein)}</span><h2>Treinamentos de segurança</h2></div>
      ${trs.length ? `<ul class="ps27-l">${trs.map((r) => {
        const d = r.docId && docPorId(r.docId), st = stTreino(r);
        return `<li class="ps27-i"><div class="ps27-t"><b>${E(r.nr || '')} · ${E(r.nome || 'Treinamento')}</b><span>Feito em ${fd(r.data)}${r.carga ? ` · ${E(String(r.carga))}h` : ''}${r.validade ? ` · válido até ${fd(r.validade)}` : ''}</span><span>${r.validade ? (st === 'ok' ? pill('ok', 'Em dia') : pill(st === 'vencido' ? 'bad' : 'warn', quando(r.validade))) : ''} ${d ? (d.status === 'assinado' ? pill('ok', 'Certificado assinado') : d.status === 'pendente' ? pill('warn', 'Certificado para assinar') : '') : ''}</span></div><div class="ps27-b">${d ? `<button class="btn ${d.status === 'pendente' ? '' : 'ghost'} sm" data-doc="${E(d.id)}">${d.status === 'pendente' ? 'Assinar' : 'Ver certificado'}</button>` : ''}</div></li>`;
      }).join('')}</ul>` : '<p class="hint" style="margin:0">Nenhum treinamento registrado ainda.</p>'}</section>`;
    $$('[data-doc]', a).forEach((b) => (b.onclick = () => abrirDoc(b.dataset.doc)));
    $$('[data-tr]', a).forEach((b) => (b.onclick = () => pedirTroca((c0().epis || []).find((e) => e.id === b.dataset.tr))));
  }
  function pedirTroca(e) {
    if (e && window.nxPortalUE27) return nxPortalUE27.pedir({ troca: e }); // pedido completo de uniforme e EPI (portal-uniforme-epi-27dez.js)
    if (!e || typeof novaSolic !== 'function') return;
    modal('Pedir troca de EPI', `<p style="margin-top:0"><b>${E(e.item)}</b> (CA ${E(e.ca || '—')}), entregue em ${fd(e.entrega)}.</p><div class="fld"><label for="pt-m">Motivo</label><select class="inp" id="pt-m"><option>Desgaste ou fim da vida útil</option><option>Danificado</option><option>Tamanho errado</option><option>Perdido</option><option>Outro</option></select></div><div class="fld" style="margin-top:10px"><label for="pt-o">Detalhes (opcional)</label><input class="inp" id="pt-o" maxlength="200"></div>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pt-ok">Enviar pedido</button>',
      onMount: (m) => ($('#pt-ok', m).onclick = () => {
        const mot = $('#pt-m', m).value, ob = $('#pt-o', m).value.trim();
        novaSolic('epi_troca', { epiId: e.id, item: e.item, ca: e.ca || '', assunto: `Troca de EPI: ${e.item}`, texto: `${mot}${ob ? ' · ' + ob : ''}` });
        closeModal(); toast('Pedido enviado ao RH.'); go(ID);
      })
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
    try { vSSTP(o); } catch (e) { console.error('[NEXUM SST]', e); o.innerHTML = '<div class="panel empty"><b>Não foi possível abrir</b>Tente de novo em instantes.</div>'; }
    try { if (typeof avisoDeslig === 'function') avisoDeslig(o); } catch (e) { /* ok */ }
    const ct = $('.content'); if (ct) ct.scrollTop = 0;
    try { badges(); } catch (e) { /* ok */ }
  };

  // número de pendências no item do menu
  if (typeof badges === 'function') {
    const b0 = badges;
    badges = function () {
      const r = b0.apply(this, arguments);
      try { const n = P.c ? pendencias().length : 0; document.querySelectorAll(`[data-bdg="${ID}"]`).forEach((e) => (e.textContent = n || '')); } catch (e) { /* sem dados ainda */ }
      return r;
    };
  }

  // quadro no Início
  if (typeof vInicio === 'function') {
    const i0 = vInicio;
    vInicio = function (a) {
      const r = i0.apply(this, arguments);
      try {
        const pend = P.c && P.c.status !== 'admissao' ? pendencias() : [];
        if (pend.length && a && !a.querySelector('#ps27-ini')) {
          a.insertAdjacentHTML('afterbegin', `<section class="panel" id="ps27-ini" style="padding:12px 14px"><div class="ps27-h" style="margin:0"><span class="ic">${svg(PATH)}</span><div style="flex:1"><b>Saúde e segurança</b><div class="hint">${pend.slice(0, 3).map(E).join(' · ')}${pend.length > 3 ? ` e mais ${pend.length - 3}` : ''}</div></div><button class="btn sm" id="ps27-ver">Ver</button></div></section>`);
          const b = a.querySelector('#ps27-ver'); if (b) b.onclick = () => go(ID);
        }
      } catch (e) { /* ok */ }
      return r;
    };
  }
  window.nxPortalSST27 = { pendencias, proximoASO, abrirDoc };
})();
