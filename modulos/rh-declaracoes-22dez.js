/* NEXUM RH · Declarações emitidas pelo Portal (22/12/2026)
   - O funcionário tira a declaração de vínculo ou de rendimentos sozinho no Portal. Cada uma chega aqui em
     Portal do colaborador > Solicitações como "Declaração emitida no Portal", já registrada (aparece em Aprovadas),
     sem pedir decisão do RH.
   - No alto da aba Solicitações: quantas declarações saíram nos últimos 30 dias e "Conferir código", para quando
     um banco, imobiliária ou escola ligar perguntando se a declaração é verdadeira.
   - Pedidos de informe de rendimentos e de cópia do contrato continuam chegando como "2ª via de documento".
   Não muda regras do Firebase nem o servidor.
   Para voltar como era: tirar a linha <script src="modulos/rh-declaracoes-22dez.js"> do index.html. */
(function () {
  'use strict';
  if (window.__rhDcl22) return;
  if (typeof S === 'undefined' || typeof vPortal !== 'function') return;
  window.__rhDcl22 = 1;

  const TIPO = 'decl_emitida';
  const ROTULO = 'Declaração emitida no Portal';
  const NOMES = { vinculo: 'Declaração de vínculo', renda: 'Declaração de rendimentos' };
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC && !TIPOS_SOLIC[TIPO]) TIPOS_SOLIC[TIPO] = ROTULO; } catch (e) { /* ok */ }

  const lista = () => (S.data && Array.isArray(S.data.solic) ? S.data.solic : []);
  const nomeColab = (id) => { try { return (colabById(id) || {}).nome || '—'; } catch (e) { return '—'; } };
  const normCod = (c) => String(c || '').toUpperCase().replace(/[^0-9A-F]/g, '');

  // a declaração já foi emitida: registra sozinha, sem ficar esperando decisão
  function registrar() {
    try {
      if (!S.tenant || !S.user || typeof save !== 'function') return;
      if (!(typeof can === 'function' && can('admin', 'rh')) || (typeof podeEditar === 'function' && !podeEditar())) return;
      const p = lista().filter((s) => s.tipo === TIPO && s.status === 'pendente');
      if (!p.length) return;
      const agora = new Date().toISOString();
      p.forEach((s) => Object.assign(s, { status: 'aprovada', resposta: 'Registrada pelo RH', decididoEm: agora, decididoPor: 'NEXUM RH (automático)' }));
      save('solic');
      try { if (typeof atualizarBadge === 'function') atualizarBadge(); } catch (e) { /* ok */ }
    } catch (e) { console.warn('[NEXUM] declarações', e); }
  }
  setTimeout(registrar, 5000);
  setInterval(registrar, 60000);

  function conferir(cod) {
    const c = normCod(cod);
    if (c.length < 8) return null;
    return lista().filter((s) => s.tipo === TIPO && normCod((s.dados || {}).codigo).startsWith(c))
      .sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')))[0] || null;
  }

  function painel(pt) {
    if (!pt || pt.querySelector('#rhd22')) return;
    const lim = new Date(Date.now() - 30 * 864e5).toISOString();
    const ult = lista().filter((s) => s.tipo === TIPO && String(s.criadoEm || '') >= lim);
    const box = document.createElement('section');
    box.className = 'panel'; box.id = 'rhd22'; box.style.padding = '14px 18px';
    box.innerHTML = `<div class="row" style="gap:12px;flex-wrap:wrap;align-items:center">
        <span style="flex:1;min-width:220px"><b>Declarações emitidas pelo Portal</b><br><span class="hint">${ult.length ? `${ult.length} nos últimos 30 dias. Ficam registradas em Aprovadas.` : 'Nenhuma nos últimos 30 dias.'} Os funcionários tiram vínculo e rendimentos sozinhos.</span></span>
        <input class="inp" id="rhd22-c" placeholder="Código da declaração" aria-label="Código da declaração" style="max-width:220px">
        <button class="btn sm" id="rhd22-b">Conferir código</button></div><div id="rhd22-r"></div>`;
    pt.insertBefore(box, pt.firstChild);
    const ir = () => {
      const v = box.querySelector('#rhd22-c').value;
      const r = box.querySelector('#rhd22-r');
      const s = conferir(v);
      if (normCod(v).length < 8) { r.innerHTML = '<p class="hint" style="margin:10px 0 0">Digite o código inteiro que está no rodapé da declaração.</p>'; return; }
      if (!s) { r.innerHTML = '<p style="margin:10px 0 0;color:var(--bad);font-weight:600">Nenhuma declaração com esse código saiu pelo Portal. Ela pode ser falsa ou ter sido feita fora do sistema.</p>'; return; }
      const d = s.dados || {};
      r.innerHTML = `<p style="margin:10px 0 0;color:var(--ok);font-weight:600">Declaração verdadeira.</p><p class="hint" style="margin:2px 0 0">${esc(NOMES[d.modelo] || 'Declaração')} de <b>${esc(nomeColab(s.colabId))}</b>, emitida em ${new Date(s.criadoEm).toLocaleString('pt-BR')}${d.finalidade ? ` para "${esc(d.finalidade)}"` : ''}${d.modelo === 'vinculo' ? (d.salario ? ', com o salário' : ', sem o salário') : ''}. Código ${esc(d.codigo || '')}.</p>`;
    };
    box.querySelector('#rhd22-b').onclick = ir;
    box.querySelector('#rhd22-c').onkeydown = (e) => { if (e.key === 'Enter') ir(); };
  }

  const vPortal0 = vPortal;
  vPortal = function (a, aba) {
    registrar();
    const r = vPortal0.apply(this, arguments);
    try { if ((aba || S.portalAba || 'solic') === 'solic') painel(a && a.querySelector('#pt')); } catch (e) { /* ok */ }
    return r;
  };
})();
