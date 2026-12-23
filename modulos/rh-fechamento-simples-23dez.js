/* NEXUM RH - Fechamento do mês mais simples (23/12/2026)
   - O botão "Concluir o fechamento" não trava mais: com pendências, o RH vê a lista do que falta e
     pode concluir mesmo assim. Fica registrado quem concluiu, quando e com quais pendências.
   - A janela mostra primeiro só o que falta, cada um com o botão que resolve; o que já foi feito
     fica recolhido numa linha ("8 etapas feitas").
   - Etapa "Publicar os holerites no portal": diz quem ficou sem holerite e o botão publica só os que faltam.
   - Mês concluído mostra quem fechou e permite reabrir.
   Usa as mesmas etapas de antes (passosFechamento, com FGTS Digital e DCTFWeb do rh-fechamento.js).
   Grava em meta/config (fechamentos), como antes: sem regra nova no Firestore e sem servidor.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof passosFechamento !== 'function' || typeof fechamentoGuiado !== 'function') return;

  const svg = (p, w) => `<svg viewBox="0 0 24 24" width="${w || 16}" height="${w || 16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const IC = {
    ok: '<path d="M20 6 9 17l-5-5"/>',
    alerta: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    trava: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
  };

  const st = document.createElement('style');
  st.id = 'fs23-css';
  st.textContent = `
.fs23-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.fs23-top .sp{flex:1}
.fs23-st{display:flex;gap:12px;align-items:center;border-radius:14px;padding:14px 16px;margin:0 0 16px}
.fs23-st i{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.7)}
.fs23-st b{display:block;font-size:16px}
.fs23-st span{font-size:13.5px}
.fs23-st.ok{background:var(--ok-s,#E3F6EE);color:var(--ok,#0F8A5F)}
.fs23-st.warn{background:var(--warn-s,#FFF4DC);color:#7A4E00}
.fs23-st.fim{background:#E4EEFF;color:#1D4FC4}
.fs23-st .btn{margin-left:auto;flex:none}
.fs23-tit{font-size:12.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut,#5A6680);margin:4px 0 6px}
.fs23-l{list-style:none;margin:0 0 14px;padding:0}
.fs23-l li{display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line,#E2E7F1)}
.fs23-l li:last-child{border-bottom:0}
.fs23-l li>i{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center}
.fs23-l li.pend>i{background:var(--warn-s,#FFF4DC);color:var(--warn,#9A6200)}
.fs23-l li.feito>i{background:#E3F6EE;color:#0F8A5F}
.fs23-l li>div{flex:1;min-width:0}
.fs23-l .hint{margin:2px 0 0}
.fs23-l li .btn{flex:none}
.fs23-auto{display:flex;gap:12px;align-items:center;border:1px dashed var(--pri,#1F5FE8);border-radius:12px;padding:10px 14px;margin:0 0 14px;background:#F4F7FF}
.fs23-auto>div{flex:1;min-width:0}
.fs23-auto .hint{margin:2px 0 0}
.fs23-feitos summary{cursor:pointer;font-weight:600;padding:8px 0;list-style:none;display:flex;align-items:center;gap:8px;color:var(--mut,#5A6680)}
.fs23-feitos summary::-webkit-details-marker{display:none}
.fs23-feitos summary::before{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .15s}
.fs23-feitos[open] summary::before{transform:rotate(45deg)}
.fs23-pl{margin:8px 0 0;padding-left:18px}
.fs23-pl li{margin:3px 0}
@media (max-width:640px){
  .fs23-l li{flex-wrap:wrap}
  .fs23-l li>div{flex:1 1 calc(100% - 44px)}
  .fs23-l li .btn{margin-left:40px}
  .fs23-st{flex-wrap:wrap}
  .fs23-st>div{flex:1 1 calc(100% - 60px);min-width:0}
  .fs23-st .btn{margin-left:52px}
  .fs23-auto{flex-wrap:wrap}
}`;
  document.head.appendChild(st);

  const pode = () => { try { return podeEditar() && !(S.user && S.user.contador); } catch (e) { return false; } };
  const folhaDe = (comp) => S.data.folhas.find((f) => !f.tipo && f.comp === comp);
  const nomeDe = (id, it) => ((typeof colabById === 'function' && colabById(id)) || it || {}).nome || 'funcionário';
  const quando = (v) => { const d = v ? new Date(v) : null; return d && !isNaN(d) ? d.toLocaleDateString('pt-BR') + ' às ' + d.toTimeString().slice(0, 5) : ''; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;

  /* ---------- holerites que faltam no portal ---------- */
  function faltamHolerites(comp) {
    const f = folhaDe(comp);
    if (!f) return { f: null, falta: [] };
    const pub = new Set(S.data.holerites.filter((h) => h.comp === comp).map((h) => h.colabId));
    return { f, falta: (f.itens || []).filter((i) => !pub.has(i.colabId)) };
  }
  function publicarFaltantes(comp, depois) {
    const { f, falta } = faltamHolerites(comp);
    if (!f || !falta.length) return depois && depois();
    if (!f.fechada) { toast('Feche a folha antes de publicar os holerites.', true); return depois && depois(); }
    const nomes = falta.map((i) => nomeDe(i.colabId, i));
    confirmar(`Publicar no portal o holerite de <b>${nomes.map(esc).join(', ')}</b>? Os holerites que já estão no portal não mudam.`, () => {
      falta.forEach((i) => {
        S.data.holerites = S.data.holerites.filter((h) => !(h.comp === comp && h.colabId === i.colabId));
        S.data.holerites.push({ id: `${comp}_${i.colabId}`, colabId: i.colabId, comp, item: { ...i }, publicadoEm: new Date().toISOString() });
      });
      save('holerites');
      try { audit(`Publicou no portal ${plural(falta.length, 'holerite')} que faltava${falta.length === 1 ? '' : 'm'} de ${mesRot(comp)} (${nomes.join(', ')})`); } catch (e) { self.__eng && __eng(e); }
      toast(falta.length === 1 ? 'Holerite publicado no portal.' : `${falta.length} holerites publicados no portal.`);
      if (depois) setTimeout(depois, 320);
    }, 'Publicar');
  }

  // etapa de publicar: diz quem falta e o botão publica só esses
  const _p = passosFechamento;
  passosFechamento = function (comp) {
    const l = _p.apply(this, arguments);
    try {
      const pub = l.find((x) => x.id === 'publicar');
      const { f, falta } = faltamHolerites(comp);
      if (pub && f && (f.itens || []).length) {
        const n = f.itens.length, feitos = n - falta.length;
        pub.ok = feitos > 0 && falta.length === 0;
        if (falta.length && feitos) {
          const nomes = falta.map((i) => nomeDe(i.colabId, i));
          pub.d = `${feitos} de ${n} publicados. Falta: ${nomes.slice(0, 3).join(', ')}${nomes.length > 3 ? ' e mais ' + (nomes.length - 3) : ''}`;
        }
        if (falta.length && f.fechada) pub.acao = [feitos ? 'Publicar o que falta' : 'Publicar os holerites', () => publicarFaltantes(comp, () => fechamentoGuiado(comp)), true];
      }
      // pagar e assinaturas: abre direto a lista de holerites do mês, onde marca pago
      const hol = S.data.holerites.filter((h) => h.comp === comp);
      if (hol.length && typeof modalHolerites === 'function') {
        const pg = l.find((x) => x.id === 'pagar');
        if (pg) {
          const sem = hol.filter((h) => !h.pagoEm);
          if (sem.length) { const nomes = sem.map((h) => nomeDe(h.colabId, h.item)); pg.d = `${hol.length - sem.length} de ${hol.length} marcados como pagos. Falta: ${nomes.slice(0, 3).join(', ')}${nomes.length > 3 ? ' e mais ' + (nomes.length - 3) : ''}`; }
          pg.acao = [sem.length ? 'Marcar como pago' : 'Ver holerites', () => modalHolerites(comp)];
        }
        const as = l.find((x) => x.id === 'assin');
        if (as) as.acao = ['Ver assinaturas', () => modalHolerites(comp)];
      }
    } catch (e) { console.warn('[NEXUM] fechamento simples', e); }
    return l;
  };

  /* ---------- janela nova ---------- */
  function concluir(comp, pend) {
    const all = { ...(S.data.config.fechamentos || {}) };
    const at = { ...(all[comp] || {}) };
    at.concluido = new Date().toISOString();
    at.por = (S.user && S.user.nome) || '';
    if (pend.length) at.pendentes = pend.map((p) => p.t); else delete at.pendentes;
    all[comp] = at;
    S.data.config.fechamentos = all;
    save('config');
    try { audit(`Concluiu o fechamento de ${mesRot(comp)}${pend.length ? ` com ${plural(pend.length, 'pendência', 'pendências')}: ${pend.map((p) => p.t).join('; ')}` : ''}`); } catch (e) { self.__eng && __eng(e); }
    toast(`Fechamento de ${mesRot(comp)} concluído.`);
  }
  function reabrir(comp) {
    const all = { ...(S.data.config.fechamentos || {}) };
    const at = { ...(all[comp] || {}) };
    delete at.concluido; delete at.pendentes;
    all[comp] = at;
    S.data.config.fechamentos = all;
    save('config');
    try { audit(`Reabriu o fechamento de ${mesRot(comp)}`); } catch (e) { self.__eng && __eng(e); }
    toast(`Fechamento de ${mesRot(comp)} reaberto.`);
  }

  function janela(comp) {
    comp = comp || compPadrao();
    const passos = passosFechamento(comp);
    const obrig = passos.filter((p) => !p.opc);
    const pend = obrig.filter((p) => !p.ok);
    const feitos = passos.filter((p) => p.ok || p.opc);
    const fe = ((S.data.config.fechamentos || {})[comp]) || {};
    const ed = pode();
    const f = folhaDe(comp);
    const meses = [...new Set([compPadrao(), iso(hoje()).slice(0, 7), ...S.data.folhas.filter((x) => !x.tipo).map((x) => x.comp)])].sort().reverse().slice(0, 12);

    let status;
    if (fe.concluido) {
      const pp = fe.pendentes || [];
      status = `<div class="fs23-st fim"><i>${svg(IC.trava, 20)}</i><div><b>Mês fechado</b><span>Concluído${fe.por ? ' por ' + esc(fe.por) : ''} em ${esc(quando(fe.concluido) || fd(String(fe.concluido).slice(0, 10)))}${pp.length ? `, com ${plural(pp.length, 'pendência', 'pendências')}: ${esc(pp.join('; '))}` : ''}.</span></div>${ed ? '<button class="btn ghost sm" id="fs23-re">Reabrir</button>' : ''}</div>`;
    } else if (!pend.length) {
      status = `<div class="fs23-st ok"><i>${svg(IC.ok, 20)}</i><div><b>Tudo certo para fechar ${esc(mesRot(comp))}</b><span>As ${obrig.length} etapas estão feitas.</span></div></div>`;
    } else {
      status = `<div class="fs23-st warn"><i>${svg(IC.alerta, 20)}</i><div><b>${pend.length === 1 ? 'Falta 1 etapa' : `Faltam ${pend.length} etapas`}</b><span>Resolva aqui embaixo ou conclua mesmo assim: o sistema registra o que ficou pendente.</span></div></div>`;
    }

    const auto = ed && !fe.concluido && (!f || !f.fechada) && typeof fechamentoAuto === 'function'
      ? `<div class="fs23-auto"><div><b>Fazer tudo de uma vez</b><div class="hint">Gera a folha, importa o ponto, confere, fecha e publica os holerites. Você só confirma.</div></div><button class="btn sm" id="fs23-auto">${svg(IC.raio, 15)} Fazer tudo agora</button></div>` : '';

    const linha = (p, cls) => `<li class="${cls}"><i>${svg(cls === 'pend' ? IC.alerta : IC.ok, 15)}</i><div><b>${esc(p.t)}</b>${p.opc ? ' <span class="hint">(acompanhamento)</span>' : ''}<div class="hint">${p.d}</div></div><button class="btn ${cls === 'pend' ? (p.acao[2] ? '' : 'sec') : 'ghost'} sm" data-fs="${esc(p.id)}">${esc(p.acao[0])}</button></li>`;

    const corpo = `<div class="fs23-top"><label for="fs23-c" class="hint">Mês</label><select class="inp" id="fs23-c" style="width:auto">${opts(meses.map((m) => [m, mesRot(m)]), comp)}</select><span class="sp"></span><span class="hint">${obrig.length - pend.length} de ${obrig.length} etapas feitas</span></div>
      ${status}${auto}
      ${pend.length ? `<div class="fs23-tit">O que falta</div><ul class="fs23-l">${pend.map((p) => linha(p, 'pend')).join('')}</ul>` : ''}
      ${feitos.length ? `<details class="fs23-feitos"${pend.length ? '' : ' open'}><summary>${plural(obrig.length - pend.length, 'etapa feita', 'etapas feitas')}${feitos.length > obrig.length - pend.length ? ` e ${plural(feitos.length - (obrig.length - pend.length), 'acompanhamento', 'acompanhamentos')}` : ''}</summary><ul class="fs23-l">${feitos.map((p) => linha(p, 'feito')).join('')}</ul></details>` : ''}`;

    const pode1 = ed && !fe.concluido;
    modal('Fechamento do mês', corpo, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Fechar</button>${pode1 ? `<button class="btn" id="fs23-ok">${pend.length ? 'Concluir o fechamento' : `Concluir o fechamento de ${esc(mesRot(comp))}`}</button>` : ''}`,
      onMount: (m) => {
        $('#fs23-c', m).onchange = (e) => janela(e.target.value);
        $$('[data-fs]', m).forEach((b) => b.onclick = () => {
          const p = passos.find((x) => x.id === b.dataset.fs);
          if (!p) return;
          if (p.id === 'publicar' && p.acao[2]) return p.acao[1]();
          if (p.id !== 'contador') closeModal();
          p.acao[1]();
        });
        const au = $('#fs23-auto', m); if (au) au.onclick = () => { closeModal(true); fechamentoAuto(comp); };
        const re = $('#fs23-re', m); if (re) re.onclick = () => confirmar(`Reabrir o fechamento de ${esc(mesRot(comp))}? A folha e os holerites não mudam; só deixa de constar como concluído.`, () => { reabrir(comp); setTimeout(() => janela(comp), 320); }, 'Reabrir');
        const ok = $('#fs23-ok', m);
        if (ok) ok.onclick = () => {
          if (!pend.length) { concluir(comp, []); return janela(comp); }
          confirmar(`<b>${pend.length === 1 ? 'Ainda falta 1 etapa' : `Ainda faltam ${pend.length} etapas`}:</b><ul class="fs23-pl">${pend.map((p) => `<li>${esc(p.t)}</li>`).join('')}</ul>Concluir o fechamento de ${esc(mesRot(comp))} mesmo assim? Fica registrado que foi você quem fechou e o que ficou pendente. Dá para reabrir depois.`, () => { concluir(comp, pend); setTimeout(() => janela(comp), 320); }, 'Concluir mesmo assim');
        };
      }
    });
  }

  fechamentoGuiado = function (comp) { return janela(comp || compPadrao()); };
  window.nxFechamentoSimples = { janela, faltamHolerites };
})();
