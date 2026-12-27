/* Portal do Colaborador · pedido de cópia dos dados (27/12/2026, pedido da Wevellen: "Pedidos de LGPD")
   - Em Meus dados > Fazer um pedido, acrescenta a opção "Receber da empresa a cópia completa dos meus dados"
     (valor 'copia'). O pedido continua sendo uma solicitação do tipo 'lgpd' (como os outros pedidos sobre dados),
     o RH da empresa vê em Pedidos e a NEXUM acompanha o prazo de 15 dias no Painel do Dono > Pedidos de LGPD.
   - A cópia rápida ("Baixar cópia dos meus dados") continua igual.
   Não muda regras do banco.
   Para voltar: tirar a linha <script src="modulos/portal-lgpd-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__ptLgpd27) return;
  window.__ptLgpd27 = 1;
  const OPCOES = [['copia', 'Receber da empresa a cópia completa dos meus dados']];
  function ajustar(raiz) {
    const sel = (raiz || document).querySelector('select#md-t');
    if (!sel || sel.dataset.lg27) return;
    sel.dataset.lg27 = '1';
    OPCOES.slice().reverse().forEach(([v, t]) => {
      if ([...sel.options].some((o) => o.value === v)) return;
      const o = document.createElement('option'); o.value = v; o.textContent = t;
      sel.insertBefore(o, sel.firstChild);
    });
    const dica = document.createElement('p');
    dica.className = 'hint'; dica.style.margin = '6px 0 0';
    dica.textContent = 'A empresa responde em até 15 dias. Você acompanha aqui em Meus pedidos.';
    const fld = sel.closest('.fld'); if (fld) fld.appendChild(dica);
  }
  const raiz = document.getElementById('modal-root') || document.body;
  new MutationObserver(() => { try { ajustar(raiz); } catch (e) { /* ok */ } }).observe(raiz, { childList: true, subtree: true });
})();
