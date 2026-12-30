/* Regras do ponto definidas pelo RH (30/12), em NEXUM RH > Painel Tempo Real > Equipe > Celular de ponto:
   - Ponto só pelo celular da loja: o Portal deixa de bater o ponto (config.nx.ponto.portal === false).
   - Horário para bater o ponto (config.nx.ponto.horario: {ativo, ini, fim}): vale para o Portal e para o celular da loja.
     Aceita horário que vira a noite (ex.: das 22:00 às 06:00). A hora é a do fuso da empresa.
   Não muda nada no cálculo do ponto nem nas marcações já feitas. Voltar: tirar a linha deste arquivo do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof registrarPonto !== 'function' || typeof P === 'undefined') return;
  const regras = () => (((P.cfg || {}).nx || {}).ponto) || {};
  const min = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  function agoraHHMM() {
    try { if (typeof nxHhmmFuso === 'function') return nxHhmmFuso(new Date()); } catch (e) { /* segue */ }
    const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  /* dentro do horário? (ini > fim = passa da meia-noite) */
  function noHorario(h) {
    const i = min(h.ini), f = min(h.fim), a = min(agoraHHMM());
    if (i == null || f == null || a == null || i === f) return true;
    return i < f ? (a >= i && a <= f) : (a >= i || a <= f);
  }
  /* devolve o motivo do bloqueio, ou '' se pode bater */
  function bloqueio() {
    const r = regras();
    if (r.portal === false) return 'Nesta empresa o ponto é batido só no celular da loja. Procure o celular de ponto na sua loja.';
    const h = r.horario || {};
    if (h.ativo && !noHorario(h)) return `O ponto só pode ser batido das ${h.ini} às ${h.fim}. Se precisar registrar fora desse horário, fale com o RH.`;
    return '';
  }
  window.nxPontoBloqueio = bloqueio;

  const original = registrarPonto;
  registrarPonto = async function () {
    const b = bloqueio();
    if (b) return toast(b, true);
    return original.apply(this, arguments);
  };

  if (typeof vPonto === 'function') {
    const v0 = vPonto;
    vPonto = function (a) {
      const r = v0.apply(this, arguments);
      try {
        const b = bloqueio(), el = a && a.querySelector ? a : document.getElementById('view');
        if (b && el && !el.querySelector('#pr30')) {
          const d = document.createElement('div');
          d.id = 'pr30'; d.className = 'alert warn'; d.setAttribute('role', 'status'); d.style.marginBottom = '12px';
          d.innerHTML = '<span style="flex:1"></span>'; d.firstChild.textContent = b;
          el.prepend(d);
          const btn = el.querySelector('#pc-reg');
          if (btn && regras().portal === false) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
        }
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }
})();
