/* NEXUM · Portal do Colaborador: holerite inteiro na tela (21/12/2026)
   Conserta o holerite que abria cortado à direita (a folha tem largura fixa de recibo e a janela era estreita).
   - No computador a janela do holerite fica mais larga e a folha diminui só o necessário para caber inteira.
   - No celular a folha cabe na largura da tela; o botão "Ampliar" mostra em tamanho real (arrastando para o lado)
     e "Ajustar à tela" volta.
   Não muda valores, o PDF, o aceite nem a biometria: só o tamanho da folha na tela.
   Para voltar como era: tirar a linha <script src="modulos/portal-holerite-tela-21dez.js..."> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__nxHolTela21) return;
  window.__nxHolTela21 = true;
  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const ico = (p) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const LUPA_MAIS = '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>';
  const LUPA_MENOS = '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>';

  const st = document.createElement('style');
  st.id = 'nxht-css';
  st.textContent = `
#modal-root .modal.nxht{max-width:min(1000px,calc(100vw - 32px))!important;width:100%}
#modal-root .nxht .doc-prev.nxht-dp{padding:14px!important;overflow:hidden!important;max-height:none}
#modal-root .nxht .rp-wrap{overflow:hidden;-webkit-overflow-scrolling:touch}
#modal-root .nxht .rp-wrap.nxht-real{overflow-x:auto}
#modal-root .nxht .rp{margin:0 auto 6px!important;transform-origin:0 0}
.nxht-bar[hidden]{display:none!important}
.nxht-bar{font-family:var(--f,system-ui,sans-serif);display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;font-size:12.5px;color:var(--mut,#5B6680)}
.nxht-bar button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff);color:var(--pri,#1A5CFF);border-radius:999px;padding:6px 12px;font:inherit;font-weight:650;font-size:12.5px;cursor:pointer;min-height:34px}
.nxht-bar button:hover{background:var(--pri-s,#EEF4FF)}
@media (max-width:640px){#modal-root .nxht .doc-prev.nxht-dp{padding:8px!important}
#modal-root .nxht .modal-f{flex-wrap:wrap!important;gap:8px!important}
#modal-root .nxht .modal-f .btn{flex:1 1 calc(50% - 4px);min-width:0;white-space:normal;line-height:1.2;padding:0 10px}
#modal-root .nxht .modal-f .btn:last-child{flex-basis:100%}}
`;
  document.head.appendChild(st);

  function ajustar(m) {
    QQ('.rp-wrap', m).forEach((w) => {
      const rp = Q('.rp', w);
      if (!rp) return;
      const real = w.classList.contains('nxht-real');
      rp.style.zoom = '';
      const nat = rp.offsetWidth; // largura natural (mín. 760px)
      const cab = w.clientWidth;
      const z = !real && nat > cab + 1 ? Math.max(0.3, Math.floor((cab / nat) * 1000) / 1000) : 1;
      rp.style.zoom = z === 1 ? '' : String(z);
      const bar = w.previousElementSibling && w.previousElementSibling.classList.contains('nxht-bar') ? w.previousElementSibling : null;
      if (bar) bar.hidden = !real && z === 1;
    });
  }

  function preparar(m) {
    if (m.dataset.nxht) { ajustar(m); return; }
    m.dataset.nxht = '1';
    m.classList.add('nxht');
    const dp = Q('.rp-wrap', m).closest('.doc-prev');
    if (dp) dp.classList.add('nxht-dp');
    QQ('.rp-wrap', m).forEach((w) => {
      const bar = document.createElement('div');
      bar.className = 'nxht-bar';
      bar.innerHTML = `<span>Folha ajustada à tela</span><button type="button">${ico(LUPA_MAIS)}Ampliar</button>`;
      const b = Q('button', bar), sp = Q('span', bar);
      b.onclick = () => {
        const real = w.classList.toggle('nxht-real');
        b.innerHTML = real ? `${ico(LUPA_MENOS)}Ajustar à tela` : `${ico(LUPA_MAIS)}Ampliar`;
        sp.textContent = real ? 'Tamanho real: arraste para o lado' : 'Folha ajustada à tela';
        ajustar(m);
      };
      w.parentNode.insertBefore(bar, w);
    });
    ajustar(m);
    if (window.ResizeObserver) {
      let lw = 0;
      const ro = new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w !== lw) { lw = w; requestAnimationFrame(() => ajustar(m)); } });
      const b = Q('.modal-b', m) || m;
      ro.observe(b);
    }
  }

  let tm = null;
  const varrer = () => {
    const m = Q('#modal-root .modal');
    if (m && Q('.doc-prev .rp-wrap .rp', m)) preparar(m);
  };
  const obs = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(varrer, 20); });
  const ligar = () => obs.observe(document.getElementById('modal-root') || document.body, { childList: true, subtree: true });
  if (document.body) ligar(); else document.addEventListener('DOMContentLoaded', ligar);
  window.addEventListener('resize', () => { const m = Q('#modal-root .modal.nxht'); if (m) ajustar(m); });
})();
