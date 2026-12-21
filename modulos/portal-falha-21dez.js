/* =====================================================================
   21/12: gravação recusada no Portal
   - O aviso "As regras de segurança do servidor estão desatualizadas" (palpite do conector quando
     ele não acha outro motivo) dava a culpa às regras sem certeza. Agora o Portal mostra o que
     consegue conferir sozinho e, se não achar o motivo, uma mensagem neutra.
   - O registro da falha (api/falha, lido no Monitor do Painel do Dono) passa a levar o código do
     funcionário que o Portal usa, o do login, a situação do cadastro e a licença, para achar o motivo real.
   Voltar: tirar a linha <script src="modulos/portal-falha-21dez.js"> do nexum_portal.html.
   ===================================================================== */
(function () {
  const VELHO = /As regras de segurança do servidor estão desatualizadas[^]*$/;
  function motivoLocal() {
    try {
      const login = (typeof FB !== 'undefined' && FB.escopo && FB.escopo.colabId) || '', cad = (typeof P !== 'undefined' && P.c && P.c.id) || '';
      if (!cad) return 'Seu cadastro de funcionário não carregou. Feche e abra o Portal de novo; se continuar, avise o RH.';
      if (login && String(login) !== String(cad)) return 'Seu acesso ao Portal está ligado a outro cadastro. Peça ao RH para liberar o Portal de novo para você.';
    } catch (e) { }
    return 'O sistema recusou a gravação e nada foi enviado. Avise o RH: o problema é na configuração da empresa, não no seu celular.';
  }
  function detalhe() {
    try {
      const login = (FB.escopo && FB.escopo.colabId) || '-', cad = (P.c && P.c.id) || '-', st = (P.c && P.c.status) || '-', lic = typeof licPortal === 'function' ? licPortal() : '-';
      return ` | portal=${cad} login=${login} status=${st} lic=${lic} tid=${FB.tid || '-'}`;
    } catch (e) { return ''; }
  }
  /* troca o texto antigo do aviso */
  if (typeof toast === 'function') {
    const _t = toast;
    toast = function (m, ...r) { try { if (typeof m === 'string' && VELHO.test(m)) m = m.replace(VELHO, motivoLocal()); } catch (e) { } return _t.call(this, m, ...r); };
  }
  /* o registro da falha leva o diagnóstico do aparelho */
  if (typeof fetch === 'function') {
    const _f = fetch;
    fetch = function (url, op) {
      try {
        if (typeof url === 'string' && /\/api\/falha$/.test(url) && op && typeof op.body === 'string') {
          const b = JSON.parse(op.body); b.msg = (String(b.msg || '').slice(0, 110) + detalhe()).slice(0, 200); op = Object.assign({}, op, { body: JSON.stringify(b) });
        }
      } catch (e) { }
      return _f.call(this, url, op);
    };
  }
})();
