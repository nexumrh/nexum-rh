/* NEXUM RH · quais telas a empresa usa (27/12/2026, pedido da Wevellen: "Quais recursos cada empresa usa")
   - Guarda, para a NEXUM, quais telas do RH cada empresa abriu: o nome da tela, em quantos dias
     de uso de cada pessoa ela apareceu e quando foi a última vez. Nada sobre funcionários, só o nome da tela.
   - Fica num documento só por empresa, tenants/{empresa}/meta/uso, que a regra atual já deixa o RH gravar
     (admin, rh e gestor com a licença ativa). Somente leitura, contador e perfil Só ponto não gravam.
   - Para gastar pouco do Firebase: cada pessoa conta cada tela uma vez por dia, e as telas novas do dia
     vão juntas numa gravação (no máximo uma a cada 30 segundos, e ao sair da página).
   - O Painel do Dono lê em Clientes > Uso dos recursos.
   Para voltar: tirar a linha <script src="modulos/rh-uso-telas-27dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__rhUso27) return;
  if (typeof S === 'undefined' || typeof go !== 'function') return;
  window.__rhUso27 = 1;

  const ESPERA = 30000;
  let fila = {}, timer = 0, ultimaGrav = 0;
  const hojeIso = () => { const d = new Date(Date.now() - 3 * 3600e3); return d.toISOString().slice(0, 10); };
  const chaveDia = () => `nx:uso27:${(S.tenant || {}).id}:${(S.user || {}).id || ''}:${hojeIso()}`;
  const vistas = () => { try { return JSON.parse(localStorage.getItem(chaveDia()) || '[]'); } catch (e) { return []; } };
  const okRota = (r) => typeof r === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(r);

  function pode() {
    try {
      if (typeof FB_ON === 'undefined' || !FB_ON || !FB.db || !S.tenant || !S.user || typeof DEMO !== 'undefined' && DEMO) return false;
      if (S.user.contador || S.user.robo || !['admin', 'rh', 'gestor'].includes(S.user.role)) return false;
      return typeof licenca !== 'function' || licenca().ativa;
    } catch (e) { return false; }
  }
  function nomeDe(r) {
    try { const n = (typeof NAV !== 'undefined' ? NAV : []).find((x) => x && x[0] === r); return n ? String(n[1] || '').slice(0, 60) : ''; } catch (e) { return ''; }
  }
  function marcar(r) {
    if (!okRota(r) || !pode()) return;
    const v = vistas();
    if (v.includes(r) || fila[r]) return;
    fila[r] = nomeDe(r) || r;
    clearTimeout(timer);
    timer = setTimeout(gravar, Math.max(1500, ESPERA - (Date.now() - ultimaGrav)));
  }
  async function gravar() {
    const rotas = Object.keys(fila);
    if (!rotas.length || !pode()) { fila = {}; return; }
    const agora = new Date().toISOString(), FV = firebase.firestore.FieldValue, dados = { em: agora, telas: {} };
    rotas.forEach((r) => { dados.telas[r] = { n: FV.increment(1), ult: agora, nome: fila[r] }; });
    const lote = fila; fila = {}; ultimaGrav = Date.now();
    try {
      await FB.db.doc(`tenants/${S.tenant.id}/meta/uso`).set(dados, { merge: true });
      const v = vistas(); rotas.forEach((r) => v.includes(r) || v.push(r));
      localStorage.setItem(chaveDia(), JSON.stringify(v.slice(-120)));
      // limpa as marcas de dias anteriores
      try { Object.keys(localStorage).filter((k) => k.startsWith('nx:uso27:') && !k.endsWith(hojeIso())).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ok */ }
    } catch (e) {
      // sem permissão (licença vencida, perfil sem gravação): não tenta de novo hoje
      if (e && /permission/i.test(e.code || e.message || '')) { const v = vistas(); Object.keys(lote).forEach((r) => v.includes(r) || v.push(r)); try { localStorage.setItem(chaveDia(), JSON.stringify(v)); } catch (x) { /* ok */ } }
    }
  }
  const g0 = go;
  go = function (v) { const r = g0.apply(this, arguments); try { marcar(String(v || S.view || '')); } catch (e) { /* ok */ } return r; };
  addEventListener('pagehide', () => { if (Object.keys(fila).length) { clearTimeout(timer); gravar(); } });
  setTimeout(() => { try { if (S && S.view) marcar(S.view); } catch (e) { /* ok */ } }, 4000);
  window.nxUsoTelas27 = { marcar, gravar, _fila: () => fila };
})();
