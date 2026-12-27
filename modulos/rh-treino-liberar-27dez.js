/* =====================================================================
   NEXUM RH: treinamento liberado pela NEXUM ou mandado de novo (27/12/2026).
   No Painel do Dono > Treinamento dos clientes, a NEXUM pode:
   - liberar a empresa sem treinamento (campo "liberado" em
     tenants/{empresa}/meta/treinamento): o sistema deixa de travar;
   - mandar o treinamento de novo (campos "rodada" e "refazer"): as aulas
     voltam para zero e, se a NEXUM pediu para travar, o sistema só libera
     quando terminarem.
   Aqui o RH passa a respeitar isso: conta a liberação na trava, ignora as
   aulas guardadas no aparelho quando a rodada mudou e mostra o aviso certo.
   Voltar: tirar a linha <script src="modulos/rh-treino-liberar-27dez.js">
   do index.html e do src/rh/index.modelo.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rhTl27) return;
  window.__rhTl27 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const rodadaDoc = () => { try { return +((CURSO && CURSO.doc && CURSO.doc.rodada) || 0); } catch (e) { return 0; } };

  /* 1. a liberação sem treinamento conta como treinamento concluído na trava */
  if (typeof treinoConcluido49 === 'function') {
    const _tc = treinoConcluido49;
    treinoConcluido49 = function () {
      try { if (CURSO && CURSO.doc && CURSO.doc.liberado && CURSO.doc.liberado.em) return true; } catch (e) { eng(e); }
      return _tc.apply(this, arguments);
    };
  }

  /* 2. treinamento de novo: as aulas guardadas no aparelho são da rodada anterior */
  if (typeof cursoCarregar === 'function' && typeof cursoKey === 'function') {
    const _cc = cursoCarregar;
    cursoCarregar = async function (o) {
      if (CURSO && !o && CURSO.tid === (S.tenant || {}).id) return CURSO;
      let local = null;
      try { local = JSON.parse(localStorage.getItem(cursoKey()) || 'null'); } catch (e) { eng(e); }
      const r = await _cc.apply(this, arguments);
      try {
        const rod = rodadaDoc();
        if (rod && local && +(local.rodada || 0) !== rod) {
          // refaz o "eu" só com o que está no servidor (o que veio do aparelho era da rodada anterior)
          const srv = ((CURSO.doc || {}).users || {})[cursoUid()] || {};
          CURSO.eu = Object.assign({ feitas: {}, pos: {} }, srv);
          CURSO.eu.feitas = Object.assign({}, srv.feitas || {});
          CURSO.eu.pos = Object.assign({}, srv.pos || {});
          try { localStorage.setItem(cursoKey(), JSON.stringify({ feitas: CURSO.eu.feitas, pos: CURSO.eu.pos, rodada: rod })); } catch (e) { eng(e); }
        }
      } catch (e) { eng(e); }
      return CURSO || r;
    };
  }
  if (typeof cursoSalvar === 'function' && typeof cursoKey === 'function') {
    const _cs = cursoSalvar;
    cursoSalvar = async function () {
      const r = await _cs.apply(this, arguments);
      try {
        if (CURSO && CURSO.eu) localStorage.setItem(cursoKey(), JSON.stringify({ feitas: CURSO.eu.feitas || {}, pos: CURSO.eu.pos || {}, rodada: rodadaDoc() }));
      } catch (e) { eng(e); }
      return r;
    };
  }

  /* 3. aviso da trava quando a NEXUM mandou o treinamento de novo */
  function ajustaFaixa() {
    try {
      const f = document.querySelector('#view .gate49'); if (!f || f.dataset.tl27) return;
      const rf = CURSO && CURSO.doc && CURSO.doc.refazer; if (!rf || !rf.em) return;
      f.dataset.tl27 = '1';
      const b = f.querySelector('b'); if (b) b.textContent = 'A NEXUM liberou o treinamento de novo: termine para liberar o sistema';
    } catch (e) { eng(e); }
  }
  if (typeof gateFaixa49 === 'function') {
    const _gf = gateFaixa49;
    gateFaixa49 = function () { const r = _gf.apply(this, arguments); ajustaFaixa(); return r; };
  }
})();
