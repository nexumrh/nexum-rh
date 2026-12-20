/* =====================================================================
   Resetar pelo CRM (20/12): a NEXUM manda, pela ficha do cliente no CRM,
   o sistema do RH ou o Portal do Colaborador daquela empresa recarregar
   do zero no aparelho de cada pessoa.
   - Limpa só o que é cópia: cache das páginas, o service worker e a cópia
     local do banco de dados (o Firebase baixa de novo).
   - Não apaga nada da empresa nem do aparelho: login, aparelho vinculado,
     biometria, preferências e o modo local (localStorage) ficam como estão.
   - Se há gravação esperando internet (ex.: batida de ponto offline), a cópia
     local do banco NÃO é limpa, para não perder a batida.
   - Cada aviso vale uma vez por aparelho e só por 7 dias.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nxReset) return; window.__nxReset = true;
  const QUAL = /nexum_portal/i.test(location.pathname) ? 'portal' : 'rh';
  const pronto = () => { try { return typeof FB !== 'undefined' && FB && FB.db && FB.tid ? FB : null; } catch (e) { return null; } };
  const chave = tid => `nexum:reset:${tid}:${QUAL}`;
  let ultimaOlhada = 0, rodando = false;

  async function olhar() {
    const fb = pronto(); if (!fb || rodando || Date.now() - ultimaOlhada < 4 * 60e3) return; ultimaOlhada = Date.now();
    let pedido = '';
    try { const s = await fb.db.doc(`tenants/${fb.tid}`).get(); const r = s.exists ? (s.data().resetSistema || {}) : {}; pedido = String(r[QUAL] || ''); } catch (e) { return; }
    if (!pedido || isNaN(Date.parse(pedido))) return;
    let feito = ''; try { feito = localStorage.getItem(chave(fb.tid)) || ''; } catch (e) { return; }
    if (feito && feito >= pedido) return;
    const velho = Date.now() - Date.parse(pedido) > 7 * 864e5;
    try { localStorage.setItem(chave(fb.tid), pedido); } catch (e) { return; }
    if (velho) return;
    await resetar(fb);
  }

  async function resetar(fb) {
    rodando = true;
    try { aviso(); } catch (e) { self.__eng && __eng(e); }
    /* 1. cópia local do banco: só se não houver nada esperando para gravar */
    try {
      const semPendencia = await Promise.race([fb.db.waitForPendingWrites().then(() => true, () => false), new Promise(ok => setTimeout(() => ok(false), 8000))]);
      if (semPendencia && typeof fb.db.terminate === 'function' && typeof fb.db.clearPersistence === 'function') { await fb.db.terminate(); await fb.db.clearPersistence().catch(() => { }); }
    } catch (e) { /* outra aba aberta ou sem suporte: segue com o resto */ }
    /* 2. páginas guardadas e service worker */
    try { if (window.caches && caches.keys) { const ks = await caches.keys(); await Promise.all(ks.filter(k => /^nexum/i.test(k)).map(k => caches.delete(k))); } } catch (e) { /* sem cache */ }
    try { if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())); } } catch (e) { /* sem service worker */ }
    try { sessionStorage.clear(); } catch (e) { /* sem sessão */ }
    setTimeout(() => { try { const u = new URL(location.href); u.searchParams.set('r', Date.now().toString(36)); location.replace(u.toString()); } catch (e) { location.reload(); } }, 1200);
  }

  function aviso() {
    if (document.getElementById('nx-reset')) return;
    const d = document.createElement('div'); d.id = 'nx-reset'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:rgba(6,14,36,.6);padding:20px;font-family:inherit';
    d.innerHTML = '<div style="background:#fff;color:#14203D;border-radius:16px;padding:22px 24px;max-width:380px;text-align:center;box-shadow:0 24px 70px rgba(6,14,36,.35)"><div style="width:34px;height:34px;margin:0 auto 12px;border:3px solid #1A5CFF;border-right-color:transparent;border-radius:50%;animation:nxRg .8s linear infinite"></div><b style="display:block;font-size:17px;margin-bottom:6px">Atualizando o sistema</b><span style="font-size:14px;color:#46507A;line-height:1.5">O suporte da NEXUM pediu uma atualização para o sistema funcionar melhor. Nada do que você salvou é apagado.</span></div><style>@keyframes nxRg{to{transform:rotate(360deg)}}</style>';
    document.body.appendChild(d);
  }

  /* olha ao abrir (quando a empresa já carregou), ao voltar para a aba e a cada 10 minutos */
  let n = 0; const t = setInterval(() => { if (pronto()) { clearInterval(t); olhar(); } else if (++n > 200) clearInterval(t); }, 3000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') olhar(); });
  setInterval(() => { if (document.visibilityState === 'visible') olhar(); }, 10 * 60e3);
  window.nxResetOlhar = () => { ultimaOlhada = 0; return olhar(); };
})();
