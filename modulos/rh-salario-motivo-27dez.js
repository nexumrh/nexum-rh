/* NEXUM RH: motivo da mudança de salário ou cargo no cadastro (27/12/2026, pedido da Wevellen, item 13).
   O funcionário vê no Portal (Pagamentos e você > Histórico de salário) cada reajuste, promoção e mudança de cargo,
   com a data e o motivo que o RH registrou. Os reajustes em lote, da convenção e da faixa do cargo já gravavam o motivo;
   a edição do cadastro gravava sem motivo.
   - Na janela Editar colaborador, quando o salário ou o cargo muda, aparece "Motivo da mudança" (Promoção, Mérito,
     Convenção coletiva, Fim da experiência, Enquadramento na faixa, Correção de cadastro ou outro, escrito pelo RH).
     Não é obrigatório: sem motivo, o Portal mostra só a data e os valores, sem inventar motivo.
   - A data da mudança pode ser escolhida (padrão hoje), para registrar um aumento que vale desde outro dia.
   Grava no mesmo histórico do cadastro de sempre (colab.historico). Não mexe em folha, ponto nem biometria.
   Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__rhSalMot27) return;
  if (typeof S === 'undefined' || typeof formColab !== 'function' || typeof registrarHist !== 'function') return;
  window.__rhSalMot27 = true;
  const eng = (e) => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const MOTIVOS = ['Promoção', 'Reajuste por mérito', 'Reajuste da convenção coletiva', 'Fim do contrato de experiência', 'Enquadramento na faixa do cargo', 'Correção de cadastro'];
  let ativo = null; // { motivo, data } enquanto a janela está aberta

  document.head.insertAdjacentHTML('beforeend', `<style id="sm27-css">
    .sm27{border:1px solid #CFE0FF;background:#F5F9FF;border-radius:12px;padding:10px 12px;margin:4px 0 10px}
    .sm27 .g{display:grid;grid-template-columns:1.4fr 1fr;gap:10px}.sm27 .fld{margin:0}
    .sm27 p{margin:6px 0 0;font-size:12.5px;color:var(--mut,#6B7280)}
    @media(max-width:620px){.sm27 .g{grid-template-columns:1fr}}
  </style>`);

  const o = formColab;
  formColab = function (id) { // eslint-disable-line no-global-assign
    const r = o.apply(this, arguments);
    ativo = null;
    try {
      const c = id ? colabById(id) : null; if (!c) return r;
      const m = document.querySelector('#modal-root .modal');
      const sal = m && m.querySelector('#f-salario'), cargo = m && m.querySelector('#f-cargo');
      if (!m || (!sal && !cargo) || m.querySelector('#sm27')) return r;
      const ref = (sal || cargo).closest('.fld') || (sal || cargo);
      const box = document.createElement('div');
      box.className = 'sm27 full'; box.id = 'sm27'; box.hidden = true; box.style.display = 'none';
      box.innerHTML = `<div class="g"><div class="fld"><label for="sm27-m">Motivo da mudança</label><select class="inp" id="sm27-m"><option value="">Escolha (o funcionário vê no Portal)</option>${MOTIVOS.map((x) => `<option>${x}</option>`).join('')}<option value="__outro">Outro motivo</option></select></div>
        <div class="fld"><label for="sm27-d">Vale desde</label><input class="inp" type="date" id="sm27-d" value="${iso(hoje())}"></div></div>
        <div class="fld" id="sm27-ow" style="margin-top:8px;display:none"><label for="sm27-o">Qual motivo</label><input class="inp" id="sm27-o" maxlength="120" placeholder="Ex.: assumiu a abertura da loja nova"></div>
        <p>Aparece no histórico de salário do Portal, com a data. Sem motivo, ele vê só a data e os valores.</p>`;
      ref.insertAdjacentElement('afterend', box);
      const sal0 = num(c.salario), cargo0 = String(c.cargo || '');
      const sel = box.querySelector('#sm27-m'), ow = box.querySelector('#sm27-ow');
      const ver = () => {
        const mudou = (sal && num(sal.value) !== sal0) || (cargo && String(cargo.value || '').trim() !== cargo0);
        box.hidden = !mudou; box.style.display = mudou ? '' : 'none';
        ativo = mudou ? { motivo: sel.value === '__outro' ? String(box.querySelector('#sm27-o').value || '').trim().slice(0, 120) : sel.value, data: box.querySelector('#sm27-d').value || iso(hoje()) } : null;
      };
      sel.onchange = () => { ow.style.display = sel.value === '__outro' ? '' : 'none'; ver(); };
      [sal, cargo, box.querySelector('#sm27-o'), box.querySelector('#sm27-d')].forEach((el) => { if (el) { el.addEventListener('input', ver); el.addEventListener('change', ver); } });
      const fim = new MutationObserver(() => { if (!document.body.contains(box)) { fim.disconnect(); setTimeout(() => { ativo = null; }, 0); } });
      fim.observe(document.getElementById('modal-root') || document.body, { childList: true, subtree: true });
    } catch (e) { eng(e); }
    return r;
  };

  // o cadastro chama registrarHist sem motivo: usa o que o RH escolheu na janela
  const rh = registrarHist;
  registrarHist = function (c, tipo, de, para, motivo, data) { // eslint-disable-line no-global-assign
    try {
      if (ativo && (tipo === 'salario' || tipo === 'cargo') && !motivo && document.getElementById('sm27')) {
        const args = [c, tipo, de, para, ativo.motivo || '', ativo.data && ativo.data <= iso(addD(hoje(), 60)) ? ativo.data : iso(hoje())];
        return rh.apply(this, args);
      }
    } catch (e) { eng(e); }
    return rh.apply(this, arguments);
  };
  window.nxSalarioMotivo27 = { MOTIVOS };
})();
