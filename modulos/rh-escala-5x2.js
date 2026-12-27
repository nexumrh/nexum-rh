/* NEXUM RH - Assistente da 5x2 (14/12/2026)
   Fim da escala 6x1 (Emenda Constitucional 141/2026): desde 16/12/2026 a jornada normal vai até 42 horas por semana,
   com dois dias de repouso remunerado, um deles preferencialmente no domingo; a partir de 16/12/2027, 40 horas.
   O salário não pode ser reduzido (EC 141/2026, art. 2º).
   O assistente mostra quem está fora da regra, troca a escala em lote com data, manda o aditivo para o funcionário
   assinar no Portal e gera o S-2206 em XML para o contador importar e transmitir. O NEXUM não envia nada ao eSocial.
   Prazo para informar a nova jornada no eSocial: 15/01/2027 (gov.br/esocial, notícia de 27/11/2026). */
(function () {
  'use strict';
  if (typeof foraDa5x2 !== 'function' || typeof listaEscalas !== 'function' || typeof VIEWS65 === 'undefined') return;
  const ID = 'escala5x2', TITULO = 'Assistente da 5x2';
  const PRAZO_ESOCIAL = '2027-01-15';
  const FONTE_ESOCIAL = 'https://www.gov.br/esocial/pt-br/noticias/fim-da-escala-6x1-empregadores-devem-informar-as-mudancas-nas-jornadas-de-trabalho-no-esocial-ate-15-de-janeiro';
  const FONTE_EC = 'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm';
  const ico = (n, t) => (typeof nxIco === 'function' ? nxIco(n, t) : '');
  const dataRef = () => { const h = iso(hoje()); return h < LEI5X2.ini42 ? LEI5X2.ini42 : h; };
  const cfg = () => S.data.config;
  const nomeEsc = (id) => (listaEscalas(cfg()).find((e) => e.id === id) || {}).nome || '';
  // quem entra na conta: CLT ativo (PJ e estágio têm regras próprias)
  const elegiveis = () => ativos().filter((c) => c.tipo !== 'pj' && c.tipo !== 'estagio');
  const fora = (ref) => elegiveis().filter((c) => { try { return foraDa5x2(escalaDoDia(c, ref, cfg()), ref); } catch (e) { return false; } });
  const trocados = () => elegiveis().filter((c) => c.x5x2 && c.x5x2.data);
  const escalasOk = (ref) => listaEscalas(cfg()).filter((e) => !foraDa5x2(e, ref) && semanalMin(e) > 0);
  function sugerida(c, ref) {
    const ok = escalasOk(ref);
    if (!ok.length) return null;
    const atual = escalaDoDia(c, ref, cfg()), ent = ((atual.dias || []).find(Boolean) || atual).ent;
    // a de mais horas dentro do limite; no empate, a que começa no mesmo horário
    return ok.slice().sort((a, b) => (semanalMin(b) - semanalMin(a)) || ((((b.dias || []).find(Boolean) || b).ent === ent) - (((a.dias || []).find(Boolean) || a).ent === ent)))[0];
  }
  const docDe = (c) => (c.x5x2 && c.x5x2.docId ? S.data.docs.find((d) => d.id === c.x5x2.docId) : null);
  const chaveES = (c) => `S-2206:${c.x5x2.data}:escala`;
  const esFeito = (c) => !!((c.esocial || {})[chaveES(c)]);
  // [27/12] O eSocial pede o S-2206 com o código novo de jornada para TODOS os vínculos ativos, mesmo quem já estava
  // dentro das 42 horas e não trocou de escala. Data de alteração usada: 16/12/2026 (início da regra nova).
  const DATA_EC = '2026-12-16';
  const chaveGeral = () => `S-2206:${DATA_EC}:jornada`;
  const geralFeito = (c) => !!((c.esocial || {})[chaveGeral()]);
  const semTroca = () => elegiveis().filter((c) => !(c.x5x2 && c.x5x2.data) && (!c.admissao || c.admissao < DATA_EC)
    && !(c.historico || []).some((h) => h.tipo === 'escala' && h.data && h.data >= DATA_EC));

  // ---------- aditivo (MODELO: revisar antes de usar) ----------
  const MODELO_PADRAO = `ADITIVO AO CONTRATO INDIVIDUAL DE TRABALHO
Adequação da jornada à Emenda Constitucional nº 141/2026

EMPREGADOR: {empresa}, CNPJ {cnpj}.
EMPREGADO(A): {nome}, CPF {cpf}, cargo {cargo}, admitido(a) em {admissao}.

As partes acima ajustam o seguinte aditivo ao contrato de trabalho:

CLÁUSULA 1ª. A partir de {data}, a jornada do(a) empregado(a) passa a ser: {escala} ({horarios}), total de {horas} horas semanais, com dois dias de repouso semanal remunerado, em atenção ao art. 7º, XIII e XV, da Constituição Federal, com a redação da Emenda Constitucional nº 141/2026.

CLÁUSULA 2ª. A alteração não reduz o salário. O salário mensal continua sendo de {salario}.

CLÁUSULA 3ª. A jornada anterior era: {escalaAnterior} ({horariosAnteriores}).

CLÁUSULA 4ª. Continuam valendo todas as demais cláusulas do contrato de trabalho e da convenção ou acordo coletivo da categoria que não contrariem este aditivo.

{cidade}, {hoje}.`;
  const modelo = () => (nxCfg().aditivo5x2 || MODELO_PADRAO);
  function textoAditivo(c) {
    const x = c.x5x2 || {}, emp = cfg().empresa || {};
    const nova = listaEscalas(cfg()).find((e) => e.id === x.para) || escalaDe(c, cfg());
    const antiga = x.antes || escalaDoDia(c, iso(addD(pd(x.data || dataRef()), -1)), cfg());
    const v = {
      empresa: emp.nome || emp.razao || S.tenant && S.tenant.nome || '', cnpj: emp.cnpj || '', nome: c.nome || '', cpf: c.cpf || '', cargo: c.cargo || '',
      admissao: c.admissao ? fd(c.admissao) : '', data: fd(x.data || dataRef()), escala: nova.nome || '', horarios: resumoEscala(nova),
      horas: String(Math.round(semanalMin(nova) / 60 * 100) / 100).replace('.', ','), salario: typeof brl === 'function' ? brl(num(c.salario)) : String(c.salario || ''),
      escalaAnterior: (antiga && antiga.nome) || '', horariosAnteriores: antiga ? resumoEscala(antiga) : '', cidade: emp.cidade || '', hoje: fd(iso(hoje())),
    };
    return modelo().replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  }
  const htmlAditivo = (c) => `<div class="nxd" style="font-size:13.5px;line-height:1.6">${esc(textoAditivo(c)).split(/\n{2,}/).map((p, i) => i === 0 ? `<h2 style="text-align:center;font-size:16px">${p.replace(/\n/g, '<br>')}</h2>` : `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')}</div>`;

  // ---------- ações ----------
  function trocar(lista, data, motivo) {
    let n = 0;
    lista.forEach(({ c, para }) => {
      const atual = escalaDoDia(c, data, cfg());
      if (!para || atual.id === para) return;
      guardarEscalaAnterior(c, iso(addD(pd(data), -1)));
      registrarHist(c, 'escala', atual.nome, nomeEsc(para), motivo, data);
      c.escalaId = para;
      c.x5x2 = { data, de: atual.id, para, antes: JSON.parse(JSON.stringify(atual)), em: new Date().toISOString(), por: S.user.nome };
      n++;
    });
    if (n) { save('colab'); audit(`Assistente da 5x2: trocou a escala de ${n} funcionário(s), valendo a partir de ${fd(data)}`); }
    return n;
  }
  function enviarAditivos(lista) {
    let n = 0;
    lista.forEach((c) => {
      const d = docDe(c);
      if (d && d.status !== 'recusado') return;
      const id = enviarDoc(c, 'Aditivo ao contrato: jornada 5x2', htmlAditivo(c), 'contrato', true);
      c.x5x2 = Object.assign({}, c.x5x2, { docId: id }); n++;
    });
    if (n) save('colab');
    return n;
  }
  function editarModelo(voltar) {
    modal('Modelo do aditivo', `<p class="note" style="margin-top:0">Este texto é um MODELO. Revise com o contador ou o advogado da empresa antes de mandar para os funcionários.</p>
<textarea class="inp" id="x5-m" rows="18" style="font-family:inherit;font-size:13px;line-height:1.5">${esc(modelo())}</textarea>
<p class="hint">Campos trocados por cada funcionário: {nome} {cpf} {cargo} {admissao} {data} {escala} {horarios} {horas} {salario} {escalaAnterior} {horariosAnteriores} {empresa} {cnpj} {cidade} {hoje}</p>`, {
      size: 'lg', foot: '<button class="btn ghost" id="x5-p">Voltar ao modelo NEXUM</button><span class="sp"></span><button class="btn sec" data-close>Cancelar</button><button class="btn" id="x5-s">Salvar</button>',
      onMount: (m) => {
        $('#x5-p', m).onclick = () => { $('#x5-m', m).value = MODELO_PADRAO; };
        $('#x5-s', m).onclick = () => { const t = $('#x5-m', m).value.trim(); nxCfgSalvar({ aditivo5x2: t && t !== MODELO_PADRAO ? t : '' }); audit('Assistente da 5x2: alterou o modelo do aditivo'); closeModal(); toast('Modelo salvo.'); voltar && voltar(); };
      },
    });
  }

  // ---------- tela ----------
  function render(el) {
    const ref = dataRef(), lf = fora(ref), lt = trocados(), lg = semTroca(), ok = escalasOk(ref), pode = typeof podeEditar === 'function' ? podeEditar() : true;
    const ass = lt.filter((c) => (docDe(c) || {}).status === 'assinado').length, env = lt.filter((c) => docDe(c)).length, es = lt.filter(esFeito).length;
    const prazo = iso(hoje()) > PRAZO_ESOCIAL ? `O prazo do governo era ${fd(PRAZO_ESOCIAL)}: confira com o contador.` : `Prazo do governo: ${fd(PRAZO_ESOCIAL)}.`;
    el.innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">${ico('relogio')} Fim da escala 6x1</h2>
<p style="margin:0 0 8px">${iso(hoje()) >= LEI5X2.ini42 ? 'Desde' : 'A partir de'} ${fd(LEI5X2.ini42)}, a jornada normal vai até 42 horas por semana, com dois dias de repouso remunerado, um deles de preferência no domingo. A partir de ${fd(LEI5X2.ini40)}, até 40 horas. O salário não pode ser reduzido.</p>
<p class="hint" style="margin:0">Fonte: <a href="${FONTE_EC}" target="_blank" rel="noopener">Emenda Constitucional 141/2026</a>. A troca de jornada vai para o eSocial pelo S-2206. ${prazo} (<a href="${FONTE_ESOCIAL}" target="_blank" rel="noopener">gov.br/esocial</a>)</p></section>
<div class="kpis"><div class="kpi"><b>${lf.length}</b><span>fora da regra</span></div><div class="kpi"><b>${lt.length}</b><span>escalas trocadas aqui</span></div><div class="kpi"><b>${ass}/${lt.length}</b><span>aditivos assinados</span></div><div class="kpi"><b>${es}/${lt.length}</b><span>S-2206 enviados</span></div><div class="kpi"><b>${lg.filter(geralFeito).length}/${lg.length}</b><span>S-2206 de quem não trocou</span></div></div>

<section class="panel"><h2 style="margin:0 0 6px">1. Trocar a escala de quem está fora da regra</h2>
${!lf.length ? `<p class="hint" style="margin:0">${ico('ok')} Ninguém está fora da regra em ${fd(ref)}.</p>` : `
${ok.length ? '' : `<p class="note">Nenhuma escala cadastrada cabe nas 42 horas. ${pode ? '<button class="btn sm" id="x5-add">Adicionar as escalas 5x2 prontas</button>' : ''}</p>`}
<div class="row" style="gap:10px;align-items:end;flex-wrap:wrap;margin-bottom:10px"><div class="fld" style="margin:0"><label for="x5-d">Vale a partir de</label><input class="inp" type="date" id="x5-d" value="${ref}"></div>
<span class="hint" style="flex:1;min-width:220px">Os dias antes dessa data continuam com a escala antiga no ponto, no banco de horas e na folha. Confira cada nova escala: a sugerida é a de mais horas dentro do limite.</span></div>
<div class="tbl-wrap"><table><thead><tr><th><input type="checkbox" id="x5-all" checked aria-label="Marcar todos"></th><th>Funcionário</th><th>Escala atual</th><th>O que está fora</th><th>Nova escala</th></tr></thead><tbody>
${lf.map((c) => { const a = escalaDoDia(c, ref, cfg()), s = sugerida(c, ref), av = (avisosEscala(a, ref) || [])[0] || 'Passa do limite'; return `<tr><td><input type="checkbox" data-x5c="${esc(c.id)}" checked aria-label="Marcar ${esc(c.nome)}"></td><td><b>${esc(c.nome)}</b><div class="hint">${esc(c.cargo || '')}</div></td><td>${esc(a.nome)}<div class="hint">${esc(resumoEscala(a))} · ${hm(semanalMin(a))}</div></td><td class="hint" style="max-width:280px">${esc(av)}</td><td><select class="inp" data-x5e="${esc(c.id)}" style="min-width:180px">${opts([['', 'Escolha'], ...ok.map((e) => [e.id, `${e.nome} · ${hm(semanalMin(e))}`])], s ? s.id : '')}</select></td></tr>`; }).join('')}
</tbody></table></div>
${pode ? `<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="x5-t">Trocar a escala dos marcados</button>${typeof editarEscala === 'function' ? '<button class="btn sec" id="x5-n">Criar outra escala</button>' : ''}</div>` : ''}`}
</section>

<section class="panel"><h2 style="margin:0 0 6px">2. Aditivo para o funcionário assinar no Portal</h2>
<p class="hint" style="margin:0 0 10px">O funcionário vê o aditivo no Portal, em Contratos, e assina pelo celular. O texto é um MODELO: revise antes de mandar.</p>
${!lt.length ? '<p class="hint" style="margin:0">Aparece aqui quem teve a escala trocada pelo assistente.</p>' : `
<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Nova escala</th><th>Vale a partir de</th><th>Aditivo</th><th>Portal</th></tr></thead><tbody>
${lt.map((c) => { const d = docDe(c); const st = !d ? '<span class="pill">Não enviado</span>' : d.status === 'assinado' ? '<span class="pill ok">Assinado</span>' : d.status === 'recusado' ? '<span class="pill bad">Recusado</span>' : '<span class="pill warn">Aguardando</span>'; return `<tr><td><b>${esc(c.nome)}</b></td><td>${esc(nomeEsc(c.x5x2.para))}</td><td>${fd(c.x5x2.data)}</td><td>${st}</td><td class="hint">${c.portal && c.portal.ativo ? 'Liberado' : 'Portal não liberado'}</td></tr>`; }).join('')}
</tbody></table></div>
<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap">${pode ? `<button class="btn" id="x5-env">Enviar para assinar no Portal (${lt.filter((c) => { const d = docDe(c); return !d || d.status === 'recusado'; }).length})</button><button class="btn sec" id="x5-mod">Ver e editar o modelo</button>` : ''}<button class="btn sec" id="x5-imp">${ico('arquivo', 16)} Imprimir os aditivos</button></div>`}
</section>

<section class="panel"><h2 style="margin:0 0 6px">3. S-2206 para o eSocial</h2>
<p class="hint" style="margin:0 0 10px">O NEXUM gera os arquivos XML. O contador importa, assina e transmite. Nada é enviado ao governo pelo sistema. ${prazo}</p>
${!lt.length ? '<p class="hint" style="margin:0">Aparece aqui quem teve a escala trocada pelo assistente.</p>' : `
<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Tipo de jornada no eSocial</th><th>Enviado pelo contador</th></tr></thead><tbody>
${lt.map((c) => { const tj = typeof nxTpJornada === 'function' ? nxTpJornada(c, c.x5x2.data) : { cod: '' }; const nomes = window.NX_TP_JORNADA || {}; return `<tr><td><b>${esc(c.nome)}</b></td><td>${tj.cod ? `${esc(tj.cod)} <span class="hint">${esc(nomes[tj.cod] || '')}${tj.auto ? ' (pela escala, confira com o contador)' : ''}</span>` : '<span class="pill warn">Escolher ao baixar</span>'}</td><td><label class="row" style="gap:6px"><input type="checkbox" data-x5es="${esc(c.id)}" ${esFeito(c) ? 'checked' : ''} ${pode ? '' : 'disabled'}> ${esFeito(c) ? 'Sim' : 'Não'}</label></td></tr>`; }).join('')}
</tbody></table></div>
<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="x5-xml">${ico('baixar', 16)} Baixar os S-2206 (${lt.filter((c) => !esFeito(c)).length})</button></div>`}
<h3 style="margin:18px 0 6px">Quem não trocou de escala</h3>
<p class="hint" style="margin:0 0 10px">O eSocial pede o S-2206 com o código novo de jornada para todos os funcionários ativos, mesmo quem já estava dentro das 42 horas, de férias ou afastado. Data de alteração usada: ${fd(DATA_EC)}, quando a regra nova começou; confira com o contador. Quem foi admitido depois dessa data vai pelo S-2200.</p>
${!lg.length ? '<p class="hint" style="margin:0">Ninguém nesta situação.</p>' : `
<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Tipo de jornada no eSocial</th><th class="n">Horas por semana</th><th>Enviado pelo contador</th></tr></thead><tbody>
${lg.map((c) => { const tj = typeof nxTpJornada === 'function' ? nxTpJornada(c, DATA_EC) : { cod: '' }; const nomes = window.NX_TP_JORNADA || {}; const e = escalaDoDia(c, DATA_EC, cfg()); const h = Math.round(Math.min(semanalMin(e) || 0, typeof limiteSemanalMin === 'function' ? limiteSemanalMin(DATA_EC) : 2520) / 60 * 100) / 100; return `<tr><td><b>${esc(c.nome)}</b><div class="hint">${esc(e.nome || '')}</div></td><td>${tj.cod ? `${esc(tj.cod)} <span class="hint">${esc(nomes[tj.cod] || '')}${tj.auto ? ' (pela escala, confira com o contador)' : ''}</span>` : '<span class="pill warn">Escolher ao baixar</span>'}</td><td class="n">${String(h).replace('.', ',')}</td><td><label class="row" style="gap:6px"><input type="checkbox" data-x5eg="${esc(c.id)}" ${geralFeito(c) ? 'checked' : ''} ${pode ? '' : 'disabled'}> ${geralFeito(c) ? 'Sim' : 'Não'}</label></td></tr>`; }).join('')}
</tbody></table></div>
<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="x5-xmlg">${ico('baixar', 16)} Baixar os S-2206 de quem não trocou (${lg.filter((c) => !geralFeito(c)).length})</button></div>`}
</section>`;
    const de = () => render(el);
    const add = $('#x5-add', el); if (add) add.onclick = () => { const atual = JSON.parse(JSON.stringify(listaEscalas(cfg()))); ESCALAS_PADRAO.filter((e) => /^cincodois/.test(e.id) && !atual.some((a) => a.id === e.id)).forEach((e) => atual.push(JSON.parse(JSON.stringify(e)))); cfg().escalaPadrao || (cfg().escalaPadrao = atual[0].id); cfg().escalas = atual; save('config'); audit('Adicionou as escalas 5x2 prontas'); de(); };
    const nova = $('#x5-n', el); if (nova) nova.onclick = () => editarEscala(null, de);
    const all = $('#x5-all', el); if (all) all.onchange = () => $$('[data-x5c]', el).forEach((i) => { i.checked = all.checked; });
    const tb = $('#x5-t', el); if (tb) tb.onclick = () => {
      const data = $('#x5-d', el).value || ref;
      const sel = $$('[data-x5c]', el).filter((i) => i.checked).map((i) => ({ c: colabById(i.dataset.x5c), para: ($(`[data-x5e="${i.dataset.x5c}"]`, el) || {}).value })).filter((x) => x.c);
      if (!sel.length) return toast('Marque pelo menos um funcionário.', !0);
      const sem = sel.filter((x) => !x.para); if (sem.length) return toast(`Escolha a nova escala de ${sem.map((x) => x.c.nome.split(' ')[0]).join(', ')}.`, !0);
      confirmar(`Trocar a escala de ${sel.length} funcionário${sel.length > 1 ? 's' : ''}, valendo a partir de ${fd(data)}?`, () => {
        const n = trocar(sel, data, 'Adequação à EC 141/2026 (fim da escala 6x1)');
        toast(n ? `Escala trocada para ${n} funcionário${n > 1 ? 's' : ''}. Agora mande o aditivo e gere o S-2206.` : 'Nada mudou.'); de();
      }, 'Trocar');
    };
    const en = $('#x5-env', el); if (en) en.onclick = () => {
      const alvo = lt.filter((c) => { const d = docDe(c); return !d || d.status === 'recusado'; });
      if (!alvo.length) return toast('Todos os aditivos já foram enviados.');
      confirmar(`Mandar o aditivo para ${alvo.length} funcionário${alvo.length > 1 ? 's' : ''} assinar${alvo.length > 1 ? 'em' : ''} no Portal? Confira antes se o modelo foi revisado.`, () => {
        const n = enviarAditivos(alvo); const semPortal = alvo.filter((c) => !(c.portal && c.portal.ativo)).length;
        toast(`${n} aditivo${n > 1 ? 's' : ''} enviado${n > 1 ? 's' : ''}.${semPortal ? ` ${semPortal} sem Portal liberado: libere o acesso ou imprima.` : ''}`); de();
      }, 'Enviar');
    };
    const mo = $('#x5-mod', el); if (mo) mo.onclick = () => editarModelo(de);
    const im = $('#x5-imp', el); if (im) im.onclick = () => printDoc('Aditivos da escala 5x2', lt.map(htmlAditivo).join('<div class="pb" style="page-break-after:always"></div>'));
    $$('[data-x5es]', el).forEach((i) => { i.onchange = () => { const c = colabById(i.dataset.x5es); if (!c) return; c.esocial = Object.assign({}, c.esocial || {}); const k = chaveES(c); if (i.checked) c.esocial[k] = iso(hoje()); else delete c.esocial[k]; save('colab'); audit(`S-2206 da escala de ${c.nome}: ${i.checked ? 'enviado' : 'desmarcado'}`); de(); }; });
    $$('[data-x5eg]', el).forEach((i) => { i.onchange = () => { const c = colabById(i.dataset.x5eg); if (!c) return; c.esocial = Object.assign({}, c.esocial || {}); const k = chaveGeral(); if (i.checked) c.esocial[k] = iso(hoje()); else delete c.esocial[k]; save('colab'); audit(`S-2206 da jornada nova de ${c.nome}: ${i.checked ? 'enviado' : 'desmarcado'}`); de(); }; });
    const xg = $('#x5-xmlg', el); if (xg) xg.onclick = () => {
      if (typeof nxEsocialPreparar !== 'function' || typeof nxEsocialBaixar !== 'function') return toast('O gerador do eSocial não carregou. Atualize a página.', !0);
      const alvo = semTroca().filter((c) => !geralFeito(c)); if (!alvo.length) return toast('Todos os S-2206 já foram marcados como enviados.');
      nxEsocialBaixar(alvo.map((c) => nxEsocialPreparar({ c, k: chaveGeral() })).filter(Boolean));
    };
    const xm = $('#x5-xml', el); if (xm) xm.onclick = () => {
      if (typeof nxEsocialPreparar !== 'function' || typeof nxEsocialBaixar !== 'function') return toast('O gerador do eSocial não carregou. Atualize a página.', !0);
      const alvo = lt.filter((c) => !esFeito(c)); if (!alvo.length) return toast('Todos os S-2206 já foram marcados como enviados.');
      nxEsocialBaixar(alvo.map((c) => nxEsocialPreparar({ c, k: chaveES(c) })).filter(Boolean));
    };
  }

  VIEWS65[ID] = [TITULO, render];
  // aviso no Painel e na lista de atenção
  if (typeof alertasGerais === 'function') {
    const orig = alertasGerais;
    alertasGerais = function () {
      const l = orig.apply(this, arguments);
      try {
        const ref = dataRef(), n = fora(ref).length;
        if (n) l.unshift({ p: -2, t: `Escala 5x2: ${n} funcionário${n > 1 ? 's' : ''} fora da regra`, s: `${iso(hoje()) >= LEI5X2.ini42 ? 'Desde' : 'A partir de'} ${fd(LEI5X2.ini42)}, o limite é de 42 horas e duas folgas por semana. Abra o ${TITULO}.`, cls: iso(hoje()) >= LEI5X2.ini42 ? 'bad' : 'warn', v: ID });
        else {
          const lt = trocados(), pend = lt.filter((c) => !esFeito(c)).length + semTroca().filter((c) => !geralFeito(c)).length;
          if (pend) l.push({ p: 5, t: `Escala 5x2: ${pend} S-2206 para o contador`, s: `Prazo do governo: ${fd(PRAZO_ESOCIAL)}. Abra o ${TITULO}.`, cls: 'warn', v: ID });
        }
      } catch (e) { /* segue */ }
      return l;
    };
  }
  // atalho em Configurações
  window.NX_ABAS = window.NX_ABAS || [];
  NX_ABAS.push({ id: ID, nome: 'Escala 5x2', pode: () => !!S.user, render });
  window.nxAssistente5x2 = { fora, trocados, semTroca, chaveGeral, sugerida, trocar, enviarAditivos, textoAditivo, MODELO_PADRAO };
})();
