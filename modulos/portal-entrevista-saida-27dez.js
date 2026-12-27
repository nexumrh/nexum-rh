/* Portal do Colaborador · Entrevista de desligamento (27/12/2026)
   Quando o RH registra a demissão, a entrevista chega ao Portal (coleção "saidas", status "enviada").
   O aviso no Início já existia; este arquivo troca o questionário por um mais completo e fácil de tocar no celular
   (motivo, notas de 0 a 10 para liderança, salário e benefícios, ambiente e empresa, se voltaria, se indicaria e
   comentários) e abre a entrevista sozinha uma vez por sessão, quando não há outra janela aberta.
   Grava só respostas, status e respondidaEm, como a regra do Firebase de "saidas" já permite (nada a colar).
   Não mexe na biometria nem no ponto.
   Para voltar: tirar a linha <script src="modulos/portal-entrevista-saida-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof mut !== 'function' || typeof saidaPend !== 'function') return;

  const D = document, q1 = (s, r) => (r || D).querySelector(s), qa = (s, r) => Array.from((r || D).querySelectorAll(s));
  const E = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));
  const MOTIVOS = [['Salário e benefícios', 'Salário e benefícios'], ['Outra proposta de emprego', 'Recebi outra proposta de emprego'],
    ['Relação com a gestão', 'Relação com a liderança'], ['Clima da equipe', 'Clima da equipe'], ['Jornada ou escala', 'Jornada ou escala de trabalho'],
    ['Distância ou transporte', 'Distância ou transporte'], ['Estudos', 'Estudos'], ['Motivos pessoais ou de saúde', 'Motivos pessoais ou de saúde'],
    ['Falta de crescimento', 'Falta de crescimento'], ['Iniciativa da empresa', 'A empresa decidiu pelo meu desligamento'], ['Outro', 'Outro motivo']];
  const NOTAS = [['notaGestao', 'Sua liderança direta'], ['notaSalario', 'Salário e benefícios'], ['notaAmbiente', 'Ambiente e equipe'], ['notaEmpresa', 'A empresa em geral']];
  const SN = [['sim', 'Sim'], ['talvez', 'Talvez'], ['nao', 'Não']];
  const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

  const grupo = (nome, itens, cls) => `<div class="ep27-op ${cls || ''}" role="radiogroup" data-g="${nome}">${itens.map(([v, l]) => `<button type="button" role="radio" aria-checked="false" data-v="${E(v)}">${E(l)}</button>`).join('')}</div>`;
  const escala = (k, l) => `<div class="ep27-n" data-k="${k}"><div class="ep27-nl">${E(l)}</div>${grupo(k, Array.from({ length: 11 }, (_, i) => [String(i), String(i)]), 'ep27-11')}<div class="ep27-nx"><span>Muito ruim</span><span>Excelente</span></div></div>`;

  window.responderSaida = function () {
    const sd = saidaPend(); if (!sd) return;
    const nome = String((P.c && P.c.nome) || '').split(' ')[0];
    modal('Entrevista de desligamento', `
      <div class="ep27">
        <p class="ep27-in">${nome ? `${E(nome)}, obrigado` : 'Obrigado'} pelo tempo com a gente. Suas respostas vão para o RH e ajudam a melhorar a empresa para quem fica. Responda com sinceridade: isso não muda nada nas suas verbas. Leva uns 2 minutos.</p>
        <section data-sec="motivo"><div class="ep27-q"><span>1</span>Qual foi o principal motivo da sua saída?</div>${grupo('motivo', MOTIVOS, 'ep27-lista')}</section>
        <section data-sec="notas"><div class="ep27-q"><span>2</span>De 0 a 10, que nota você dá para:</div>${NOTAS.map(([k, l]) => escala(k, l)).join('')}</section>
        <section data-sec="voltaria"><div class="ep27-q"><span>3</span>Voltaria a trabalhar aqui?</div>${grupo('voltaria', SN)}</section>
        <section data-sec="indicaria"><div class="ep27-q"><span>4</span>Indicaria a empresa para um amigo trabalhar?</div>${grupo('indicaria', SN)}</section>
        <section><div class="ep27-q"><span>5</span>O que poderíamos ter feito diferente? <small>(opcional)</small></div><textarea class="inp" id="ep27-c" maxlength="1500" rows="3"></textarea></section>
        <section><div class="ep27-q"><span>6</span>O que a empresa fazia bem? <small>(opcional)</small></div><textarea class="inp" id="ep27-p" maxlength="800" rows="2"></textarea></section>
      </div>`, {
      foot: '<button class="btn sec" data-close>Responder depois</button><button class="btn" id="ep27-ok">Enviar respostas</button>',
      onMount: (m) => {
        qa('.ep27-op', m).forEach((g) => qa('button', g).forEach((b) => b.onclick = () => {
          qa('button', g).forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
          g.dataset.val = b.dataset.v;
          const sec = g.closest('[data-k]') || g.closest('section'); if (sec) sec.classList.remove('ep27-falta');
        }));
        q1('#ep27-ok', m).onclick = () => {
          const val = (n) => { const g = q1(`.ep27-op[data-g="${n}"]`, m); return g ? g.dataset.val : undefined; };
          const faltam = [];
          if (!val('motivo')) faltam.push(q1('[data-sec="motivo"]', m));
          NOTAS.forEach(([k]) => { if (val(k) == null) faltam.push(q1(`[data-k="${k}"]`, m)); });
          if (!val('voltaria')) faltam.push(q1('[data-sec="voltaria"]', m));
          if (!val('indicaria')) faltam.push(q1('[data-sec="indicaria"]', m));
          qa('.ep27-falta', m).forEach((x) => x.classList.remove('ep27-falta'));
          if (faltam.length) {
            faltam.forEach((x) => x && x.classList.add('ep27-falta'));
            if (faltam[0]) faltam[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            toast(faltam.length === 1 ? 'Falta 1 resposta, marcada em vermelho.' : `Faltam ${faltam.length} respostas, marcadas em vermelho.`, true);
            return;
          }
          const r = { motivo: val('motivo'), voltaria: val('voltaria'), indicaria: val('indicaria'), comentario: q1('#ep27-c', m).value.trim().slice(0, 1500), positivo: q1('#ep27-p', m).value.trim().slice(0, 800), v: 2 };
          NOTAS.forEach(([k]) => { r[k] = Math.max(0, Math.min(10, parseInt(val(k), 10) || 0)); });
          mut('saidas', (lista) => { const t = lista.find((x) => x.id === sd.id); if (t) { t.respostas = r; t.status = 'respondida'; t.respondidaEm = new Date().toISOString(); } });
          modal('Respostas enviadas', `<div class="ep27-fim">${CHK}</div><p style="text-align:center;margin:0 0 6px"><b>Obrigado${nome ? ', ' + E(nome) : ''}!</b></p><p class="hint" style="text-align:center;margin:0">Suas respostas foram enviadas ao RH. Desejamos sucesso no seu próximo passo.</p>`, { size: 'sm', foot: '<button class="btn" data-close>Fechar</button>' });
          try { go(P.view); } catch (e) { }
        };
      }
    });
  };

  /* abre sozinha uma vez por sessão, sem passar por cima de outra janela */
  const CH = 'nexum:ep27:aberta';
  function abrirSozinha(tent) {
    const sd = saidaPend(); if (!sd) return;
    try { if (sessionStorage.getItem(CH) === sd.id) return; } catch (e) { }
    const root = q1('#modal-root');
    if (root && root.children.length) { if (tent < 8) setTimeout(() => abrirSozinha(tent + 1), 2500); return; }
    try { sessionStorage.setItem(CH, sd.id); } catch (e) { }
    window.responderSaida();
  }
  if (typeof bannerSaida === 'function') {
    const b0 = bannerSaida;
    window.bannerSaida = function (a) {
      const r = b0(a);
      try {
        const bx = q1('#ps-b', a);
        if (bx && !bx.dataset.ep27) {
          bx.dataset.ep27 = '1'; bx.classList.add('ep27-b');
          const t = q1('.hint', bx); if (t) t.textContent = 'O RH pediu a sua opinião sobre o tempo de trabalho com a gente. São 6 perguntas rápidas e não mudam nada nas suas verbas.';
          const bt = q1('#ps-a', bx); if (bt) { bt.textContent = 'Responder agora'; bt.onclick = () => window.responderSaida(); }
        }
        if (saidaPend()) setTimeout(() => abrirSozinha(0), 1800);
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }

  const st = D.createElement('style'); st.id = 'ep27-css';
  st.textContent = `
.ep27-in{margin:0 0 14px;color:var(--mut);line-height:1.5}
.ep27 section{margin:0 0 18px;border-radius:12px;transition:box-shadow .2s}
.ep27-q{font-weight:700;margin:0 0 10px;font-size:15px;display:flex;gap:8px;align-items:flex-start;line-height:1.35}
.ep27-q span{flex:none;width:22px;height:22px;border-radius:50%;background:var(--pri);color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center;margin-top:-1px}
.ep27-q small{font-weight:400;color:var(--mut)}
.ep27-op{display:flex;flex-wrap:wrap;gap:8px}
.ep27-op button{border:1.5px solid var(--line);background:transparent;color:var(--txt);border-radius:999px;padding:9px 14px;font:inherit;font-size:14px;cursor:pointer;min-height:40px}
.ep27-op button.on{border-color:var(--pri);background:var(--pri);color:#fff;font-weight:600}
.ep27-lista{flex-direction:column;gap:6px}.ep27-lista button{border-radius:10px;text-align:left;width:100%}
.ep27-n{margin:0 0 14px;padding:2px 0;border-radius:10px}
.ep27-nl{font-weight:600;font-size:14px;margin:0 0 6px}
.ep27-11{display:grid;grid-template-columns:repeat(11,1fr);gap:4px}
.ep27-11 button{padding:0;min-height:38px;border-radius:8px;font-variant-numeric:tabular-nums}
.ep27-nx{display:flex;justify-content:space-between;font-size:11.5px;color:var(--mut);margin-top:3px}
.ep27-falta{box-shadow:0 0 0 2px #C62D46;padding:8px}
.ep27 textarea{width:100%;resize:vertical}
.ep27-fim{width:58px;height:58px;border-radius:50%;margin:4px auto 12px;display:flex;align-items:center;justify-content:center;background:var(--ok);color:#fff}
.ep27-fim svg{width:30px;height:30px}
.ep27-b{border-width:1.5px}
@media (max-width:420px){.ep27-11{gap:3px}.ep27-11 button{min-height:36px;font-size:13px}}
`;
  D.head.appendChild(st);
})();
