/* NEXUM · Portal do Colaborador: Declarações (22/12/2026)
   O funcionário resolve sozinho, sem passar pelo RH:
   - Declaração de vínculo e declaração de rendimentos (3 meses): saem na hora em PDF, com código de verificação
     (mesmo texto de antes). Cada uma emitida fica registrada para o RH ver (Solicitações, tipo "Declaração emitida no Portal").
   - Informe de rendimentos: se o RH já enviou o informe do ano, abre por aqui. Se não, mostra uma prévia do ano feita
     com os holerites publicados (só na tela, sem PDF, porque não é o informe oficial) e deixa pedir o informe ao RH.
   - Cópia do contrato de trabalho: abre o contrato que o RH enviou; se não houver, pede a cópia ao RH.
   Não mexe em ponto, biometria, assinatura nem em regras do Firebase (o pedido usa a coleção solic de sempre).
   Para voltar como era: tirar a linha <script src="modulos/portal-declaracoes-22dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__dcl22) return;
  if (typeof vDeclar !== 'function' || typeof declaracaoHtml !== 'function' || typeof novaSolic !== 'function') return;
  window.__dcl22 = 1;

  const TIPO = 'decl_emitida';
  const ROTULO = 'Declaração emitida no Portal';
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC && !TIPOS_SOLIC[TIPO]) TIPOS_SOLIC[TIPO] = ROTULO; } catch (e) { /* ok */ }

  const NOMES = { vinculo: 'Declaração de vínculo empregatício', renda: 'Declaração de rendimentos (últimos 3 meses)' };
  const svg = (p, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICO = {
    vinculo: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
    renda: '<path d="M4 19V5M4 19h16"/><path d="M8 15l3-4 3 2 5-6"/>',
    informe: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h3"/><path d="M15.5 16.5l1.5 1.5 2.5-3"/>',
    contrato: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M8 17c1.5-2 2.5-2 3.5 0s2 2 3.5 0"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };

  if (!document.getElementById('dcl22-css')) {
    const st = document.createElement('style');
    st.id = 'dcl22-css';
    st.textContent =
      '.dcl22-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}' +
      '.dcl22-i{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card)}' +
      '.dcl22-ic{flex:none;width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#EEF3FF;color:#1C3FAA}' +
      'html.nxdark .dcl22-ic{background:rgba(90,130,255,.16);color:#9DB6FF}' +
      '.dcl22-t{flex:1;min-width:0}.dcl22-t b{display:block;font-size:15px}.dcl22-t span{display:block;font-size:13px;color:var(--mut);margin-top:2px}' +
      '.dcl22-t span.dcl22-ok{color:var(--ok,#14935B);font-weight:600}.dcl22-t span.dcl22-esp{color:#8A5300;font-weight:600}' +
      '.dcl22-b{flex:none;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}' +
      '@media (max-width:560px){.dcl22-i{flex-wrap:wrap}.dcl22-b{width:100%;justify-content:stretch}.dcl22-b .btn{flex:1}}' +
      '.dcl22-h{list-style:none;margin:0;padding:0}.dcl22-h li{display:flex;gap:10px;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line);font-size:14px}' +
      '.dcl22-h li:last-child{border-bottom:0}.dcl22-h small{color:var(--mut);display:block}.dcl22-h code{font-size:12.5px;white-space:nowrap}' +
      '.dcl22-tb{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0 10px}.dcl22-tb td{padding:7px 4px;border-bottom:1px solid var(--line)}' +
      '.dcl22-tb td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.dcl22-tb tr.dcl22-s td{color:var(--mut);font-size:13px}' +
      '.dcl22-av{border:1px solid #F2D49B;background:#FFF8EA;color:#6B4400;border-radius:12px;padding:10px 12px;font-size:13.5px;margin:8px 0}' +
      'html.nxdark .dcl22-av{background:rgba(242,180,80,.12);color:#F4CD8A;border-color:rgba(242,180,80,.35)}';
    document.head.appendChild(st);
  }

  const meus = (col) => { try { return G(col).filter((x) => x.colabId === me()); } catch (e) { return []; } };
  const temHolerite = () => meus('holerites').length > 0;
  const docsInforme = () => meus('docs').filter((d) => /informe de rendimentos/i.test(d.titulo || '')).sort((a, b) => String(b.enviadoEm || '').localeCompare(String(a.enviadoEm || '')));
  const docsContrato = () => meus('docs').filter((d) => d.categoria === 'contrato' && /contrato/i.test(d.titulo || '') && !/aditivo|rescis|distrato/i.test(d.titulo || ''))
    .sort((a, b) => String(b.enviadoEm || '').localeCompare(String(a.enviadoEm || '')));
  const pedidoAberto = (doc) => meus('solic').find((s) => s.tipo === 'segunda_via' && s.status === 'pendente' && (s.dados || {}).doc === doc);
  const emitidas = () => meus('solic').filter((s) => s.tipo === TIPO).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));

  function registrar(modelo, cod, fin, salario) {
    try {
      novaSolic(TIPO, {
        modelo, codigo: cod, finalidade: fin || '', salario: !!salario,
        assunto: NOMES[modelo] || 'Declaração',
        texto: `Código ${cod}${fin ? ' · ' + fin : ''}`,
        emitidaEm: new Date().toISOString()
      });
    } catch (e) { console.warn('[NEXUM] registrar declaração', e); }
  }

  function abrirDoc(d) {
    modal(d.titulo, `<div class="doc-prev">${d.html || ''}${typeof blocoAssin === 'function' ? blocoAssin(d) : ''}</div>`, {
      size: 'lg',
      foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="dcl22-pdf">Baixar PDF</button>',
      onMount: (m) => { const b = $('#dcl22-pdf', m); if (b) b.onclick = () => printDoc(d.titulo, (d.html || '') + (typeof blocoAssin === 'function' ? blocoAssin(d) : '')); }
    });
  }

  function pedirAoRH(doc, detalhe, view) {
    if (pedidoAberto(doc)) return toast('Você já pediu. O RH envia por aqui, em Documentos.');
    confirmar(`Pedir ao RH: <b>${esc(doc)}</b>${detalhe ? ` (${esc(detalhe)})` : ''}? O documento chega por aqui, em Documentos, e você recebe aviso.`, () => {
      try {
        novaSolic('segunda_via', { doc, detalhe: detalhe || '' });
        toast('Pedido enviado ao RH.');
      } catch (e) { toast('Não foi possível enviar o pedido agora. Tente de novo.', true); }
      setTimeout(() => { try { vDeclar(view); } catch (e) { /* ok */ } }, 50);
    }, 'Pedir');
  }

  // ---------- Declarações na hora ----------
  function gerar(modelo, view) {
    if (modelo === 'renda' && !temHolerite()) return toast('Ainda não há holerite publicado para gerar a declaração de rendimentos.', true);
    modal(NOMES[modelo], `<div class="fld"><label for="dcl22-fin">Para que você precisa? (opcional)</label><input class="inp" id="dcl22-fin" maxlength="80" placeholder="Ex.: financiamento, aluguel, matrícula"></div>
      ${modelo === 'vinculo' ? '<label class="row hint" style="gap:8px;margin-top:6px"><input type="checkbox" id="dcl22-sal" checked> Mostrar o salário</label>' : ''}
      <p class="hint" style="margin:10px 0 0">Sai na hora, em PDF, com código de verificação. O RH fica sabendo que você emitiu.</p>`, {
      size: 'sm',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="dcl22-g">Gerar declaração</button>',
      onMount: (m) => {
        $('#dcl22-g', m).onclick = async () => {
          const fin = ($('#dcl22-fin', m).value || '').trim().slice(0, 80);
          const sal = modelo === 'vinculo' ? $('#dcl22-sal', m).checked : true;
          let o;
          try { o = await declaracaoHtml(modelo, sal); } catch (e) { return toast('Não foi possível gerar agora. Tente de novo.', true); }
          registrar(modelo, o.cod, fin, sal);
          modal('Declaração', `<div class="doc-prev">${o.html}</div>`, {
            foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="dcl22-pr">Baixar PDF</button>',
            onMount: (m2) => { $('#dcl22-pr', m2).onclick = () => printDoc('Declaração', o.html); },
            onClose: () => { try { if (P.view === 'declar') vDeclar(view); } catch (e) { /* ok */ } }
          });
        };
      }
    });
  }

  // ---------- Informe de rendimentos: prévia com os holerites ----------
  function previaAno(ano) {
    const hs = meus('holerites').filter((h) => String(h.comp || '').slice(0, 4) === String(ano) && /^\d{4}-\d{2}$/.test(h.comp || ''))
      .sort((a, b) => a.comp.localeCompare(b.comp));
    const t = { trib: 0, inss: 0, pensao: 0, irrf: 0, salFam: 0, meses: [] };
    hs.forEach((h) => {
      try {
        const f = folhaItem(h.item || {});
        t.trib = r2(t.trib + f.base); t.inss = r2(t.inss + f.inss); t.pensao = r2(t.pensao + f.pensao);
        t.irrf = r2(t.irrf + f.irrf); t.salFam = r2(t.salFam + f.salFam); t.meses.push(h.comp);
      } catch (e) { /* holerite sem dados */ }
    });
    // meses que deveriam ter holerite: da admissão (ou janeiro) até dezembro, ou até o mês passado no ano corrente
    const adm = P.c && P.c.admissao ? String(P.c.admissao).slice(0, 7) : '';
    const agora = new Date();
    const fim = +ano < agora.getFullYear() ? 12 : agora.getMonth(); // no ano corrente, até o mês passado
    const falta = [];
    for (let m = 1; m <= fim; m++) {
      const c = `${ano}-${String(m).padStart(2, '0')}`;
      if (adm && c < adm) continue;
      if (!t.meses.includes(c)) falta.push(c);
    }
    t.falta = falta;
    return t;
  }

  function verPrevia(view) {
    const anos = [...new Set(meus('holerites').map((h) => String(h.comp || '').slice(0, 4)).filter((a) => /^\d{4}$/.test(a)))].sort().reverse();
    if (!anos.length) return toast('Ainda não há holerite publicado para montar a prévia.', true);
    const corpo = (ano) => {
      const t = previaAno(ano);
      const mesCurto = (c) => { try { return mesNome(c).replace(/ de \d{4}$/, ''); } catch (e) { return c; } };
      return `<table class="dcl22-tb">
        <tr><td>Rendimentos tributáveis<small class="hint" style="display:block">salários, horas extras e adicionais, já sem faltas e atrasos</small></td><td class="n"><b>${brl(t.trib)}</b></td></tr>
        <tr><td>Contribuição ao INSS</td><td class="n">${brl(t.inss)}</td></tr>
        ${t.pensao ? `<tr><td>Pensão alimentícia descontada</td><td class="n">${brl(t.pensao)}</td></tr>` : ''}
        <tr><td>Imposto de renda retido</td><td class="n">${brl(t.irrf)}</td></tr>
        ${t.salFam ? `<tr><td>Salário-família (isento)</td><td class="n">${brl(t.salFam)}</td></tr>` : ''}
        <tr class="dcl22-s"><td colspan="2">Holerites somados: ${t.meses.length ? t.meses.map(mesCurto).join(', ') : 'nenhum'}</td></tr>
      </table>
      ${t.falta.length ? `<div class="dcl22-av">Faltam holerites de ${t.falta.map(mesCurto).join(', ')} no Portal, então o total acima está incompleto.</div>` : ''}
      <p class="hint" style="margin:6px 0 0">Esta prévia não vale como informe de rendimentos. O 13º salário, as férias pagas fora da folha e a rescisão não entram nela. Para o Imposto de Renda, use o informe oficial, que a empresa entrega até o último dia útil de fevereiro.</p>`;
    };
    modal('Prévia do informe de rendimentos', `<div class="fld"><label for="dcl22-ano">Ano</label><select class="inp" id="dcl22-ano">${opts(anos.map((a) => [a, a]), anos[0])}</select></div><div id="dcl22-pv">${corpo(anos[0])}</div>`, {
      foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="dcl22-pi">Pedir o informe oficial ao RH</button>',
      onMount: (m) => {
        $('#dcl22-ano', m).onchange = (e) => { $('#dcl22-pv', m).innerHTML = corpo(e.target.value); };
        $('#dcl22-pi', m).onclick = () => { const ano = $('#dcl22-ano', m).value; closeModal(true); pedirAoRH('Informe de rendimentos', 'Ano-calendário ' + ano, view); };
      }
    });
  }

  // ---------- Tela ----------
  const vDeclar0 = vDeclar;
  vDeclar = function (view) {
    try {
      const inf = docsInforme()[0];
      const ctr = docsContrato()[0];
      const pInf = pedidoAberto('Informe de rendimentos');
      const pCtr = pedidoAberto('Contrato de trabalho');
      const anoInf = new Date().getMonth() < 2 ? new Date().getFullYear() - 1 : new Date().getFullYear();
      const item = (k, t, sub, botoes, cls) => `<li class="dcl22-i"><div class="dcl22-ic">${svg(ICO[k])}</div><div class="dcl22-t"><b>${t}</b><span class="${cls || ''}">${sub}</span></div><div class="dcl22-b">${botoes}</div></li>`;
      const espera = (s) => `${svg(ICO.relogio, 14)} Pedido enviado em ${fdt(s.criadoEm)}. O RH envia por aqui, em Documentos.`;
      const lista = [
        item('vinculo', 'Declaração de vínculo', 'Para financiamento, aluguel, crediário ou matrícula. Sai na hora.', '<button class="btn sm" data-dcl="vinculo">Gerar</button>'),
        item('renda', 'Declaração de rendimentos', temHolerite() ? 'Com os últimos 3 holerites e a média. Sai na hora.' : 'Fica disponível quando o RH publicar o primeiro holerite.',
          `<button class="btn sm" data-dcl="renda"${temHolerite() ? '' : ' disabled'}>Gerar</button>`),
        item('informe', 'Informe de rendimentos', inf ? `${svg(ICO.ok, 14)} O RH enviou: ${esc(inf.titulo)}` : pInf ? espera(pInf) : 'Para o Imposto de Renda. Veja a prévia do ano ou peça o informe oficial.',
          (inf ? '<button class="btn sm" data-dcl="inf-abrir">Abrir</button>' : '') +
          (temHolerite() ? `<button class="btn sm ${inf ? 'sec' : 'sec'}" data-dcl="inf-previa">Prévia</button>` : '') +
          (!inf && !pInf ? '<button class="btn sm" data-dcl="inf-pedir">Pedir ao RH</button>' : ''),
          inf ? 'dcl22-ok' : pInf ? 'dcl22-esp' : ''),
        item('contrato', 'Cópia do contrato de trabalho', ctr ? `${svg(ICO.ok, 14)} ${esc(ctr.titulo)}${ctr.assinatura ? ' · assinado em ' + fdt(ctr.assinatura.em) : ''}` : pCtr ? espera(pCtr) : 'O RH ainda não enviou o contrato pelo Portal.',
          ctr ? '<button class="btn sm" data-dcl="ctr-abrir">Abrir</button>' : !pCtr ? '<button class="btn sm" data-dcl="ctr-pedir">Pedir ao RH</button>' : '',
          ctr ? 'dcl22-ok' : pCtr ? 'dcl22-esp' : '')
      ].join('');
      const em = emitidas().slice(0, 8);
      view.innerHTML = `<section class="panel"><h2 style="margin:0 0 4px">Declarações e documentos</h2><p class="hint" style="margin:0 0 14px">Tire as declarações na hora, em PDF, sem esperar o RH.</p><ul class="dcl22-l">${lista}</ul></section>` +
        (em.length ? `<section class="panel"><h2 style="margin:0 0 6px;font-size:16px">Emitidas por você</h2><p class="hint" style="margin:0 0 6px">O código confirma que a declaração é verdadeira: quem receber pode conferir com o RH.</p><ul class="dcl22-h">${em.map((s) => { const d = s.dados || {}; return `<li><div>${esc(NOMES[d.modelo] || 'Declaração')}<small>${fdt(s.criadoEm)}${d.finalidade ? ' · ' + esc(d.finalidade) : ''}</small></div><code>${esc(d.codigo || '')}</code></li>`; }).join('')}</ul></section>` : '');
      $$('[data-dcl]', view).forEach((b) => b.onclick = () => {
        const k = b.dataset.dcl;
        if (k === 'vinculo' || k === 'renda') return gerar(k, view);
        if (k === 'inf-abrir') return inf && abrirDoc(inf);
        if (k === 'inf-previa') return verPrevia(view);
        if (k === 'inf-pedir') return pedirAoRH('Informe de rendimentos', 'Ano-calendário ' + anoInf, view);
        if (k === 'ctr-abrir') return ctr && abrirDoc(ctr);
        if (k === 'ctr-pedir') return pedirAoRH('Contrato de trabalho', 'Cópia pelo Portal', view);
      });
    } catch (e) {
      console.warn('[NEXUM] declarações', e);
      return vDeclar0.apply(this, arguments);
    }
  };

  // A tela existia, mas não estava no menu: entra em Documentos, depois de Contratos
  try {
    const poe = (l) => {
      if (!l || !Array.isArray(l)) return;
      const x = l.find((y) => y[0] === 'declar');
      if (x) { x[1] = 'Declarações'; return; }
      const i = l.findIndex((y) => y[0] === 'contratos');
      l.splice(i >= 0 ? i + 1 : l.length, 0, ['declar', 'Declarações']);
    };
    poe(typeof PNAV_TODOS !== 'undefined' ? PNAV_TODOS : null);
    if (typeof PNAV !== 'undefined' && (typeof PNAV_TODOS === 'undefined' || PNAV !== PNAV_TODOS)) poe(PNAV);
    if (typeof PGRUPOS !== 'undefined') { const g = PGRUPOS.find((y) => y[0] === 'Documentos'); if (g && !g[1].includes('declar')) g[1].splice(Math.max(0, g[1].indexOf('contratos') + 1), 0, 'declar'); }
  } catch (e) { /* ok */ }

  // Minhas solicitações: a declaração emitida aparece como Emitida, não Em análise
  if (typeof vSolic === 'function') {
    const vSolic0 = vSolic;
    vSolic = function (el) {
      const r = vSolic0.apply(this, arguments);
      try {
        $$('li', el).forEach((li) => {
          const t = li.querySelector('.t > div');
          if (t && t.textContent === ROTULO) { const p = li.querySelector(':scope > .pill'); if (p) { p.className = 'pill ok'; p.textContent = 'Emitida'; } }
        });
      } catch (e) { /* ok */ }
      return r;
    };
  }
})();
