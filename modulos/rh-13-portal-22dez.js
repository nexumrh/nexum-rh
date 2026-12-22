/* NEXUM RH · Recibo do 13º salário no Portal do Colaborador, com assinatura (22/12/2026)
   Em Holerite > 13º salário, cada parcela ganha o botão "Portal e assinaturas":
   - lista cada funcionário com a situação do recibo no Portal (não enviado, aguardando, assinado, recusado);
   - envia para todos os que faltam ou um por um, reenvia (com motivo) e cobra quem ainda não assinou;
   - o recibo enviado mostra empregador, empregado, as verbas e a declaração de recebimento;
   - o botão "Recibos" passa a imprimir o recibo com o quadro da assinatura feita no Portal.
   O recibo vai como documento do Portal (coleção docs), o mesmo caminho dos documentos assinados hoje:
   a assinatura usa a mesma tela, foto e biometria do Portal, e a cobrança automática de 2, 5 e 7 dias já inclui estes recibos.
   Não muda nenhum cálculo do 13º (usa calc13 do sistema). Não precisa de regra nova no Firebase.
   Para voltar como era: tirar a linha <script src="modulos/rh-13-portal-22dez.js..."> do index.html. */
(function () {
  'use strict';
  if (window.__nx13Portal) return;
  window.__nx13Portal = true;
  if (typeof S === 'undefined' || typeof v13 !== 'function' || typeof calc13 !== 'function') return;

  const E = (s) => esc(s);
  const ic = (p, s) => `<svg width="${s || 16}" height="${s || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px;flex:none">${p}</svg>`;
  const I = {
    portal: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    enviar: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    olho: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    voltar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    imprimir: '<path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>',
  };
  const METODO = { facial: 'biometria facial', 'assinatura e selfie': 'assinatura e selfie', foto: 'foto no momento do aceite' };
  const fdh = (s) => { try { return new Date(s).toLocaleString('pt-BR').slice(0, 17).replace(',', ' às'); } catch (e) { return ''; } };

  const ano = () => S.ano13 || hoje().getFullYear();
  const lista = (e) => ativos().filter((c) => !['pj', 'estagio'].includes(c.tipo)).map((c) => calc13(c, e)).filter(Boolean).sort((a, b) => a.c.nome.localeCompare(b.c.nome));
  const folha13 = (e) => S.data.folhas.find((f) => f.tipo === '13' && f.ano === e) || null;
  const liquido = (r, p) => (p === 1 ? r.p1 : r.p2);
  const titulo = (p, e) => `Recibo 13º — ${p}ª parcela ${e}`;
  const ref = (p, e) => `${e}-${p}`;
  const temPortal = (c) => !!(c && c.portal && c.portal.ativo);

  // recibos deste funcionário/parcela, o mais novo primeiro (inclui os enviados pelo botão antigo, pelo título)
  function docsDe(colabId, p, e) {
    const t = titulo(p, e), r = ref(p, e);
    return (S.data.docs || []).filter((d) => d.colabId === colabId && !d.substituidoEm && (d.ref13 === r || d.titulo === t))
      .sort((a, b) => String(b.enviadoEm || '').localeCompare(String(a.enviadoEm || '')));
  }
  const atual = (colabId, p, e) => docsDe(colabId, p, e)[0] || null;
  const mudou = (d, r, p) => d && d.liquido != null && Math.abs(num(d.liquido) - liquido(r, p)) > 0.009;

  function empresa() {
    const o = S.data.config.empresa || {};
    return { nome: o.nome || (S.tenant && S.tenant.nome) || '', cnpj: o.cnpj || (S.tenant && S.tenant.cnpj) || '', cidade: o.cidade || '' };
  }

  // recibo com os mesmos valores da tela (calc13), mais empregador e declaração de recebimento
  function reciboHtml(r, p, e) {
    const em = empresa(), f = folha13(e), pg = f && f[p === 1 ? 'p1' : 'p2'], liq = liquido(r, p);
    const td = 'border:1px solid #C9D5EA;padding:6px 9px;text-align:left;vertical-align:top';
    const tn = td.replace('text-align:left', 'text-align:right');
    const th = td + ';background:#EEF3FB;color:#0B1E4A';
    const thn = tn + ';background:#EEF3FB;color:#0B1E4A';
    const linha = (d, pv, ds) => `<tr><td style="${td}">${d}</td><td style="${tn}">${pv != null ? brl(pv) : ''}</td><td style="${tn}">${ds != null ? brl(ds) : ''}</td></tr>`;
    const linhas = p === 1
      ? linha(`13º salário — 1ª parcela (${r.avos}/12)`, r.p1, null)
      : linha(`13º salário integral (${r.avos}/12)`, r.total, null) + linha('Adiantamento — 1ª parcela', null, r.p1)
        + (r.adiant ? linha('Adiantamento pago nas férias', null, r.adiant) : '')
        + linha('INSS sobre 13º', null, r.inss) + linha('IRRF sobre 13º', null, r.irrf);
    const c = r.c;
    return `<div data-r13="${E(ref(p, e))}" style="font-family:Arial,Helvetica,sans-serif;color:#1B2436;font-size:12.5px;line-height:1.55">
<h2 style="text-align:center;font-size:16px;text-transform:uppercase;letter-spacing:.05em;color:#0B1E4A;margin:0 0 14px">Recibo de 13º salário — ${p}ª parcela de ${e}</h2>
<table style="width:100%;border-collapse:collapse;font-size:12px;margin:0 0 12px">
<tr><th style="${th};width:24%">Empregador</th><td style="${td}">${E(em.nome)}${em.cnpj ? ' · CNPJ ' + E(em.cnpj) : ''}</td></tr>
<tr><th style="${th}">Empregado(a)</th><td style="${td}"><b>${E(c.nome)}</b>${c.cargo ? ' · ' + E(c.cargo) : ''} · CPF ${E(c.cpf || '—')}</td></tr>
<tr><th style="${th}">Admissão e avos</th><td style="${td}">${fd(c.admissao)} · ${r.avos}/12 avos</td></tr>
${pg ? `<tr><th style="${th}">Pagamento</th><td style="${td}">Pago em ${fd(String(pg.em).slice(0, 10))}</td></tr>` : ''}
</table>
<table style="width:100%;border-collapse:collapse;font-size:12px;margin:0 0 12px">
<tr><th style="${th}">Descrição</th><th style="${thn}">Proventos</th><th style="${thn}">Descontos</th></tr>
${linhas}
<tr><th style="${th}">Líquido a receber</th><th style="${thn}" colspan="2">${brl(liq)}</th></tr>
</table>
<p style="text-align:justify;margin:0 0 10px">Declaro que recebi de ${E(em.nome)}${em.cnpj ? ', CNPJ ' + E(em.cnpj) + ',' : ''} a importância líquida de <b>${brl(liq)}</b>, referente à ${p}ª parcela do 13º salário (gratificação natalina) de ${e}, conforme os valores discriminados acima (Lei 4.090/1962 e Lei 4.749/1965).</p>
<p style="margin:0 0 6px">${E(em.cidade || '')}${em.cidade ? ', ' : ''}${new Date().toLocaleDateString('pt-BR')}.</p>
</div>`;
  }

  // quadro curto da assinatura para a impressão em lote
  function quadroAssin(d) {
    if (!d || typeof blocoAceitePortal !== 'function') return '';
    if (d.status === 'assinado' && d.assinatura) {
      const a = d.assinatura;
      return blocoAceitePortal({ em: a.em, aceito: true, foto: a.selfie || null, metodo: a.modo === 'facial' ? 'facial' : (a.modo || 'foto'), dist: a.dist, hash: a.hash }, d.assinatura.nome || '');
    }
    if (d.status === 'recusado' && d.recusa) return blocoAceitePortal({ em: d.recusa.em, aceito: false, metodo: 'recusa', motivo: d.recusa.motivo }, '');
    return '';
  }
  const linhaPapel = '<div style="margin-top:56px;display:flex"><div style="flex:1;border-top:1px solid #1B2436;text-align:center;padding-top:5px;font-size:11.5px">Assinatura do(a) empregado(a)</div></div>';

  function situacao(r, p, e) {
    const d = atual(r.c.id, p, e);
    if (!d) return { k: temPortal(r.c) ? 'nao' : 'sem', d: null };
    return { k: d.status === 'assinado' ? 'ok' : d.status === 'recusado' ? 'rec' : 'pend', d, mudou: mudou(d, r, p) };
  }

  function contar(s, p, e) {
    const n = { ok: 0, pend: 0, rec: 0, nao: 0, sem: 0 };
    s.forEach((r) => { n[situacao(r, p, e).k]++; });
    return n;
  }

  function enviar(lst, p, e, motivo) {
    const agora = new Date().toISOString(), ids = [];
    lst.forEach((r) => {
      // pendente antigo some (o novo substitui); assinado ou recusado fica guardado como histórico, marcado como substituído
      docsDe(r.c.id, p, e).forEach((d) => {
        if (d.status === 'pendente') S.data.docs = S.data.docs.filter((x) => x.id !== d.id);
        else { d.substituidoEm = agora; d.titulo = d.titulo + ' (substituído)'; }
      });
      S.data.docs.push({
        id: uid(), colabId: r.c.id, titulo: titulo(p, e), categoria: 'documento', html: reciboHtml(r, p, e), requer: true, status: 'pendente',
        enviadoEm: agora, por: S.user.nome, ref13: ref(p, e), liquido: liquido(r, p), ...(motivo ? { motivoRepub: motivo } : {}),
      });
      ids.push(r.c.id);
    });
    if (!ids.length) return 0;
    save('docs');
    audit(`${motivo ? 'Reenviou' : 'Enviou'} o recibo da ${p}ª parcela do 13º de ${e} para assinatura de ${ids.length} funcionário(s) no portal${motivo ? ': ' + motivo : ''}`);
    try { if (typeof pushEnviar === 'function') pushEnviar({ colabs: ids }, 'Recibo do 13º para assinar', `O recibo da ${p}ª parcela do seu 13º salário está no portal para você conferir e assinar.`, typeof PUSH_PORTAL !== 'undefined' ? PUSH_PORTAL : 'nexum_portal.html', 'assinar'); } catch (x) { self.__eng && __eng(x); }
    return ids.length;
  }

  function pill(st) {
    const d = st.d;
    if (st.k === 'sem') return '<span class="pill">Sem acesso ao Portal</span>';
    if (st.k === 'nao') return '<span class="pill">Não enviado</span>';
    const extra = st.mudou ? '<div class="hint" style="color:var(--warn)">O valor mudou depois do envio. Reenvie.</div>' : '';
    if (st.k === 'ok') {
      const a = d.assinatura || {};
      return `<span class="pill ok">Assinado</span><div class="hint">${fdh(a.em)}${METODO[a.modo] ? ' · ' + METODO[a.modo] : ''}</div>${extra}`;
    }
    if (st.k === 'rec') return `<span class="pill bad">Recusado</span><div class="hint" style="max-width:240px">Motivo: ${E((d.recusa && d.recusa.motivo) || '')}</div>${extra}`;
    return `<span class="pill warn">Aguardando assinatura</span><div class="hint">Enviado em ${fdh(d.enviadoEm)}</div>${extra}`;
  }

  function abrirModal(p, volta) {
    const e = ano(), s = lista(e), ed = podeEditar(), n = contar(s, p, e);
    const faltam = s.filter((r) => situacao(r, p, e).k === 'nao');
    const pendentes = s.filter((r) => situacao(r, p, e).k === 'pend');
    const corpo = `<div class="row" style="margin-bottom:12px;gap:8px;flex-wrap:wrap;align-items:center">
  <span class="hint" style="flex:1;min-width:240px">O funcionário abre o recibo no Portal, confere os valores e assina com a mesma foto ou biometria dos outros documentos. Quem não assina recebe lembrete com 2, 5 e 7 dias.</span>
  ${ed && faltam.length ? `<button class="btn sm" id="r13-todos">${ic(I.enviar)}Enviar para ${faltam.length === s.filter((r) => temPortal(r.c)).length ? 'todos' : 'os que faltam'} (${faltam.length})</button>` : ''}
  ${ed && pendentes.length ? `<button class="btn sec sm" id="r13-cobrar">${ic(I.sino)}Cobrar quem não assinou (${new Set(pendentes.map((r) => r.c.id)).size})</button>` : ''}
</div>
<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="pill ok">${n.ok} assinado(s)</span><span class="pill warn">${n.pend} aguardando</span>${n.rec ? `<span class="pill bad">${n.rec} recusado(s)</span>` : ''}<span class="pill">${n.nao} não enviado(s)</span>${n.sem ? `<span class="pill">${n.sem} sem acesso ao Portal</span>` : ''}</div>
<div class="tbl-wrap" style="max-height:58vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th class="n">Líquido</th><th>Situação no Portal</th><th></th></tr></thead><tbody>
${s.map((r) => {
    const st = situacao(r, p, e);
    const bt = [];
    if (st.d) bt.push(`<button class="btn ghost sm" data-r13v="${E(st.d.id)}">${ic(I.olho)}Ver</button>`);
    if (ed && st.k === 'nao') bt.push(`<button class="btn ghost sm" data-r13e="${E(r.c.id)}">${ic(I.enviar)}Enviar</button>`);
    if (ed && st.d && temPortal(r.c)) bt.push(`<button class="btn ghost sm" data-r13r="${E(r.c.id)}">${ic(I.voltar)}Reenviar</button>`);
    return `<tr><td><b>${E(r.c.nome)}</b><div class="hint">${E(r.c.cargo || '')}</div></td><td class="n">${brl(liquido(r, p))}</td><td>${pill(st)}</td><td class="n" style="white-space:nowrap">${bt.join('')}</td></tr>`;
  }).join('') || '<tr><td colspan="4" class="hint">Sem funcionários com direito a 13º neste ano.</td></tr>'}
</tbody></table></div>`;
    const reabrir = () => { abrirModal(p, volta); if (volta) volta(); };
    modal(`Recibo do 13º — ${p}ª parcela de ${e} no Portal`, corpo, {
      size: 'lg',
      onClose: volta,
      onMount: (m) => {
        const bt = $('#r13-todos', m);
        if (bt) bt.onclick = () => {
          const lst = s.filter((r) => situacao(r, p, e).k === 'nao');
          confirmar(`Enviar o recibo da ${p}ª parcela para assinatura de ${lst.length} funcionário(s) no Portal?${n.sem ? ` ${n.sem} sem acesso ao Portal ficam de fora.` : ''}`, () => {
            const k = enviar(lst, p, e);
            toast(`${k} recibo(s) enviados ao Portal para assinatura.`);
            reabrir();
          }, 'Enviar');
        };
        const cb = $('#r13-cobrar', m);
        if (cb) cb.onclick = async () => {
          const pend = s.filter((r) => situacao(r, p, e).k === 'pend').map((r) => ({ c: r.c }));
          let k = 0;
          try { k = typeof r36Cobrar === 'function' ? await r36Cobrar(pend) : 0; } catch (x) { self.__eng && __eng(x); }
          toast(k ? `${k} pessoa(s) receberam o lembrete no celular.` : 'Lembrete enviado.');
        };
        $$('[data-r13e]', m).forEach((b) => b.onclick = () => {
          const r = s.find((x) => x.c.id === b.dataset.r13e);
          if (!r) return;
          enviar([r], p, e);
          toast(`Recibo enviado ao Portal de ${r.c.nome.split(' ')[0]}.`);
          reabrir();
        });
        $$('[data-r13r]', m).forEach((b) => b.onclick = async () => {
          const r = s.find((x) => x.c.id === b.dataset.r13r);
          if (!r) return;
          const mot = await nxPrompt('Motivo do reenvio (o funcionário verá):', 'Correção de valores');
          if (mot === null) return;
          enviar([r], p, e, (mot || '').trim() || 'Correção');
          toast('Recibo reenviado. O funcionário precisa assinar de novo.');
          reabrir();
        });
        $$('[data-r13v]', m).forEach((b) => b.onclick = () => {
          const d = (S.data.docs || []).find((x) => x.id === b.dataset.r13v);
          if (!d) return;
          printDoc(d.titulo, d.html + (typeof blocoAssin === 'function' && d.assinatura ? blocoAssin(d) : quadroAssin(d) || linhaPapel));
        });
      },
    });
  }

  function imprimir(p) {
    const e = ano(), s = lista(e);
    if (!s.length) return toast('Sem funcionários.', true);
    printDoc(`13º ${p}ª parcela ${e}`, s.map((r) => {
      const d = atual(r.c.id, p, e);
      const ass = d && !mudou(d, r, p) ? quadroAssin(d) : '';
      return reciboHtml(r, p, e) + (ass || linhaPapel) + '<div class="pb"></div>';
    }).join(''));
  }

  function ligar(view) {
    const e = ano(), s = lista(e);
    [1, 2].forEach((p) => {
      const rec = view.querySelector(`[data-rec="${p}"]`);
      if (!rec) return;
      const painel = rec.closest('section') || rec.parentElement;
      rec.onclick = () => imprimir(p);
      rec.innerHTML = ic(I.imprimir) + 'Recibos';
      let env = view.querySelector(`[data-env="${p}"]`);
      if (!env) {
        // perfis que só consultam também veem quem assinou
        env = document.createElement('button');
        env.className = 'btn sec sm';
        env.dataset.env = String(p);
        rec.insertAdjacentElement('afterend', env);
      }
      env.innerHTML = ic(I.portal) + 'Portal e assinaturas';
      env.onclick = () => abrirModal(p, () => { try { if (document.contains(view)) v13(view); } catch (x) { self.__eng && __eng(x); } });
      if (painel && !painel.querySelector('.r13-st')) {
        const n = contar(s, p, e), env2 = n.ok + n.pend + n.rec;
        const div = document.createElement('div');
        div.className = 'hint r13-st';
        div.style.margin = '0 0 10px';
        div.innerHTML = env2
          ? `No Portal: <b>${n.ok}</b> assinado(s) · <b>${n.pend}</b> aguardando${n.rec ? ` · <b style="color:var(--bad)">${n.rec}</b> recusado(s)` : ''}${n.nao ? ` · ${n.nao} não enviado(s)` : ''}`
          : 'Recibo ainda não enviado ao Portal.';
        const row = rec.closest('.row');
        if (row) row.insertAdjacentElement('beforebegin', div);
      }
    });
  }

  const base = v13;
  v13 = function (a) {
    const r = base.apply(this, arguments);
    try { ligar(a); } catch (x) { self.__eng && __eng(x); }
    return r;
  };
  window.NX13 = { reciboHtml, abrirModal, imprimir, situacao, lista, docsDe };
})();
