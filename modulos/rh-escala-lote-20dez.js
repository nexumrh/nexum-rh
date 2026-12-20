/* NEXUM RH - Troca de escala em lote, tudo de uma vez (20/12/2026)
   O Assistente da 5x2 (rh-escala-5x2.js) já trocava a escala em lote, mandava o aditivo e gerava o S-2206,
   em três passos. Este arquivo põe no topo do assistente um botão que faz os três de uma vez:
   troca a escala de todos que estão fora da regra pela escala sugerida, manda o aditivo para assinar
   no Portal e baixa os XML do S-2206 para o contador.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  const A = window.nxAssistente5x2;
  if (!A || typeof VIEWS65 === 'undefined' || !VIEWS65.escala5x2) return;
  const ID = 'escala5x2', cfg = () => S.data.config;
  const ico = (n, t) => (typeof nxIco === 'function' ? nxIco(n, t) : '');
  const dataRef = () => { const h = iso(hoje()); return h < LEI5X2.ini42 ? LEI5X2.ini42 : h; };
  const nomeEsc = (id) => (listaEscalas(cfg()).find((e) => e.id === id) || {}).nome || '';

  function plano(ref) {
    const lf = A.fora(ref);
    return lf.map((c) => ({ c, s: A.sugerida(c, ref) }));
  }
  function painel(el, voltar) {
    if ($('#xl-p', el)) return;
    const ref = dataRef(), pl = plano(ref), pode = typeof podeEditar === 'function' ? podeEditar() && can('admin', 'rh') : true;
    if (!pl.length || !pode) return;
    const sem = pl.filter((x) => !x.s), grupos = {};
    pl.filter((x) => x.s).forEach((x) => { (grupos[x.s.id] = grupos[x.s.id] || []).push(x.c); });
    const h = `<section class="panel" id="xl-p" style="border-left:4px solid var(--pri)"><h2 style="margin:0 0 6px">${ico('relogio')} Passar todos para a 5x2 de uma vez</h2>
<p style="margin:0 0 8px">${pl.length} funcionário${pl.length > 1 ? 's estão' : ' está'} fora da regra. Com um clique o NEXUM troca a escala de todos pela escala sugerida, manda o aditivo para cada um assinar no Portal e baixa os arquivos do S-2206 para o contador.</p>
${Object.keys(grupos).length ? `<ul class="list" style="margin:0 0 8px">${Object.entries(grupos).map(([id, cs]) => `<li><div class="t"><div>${esc(nomeEsc(id))} · ${cs.length} pessoa${cs.length > 1 ? 's' : ''}</div><div>${esc(cs.map((c) => c.nome.split(' ')[0]).join(', '))}</div></div></li>`).join('')}</ul>` : ''}
${sem.length ? `<p class="note">Sem escala sugerida para ${esc(sem.map((x) => x.c.nome.split(' ')[0]).join(', '))}: nenhuma escala cadastrada cabe no limite. Adicione as escalas 5x2 prontas no passo 1 abaixo.</p>` : ''}
<div class="row" style="gap:12px;align-items:end;flex-wrap:wrap"><div class="fld" style="margin:0"><label for="xl-d">Vale a partir de</label><input class="inp" type="date" id="xl-d" value="${ref}"></div>
<label class="row hint" style="gap:6px"><input type="checkbox" id="xl-a" checked> Mandar o aditivo para assinar no Portal</label>
<label class="row hint" style="gap:6px"><input type="checkbox" id="xl-x" checked> Baixar os S-2206 para o contador</label>
<span class="sp"></span><button class="btn" id="xl-ok" ${pl.length - sem.length ? '' : 'disabled'}>Passar ${pl.length - sem.length} para a 5x2</button></div>
<p class="hint" style="margin:8px 0 0">O aditivo é um modelo: revise o texto no passo 2 antes de mandar. O salário não muda.</p></section>`;
    el.insertAdjacentHTML('afterbegin', h);
    $('#xl-ok', el).onclick = () => {
      const data = $('#xl-d', el).value || ref, aditivo = $('#xl-a', el).checked, xml = $('#xl-x', el).checked;
      const alvo = plano(data).filter((x) => x.s).map((x) => ({ c: x.c, para: x.s.id }));
      if (!alvo.length) return toast('Ninguém fora da regra nessa data.', !0);
      confirmar(`Trocar a escala de ${alvo.length} funcionário${alvo.length > 1 ? 's' : ''} a partir de ${fd(data)}${aditivo ? ', mandar o aditivo para assinar no Portal' : ''}${xml ? ' e baixar os S-2206' : ''}?`, () => {
        const n = A.trocar(alvo, data, 'Adequação à EC 141/2026 (fim da escala 6x1), troca em lote');
        let ad = 0, semPortal = 0;
        const cs = alvo.map((x) => x.c).filter((c) => c.x5x2 && c.x5x2.data === data);
        if (aditivo && cs.length) { ad = A.enviarAditivos(cs); semPortal = cs.filter((c) => !(c.portal && c.portal.ativo)).length; }
        if (xml && cs.length && typeof nxEsocialPreparar === 'function' && typeof nxEsocialBaixar === 'function') {
          try { nxEsocialBaixar(cs.map((c) => nxEsocialPreparar({ c, k: `S-2206:${c.x5x2.data}:escala` })).filter(Boolean)); } catch (e) { self.__eng && __eng(e); }
        }
        audit(`Assistente da 5x2: troca em lote de ${n} funcionário(s) a partir de ${fd(data)}${ad ? `, ${ad} aditivo(s) enviado(s)` : ''}`);
        toast(`${n} escala${n > 1 ? 's trocadas' : ' trocada'}${ad ? `, ${ad} aditivo${ad > 1 ? 's' : ''} enviado${ad > 1 ? 's' : ''}` : ''}.${semPortal ? ` ${semPortal} sem Portal liberado: imprima o aditivo.` : ''}`);
        voltar();
      }, 'Passar para a 5x2');
    };
  }
  const origRender = VIEWS65[ID][1];
  const novo = function (el) { origRender.apply(this, arguments); try { painel(el, () => novo(el)); } catch (e) { self.__eng && __eng(e); } };
  VIEWS65[ID][1] = novo;
  try { (window.NX_ABAS || []).filter((x) => x.id === ID).forEach((x) => { x.render = novo; }); } catch (e) { self.__eng && __eng(e); }
  // atalho no Funcionários: quem está fora da regra
  window.nxTrocaLote5x2 = { plano };
})();
