/* =====================================================================
   NEXUM RH > Ideias e melhorias: três etapas (29/12/2026, pedido da Wevellen)
   Antes eram quatro (Votação, Vamos fazer, Fazendo, Pronto). Agora:
     Votação            = nova e em análise
     Em desenvolvimento = planejada e fazendo (as duas de antes juntas)
     Concluído          = feita
   Nada muda no banco: as ideias gravadas continuam com o status de antes,
   só a tela mostra a etapa nova. O Painel do Dono passa a gravar 'fazendo'
   para Em desenvolvimento (ideias-etapas-29dez.js no adm-nexum).
   - Abas: Votação, Em desenvolvimento, Concluído, Da minha empresa.
   - Linha de etapas com a bolinha antes de cada nome (antes a bolinha
     aparecia grudada depois do nome anterior).
   - Aviso a quem votou quando a ideia entra em desenvolvimento, venha ela
     de Vamos fazer ou de Fazendo, uma vez por ideia (usa a mesma lista do
     aviso de 27/12, então quem já foi avisado não é avisado de novo).
   Precisa do modulos/rh-ideias-27dez.js carregado antes.
   Voltar: tirar a linha <script src="modulos/rh-ideias-etapas-29dez.js"> do
   index.html e do src/rh/index.modelo.html (volta a tela de 27/12).
   ===================================================================== */
