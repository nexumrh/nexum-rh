/* NEXUM Portal: aviso de batida esquecida (27/12/2026).
   O servidor da NEXUM (versão BE-27-dez) confere as batidas de verdade e avisa no celular quem não registrou a saída
   ou a volta do intervalo. Quando o servidor está mandando esse aviso (plataforma/avisoBatida atualizado nas últimas 3 horas)
   e a empresa não desligou em Configurações > Batida esquecida, este arquivo tira da agenda de lembretes o aviso fixo
   "Esqueceu de registrar a saída?" (que saía mesmo quando a pessoa já tinha batido a saída no celular da loja),
   para a pessoa não receber dois. Sem o servidor novo, nada muda.
   No Perfil, o quadro Lembretes de ponto explica o aviso novo.
   Não mexe no registro do ponto nem na biometria. Voltar: tirar a linha deste arquivo do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof P === 'undefined') return;
  const FIXO = 'Esqueceu de registrar a saída?';
  let servidor = false, ultimaLeitura = 0;
  const desligadoNaEmpresa = () => { try { const nx = (P.cfg && P.cfg.nx) || {}; return !!(nx.batida && nx.batida.desligado === true); } catch (e) { return false; } };
  const ativo = () => servidor && !desligadoNaEmpresa();
  window.nxBatidaEsquecida = { ativo: () => ativo() };

  if (typeof p35Lembretes === 'function') {
    const p0 = p35Lembretes;
    p35Lembretes = function () {
      const l = p0.apply(this, arguments);
      return ativo() && Array.isArray(l) ? l.filter((x) => !(x && x.t === FIXO)) : l;
    };
  }

  async function conferir() {
    try {
      if (!(typeof FB_ON !== 'undefined' && FB_ON && typeof FB !== 'undefined' && FB.db && FB.auth && FB.auth.currentUser && P.c)) return;
      if (Date.now() - ultimaLeitura < 30 * 60e3) return;
      ultimaLeitura = Date.now();
      const s = await FB.db.doc('plataforma/avisoBatida').get();
      const d = s && s.exists ? s.data() : null, em = d ? Date.parse(d.em || '') : NaN;
      const antes = ativo();
      servidor = !isNaN(em) && Date.now() - em < 3 * 3600e3;
      if (ativo() !== antes && typeof pushAgenda === 'function') pushAgenda();
    } catch (e) { ultimaLeitura = 0; self.__eng && __eng(e); }
  }
  setInterval(conferir, 15000); setTimeout(conferir, 3000);

  /* Perfil: explica o aviso novo no quadro Lembretes de ponto */
  const TXT = 'Com as notificações ativadas, também chega um aviso quando a saída ou a volta do intervalo não foi registrada, mesmo com o aplicativo fechado. O aviso só lembra: se você já tinha saído, peça o ajuste com o horário certo.';
  function perfil() {
    const b = document.getElementById('pf-lb'); if (!b || document.getElementById('be27-txt')) return;
    const sec = b.closest('section'); if (!sec) return;
    const h = sec.querySelector('p.hint');
    const p = document.createElement('p'); p.className = 'hint'; p.id = 'be27-txt'; p.style.marginTop = '0'; p.textContent = TXT;
    if (h) h.insertAdjacentElement('afterend', p); else b.insertAdjacentElement('beforebegin', p);
  }
  if (typeof go === 'function') {
    const g0 = go;
    go = function (v) { const r = g0.apply(this, arguments); try { if (v === 'perfil') perfil(); } catch (e) { self.__eng && __eng(e); } return r; };
  }
})();
