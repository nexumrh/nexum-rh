/* NEXUM · Portal: aviso da política de privacidade, versão 1.3 (15/12/2026)
   - No Início, logo depois da saudação, um aviso curto enquanto o funcionário não marcar "Entendi" na versão nova.
   - "Entendi" grava em assin o mesmo registro da etapa "Aviso de privacidade" da integração
     ({tipo:'integracao', ref:'privacidade', versao:'1.3'}), então quem já viu não vê de novo.
   - Não mexe na biometria nem no termo de consentimento do rosto. */
(function () {
  'use strict';
  if (typeof go !== 'function' || typeof mut !== 'function') return;
  const VERSAO = '1.3', DATA = '15/12/2026';
  window.NX_PRIVACIDADE_VERSAO = VERSAO;

  function viu() {
    try { return G('assin').some((x) => x && x.colabId === me() && x.tipo === 'integracao' && x.ref === 'privacidade' && String(x.versao) === VERSAO); }
    catch (e) { return true; }
  }
  function marcar() {
    mut('assin', (l) => l.push({ id: uid(), colabId: me(), tipo: 'integracao', ref: 'privacidade', versao: VERSAO, em: new Date().toISOString() }));
  }

  function pintar() {
    const view = document.getElementById('view');
    if (!view) return;
    const el = document.getElementById('pv13');
    const mostrar = typeof P !== 'undefined' && P.view === 'inicio' && P.c && !viu();
    if (!mostrar) { if (el) el.remove(); return; }
    if (el && el.parentNode === view) return;
    if (el) el.remove();
    if (!view.firstElementChild) return; // a tela ainda está montando
    const box = document.createElement('section');
    box.id = 'pv13';
    box.className = 'panel';
    box.setAttribute('aria-label', 'Aviso de privacidade atualizado');
    box.innerHTML = `<div style="display:flex;gap:10px;align-items:flex-start">
        <span style="flex:none;color:var(--pri,#2563eb)">${typeof nxIco === 'function' ? nxIco('escudo', 22) : ''}</span>
        <div style="flex:1;min-width:0"><b>Atualizamos o aviso de privacidade</b>
        <p class="hint" style="margin:4px 0 8px">Versão ${VERSAO}, de ${DATA}. Agora ele explica a foto na assinatura de documentos, o envio de documentos por e-mail, o acesso ao Portal por 72 horas depois do desligamento e a assistente virtual. O seu rosto continua sendo usado só se você autorizou.</p>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" id="pv13-l">Ler</button><button class="btn sm" id="pv13-ok">Entendi</button></div></div></div>`;
    view.insertBefore(box, view.firstElementChild.nextSibling); // logo depois da saudação, sem tirar o Registrar ponto do alto
    box.querySelector('#pv13-l').onclick = () => window.open('privacidade.html#colaboradores', '_blank', 'noopener');
    box.querySelector('#pv13-ok').onclick = () => { marcar(); box.remove(); toast('Obrigado. Você pode ler a política quando quiser, no rodapé do login.'); };
  }

  const g0 = go;
  go = function () { const r = g0.apply(this, arguments); try { pintar(); } catch (e) { } return r; };
  let agendado = 0;
  new MutationObserver(() => {
    if (agendado) return;
    agendado = requestAnimationFrame(() => { agendado = 0; try { pintar(); } catch (e) { } });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