(function () {
  'use strict';
  if (window.__ideias29 || !window.__ideias27 || typeof vSug !== 'function' || typeof SUG_ST === 'undefined') return;
  window.__ideias29 = 1;
  const W = window;
  try {
    SUG_ST.nova = ['', 'Votação']; SUG_ST.analise = ['pri', 'Em análise'];
    SUG_ST.planejada = ['pri', 'Em desenvolvimento']; SUG_ST.fazendo = ['pri', 'Em desenvolvimento'];
    SUG_ST.feita = ['ok', 'Concluído']; SUG_ST.recusada = ['mut', 'Não será feita agora'];
  } catch (e) { }
  const DEV = ['planejada', 'fazendo'];
  const ABERTAS = ['nova', 'analise', 'planejada', 'fazendo'];
  const ETAPAS = [['nova', 'Votação'], ['dev', 'Em desenvolvimento'], ['feita', 'Concluído']];
  const ABAS = [['top', 'Votação'], ['dev', 'Em desenvolvimento'], ['feita', 'Concluído'], ['minhas', 'Da minha empresa']];
  const FILTRO = (o) => ({ top: x => ['nova', 'analise'].includes(x.status || 'nova'), dev: x => DEV.includes(x.status), feita: x => x.status === 'feita', minhas: x => x.tid === o });
  // abas de antes (guardadas em S.sugAba por outros avisos) caem na etapa nova
  const abaDe = a => ({ plan: 'dev', planejada: 'dev', fazendo: 'dev' }[a] || a);
  const UP = '<path d="m6 15 6-6 6 6"/>';
  const sv = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 16}" height="${n || 16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  vSug = async function (a) {
    a.innerHTML = '<p class="hint">Carregando…</p>';
    let e = [];
    try { e = await lerSugestoes(); } catch (x) { a.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível carregar as ideias (${esc(x.code || x.message)}).</p></section>`; return; }
    const o = S.tenant.id, sa = abaDe(S.sugAba), t = ABAS.some(x => x[0] === sa) ? sa : 'top', F = FILTRO(o);
    const conta = k => e.filter(F[k]).length;
    const l = e.filter(F[t]).sort((x, y) => t === 'feita' ? (y.feitaEm || '').localeCompare(x.feitaEm || '') : (y.votos || []).length - (x.votos || []).length || (y.criadoEm || '').localeCompare(x.criadoEm || ''));
    const vazio = { top: 'Seja a primeira empresa a sugerir uma melhoria.', dev: 'Nenhuma ideia em desenvolvimento agora.', feita: 'As ideias concluídas aparecem aqui.', minhas: 'Sua empresa ainda não sugeriu nada.' }[t];
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Ideias e melhorias</h2><p class="hint" style="margin:0">Peça o que falta no NEXUM e vote nas ideias de outras empresas. As mais votadas entram primeiro na fila. Cada empresa tem um voto por ideia, e quem votou recebe um aviso quando a ideia entra em desenvolvimento e quando é concluída.</p></div><button class="btn" id="sg-n">Nova ideia</button></div>
      <div class="id29-et">${ETAPAS.map(([k, n], i) => `${i ? '<i class="id29-l" aria-hidden="true"></i>' : ''}<span class="id29-p id29-${k}">${esc(n)}</span>`).join('')}</div></section>
    <div class="tabs">${ABAS.map(([k, n]) => `<button data-a="${k}" class="${t === k ? 'on' : ''}">${n}${conta(k) ? ` <span class="id27-n">${conta(k)}</span>` : ''}</button>`).join('')}</div>
    ${l.length ? l.map(x => {
      const meu = (x.votos || []).includes(o), st = SUG_ST[x.status] || SUG_ST.nova, pode = ABERTAS.includes(x.status || 'nova');
      return `<section class="panel sg-i"><button class="sg-v ${meu ? 'on' : ''}" data-vt="${x.id}" ${pode ? '' : 'disabled'} aria-pressed="${meu}" aria-label="${meu ? 'Tirar meu voto' : 'Votar'}">${sv(UP, 18)}<b>${(x.votos || []).length}</b></button><div style="flex:1;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:15.5px">${esc(x.titulo)}</b>${(x.status || 'nova') !== 'nova' ? `<span class="pill ${st[0]}">${st[1]}</span>` : ''}${x.tid === o ? '<span class="pill">Sua empresa</span>' : ''}${meu && x.status !== 'feita' ? '<span class="pill ok">Você votou</span>' : ''}</div>${x.texto ? `<p style="margin:6px 0 0;white-space:pre-wrap">${esc(x.texto)}</p>` : ''}${x.resposta ? `<div class="sg-r"><b>Resposta da NEXUM:</b> ${esc(x.resposta)}</div>` : ''}<div class="hint" style="margin-top:6px">${x.status === 'feita' && x.feitaEm ? 'Concluída em ' + fdP(x.feitaEm) : fdP(x.criadoEm)}</div></div></section>`;
    }).join('') : `<div class="panel empty"><b>${t === 'feita' ? 'Nada aqui ainda' : 'Nenhuma ideia'}</b>${vazio}</div>`}`;
    $$('.tabs button', a).forEach(b => b.onclick = () => { S.sugAba = b.dataset.a; vSug(a); });
    $$('[data-vt]', a).forEach(b => b.onclick = async () => {
      const x = e.find(y => y.id === b.dataset.vt), ja = (x.votos || []).includes(o), n = ja ? x.votos.filter(y => y !== o) : [...(x.votos || []), o];
      b.disabled = true;
      try { if (FB_ON) await FB.db.doc(`sugestoes/${x.id}`).update({ votos: n }); x.votos = n; audit(`${ja ? 'Retirou o voto da' : 'Votou na'} ideia "${x.titulo}"`); vSug(a); }
      catch (y) { b.disabled = false; toast('Não foi possível votar: ' + (y.code || y.message), true); }
    });
    $('#sg-n', a).onclick = () => novaSugestao(a, e);
    try { localStorage.setItem(`nexum:sug:${o}`, new Date().toISOString()); } catch (y) { }
    const bd = $('#bdg-sug'); if (bd) bd.textContent = '';
  };

  /* aviso a quem votou quando a ideia entra em desenvolvimento (planejada ou fazendo).
     Roda antes do aviso de 27/12 e anota as ideias na mesma lista dele, para não avisar duas vezes. */
  if (typeof avisarSugestoesFeitas === 'function') {
    const ant = avisarSugestoesFeitas;
    avisarSugestoesFeitas = async function () {
      let novas = [];
      try {
        if (FB_ON && S.user && !S.user.contador && S.tenant) {
          const k = `nexum:sugfazendo:${S.tenant.id}`, k29 = `nexum:sugdev29:${S.tenant.id}`;
          let g27 = null, g29 = null;
          try { g27 = localStorage.getItem(k); g29 = localStorage.getItem(k29); } catch (y) { }
          const lst = s => { try { return JSON.parse(s || '[]'); } catch (y) { return []; } };
          const vistos = [...new Set(lst(g27).concat(lst(g29)))];
          const l = (await lerSugestoes()).filter(x => DEV.includes(x.status) && (x.votos || []).includes(S.tenant.id));
          novas = l.filter(x => !vistos.includes(x.id));
          const tudo = JSON.stringify(vistos.concat(novas.map(x => x.id)).slice(-200));
          try { localStorage.setItem(k, tudo); localStorage.setItem(k29, tudo); } catch (y) { }
          // primeira vez neste aparelho (nenhuma das duas listas): só guarda, sem aviso
          if (g27 === null && g29 === null) novas = [];
        }
      } catch (y) { novas = []; self.__eng && __eng(y); }
      await ant.apply(this, arguments);
      try {
        if (!novas.length) return;
        if (typeof notificar === 'function') novas.forEach(x => notificar({ id: `sgf27_${x.id}`, tipo: 'sug', titulo: 'Uma ideia que você votou entrou em desenvolvimento', texto: `"${x.titulo || ''}"${x.resposta ? ' · ' + x.resposta : ''}`, rota: 'sug', botao: 'Ver ideias' }));
        setTimeout(() => {
          if ($('#modal-root').innerHTML) return;
          modal('Ideia em desenvolvimento', `<p style="margin-top:0">${novas.length > 1 ? 'Estas ideias que a sua empresa votou entraram' : 'Esta ideia que a sua empresa votou entrou'} em desenvolvimento. Você recebe outro aviso quando for concluída:</p><ul class="list">${novas.map(x => `<li><div class="t"><div><b>${esc(x.titulo)}</b></div>${x.resposta ? `<div>${esc(x.resposta)}</div>` : ''}</div></li>`).join('')}</ul>`,
            { size: 'sm', foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="sf29-v">Ver ideias</button>', onMount: m => { $('#sf29-v', m).onclick = () => { closeModal(); S.sugAba = 'dev'; go('sug'); }; } });
        }, 6500);
      } catch (y) { self.__eng && __eng(y); }
    };
  }
  if (!document.getElementById('id29-css')) document.head.insertAdjacentHTML('beforeend', `<style id="id29-css">
.id29-et{display:flex;flex-wrap:wrap;gap:6px 0;align-items:center;margin-top:12px;font-size:12.5px;font-weight:600;color:var(--mut)}
.id29-p{display:inline-flex;align-items:center;white-space:nowrap}
.id29-p::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:var(--mut);margin-right:6px;opacity:.5}
.id29-dev::before{background:var(--pri);opacity:1}.id29-feita::before{background:var(--ok,#15803D);opacity:1}
.id29-l{display:inline-block;width:22px;height:2px;background:var(--line);margin:0 10px}
</style>`);
  W.nxIdeias29 = { abas: ABAS, etapas: ETAPAS };
})();
