/* =====================================================================
   NEXUM RH > Ideias e melhorias com votação (27/12/2026, pedido da Wevellen, item 13)
   A tela "Sugestões e melhorias" já existia (sugestoes, um voto por empresa,
   aviso quando fica Feita). Aqui ela passa a mostrar as etapas que a NEXUM
   marca no Painel do Dono: Vamos fazer, Fazendo e Pronto.
   - Abas: Mais votadas (novas e em análise), Vamos fazer, Fazendo, Prontas,
     Da minha empresa. Dá para votar até a ideia ficar pronta.
   - Aviso: quem votou já recebia o aviso quando a ideia ficava pronta
     (avisarSugestoesFeitas). Agora também recebe um aviso quando a NEXUM
     começa a fazer (status 'fazendo'), uma vez por ideia.
   Sem regra nova: o voto usa a mesma regra de antes (votoOk).
   Voltar: tirar a linha <script src="modulos/rh-ideias-27dez.js"> do index.html
   e do src/rh/index.modelo.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__ideias27 || typeof vSug !== 'function' || typeof SUG_ST === 'undefined') return;
  window.__ideias27 = 1;
  const W = window;
  try {
    SUG_ST.nova = ['', 'Nova']; SUG_ST.analise = ['pri', 'Em análise']; SUG_ST.planejada = ['warn', 'Vamos fazer'];
    SUG_ST.fazendo = ['pri', 'Fazendo']; SUG_ST.feita = ['ok', 'Pronto']; SUG_ST.recusada = ['mut', 'Não será feita agora'];
  } catch (e) { }
  const ABERTAS = ['nova', 'analise', 'planejada', 'fazendo'];
  const ABAS = [['top', 'Mais votadas'], ['plan', 'Vamos fazer'], ['fazendo', 'Fazendo'], ['feita', 'Prontas'], ['minhas', 'Da minha empresa']];
  const FILTRO = (o) => ({ top: x => ['nova', 'analise'].includes(x.status || 'nova'), plan: x => x.status === 'planejada', fazendo: x => x.status === 'fazendo', feita: x => x.status === 'feita', minhas: x => x.tid === o });
  const UP = '<path d="m6 15 6-6 6 6"/>';
  const sv = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 16}" height="${n || 16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  vSug = async function (a) {
    a.innerHTML = '<p class="hint">Carregando…</p>';
    let e = [];
    try { e = await lerSugestoes(); } catch (x) { a.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível carregar as ideias (${esc(x.code || x.message)}).</p></section>`; return; }
    const o = S.tenant.id, t = ABAS.some(x => x[0] === S.sugAba) ? S.sugAba : 'top', F = FILTRO(o);
    const conta = k => e.filter(F[k]).length;
    const l = e.filter(F[t]).sort((x, y) => t === 'feita' ? (y.feitaEm || '').localeCompare(x.feitaEm || '') : (y.votos || []).length - (x.votos || []).length || (y.criadoEm || '').localeCompare(x.criadoEm || ''));
    const vazio = { top: 'Seja a primeira empresa a sugerir uma melhoria.', plan: 'Quando a NEXUM escolher as próximas ideias, elas aparecem aqui.', fazendo: 'Nenhuma ideia em produção agora.', feita: 'As ideias prontas aparecem aqui.', minhas: 'Sua empresa ainda não sugeriu nada.' }[t];
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Ideias e melhorias</h2><p class="hint" style="margin:0">Peça o que falta no NEXUM e vote nas ideias de outras empresas. As mais votadas entram primeiro na fila. Cada empresa tem um voto por ideia, e quem votou recebe um aviso quando a NEXUM começa a fazer e quando fica pronta.</p></div><button class="btn" id="sg-n">Nova ideia</button></div>
      <div class="id27-et">${[['nova', 'Votação'], ['planejada', 'Vamos fazer'], ['fazendo', 'Fazendo'], ['feita', 'Pronto']].map(([k, n], i) => `<span class="id27-p id27-${k}">${i ? '<i aria-hidden="true"></i>' : ''}${esc(n)}</span>`).join('')}</div></section>
    <div class="tabs">${ABAS.map(([k, n]) => `<button data-a="${k}" class="${t === k ? 'on' : ''}">${n}${conta(k) ? ` <span class="id27-n">${conta(k)}</span>` : ''}</button>`).join('')}</div>
    ${l.length ? l.map(x => {
      const meu = (x.votos || []).includes(o), st = SUG_ST[x.status] || SUG_ST.nova, pode = ABERTAS.includes(x.status || 'nova');
      return `<section class="panel sg-i"><button class="sg-v ${meu ? 'on' : ''}" data-vt="${x.id}" ${pode ? '' : 'disabled'} aria-pressed="${meu}" aria-label="${meu ? 'Tirar meu voto' : 'Votar'}">${sv(UP, 18)}<b>${(x.votos || []).length}</b></button><div style="flex:1;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:15.5px">${esc(x.titulo)}</b>${(x.status || 'nova') !== 'nova' ? `<span class="pill ${st[0]}">${st[1]}</span>` : ''}${x.tid === o ? '<span class="pill">Sua empresa</span>' : ''}${meu && x.status !== 'feita' ? '<span class="pill ok">Você votou</span>' : ''}</div>${x.texto ? `<p style="margin:6px 0 0;white-space:pre-wrap">${esc(x.texto)}</p>` : ''}${x.resposta ? `<div class="sg-r"><b>Resposta da NEXUM:</b> ${esc(x.resposta)}</div>` : ''}<div class="hint" style="margin-top:6px">${x.status === 'feita' && x.feitaEm ? 'Pronta em ' + fdP(x.feitaEm) : fdP(x.criadoEm)}</div></div></section>`;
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

  /* aviso para quem votou quando a NEXUM começa a fazer (o de "pronto" já existia) */
  if (typeof avisarSugestoesFeitas === 'function') {
    const orig = avisarSugestoesFeitas;
    avisarSugestoesFeitas = async function () {
      await orig.apply(this, arguments);
      try {
        if (!FB_ON || !S.user || S.user.contador || !S.tenant) return;
        // na primeira vez neste aparelho só guarda o que já está em andamento (sem aviso); depois avisa cada ideia nova uma vez
        const k = `nexum:sugfazendo:${S.tenant.id}`; let guardado = null;
        try { guardado = localStorage.getItem(k); } catch (y) { }
        let vistos = []; try { vistos = JSON.parse(guardado || '[]'); } catch (y) { }
        const l = (await lerSugestoes()).filter(x => x.status === 'fazendo' && (x.votos || []).includes(S.tenant.id));
        const novas = l.filter(x => !vistos.includes(x.id));
        try { localStorage.setItem(k, JSON.stringify(vistos.concat(novas.map(x => x.id)).slice(-200))); } catch (y) { }
        if (guardado === null || !novas.length) return;
        if (typeof notificar === 'function') novas.forEach(x => notificar({ id: `sgf27_${x.id}`, tipo: 'sug', titulo: 'Começamos a fazer uma ideia que você votou', texto: `"${x.titulo || ''}"${x.resposta ? ' · ' + x.resposta : ''}`, rota: 'sug', botao: 'Ver ideias' }));
        setTimeout(() => {
          if ($('#modal-root').innerHTML) return;
          modal('A NEXUM começou a fazer', `<p style="margin-top:0">${novas.length > 1 ? 'Estas ideias que a sua empresa votou estão' : 'Esta ideia que a sua empresa votou está'} sendo feita agora. Você recebe outro aviso quando ficar pronta:</p><ul class="list">${novas.map(x => `<li><div class="t"><div><b>${esc(x.titulo)}</b></div>${x.resposta ? `<div>${esc(x.resposta)}</div>` : ''}</div></li>`).join('')}</ul>`,
            { size: 'sm', foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="sf27-v">Ver ideias</button>', onMount: m => { $('#sf27-v', m).onclick = () => { closeModal(); S.sugAba = 'fazendo'; go('sug'); }; } });
        }, 6500);
      } catch (y) { self.__eng && __eng(y); }
    };
  }
  try { const n = NAV.find(x => x[0] === 'sug'); if (n) n[1] = 'Ideias e melhorias'; } catch (e) { }
  if (!document.getElementById('id27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="id27-css">
.id27-et{display:flex;flex-wrap:wrap;gap:6px 0;align-items:center;margin-top:12px;font-size:12.5px;font-weight:600;color:var(--mut)}
.id27-p{display:inline-flex;align-items:center}.id27-p i{display:inline-block;width:22px;height:2px;background:var(--line);margin:0 8px}
.id27-p::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--mut);margin-right:6px;opacity:.5}
.id27-planejada::before{background:var(--warn,#B45309);opacity:1}.id27-fazendo::before{background:var(--pri);opacity:1}.id27-feita::before{background:var(--ok,#15803D);opacity:1}
.id27-n{display:inline-block;min-width:18px;padding:0 6px;border-radius:99px;background:var(--line);font-size:11.5px;line-height:18px;text-align:center;margin-left:4px}
.sg-v svg{display:block;margin:0 auto}
</style>`);
  W.nxIdeias27 = { abas: ABAS };
})();
