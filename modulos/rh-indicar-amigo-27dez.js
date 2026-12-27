/* NEXUM RH: indicações de amigos pelo Portal, contratação e bônus (27/12/2026, pedido da Wevellen, item 12).
   O funcionário indica um amigo para uma vaga aberta do NEXUM Recrutamento no Portal (Vagas e indicações).
   - Envio direto: a indicação para vaga do Recrutamento vai sozinha para o recrutador (sem esperar o RH), quando
     alguém do RH ou um gestor está com o sistema aberto. Em Admissão > Indicações dos funcionários dá para trocar
     para "o RH ou o gestor aprova antes" (config.indicAmigo.aprovar = 'rh').
   - Contratado: quando o amigo é admitido no NEXUM RH (mesmo nome completo, ou mesmo celular, com admissão depois da
     indicação), a indicação fica "Contratado" sozinha. O RH também marca à mão (contratado ou não seguiu).
   - Bônus: começa DESLIGADO e com valor zero (config.indicAmigo: bonus, valor, quando 'experiencia' ou 'admissao',
     dias 90). Ligado, o sistema calcula quando o bônus vale (depois dos dias na empresa, ou na admissão) e mostra
     "a pagar". Pagar fica com a empresa: o RH só marca "pago" para o funcionário ver.
   Grava no próprio pedido (solic.indAmigo) e na configuração, que o RH já grava. Nada novo para colar.
   O contato do amigo fica só no pedido e só vai para o recrutador da vaga.
   Não mexe em ponto, biometria nem folha.
   Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__rhIndAmigo27) return;
  if (typeof S === 'undefined' || typeof modal !== 'function') return;
  window.__rhIndAmigo27 = true;
  const eng = (e) => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const dig = (s) => String(s || '').replace(/\D/g, '').slice(-11);
  const rsVaga = (id) => /^rs_/.test(String(id || ''));
  const PADRAO = { bonus: false, valor: 0, quando: 'experiencia', dias: 90, aprovar: 'direto' };
  const cfg = () => Object.assign({}, PADRAO, ((S.data && S.data.config) || {}).indicAmigo || {});
  const ehEditor = () => { try { return can('admin', 'rh', 'gestor') && (typeof podeEditar !== 'function' || podeEditar()) && !S.user.contador; } catch (e) { return false; } };
  const ehRH = () => { try { return can('admin', 'rh') && (typeof podeEditar !== 'function' || podeEditar()); } catch (e) { return false; } };
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = { ind: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', cfg: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>' };

  document.head.insertAdjacentHTML('beforeend', `<style id="ia27-css">
    .ia27 .ia27-h{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
    .ia27 .ia27-h h2{margin:0;font-size:16px;display:flex;gap:8px;align-items:center}
    .ia27 .k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.ia27 .k div{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:8px 10px}
    .ia27 .k span{display:block;font-size:12px;color:var(--mut,#6B7280)}.ia27 .k b{font-size:17px}
    .ia27 table{width:100%;border-collapse:collapse;font-size:13px}.ia27 th{text-align:left;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut,#6B7280);padding:6px 8px;border-bottom:1px solid var(--line,#E2E7F1)}
    .ia27 td{padding:8px;border-bottom:1px solid var(--line,#EEF1F6);vertical-align:top}.ia27 td small{display:block;color:var(--mut,#6B7280)}
    .ia27 .acts{display:flex;gap:6px;flex-wrap:wrap}
    @media(max-width:760px){.ia27 .k{grid-template-columns:1fr 1fr}}
  </style>`);

  const indicacoes = () => (S.data.solic || []).filter((s) => s && s.tipo === 'indicacao');
  const colabById2 = (id) => (S.data.colab || []).find((c) => c.id === id);

  // dia em que o bônus vale
  function diaBonus(adm) { const c = cfg(); if (!adm) return ''; return c.quando === 'admissao' ? adm : iso(addD(pd(adm), Math.max(0, +c.dias || 90))); }

  /* ---------- contas automáticas (rodam com o RH ou um gestor com o sistema aberto) ---------- */
  function rodar() {
    if (!ehEditor() || !Array.isArray(S.data.solic)) return false;
    const c = cfg(), hj = iso(hoje()); let mudou = false;
    indicacoes().forEach((s) => {
      try {
        const d = s.dados || {};
        // 1) envio direto ao recrutador (só vaga do Recrutamento)
        if (s.status === 'pendente' && rsVaga(d.vagaId) && c.aprovar !== 'rh') {
          Object.assign(s, { status: 'aprovada', decididoEm: new Date().toISOString(), decididoPor: 'Envio automático ao recrutamento', rsEnviado: { em: new Date().toISOString(), por: 'automático' } });
          mudou = true;
        }
        if (s.status !== 'aprovada' && s.status !== 'aprovado') return;
        const ia = s.indAmigo = s.indAmigo || {};
        // 2) contratado: mesmo nome completo ou mesmo celular, admitido depois da indicação
        if (!ia.contratado && !ia.naoContratado) {
          const desde = String(s.criadoEm || '').slice(0, 10), nn = norm(d.nome), tel = dig(d.telefone);
          const c2 = (S.data.colab || []).find((x) => x && x.admissao && x.admissao >= desde && x.id !== s.colabId && x.status !== 'admissao'
            && ((nn && nn.split(' ').length >= 2 && norm(x.nome) === nn) || (tel.length >= 10 && dig(x.telefone) === tel)));
          if (c2) { ia.contratado = { colabId: c2.id, em: c2.admissao, por: 'automático' }; mudou = true; }
        }
        // 3) bônus (só calcula; pagar é com a empresa)
        if (ia.contratado && c.bonus && N(c.valor) > 0 && !ia.bonus) { ia.bonus = { valor: N(c.valor), desde: diaBonus(ia.contratado.em), regra: c.quando === 'admissao' ? 'admissao' : `${+c.dias || 90} dias` }; mudou = true; }
        if (ia.bonus && !ia.bonus.liberadoEm && !ia.bonus.perdido && ia.bonus.desde && hj >= ia.bonus.desde) {
          const cc = colabById2(ia.contratado.colabId);
          if (cc && cc.status === 'desligado' && cc.desligamento && cc.desligamento < ia.bonus.desde) ia.bonus.perdido = 'Saiu antes de ' + fd(ia.bonus.desde);
          else ia.bonus.liberadoEm = hj;
          mudou = true;
        }
        if (Object.keys(ia).length === 0) delete s.indAmigo;
      } catch (e) { eng(e); }
    });
    if (mudou && typeof save === 'function') { save('solic'); try { audit('Atualizou as indicações de amigos (envio ao recrutamento, contratação e bônus)'); } catch (e) { eng(e); } }
    return mudou;
  }

  /* ---------- tela: Admissão > Indicações dos funcionários ---------- */
  function sit(s) {
    const ia = s.indAmigo || {}, rr = s.rsRet || {};
    if (ia.contratado) return ['ok', 'Contratado'];
    if (s.status === 'recusada' || s.status === 'recusado' || rr.status === 'nao' || ia.naoContratado) return ['mut', 'Não seguiu'];
    if (rr.status === 'aprovado') return ['ok', 'Aprovado na seleção'];
    if (rr.status === 'entrevista') return ['warn', 'Entrevista'];
    if (s.status === 'aprovada' || s.status === 'aprovado') return ['warn', 'Com o recrutador'];
    return ['warn', 'Aguardando o RH'];
  }
  function bonusTd(s) {
    const b = (s.indAmigo || {}).bonus; if (!b) return '<small>—</small>';
    if (b.pagoEm) return `${brl(b.valor)}<small>pago em ${fd(String(b.pagoEm).slice(0, 10))}</small>`;
    if (b.perdido) return `<small>${E(b.perdido)}</small>`;
    if (b.liberadoEm) return `<b>${brl(b.valor)}</b><small>a pagar desde ${fd(b.liberadoEm)}</small>`;
    return `${brl(b.valor)}<small>vale a partir de ${fd(b.desde)}</small>`;
  }
  function painel(box) {
    if (!box || box.querySelector('#ia27')) return;
    const l = indicacoes().filter((s) => String(s.criadoEm || '') >= iso(addD(hoje(), -400))).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
    const c = cfg(), rh = ehRH();
    const nCont = l.filter((s) => (s.indAmigo || {}).contratado).length, aPagar = l.filter((s) => { const b = (s.indAmigo || {}).bonus; return b && b.liberadoEm && !b.pagoEm && !b.perdido; });
    const sec = document.createElement('section'); sec.className = 'panel ia27'; sec.id = 'ia27';
    const linha = (s) => {
      const d = s.dados || {}, q = colabById2(s.colabId), [cl, tx] = sit(s), ia = s.indAmigo || {}, b = ia.bonus;
      return `<tr><td><b>${E(d.nome || '')}</b><small>${E(d.relacao || '')}${d.telefone ? ` · ${E(d.telefone)}` : ''}</small></td><td>${E(q ? q.nome : '—')}</td><td>${E(d.titulo || '')}<small>${fd(String(s.criadoEm || '').slice(0, 10))}</small></td>
        <td><span class="pill ${cl}">${tx}</span>${ia.contratado ? `<small>admissão em ${fd(ia.contratado.em)}</small>` : ''}</td><td>${bonusTd(s)}</td>
        <td>${rh ? `<div class="acts">${!ia.contratado && !ia.naoContratado ? `<button class="btn ghost sm" data-iac="${E(s.id)}">Contratado</button><button class="btn ghost sm" data-ian="${E(s.id)}">Não seguiu</button>` : ''}${b && b.liberadoEm && !b.pagoEm && !b.perdido ? `<button class="btn sm" data-iap="${E(s.id)}">Marcar pago</button>` : ''}${(ia.contratado || ia.naoContratado) && !(b && b.pagoEm) ? `<button class="btn ghost sm" data-iad="${E(s.id)}">Desfazer</button>` : ''}</div>` : ''}</td></tr>`;
    };
    sec.innerHTML = `<div class="ia27-h"><h2>${svg(IC.ind)}Indicações dos funcionários</h2>${rh ? `<button class="btn sec sm" id="ia27-cfg">${svg(IC.cfg, 15)} Bônus e envio</button>` : ''}</div>
      <p class="hint" style="margin:4px 0 0">Indicações de amigos feitas pelo Portal para as vagas do NEXUM Recrutamento. ${c.aprovar === 'rh' ? 'O RH ou o gestor aprova antes de ir ao recrutador (em Pedidos).' : 'Vão direto para o recrutador.'} ${c.bonus && N(c.valor) > 0 ? `Bônus ligado: ${brl(N(c.valor))} ${c.quando === 'admissao' ? 'na admissão' : `depois de ${+c.dias || 90} dias na empresa`}.` : 'Bônus desligado.'}</p>
      <div class="k"><div><span>Indicações</span><b>${l.length}</b></div><div><span>Contratados</span><b>${nCont}</b></div><div><span>Bônus a pagar</span><b>${aPagar.length ? brl(aPagar.reduce((t, s) => t + N(s.indAmigo.bonus.valor), 0)) : '—'}</b></div><div><span>Taxa de contratação</span><b>${l.length ? Math.round(nCont / l.length * 100) + '%' : '—'}</b></div></div>
      ${l.length ? `<div class="tbl-wrap"><table><thead><tr><th>Indicado</th><th>Quem indicou</th><th>Vaga</th><th>Situação</th><th>Bônus</th><th></th></tr></thead><tbody>${l.map(linha).join('')}</tbody></table></div>` : '<p class="hint" style="margin:8px 0 0">Nenhuma indicação ainda. As vagas abertas do Recrutamento aparecem no Portal em Vagas e indicações.</p>'}`;
    box.appendChild(sec);
    const red = () => { sec.remove(); painel(box); };
    const achar = (id) => (S.data.solic || []).find((x) => String(x.id) === id);
    const q = (sel, fn) => sec.querySelectorAll(sel).forEach((b) => b.onclick = () => { const s = achar(b.dataset[Object.keys(b.dataset)[0]]); if (s) fn(s); });
    q('[data-iac]', (s) => contratadoManual(s, red));
    q('[data-ian]', (s) => { s.indAmigo = Object.assign({}, s.indAmigo, { naoContratado: { em: new Date().toISOString(), por: S.user.nome } }); save('solic'); audit(`Indicação de ${(s.dados || {}).nome}: não seguiu`); red(); });
    q('[data-iap]', (s) => confirmar(`Marcar o bônus de ${brl(s.indAmigo.bonus.valor)} como pago? O NEXUM RH só registra; o pagamento é feito pela empresa.`, () => { s.indAmigo.bonus.pagoEm = new Date().toISOString(); s.indAmigo.bonus.pagoPor = S.user.nome; save('solic'); audit(`Marcou como pago o bônus de indicação de ${(s.dados || {}).nome}`); red(); }, 'Marcar pago'));
    q('[data-iad]', (s) => { const ia = s.indAmigo || {}; delete ia.contratado; delete ia.naoContratado; delete ia.bonus; ia.manual = true; s.indAmigo = ia; save('solic'); red(); });
    const bc = sec.querySelector('#ia27-cfg'); if (bc) bc.onclick = () => config(red);
  }
  function contratadoManual(s, depois) {
    const d = s.dados || {}, nn = norm(d.nome);
    const lista = (S.data.colab || []).filter((x) => x && x.status !== 'desligado' && x.id !== s.colabId).sort((a, b) => (norm(b.nome) === nn) - (norm(a.nome) === nn) || String(b.admissao || '').localeCompare(String(a.admissao || ''))).slice(0, 200);
    modal('Indicação contratada', `<div class="fld"><label for="ia-cc">Quem foi contratado</label><select class="inp" id="ia-cc">${opts(lista.map((x) => [x.id, `${x.nome}${x.admissao ? ' · admissão ' + fd(x.admissao) : ''}`]), (lista[0] || {}).id)}</select></div><p class="hint" style="margin:0">Indicado: ${E(d.nome || '')}. O funcionário que indicou vê "Contratado" no Portal${cfg().bonus && N(cfg().valor) > 0 ? ' e o bônus passa a contar' : ''}.</p>`, {
      size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ia-cok">Salvar</button>',
      onMount: (m) => $('#ia-cok', m).onclick = () => {
        const c2 = colabById2($('#ia-cc', m).value); if (!c2) return;
        s.indAmigo = Object.assign({}, s.indAmigo, { contratado: { colabId: c2.id, em: c2.admissao || iso(hoje()), por: S.user.nome } });
        delete s.indAmigo.naoContratado;
        save('solic'); audit(`Indicação de ${d.nome}: contratado (${c2.nome})`); closeModal(); rodar(); depois && depois();
      }
    });
  }
  function config(depois) {
    const c = cfg();
    modal('Bônus e envio das indicações', `<div class="fld"><label class="row" style="gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="ia-b" ${c.bonus ? 'checked' : ''}> <b>Pagar bônus por indicação contratada</b></label></div>
      <div class="grid"><div class="fld"><label for="ia-v">Valor do bônus (R$)</label><input class="inp" id="ia-v" inputmode="decimal" value="${N(c.valor) ? String(N(c.valor)).replace('.', ',') : ''}" placeholder="0,00"></div>
      <div class="fld"><label for="ia-q">Quando vale</label><select class="inp" id="ia-q">${opts([['experiencia', 'Depois de um tempo na empresa'], ['admissao', 'Na admissão do indicado']], c.quando)}</select></div>
      <div class="fld"><label for="ia-d">Dias na empresa</label><input class="inp" id="ia-d" type="number" min="1" max="365" value="${+c.dias || 90}"></div>
      <div class="fld"><label for="ia-a">A indicação vai</label><select class="inp" id="ia-a">${opts([['direto', 'Direto para o recrutador'], ['rh', 'Antes para o RH ou o gestor aprovar']], c.aprovar)}</select></div></div>
      <p class="hint" style="margin:0">O NEXUM RH só calcula e mostra o bônus ao funcionário no Portal. Quem paga é a empresa, por fora da folha ou como prêmio no holerite. Mudar o valor não muda bônus já calculados.</p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ia-cs">Salvar</button>',
      onMount: (m) => {
        const tg = () => { const on = $('#ia-b', m).checked; ['#ia-v', '#ia-q', '#ia-d'].forEach((k) => { $(k, m).disabled = !on; }); $('#ia-d', m).disabled = !on || $('#ia-q', m).value === 'admissao'; };
        $('#ia-b', m).onchange = tg; $('#ia-q', m).onchange = tg; tg();
        $('#ia-cs', m).onclick = () => {
          const bonus = $('#ia-b', m).checked, valor = Math.max(0, Math.round(N($('#ia-v', m).value) * 100) / 100);
          if (bonus && !valor) return toast('Informe o valor do bônus ou desligue o bônus.', true);
          S.data.config.indicAmigo = { bonus, valor: bonus ? valor : 0, quando: $('#ia-q', m).value === 'admissao' ? 'admissao' : 'experiencia', dias: Math.min(365, Math.max(1, parseInt($('#ia-d', m).value, 10) || 90)), aprovar: $('#ia-a', m).value === 'rh' ? 'rh' : 'direto' };
          save('config'); audit(`Indicações de amigos: bônus ${bonus ? brl(valor) : 'desligado'}, envio ${S.data.config.indicAmigo.aprovar === 'rh' ? 'com aprovação' : 'direto'}`);
          closeModal(); toast('Configuração salva.'); rodar(); depois && depois();
        };
      }
    });
  }

  if (typeof vAdm === 'function') {
    const o = vAdm;
    vAdm = function (a) { // eslint-disable-line no-global-assign
      const r = o.apply(this, arguments);
      try { rodar(); painel(a); } catch (e) { eng(e); }
      return r;
    };
  }
  // a indicação manual (vaga criada no próprio RH) segue o fluxo de sempre em Pedidos
  setTimeout(() => { try { rodar(); } catch (e) { eng(e); } }, 8000);
  setInterval(() => { try { rodar(); } catch (e) { eng(e); } }, 5 * 60e3);
  window.nxIndicarAmigo27 = { rodar, cfg, painel, diaBonus };
})();
