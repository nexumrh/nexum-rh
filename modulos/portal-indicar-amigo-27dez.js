/* NEXUM · Portal do Colaborador: Vagas e indicações, indicar um amigo (27/12/2026, pedido da Wevellen, item 12).
   Item "Vagas e indicações" no menu (em Outros) e um quadro no Início quando há vaga aberta.
   - Vagas abertas do NEXUM Recrutamento e Seleção: as vagas internas (para promoção ou transferência) e as vagas
     abertas que o recrutador deixou para indicação (vagas/rs_..._ind, publicadas pelo Recrutamento).
   - "Indicar um amigo": nome, WhatsApp, a relação com a pessoa e por que indica, com a confirmação de que o amigo
     sabe e aceita o contato. O contato vai só para o recrutador desta vaga (pedido "Indicação de candidato").
   - "Minhas indicações": Enviada, Com o recrutador, Entrevista marcada, Aprovado na seleção, Contratado ou Não seguiu,
     com o recado do recrutador. Se a empresa ligou o bônus no NEXUM RH (padrão desligado), mostra o valor e quando
     ele vale; quem paga é a empresa, o sistema só calcula.
   - Candidatura interna continua igual (gestor aprova no RH).
   Lê só o que o Portal já lê (vagas internas, os pedidos do próprio funcionário e a configuração). Nada novo para colar.
   Não mexe em ponto, biometria nem assinatura.
   Voltar: tirar a linha <script src="modulos/portal-indicar-amigo-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__pia27) return;
  if (typeof go !== 'function' || typeof PNAV === 'undefined' || typeof P === 'undefined' || typeof G !== 'function' || typeof novaSolic !== 'function') return;
  window.__pia27 = 1;
  const ID = 'vagas', NOME = 'Vagas e indicações';
  const E = (s) => esc(s);
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    indicar: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    local: '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    presente: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', seta: '<path d="M9 6l6 6-6 6"/>'
  };
  try { if (typeof ICO === 'object' && ICO && !ICO[ID]) ICO[ID] = IC.vaga; } catch (e) { /* ok */ }
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC) TIPOS_SOLIC.indicacao = 'Indicação de candidato'; } catch (e) { /* ok */ }
  try {
    const poe = (l) => { if (!Array.isArray(l) || l.some((x) => x[0] === ID)) return; const i = l.findIndex((x) => x[0] === 'perfil'); l.splice(i >= 0 ? i : l.length, 0, [ID, NOME]); };
    if (typeof PNAV_TODOS !== 'undefined') poe(PNAV_TODOS);
    poe(PNAV);
  } catch (e) { /* ok */ }

  if (!document.getElementById('pia27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="pia27-css">
    .pia27-hero{display:flex;gap:14px;align-items:flex-start;background:linear-gradient(120deg,#F4F8FF,#fff 62%);border:1px solid #D9E3F7}
    .pia27-hero .ic{width:46px;height:46px;border-radius:14px;flex:none;display:grid;place-items:center;background:linear-gradient(135deg,#2E6BFF,#1A3FB8);color:#fff}
    .pia27-hero h2{margin:0 0 4px;font-size:18px}.pia27-hero p{margin:0;color:var(--mut,#6B7280);font-size:13.5px;line-height:1.5}
    .pia27-bonus{display:inline-flex;gap:6px;align-items:center;margin-top:8px;font-size:13px;font-weight:600;color:#8A5A00;background:#FFF6E5;border-radius:999px;padding:4px 12px}
    .pia27-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
    .pia27-v{border:1px solid var(--line,#E4E7EC);border-radius:16px;padding:14px 16px;background:var(--card,#fff);display:flex;flex-direction:column;gap:8px}
    .pia27-v h3{margin:0;font-size:15.5px}.pia27-v .m{font-size:13px;color:var(--mut,#6B7280);display:flex;gap:6px;align-items:center;flex-wrap:wrap}
    .pia27-v .tg{font-size:11.5px;font-weight:600;border-radius:999px;padding:2px 9px;background:#EEF3FB;color:#1F3A93}.pia27-v .tg.int{background:#E7F6EE;color:#13734A}
    .pia27-v .d{font-size:13px;color:#344054;line-height:1.45;max-height:4.4em;overflow:hidden;white-space:pre-line}
    .pia27-v .row{margin-top:auto;display:flex;gap:8px;flex-wrap:wrap}.pia27-v .row .btn{flex:1;min-width:120px}
    .pia27-l{list-style:none;margin:0;padding:0;display:grid;gap:8px}
    .pia27-l li{border:1px solid var(--line,#E4E7EC);border-radius:12px;padding:10px 12px;background:var(--card,#fff)}
    .pia27-l .h{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.pia27-l .h b{font-size:14px}
    .pia27-l .s{font-size:12.5px;color:var(--mut,#6B7280);margin-top:2px}.pia27-l .r{font-size:13px;margin-top:6px;color:#344054;white-space:pre-line}
    .pia27-st{display:flex;gap:4px;margin-top:8px}.pia27-st span{flex:1;height:5px;border-radius:9px;background:#E4EAF5}.pia27-st span.on{background:#1A5CFF}.pia27-st span.ok{background:#13A06F}.pia27-st span.x{background:#D92D20}
    .pia27-ini{display:flex;gap:12px;align-items:center;cursor:pointer}.pia27-ini .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#EEF3FB;color:#1A47B8;flex:none}
    .pia27-ini b{display:block}.pia27-ini span{font-size:13px;color:var(--mut,#6B7280)}
    .pia27-ok{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin-top:4px;line-height:1.45}.pia27-ok input{margin-top:3px}
  </style>`);

  const cfgInd = () => Object.assign({ bonus: false, valor: 0, quando: 'experiencia', dias: 90 }, ((P.cfg || {}).indicAmigo) || {});
  const bonusTxt = () => { const c = cfgInd(); if (!c.bonus || !(N(c.valor) > 0)) return ''; return `Bônus de ${brl(N(c.valor))} se o seu indicado for contratado${c.quando === 'admissao' ? '' : ` e completar ${+c.dias || 90} dias na empresa`}.`; };
  const soInd = (v) => /_ind$/.test(String(v.id || ''));
  const abertas = () => G('vagas').filter((v) => v && v.interna && v.status === 'aberta').sort((a, b) => (soInd(a) - soInd(b)) || String(a.titulo).localeCompare(String(b.titulo)));
  const minhas = () => G('solic').filter((s) => s.colabId === me() && ['vaga_interna', 'indicacao'].includes(s.tipo)).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));

  // situação de uma indicação ou candidatura, do jeito que o funcionário entende
  function situacao(s) {
    const ia = s.indAmigo || {}, rr = s.rsRet || {};
    if (ia.contratado) return { n: 4, cls: 'ok', txt: 'Contratado' };
    if (s.status === 'recusada' || s.status === 'recusado' || rr.status === 'nao' || ia.naoContratado) return { n: 4, cls: 'x', txt: 'Não seguiu' };
    if (rr.status === 'aprovado') return { n: 3, cls: 'on', txt: 'Aprovado na seleção' };
    if (rr.status === 'entrevista') return { n: 2, cls: 'on', txt: 'Entrevista marcada' };
    if (s.status === 'aprovada' || s.status === 'aprovado') return { n: 1, cls: 'on', txt: s.tipo === 'indicacao' ? 'Com o recrutador' : 'Em seleção' };
    return { n: 0, cls: 'on', txt: s.tipo === 'indicacao' ? 'Enviada' : 'Com o seu gestor' };
  }
  function linhaMinha(s) {
    const d = s.dados || {}, st = situacao(s), ind = s.tipo === 'indicacao', ia = s.indAmigo || {};
    const barras = [0, 1, 2, 3, 4].map((i) => `<span class="${i <= st.n ? (st.n === 4 ? st.cls : 'on') : ''}"></span>`).join('');
    const pill = st.cls === 'ok' ? 'ok' : st.cls === 'x' ? 'mut' : 'warn';
    let bonus = '';
    if (ind && ia.bonus) bonus = ia.bonus.pagoEm ? `Bônus de ${brl(N(ia.bonus.valor))} pago em ${fd(String(ia.bonus.pagoEm).slice(0, 10))}.` : ia.bonus.liberadoEm ? `Bônus de ${brl(N(ia.bonus.valor))} liberado: a empresa paga.` : ia.bonus.desde ? `Bônus de ${brl(N(ia.bonus.valor))} a partir de ${fd(ia.bonus.desde)}, se ${E(String(d.nome || '').split(' ')[0])} continuar na empresa.` : '';
    const recado = String(s.resposta || '').trim();
    return `<li><div class="h"><b>${ind ? `Indiquei ${E(d.nome || '')}` : 'Me candidatei'} · ${E(d.titulo || '')}</b><span class="pill ${pill}">${st.txt}</span></div>
      <div class="s">${fdt(s.criadoEm)}${ind && d.relacao ? ` · ${E(d.relacao)}` : ''}</div><div class="pia27-st">${barras}</div>
      ${recado ? `<div class="r">${E(recado)}</div>` : ''}${bonus ? `<div class="r" style="color:#8A5A00;font-weight:600">${bonus}</div>` : ''}</li>`;
  }

  function indicar(v, depois) {
    const bt = bonusTxt();
    modal(`Indicar para ${v.titulo}`, `<div class="grid"><div class="fld full"><label for="ia-n">Nome completo da pessoa</label><input class="inp" id="ia-n" maxlength="120" autocomplete="off"></div>
      <div class="fld"><label for="ia-t">WhatsApp</label><input class="inp" id="ia-t" inputmode="tel" maxlength="20" placeholder="(45) 99999-9999"></div>
      <div class="fld"><label for="ia-r">Ela é sua</label><select class="inp" id="ia-r">${opts([['Amigo(a)', 'Amigo(a)'], ['Parente', 'Parente'], ['Ex-colega de trabalho', 'Ex-colega de trabalho'], ['Vizinho(a)', 'Vizinho(a)'], ['Conhecido(a)', 'Conhecido(a)']], 'Amigo(a)')}</select></div>
      <div class="fld full"><label for="ia-o">Por que você indica (opcional)</label><textarea class="inp" id="ia-o" maxlength="600" placeholder="Ex.: trabalhou 2 anos em loja de celular, é pontual e gosta de atender."></textarea></div></div>
      <label class="pia27-ok"><input type="checkbox" id="ia-c"><span>A pessoa sabe desta indicação e aceita que o recrutamento da empresa entre em contato. O contato é usado só para esta vaga.</span></label>
      ${bt ? `<p class="pia27-bonus">${svg(IC.presente, 15)}${E(bt)}</p>` : ''}`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ia-ok">Enviar indicação</button>',
      onMount: (m) => {
        const t = $('#ia-t', m); t.addEventListener('input', () => { const d = t.value.replace(/\D/g, '').slice(0, 11); t.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3') : d.replace(/(\d{2})(\d{0,4})(\d{0,4})/, (x, a, b, c) => (b ? `(${a}) ${b}${c ? '-' + c : ''}` : a)); });
        $('#ia-ok', m).onclick = () => {
          const nome = $('#ia-n', m).value.trim().replace(/\s+/g, ' '), tel = $('#ia-t', m).value.replace(/\D/g, '');
          if (nome.split(' ').length < 2) return toast('Informe o nome completo da pessoa.', true);
          if (tel.length < 10) return toast('Informe o WhatsApp com DDD.', true);
          if (!$('#ia-c', m).checked) return toast('Confirme que a pessoa sabe da indicação e aceita o contato (LGPD).', true);
          if (minhas().some((s) => s.tipo === 'indicacao' && (s.dados || {}).vagaId === v.id && String((s.dados || {}).telefone || '').replace(/\D/g, '') === tel)) return toast('Você já indicou essa pessoa para esta vaga.', true);
          novaSolic('indicacao', { vagaId: v.id, titulo: String(v.titulo || '').slice(0, 120), nome: nome.slice(0, 120), telefone: tel, relacao: $('#ia-r', m).value, obs: $('#ia-o', m).value.trim().slice(0, 600), aceite: true, aceiteEm: new Date().toISOString(), porAmigo: 1 });
          closeModal(true); toast('Indicação enviada. Você acompanha aqui.');
          try { if (typeof badges === 'function') badges(); } catch (e) { self.__eng && __eng(e); }
          depois && depois();
        };
      }
    });
  }
  function candidatar(v, depois) {
    modal(`Candidatura · ${v.titulo}`, '<div class="fld"><label for="ia-m">Por que você quer esta vaga?</label><textarea class="inp" id="ia-m" placeholder="Sua experiência, o que aprendeu aqui, disponibilidade"></textarea></div><p class="hint">Seu gestor atual aprova antes de a candidatura ir para o recrutador.</p>', {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ia-vo">Enviar</button>',
      onMount: (m) => $('#ia-vo', m).onclick = () => {
        const t = $('#ia-m', m).value.trim();
        if (t.length < 10) return toast('Conte um pouco por que você quer a vaga.', true);
        novaSolic('vaga_interna', { vagaId: v.id, titulo: v.titulo, motivo: t }); closeModal(true); toast('Candidatura enviada ao seu gestor.'); depois && depois();
      }
    });
  }

  function tela(a) {
    const vs = abertas(), ms = minhas(), bt = bonusTxt();
    const jaCand = new Set(ms.filter((s) => s.tipo === 'vaga_interna' && s.status === 'pendente').map((s) => (s.dados || {}).vagaId));
    const card = (v) => `<div class="pia27-v"><div class="m">${soInd(v) ? '<span class="tg">Indique alguém</span>' : '<span class="tg int">Vaga interna</span>'}${v.contrato ? `<span>${E(v.contrato)}</span>` : ''}</div>
      <h3>${E(v.titulo)}</h3>${v.local || v.depto ? `<div class="m">${svg(IC.local, 14)}${E([v.local, v.depto].filter(Boolean).join(' · '))}</div>` : ''}${N(v.salario) ? `<div class="m">${brl(N(v.salario))}</div>` : ''}
      ${v.desc ? `<div class="d">${E(v.desc)}</div>` : ''}
      <div class="row">${soInd(v) ? '' : `<button class="btn sec" data-iav="${E(v.id)}" ${jaCand.has(v.id) ? 'disabled' : ''}>${jaCand.has(v.id) ? 'Candidatura enviada' : 'Quero me candidatar'}</button>`}<button class="btn" data-iai="${E(v.id)}">${svg(IC.indicar, 16)} Indicar um amigo</button></div></div>`;
    a.innerHTML = `<section class="panel pia27-hero"><div class="ic">${svg(IC.indicar, 22)}</div><div><h2>Indique um amigo</h2><p>Conhece alguém bom para uma vaga aberta? Mande o nome e o WhatsApp: o recrutador entra em contato, e você acompanha aqui se a pessoa foi contratada.</p>${bt ? `<span class="pia27-bonus">${svg(IC.presente, 15)}${E(bt)}</span>` : ''}</div></section>
      ${vs.length ? `<section class="panel"><div class="panel-head"><h2>Vagas abertas</h2><span class="hint">${vs.length} vaga${vs.length > 1 ? 's' : ''}</span></div><div class="pia27-g">${vs.map(card).join('')}</div></section>`
    : '<div class="panel empty"><b>Nenhuma vaga aberta agora</b>Quando o recrutamento abrir vagas, elas aparecem aqui para você indicar alguém ou se candidatar.</div>'}
      ${ms.length ? `<section class="panel"><h2>Minhas indicações e candidaturas</h2><ul class="pia27-l">${ms.map(linhaMinha).join('')}</ul></section>` : ''}`;
    a.querySelectorAll('[data-iai]').forEach((b) => b.onclick = () => { const v = vs.find((x) => x.id === b.dataset.iai); if (v) indicar(v, () => tela(a)); });
    a.querySelectorAll('[data-iav]').forEach((b) => b.onclick = () => { const v = vs.find((x) => x.id === b.dataset.iav); if (v) candidatar(v, () => tela(a)); });
  }
  vVagasP = tela; // eslint-disable-line no-global-assign

  // Início: um quadro quando há vaga aberta
  if (typeof vInicio === 'function') {
    const i0 = vInicio;
    vInicio = function (a) { // eslint-disable-line no-global-assign
      const r = i0.apply(this, arguments);
      try {
        const n = abertas().length;
        if (a && n && !a.querySelector('#pia27-ini')) {
          const sec = document.createElement('section');
          sec.className = 'panel'; sec.id = 'pia27-ini';
          sec.innerHTML = `<div class="pia27-ini"><div class="ic">${svg(IC.indicar, 20)}</div><div style="flex:1"><b>${n} vaga${n > 1 ? 's' : ''} aberta${n > 1 ? 's' : ''}: indique um amigo</b><span>${E(bonusTxt() || 'O recrutador entra em contato e você acompanha aqui.')}</span></div>${svg(IC.seta, 18)}</div>`;
          sec.onclick = () => go(ID);
          a.appendChild(sec);
        }
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }
  window.nxPortalIndicar27 = { abertas, minhas, situacao, indicar, tela };
})();
