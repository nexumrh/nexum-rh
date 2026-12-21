/* NEXUM RH: o botão "Painel do dono" da barra de cima passa a se chamar "Painel do RH" (21/12/2026).
   Muda só o nome que aparece: o botão do topo, o item do menu e o título da tela. A tela continua a mesma (go('dono')).
   Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  const NOVO = 'Painel do RH', VELHO = 'Painel do dono';
  try {
    if (typeof NAV !== 'undefined' && Array.isArray(NAV)) NAV.forEach((a) => { if (a && a[0] === 'dono' && a[1] === VELHO) a[1] = NOVO; });
  } catch (e) { self.__eng && __eng(e); }

  function trocar() {
    const b = document.getElementById('b-dono49');
    if (b && b.textContent !== NOVO) { b.textContent = NOVO; b.title = 'Visão geral da empresa para o RH'; }
    const t = document.getElementById('t-view');
    if (t && t.textContent === VELHO) t.textContent = NOVO;
    document.querySelectorAll('.side .nav button[data-v="dono"]').forEach((n) => {
      for (const no of n.childNodes) if (no.nodeType === 3 && no.nodeValue.includes(VELHO)) no.nodeValue = no.nodeValue.replace(VELHO, NOVO);
      const sp = [...n.querySelectorAll('span,b')].find((x) => x.textContent.trim() === VELHO);
      if (sp) sp.textContent = NOVO;
    });
  }
  let pend = false;
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; trocar(); }); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  trocar();
})();
