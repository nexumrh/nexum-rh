/* NEXUM RH: guarda neste aparelho o código da proposta de mudança de plano que a empresa recebeu (tenants/{tid}.ofertaUpgrade.tok).
   Se um link da proposta chegar sem o código (cortado na mensagem ou aberto pelo app), a proposta.html abre esta proposta
   em vez da tela de link incompleto. Só guarda o código; não muda nada no banco. Voltar: tirar a linha <script> do index.html. */
(function () {
  'use strict';
  if (window.__rhPropLink) return; window.__rhPropLink = true;
  var feito = '';
  function guardar() {
    try {
      if (typeof FB_ON === 'undefined' || !FB_ON || !FB.tid || typeof S === 'undefined' || !S.user || feito === FB.tid) return;
      feito = FB.tid;
      FB.db.doc('tenants/' + FB.tid).get().then(function (d) {
        var o = d.exists ? d.data().ofertaUpgrade : null;
        try { if (o && o.tok && !o.aceitaEm && !o.recusadaEm) localStorage.setItem('nexum:propostaTok', String(o.tok)); else localStorage.removeItem('nexum:propostaTok'); } catch (e) { }
      }).catch(function () { feito = ''; });
    } catch (e) { self.__eng && __eng(e); }
  }
  setInterval(guardar, 20000); setTimeout(guardar, 4000);
  /* link para a proposta sem o código: completa com o código guardado */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="proposta.html"]'); if (!a) return;
    try { var u = new URL(a.href, location.href); if (u.searchParams.get('p')) return; var t = localStorage.getItem('nexum:propostaTok'); if (t) { u.searchParams.set('p', t); a.href = u.href; } } catch (er) { }
  }, true);
})();
