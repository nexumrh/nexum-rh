/* Sair na hora quando a equipe NEXUM desconecta o login de todos os aparelhos (27/12/2026, item 12).
   O servidor do Nexum Pay faz o Firebase parar de renovar os logins feitos antes de agora e grava
   users/{uid}.sairAntes (segundos). Este arquivo ouve o próprio perfil: se o login aberto aqui é mais
   antigo que sairAntes, sai e avisa. Vale para o NEXUM RH e para o Portal do Colaborador.
   Nada aqui grava no banco. Voltar: tirar a linha <script src="modulos/nx-seguranca-sessao-27dez.js">. */
(function () {
  'use strict';
  if (window.__nxSessao27 || typeof FB === 'undefined' || !FB || !FB.auth || !FB.db || typeof FB.auth.onAuthStateChanged !== 'function') return;
  window.__nxSessao27 = true;
  const MSG = 'Por segurança, a equipe NEXUM encerrou este login em todos os aparelhos. Entre de novo com o seu e-mail e senha.';
  let parar = null, saindo = false;
  function avisar() {
    try { if (typeof toast === 'function') { toast(MSG, true); setTimeout(() => toast(MSG, true), 3300); return; } } catch (e) { /* segue */ }
    try {
      const d = document.createElement('div'); d.setAttribute('role', 'alert'); d.textContent = MSG;
      d.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99999;background:#0E1A4A;color:#fff;padding:12px 16px;border-radius:12px;max-width:92vw;font:14px Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)';
      document.body.appendChild(d); setTimeout(() => d.remove(), 9000);
    } catch (e) { /* segue */ }
  }
  async function encerrar() {
    if (saindo) return; saindo = true;
    try { if (typeof sair === 'function') sair(); else await FB.auth.signOut(); } catch (e) { try { await FB.auth.signOut(); } catch (e2) { /* segue */ } }
    setTimeout(avisar, 400);
    setTimeout(() => { saindo = false; }, 3000);
  }
  FB.auth.onAuthStateChanged(async (u) => {
    if (parar) { try { parar(); } catch (e) { /* segue */ } parar = null; }
    if (!u) return;
    let at = 0;
    try { at = Number((await u.getIdTokenResult()).claims.auth_time) || 0; } catch (e) { return; }
    if (!FB.auth.currentUser || FB.auth.currentUser.uid !== u.uid) return;
    parar = FB.db.doc('users/' + u.uid).onSnapshot((s) => {
      const sa = Number((s.exists && s.data().sairAntes) || 0);
      if (sa && at && sa > at) encerrar();
    }, () => { /* sem perfil ou sem permissão: nada a fazer */ });
  });
})();
