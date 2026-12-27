/* NEXUM RH · lembrete do aceite dos termos (27/12/2026, pedido da Wevellen: "Aceite dos termos por versão")
   - Quando a NEXUM manda o lembrete pelo Painel do Dono (Clientes > Aceite dos termos), ela grava
     tenants/{empresa}.lembreteTermos = { versao, em, por }.
   - Aqui: se o administrador da empresa ainda não aceitou essa versão, a janela "Contrato, termos de uso
     e privacidade" (modulos/rh-termos.js) abre sozinha uma vez por dia, com uma linha dizendo que a NEXUM
     pediu o aceite. O aceite continua igual: config.aceiteTermos e config.aceiteTermosHist.
   - Lê o documento da empresa uma vez por sessão (1 leitura). Não muda regras do banco.
   Para voltar: tirar a linha <script src="modulos/rh-termos-lembrete-27dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__rhTermLemb27) return;
  window.__rhTermLemb27 = 1;
  const num = (v) => { const [a, b] = String(v || '0').split('.').map((x) => Number(x) || 0); return a + b / 100; };
  let lido = null, tentou = 0;

  function aceitou(versao) {
    try {
      const c = (S.data && S.data.config) || {};
      return !!(c.aceiteTermos && num(c.aceiteTermos.versao) >= num(versao));
    } catch (e) { return true; }
  }
  async function lerEmpresa() {
    if (lido) return lido;
    const d = await FB.db.doc(`tenants/${S.tenant.id}`).get();
    lido = d.exists ? (d.data() || {}) : {};
    return lido;
  }
  async function conferir() {
    try {
      if (!window.NX_TERMOS || typeof window.nxAbrirTermos !== 'function') return false;
      if (typeof FB_ON === 'undefined' || !FB_ON || !FB.db || typeof S === 'undefined' || !S.user || !S.tenant || !S.data || !S.data.config) return false;
      if (S.user.role !== 'admin' || S.user.contador || S.user.robo || S.tenant.demo || /#demo/.test(location.hash)) return true;
      const V = window.NX_TERMOS.versao;
      if (aceitou(V)) return true;
      const t = await lerEmpresa();
      const l = t.lembreteTermos;
      if (!l || num(l.versao) < num(V)) return true;
      const k = `nx:termLemb27:${S.tenant.id}:${new Date().toISOString().slice(0, 10)}`;
      if (localStorage.getItem(k)) return true;
      if (document.querySelector('#modal-root .modal')) return false; // outra janela aberta: tenta depois
      localStorage.setItem(k, '1');
      window.nxAbrirTermos();
      const m = document.querySelector('#modal-root .modal-b');
      if (m && !m.querySelector('#tl27')) {
        const p = document.createElement('p');
        p.id = 'tl27';
        p.style.cssText = 'margin:0 0 12px;padding:10px 12px;border-radius:10px;background:var(--warn-s,#FFF6E5);border:1px solid #F1D39A';
        const quando = l.em ? new Date(l.em).toLocaleDateString('pt-BR') : '';
        p.textContent = `A NEXUM pediu${quando ? ' em ' + quando : ''} que o administrador da empresa leia e aceite a versão ${V}. O sistema continua funcionando normalmente.`;
        m.insertBefore(p, m.firstChild);
      }
      return true;
    } catch (e) { return false; }
  }
  function agendar() {
    if (tentou > 40) return;
    tentou++;
    setTimeout(async () => { if (!(await conferir())) agendar(); }, tentou === 1 ? 6000 : 20000);
  }
  agendar();
  window.nxTermosLembrete27 = { conferir };
})();
