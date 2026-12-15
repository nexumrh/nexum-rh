/* NEXUM RH · contrato, termos de uso e política de privacidade, versão 1.3 (15/12/2026)
   - Mostra um aviso acima da tela para o administrador da empresa enquanto ele não aceitar a versão nova.
   - O aceite fica em config.aceiteTermos (versão, data e hora, nome, e-mail e navegador) e no histórico
     config.aceiteTermosHist, e vai para a auditoria. Não muda as regras do banco: a config já é da empresa.
   - Conta criada no site com a versão nova já aceita (tenant.aceiteTermos) não vê o aviso. */
(function () {
  'use strict';
  const VERSAO = '1.3', PUBLICADA = '15/12/2026', VIGENCIA = '14/01/2027';
  window.NX_TERMOS = { versao: VERSAO, publicada: PUBLICADA, vigencia: VIGENCIA };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ico = (n, t) => (typeof nxIco === 'function' ? nxIco(n, t) : '');

  function aceitou() {
    try {
      const c = (S.data && S.data.config) || {};
      if (c.aceiteTermos && String(c.aceiteTermos.versao) === VERSAO) return true;
      const t = S.tenant || {};
      return !!(t.aceiteTermos && String(t.aceiteTermos.versao || '').indexOf(VERSAO) === 0);
    } catch (e) { return true; }
  }
  function deveMostrar() {
    try {
      if (!document.getElementById('view') || !S || !S.user || !S.data || !S.data.config || !S.tenant) return false;
      if (S.user.role !== 'admin' || S.user.contador || S.tenant.demo || /#demo/.test(location.hash)) return false;
      return !aceitou();
    } catch (e) { return false; }
  }

  function pintar() {
    const view = document.getElementById('view');
    let el = document.getElementById('tm13');
    if (!deveMostrar()) { if (el) el.remove(); return; }
    if (el && el.nextElementSibling === view) return;
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'tm13';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Aviso sobre a nova versão do contrato');
    el.style.cssText = 'display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 14px;padding:12px 14px;border:1px solid var(--line,#dfe5f0);border-radius:12px;background:var(--card,#fff)';
    el.innerHTML = `<span style="flex:none;color:var(--pri,#1A5CFF)">${ico('escudo', 22)}</span>
      <div style="flex:1 1 260px;min-width:0"><b>Atualizamos o contrato, os termos de uso e a política de privacidade.</b>
      <div class="hint" style="margin:2px 0 0">Versão ${VERSAO}, publicada em ${PUBLICADA}. Para quem já é cliente, ela vale a partir de ${VIGENCIA} ou do seu aceite.</div></div>
      <button class="btn sm" id="tm13-v">Ver o que mudou</button>`;
    view.parentNode.insertBefore(el, view);
    el.querySelector('#tm13-v').onclick = abrir;
  }

  function abrir() {
    const empresa = (S.tenant && S.tenant.nome) || 'a empresa';
    modal(`O que mudou na versão ${VERSAO}`, `
      <ul style="margin:0 0 12px;padding-left:18px;line-height:1.55">
        <li><b>App NEXUM Ponto:</b> o ponto pelo celular ou tablet da loja, com rosto, carteirinha ou crachá, só dentro da loja.</li>
        <li><b>Assinatura com foto:</b> o funcionário assina documentos com uma foto tirada na hora, e a foto fica guardada com o documento.</li>
        <li><b>Biometria:</b> o Portal pede o consentimento antes do cadastro do rosto. Quem não autoriza bate o ponto sem o rosto.</li>
        <li><b>E-mail e WhatsApp:</b> documentos enviados aos funcionários pelo e-mail (Brevo) e a escala pelo WhatsApp.</li>
        <li><b>Desligamento:</b> o Portal fica aberto por 72 horas para o funcionário baixar os documentos.</li>
        <li><b>OLIVIA e escala 5x2:</b> a assistente virtual do suporte e a jornada e o divisor da lei em cada data.</li>
        <li><b>Guarda e exclusão:</b> prazos dos dados, exclusão do rosto no desligamento e anonimização de ex-funcionários, que a empresa pode ligar.</li>
      </ul>
      <p style="margin:0 0 12px">Leia os textos completos: <a href="contrato.html" target="_blank" rel="noopener">Contrato</a> · <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a> · <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a></p>
      <label class="check-row" style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="tm13-c" style="margin-top:4px"><span>Li e aceito o Contrato de Prestação de Serviços, os Termos de Uso e a Política de Privacidade, versão ${VERSAO}, em nome de ${esc(empresa)}.</span></label>`, {
      foot: '<button class="btn sec" data-close>Depois</button><button class="btn" id="tm13-ok">Aceitar a versão ' + VERSAO + '</button>',
      onMount: (m) => {
        m.querySelector('#tm13-ok').onclick = () => {
          if (!m.querySelector('#tm13-c').checked) return toast('Marque que leu e aceita os textos.', !0);
          if (typeof podeEditar === 'function' && !podeEditar()) return toast('O sistema está somente para consulta agora. Aceite depois de regularizar o plano.', !0);
          const reg = { versao: VERSAO, em: new Date().toISOString(), nome: String(S.user.nome || '').slice(0, 120), email: String(S.user.email || '').slice(0, 160), navegador: String(navigator.userAgent || '').slice(0, 160) };
          const c = S.data.config;
          c.aceiteTermos = reg;
          c.aceiteTermosHist = [...(Array.isArray(c.aceiteTermosHist) ? c.aceiteTermosHist : []), reg].slice(-20);
          save('config');
          try { audit(`Aceitou o contrato, os termos de uso e a política de privacidade, versão ${VERSAO}`); } catch (e) { }
          closeModal();
          toast(`Pronto. A versão ${VERSAO} foi aceita.`);
          pintar();
        };
      },
    });
  }
  window.nxAbrirTermos = abrir;

  if (typeof go === 'function') {
    const g0 = go;
    go = function () { const r = g0.apply(this, arguments); try { pintar(); } catch (e) { console.warn(e); } return r; };
  }
  let agendado = 0;
  new MutationObserver(() => {
    if (agendado) return;
    agendado = requestAnimationFrame(() => { agendado = 0; try { pintar(); } catch (e) { } });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
