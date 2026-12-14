/* Item 4: licença e limite de funcionários.
   - A chave do modo local agora é conferida no servidor (o segredo saiu da página).
   - Depois de salvar funcionários, pede ao servidor para conferir o limite do plano (as regras do banco
     recusam funcionário novo quando a empresa passa do limite). */
(function () {
  'use strict';
  window.nxValidarChaveServidor = async function (chave, tenantId) {
    try { return await nxApi('/api/licenca/validar', { chave, tenantId }); }
    catch (e) {
      if (e.status === 400) return null;
      toast('Não foi possível conferir a chave agora. Verifique a internet e tente de novo.', !0);
      return undefined;
    }
  };
  let espera = null;
  window.nxConferirLimite = function () {
    if (typeof FB_ON === 'undefined' || !FB_ON || !S || !S.tenant || (S.user && S.user.contador)) return;
    clearTimeout(espera);
    espera = setTimeout(() => { nxApi('/api/limite/conferir', { tid: S.tenant.id }).catch(() => { }); }, 2500);
  };
  const salvar = save;
  save = function (a) { const r = salvar.apply(this, arguments); if (a === 'colab') nxConferirLimite(); return r; };
})();
