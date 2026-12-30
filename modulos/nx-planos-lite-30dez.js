/* =====================================================================
   Planos Lite (30/12/2026, pedido dela): Ponto Lite e NEXUM RH Lite.
   Mesmo código do NEXUM RH; o que muda é o plano da empresa (tenants/{t}.plano):
     pontolite = só o ponto (celular da loja, espelho, banco de horas e o Portal só do ponto)
     rhlite    = Ponto Lite + Portal do Colaborador (documentos, recados, chat), sem folha, eSocial e recrutamento
   Quais telas cada plano abre fica em 06-ROTAS_PONTO.js (RH) e no bloco PORTAL_PLANOS do nexum_portal.html.
   Este módulo só cuida da cara: paleta verde e o nome do plano no menu, no RH, no Portal e no app de ponto.
   A última cor usada fica guardada no aparelho, para a tela de entrada já abrir verde.
   Voltar: tirar a linha <script> deste arquivo das três páginas.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nxPlanosLite) return;
  window.__nxPlanosLite = true;
  const LITE = { pontolite: { nome: 'Ponto Lite', sub: 'PONTO LITE' }, rhlite: { nome: 'NEXUM RH Lite', sub: 'RH LITE' } };
  window.NX_PLANOS_LITE = LITE;
  const CHAVE = 'nexum:plano-lite';
  const eng = (e) => { try { self.__eng && __eng(e); } catch (x) { /* segue */ } };
  const D = document, H = D.documentElement;

  /* Verde NEXUM Lite: mesma estrutura de cores do azul, trocando só o tom. */
  const css = `
html[data-nxplano=lite]{--ink:#0A2A1E;--ink2:#113B2B;--ink3:#1E5B43;--pri:#0F9D58;--pri-d:#0B7D45;--pri-s:#E3F5EB;--az:#0A2A1E;--az2:#123B2C;--ac:#16A862;--card:#0F3426}
html[data-nxplano=lite][data-theme=dark]{--pri-s:#123A2A;--pri-d:#7FD8A8}
html[data-nxplano=lite] .side .brand .marca,html[data-nxplano=lite] img.marca,html[data-nxplano=lite] .nx-logo,html[data-nxplano=lite] .p-logo{filter:hue-rotate(-78deg) saturate(1.05)}
html[data-nxplano=lite] .brand-sub{letter-spacing:.06em}
html[data-nxplano=lite] .nx-lite-tag{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;letter-spacing:.06em;padding:2px 7px;border-radius:99px;background:rgba(22,168,98,.16);color:#7FE0AE;border:1px solid rgba(22,168,98,.35)}`;
  try { const s = D.createElement('style'); s.id = 'nx-lite-css'; s.textContent = css; (D.head || H).appendChild(s); } catch (e) { eng(e); }

  function planoAtual() {
    try { if (typeof S !== 'undefined' && S && S.tenant) return S.tenant; } catch (e) { /* segue */ }
    try { if (typeof P !== 'undefined' && P && P.t) return P.t; } catch (e) { /* segue */ }
    try { if (typeof A !== 'undefined' && A && A.tenant) return A.tenant; } catch (e) { /* segue */ }
    return null;
  }
  function aplicar(k) {
    const p = LITE[k];
    if (p) { H.dataset.nxplano = 'lite'; H.dataset.nxplanoKey = k; } else { delete H.dataset.nxplano; delete H.dataset.nxplanoKey; }
    try { if (p) localStorage.setItem(CHAVE, k); else localStorage.removeItem(CHAVE); } catch (e) { /* segue */ }
    try {
      const sub = D.querySelector('.side .brand .brand-sub');
      if (sub) { if (!sub.dataset.nxOrig) sub.dataset.nxOrig = sub.textContent; sub.textContent = p ? p.sub : sub.dataset.nxOrig; }
    } catch (e) { eng(e); }
  }
  /* Abre já com a cor guardada (antes de entrar). */
  try { const g = localStorage.getItem(CHAVE); if (LITE[g]) aplicar(g); } catch (e) { /* segue */ }

  let ultimo = '__';
  function conferir() {
    const t = planoAtual();
    if (!t) return;
    const k = t.plano && LITE[t.plano] && !t.completo ? t.plano : '';
    const sub = D.querySelector('.side .brand .brand-sub');
    const subOk = !sub || !LITE[k] || sub.textContent === LITE[k].sub;
    if (k === ultimo && subOk) return;
    ultimo = k; aplicar(k);
  }
  setInterval(conferir, 1500);
  D.addEventListener('visibilitychange', conferir);
  setTimeout(conferir, 300);
})();
