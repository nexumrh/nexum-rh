/* NEXUM · Portal do Colaborador: recibos do 13º salário em Holerites (22/12/2026)
   O RH envia o recibo da 1ª e da 2ª parcela do 13º em Holerite > 13º salário > Portal e assinaturas.
   O recibo chega como documento (aparece também em Documentos) e é assinado com a mesma tela,
   foto e biometria de sempre. Este módulo só mostra esses recibos também na tela Holerites,
   com a situação de cada um, e abre o mesmo documento para conferir e assinar.
   Não mexe na assinatura, na biometria nem nos valores.
   Para voltar como era: tirar a linha <script src="modulos/portal-13-recibo-22dez.js..."> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__nx13Recibo) return;
  window.__nx13Recibo = true;
  if (typeof G !== 'function' || typeof go !== 'function') return;

  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const svg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  const eh13 = (d) => d && !d.substituidoEm && (d.ref13 || /^Recibo 13º — [12]ª parcela \d{4}$/.test(d.titulo || ''));

  function recibos() {
    let eu = '';
    try { eu = me(); } catch (e) { return []; }
    return G('docs').filter((d) => d.colabId === eu && eh13(d)).sort((a, b) => String(b.enviadoEm || '').localeCompare(String(a.enviadoEm || '')));
  }

  function pill(d) {
    if (d.status === 'assinado') return '<span class="pill ok">Assinado</span>';
    if (d.status === 'recusado') return '<span class="pill bad">Recusado</span>';
    return '<span class="pill warn">Assinar</span>';
  }

  function painel(view) {
    if (!view || view.querySelector('#r13p')) return;
    const l = recibos();
    if (!l.length) return;
    const nome = (d) => String(d.titulo || '').replace(/^Recibo 13º — /, '13º salário — ');
    const sec = document.createElement('section');
    sec.className = 'panel';
    sec.id = 'r13p';
    sec.innerHTML = `<div class="row" style="gap:10px;align-items:center;margin-bottom:6px"><span style="color:var(--pri,#1A5CFF);display:flex">${svg}</span><b style="flex:1">Recibos do 13º salário</b></div>
<ul class="list">${l.map((d) => `<li class="link" data-r13d="${E(d.id)}"><div class="t"><div>${E(nome(d))}</div><div>${d.liquido != null && typeof brl === 'function' ? 'Líquido ' + brl(d.liquido) + ' · ' : ''}${d.assinatura ? 'assinado em ' + (typeof fdt === 'function' ? fdt(d.assinatura.em) : '') : 'enviado em ' + (typeof fdt === 'function' ? fdt(d.enviadoEm) : '')}${d.motivoRepub ? ' · reenviado: ' + E(d.motivoRepub) : ''}</div></div>${pill(d)}<span aria-hidden="true">›</span></li>`).join('')}</ul>`;
    const pend = l.some((d) => d.status === 'pendente');
    if (pend) view.prepend(sec); else view.appendChild(sec);
    sec.querySelectorAll('[data-r13d]').forEach((li) => li.onclick = () => {
      // abre o mesmo documento da tela Documentos, com a mesma assinatura
      go('docs');
      const alvo = document.querySelector(`#view [data-d="${li.dataset.r13d}"]`);
      if (alvo) alvo.click();
    });
  }

  if (typeof ligarHoleriteIA === 'function') {
    const base = ligarHoleriteIA;
    ligarHoleriteIA = function (a) {
      const r = base.apply(this, arguments);
      try { painel(a); } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }
  window.NX13P = { recibos, painel };
})();
