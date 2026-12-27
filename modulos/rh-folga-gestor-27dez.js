/* NEXUM RH: o gestor aprova a folga pelo banco de horas na tela dele (27/12/2026, pedido da Wevellen, item 11).
   Completa a folga com o banco de horas de 21/12 (rh-folga-bh-21dez.js e portal-folga-bh-21dez.js):
   - Banco de Horas e Dashboard ganham o quadro "Folgas pelo banco de horas para aprovar". O gestor vê só os pedidos
     das lojas dele (as mesmas lojas do usuário); RH e administrador veem todos. Somente leitura só consulta.
   - Cada pedido mostra o dia, a jornada daquele dia, quanto sai do banco e o saldo de hoje. "Decidir" abre a mesma
     janela de sempre (com a conferência do saldo): aprovado, o dia vira folga na escala sozinho e o banco ganha o débito.
   - Os decididos nos últimos 15 dias ficam embaixo, com quem decidiu.
   O gestor já aprovava pedidos e gravava solic, colab e bh (regras atuais); nada novo para colar.
   Não mexe em ponto, biometria nem no cálculo do banco de horas.
   Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__rhFolgaGestor27) return;
  if (typeof S === 'undefined' || typeof decidirSolic !== 'function' || typeof extratoBH !== 'function' || typeof turnoDia !== 'function') return;
  window.__rhFolgaGestor27 = true;
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const eng = (e) => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const ehBH = (s) => !!(s && s.tipo === 'folga' && s.dados && s.dados.bh);
  const escopo = (c) => !!c && (typeof noEscopoLoja !== 'function' || noEscopoLoja(c));
  const podeDecidir = () => { try { return can('admin', 'rh', 'gestor') && (typeof podeEditar !== 'function' || podeEditar()); } catch (e) { return false; } };
  const lojaNome = (c) => (((S.data.config || {}).lojas || []).find((l) => l.id === (c && c.loja)) || {}).nome || '';
  const prim = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const ICO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M9 15l2 2 4-4"/></svg>';

  document.head.insertAdjacentHTML('beforeend', `<style id="fg27-css">
    .fg27{border:1px solid #CFE0FF;background:linear-gradient(120deg,#F5F9FF,#fff 60%)}
    .fg27 .fg27-h{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:6px}
    .fg27 .fg27-h h2{margin:0;font-size:16px;display:flex;gap:8px;align-items:center}
    .fg27 ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}
    .fg27 li{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 12px;background:#fff}
    .fg27 li .t{flex:1;min-width:220px}.fg27 li .t b{font-size:14px}.fg27 li .t div{font-size:13px;color:var(--mut,#6B7280);margin-top:2px}
    .fg27 .num{display:flex;gap:6px;flex-wrap:wrap}.fg27 .num span{font-size:12px;background:#F2F6FD;border-radius:8px;padding:3px 8px;color:#1F2A44}
    .fg27 .num span.bad{background:#FDECEC;color:#B42318}
    .fg27 .fg27-d{margin-top:10px;font-size:13px;color:var(--mut,#6B7280)}.fg27 .fg27-d li{padding:7px 10px}
  </style>`);

  function pendentes() {
    return (S.data.solic || []).filter((s) => ehBH(s) && s.status === 'pendente').filter((s) => escopo(colabById(s.colabId)))
      .sort((a, b) => String((a.dados || {}).dia).localeCompare(String((b.dados || {}).dia)));
  }
  function decididos() {
    const lim = iso(addD(hoje(), -15));
    return (S.data.solic || []).filter((s) => ehBH(s) && s.status !== 'pendente' && String(s.decididoEm || '').slice(0, 10) >= lim)
      .filter((s) => escopo(colabById(s.colabId))).sort((a, b) => String(b.decididoEm).localeCompare(String(a.decididoEm))).slice(0, 6);
  }
  function numeros(s) {
    const c = colabById(s.colabId), o = s.dados || {};
    const t = c ? turnoDia(c, pd(o.dia), S.data.config) : null;
    const saldo = c ? extratoBH(c.id, S.data.ponto, S.data.bh, c, S.data.config).saldo : 0;
    const modo = (((S.data.config || {}).folgaBH || {}).debito === '8h') ? '8h' : 'jornada';
    const sai = t ? (modo === '8h' ? 480 : turnoMin(t)) : 0;
    return { c, o, t, saldo, sai, falta: !t || saldo < 480 || saldo < sai };
  }

  function quadro(box, redesenhar) {
    if (!box || box.querySelector('#fg27')) return;
    const lista = pendentes(), dec = decididos(), pode = podeDecidir();
    if (!lista.length && !dec.length) return;
    const linha = (s) => {
      const n = numeros(s);
      if (!n.c) return '';
      const dia = pd(n.o.dia).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
      return `<li><div class="t"><b>${E(n.c.nome)}</b>${lojaNome(n.c) ? ` <span class="hint">· ${E(lojaNome(n.c))}</span>` : ''}
        <div>Folga em ${E(dia)}${n.t ? ` (trabalharia ${n.t.ent} às ${n.t.sai})` : ' (esse dia já é folga na escala)'}${n.o.motivo ? ` · "${E(n.o.motivo)}"` : ''}</div>
        <div class="num"><span>Saldo hoje ${hm(n.saldo)}</span><span>Sai do banco ${hm(n.sai)}</span><span class="${n.saldo - n.sai < 0 ? 'bad' : ''}">Fica ${hm(n.saldo - n.sai)}</span></div></div>
        ${pode ? `<button class="btn ${n.falta ? 'sec' : ''} sm" data-fg27="${E(s.id)}">${n.falta ? 'Ver e recusar' : 'Decidir'}</button>` : '<span class="pill warn">Aguardando</span>'}</li>`;
    };
    const ld = (s) => { const c = colabById(s.colabId); return c ? `<li><div class="t"><div>${E(c.nome)} · folga em ${fd((s.dados || {}).dia)} · ${s.status === 'aprovada' ? 'aprovada' : 'recusada'} por ${E(s.decididoPor || '—')}</div></div><span class="pill ${s.status === 'aprovada' ? 'ok' : 'bad'}">${s.status === 'aprovada' ? 'Aprovada' : 'Recusada'}</span></li>` : ''; };
    const sec = document.createElement('section');
    sec.className = 'panel fg27'; sec.id = 'fg27';
    sec.innerHTML = `<div class="fg27-h"><h2>${ICO}Folgas pelo banco de horas para aprovar</h2>${lista.length ? `<span class="pill warn">${lista.length} pedido${lista.length > 1 ? 's' : ''}</span>` : ''}</div>
      <p class="hint" style="margin:0">${can('gestor') ? 'Pedidos da sua equipe, feitos pelo Portal. ' : 'Pedidos feitos pelo Portal; o gestor da loja também aprova. '}Ao aprovar, o dia vira folga na escala e as horas saem do banco. Se recusar, o saldo fica como está.</p>
      ${lista.length ? `<ul>${lista.map(linha).join('')}</ul>` : '<p class="hint" style="margin:8px 0 0">Nenhum pedido aguardando.</p>'}
      ${dec.length ? `<div class="fg27-d">Decididos nos últimos 15 dias<ul>${dec.map(ld).join('')}</ul></div>` : ''}`;
    box.insertAdjacentElement('afterbegin', sec);
    sec.querySelectorAll('[data-fg27]').forEach((b) => b.onclick = () => {
      const s = (S.data.solic || []).find((x) => String(x.id) === b.dataset.fg27);
      if (!s) return;
      decidirSolic(s, () => { try { if (typeof redesenhar === 'function') redesenhar(); } catch (e) { eng(e); } });
    });
  }

  // Banco de Horas: o quadro vem antes do resto da tela
  if (typeof painelAcoesBH === 'function') {
    const o = painelAcoesBH;
    painelAcoesBH = function (a) { // eslint-disable-line no-global-assign
      const r = o.apply(this, arguments);
      try { quadro(a, () => { try { go('bh'); } catch (e) { eng(e); } }); } catch (e) { eng(e); }
      return r;
    };
  }
  // Dashboard: só quando há pedido aguardando
  if (typeof vDash === 'function') {
    const o = vDash;
    vDash = function (el) { // eslint-disable-line no-global-assign
      const r = o.apply(this, arguments);
      try { if (pendentes().length) quadro(el, () => { try { go('dash'); } catch (e) { eng(e); } }); } catch (e) { eng(e); }
      return r;
    };
  }
  window.nxFolgaGestor27 = { pendentes, decididos, quadro };
})();
