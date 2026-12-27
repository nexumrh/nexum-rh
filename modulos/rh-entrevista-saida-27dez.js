/* NEXUM RH · Entrevista de desligamento pelo Portal (27/12/2026)
   O que já existia e continua igual: a coleção "saidas" (pesquisa enviada ao Portal), a janela que abre depois de
   "Registrar desligamento" e o painel "Por que as pessoas saem" em Relatórios.
   O que este arquivo acrescenta:
   - Envio automático: ao registrar a demissão, a entrevista vai sozinha ao Portal do funcionário (se ele tiver Portal
     aberto). Liga e desliga em Demissão > Entrevistas (config.saidaAuto; padrão ligado).
   - Questionário mais completo: motivo, notas para liderança, salário e benefícios, ambiente e empresa, se voltaria,
     se indicaria e comentários. O RH também pode registrar a conversa ele mesmo, com as mesmas perguntas.
   - Aba "Entrevistas" em Demissão: motivos mais comuns por período e por loja, notas, por gestor, respostas,
     quem ainda não respondeu (enviar, registrar, cancelar o envio) e planilha CSV. Só Administrador e RH veem.
   - Respondida no Portal: copia para o cadastro (colab.saida) com os campos novos e marca a etapa
     "Entrevista de desligamento" no processo de desligamento.
   Não mexe em cálculo de rescisão, ponto, biometria nem regras do Firebase (a regra de "saidas" já existia).
   Para voltar: tirar a linha <script src="modulos/rh-entrevista-saida-27dez.js"> do index.html e do
   src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function' || typeof go !== 'function') return;

  const INICIO = '2026-12-27'; // envio automático só para desligamentos registrados a partir de hoje
  const ETAPA = 'Entrevista de desligamento';
  const E = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));
  const D = document, q1 = (s, r) => (r || D).querySelector(s), qa = (s, r) => Array.from((r || D).querySelectorAll(s));
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const ICS = {
    env: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/>',
    pena: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    baixar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>'
  };
  const ic = (k) => `<svg class="es27-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICS[k]}</svg>`;

  const MOTIVOS = ['Salário e benefícios', 'Outra proposta de emprego', 'Relação com a gestão', 'Clima da equipe', 'Jornada ou escala',
    'Distância ou transporte', 'Estudos', 'Motivos pessoais ou de saúde', 'Falta de crescimento', 'Iniciativa da empresa', 'Outro'];
  const normMotivo = (m) => (/^Desempenho \(iniciativa da empresa\)$/.test(m || '') ? 'Iniciativa da empresa' : (m || 'Outro'));
  const NOTAS = [['notaGestao', 'Liderança direta'], ['notaSalario', 'Salário e benefícios'], ['notaAmbiente', 'Ambiente e equipe'], ['notaEmpresa', 'Empresa em geral']];
  const SN = { sim: 'Sim', talvez: 'Talvez', nao: 'Não' };

  const auto = () => (S.data.config || {}).saidaAuto !== false;
  const podeVer = () => !!(S.user && (typeof can === 'function') && can('admin', 'rh'));
  const lojaNome = (id) => ((S.data.config.lojas || []).find((l) => l.id === id) || { nome: id ? String(id) : 'Sem loja' }).nome;
  const fimPortal = (c) => (c.portal && c.portal.fimEm ? Date.parse(c.portal.fimEm) : 0);
  const portalPode = (c) => !!(c && c.portal && c.portal.uid && c.portal.ativo && (c.status !== 'desligado' || !fimPortal(c) || Date.now() < fimPortal(c)));
  const fmtDH = (ms) => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const docsDe = (c) => (S.data.saidas || []).filter((x) => x.colabId === c.id);
  const ultimoDoc = (c) => docsDe(c).slice().sort((a, b) => String(a.enviadaEm || '').localeCompare(String(b.enviadaEm || ''))).pop() || null;
  const docAtivo = (c) => docsDe(c).find((x) => x.status === 'enviada' || x.status === 'respondida') || null;

  function gestorDe(c) {
    try {
      if (c.gestorId && c.gestorId !== 'topo') { const g = colabById(c.gestorId); if (g && g.id !== c.id) return g; }
      if (typeof LIDER !== 'undefined' && !LIDER.test(c.cargo || '')) {
        const g = S.data.colab.find((x) => x.id !== c.id && x.status !== 'desligado' && (x.loja || '') === (c.loja || '') && LIDER.test(x.cargo || '') && !x.gestorId);
        if (g) return g;
      }
    } catch (e) { }
    return null;
  }

  /* ---------- enviar ao Portal ---------- */
  function enviar(c, opt) {
    opt = opt || {};
    if (!portalPode(c)) { if (!opt.quieto) toast('Este funcionário não tem o Portal aberto.', true); return false; }
    if (docAtivo(c)) { if (!opt.quieto) toast(docAtivo(c).status === 'respondida' ? 'A entrevista já foi respondida.' : 'A entrevista já foi enviada e aguarda resposta.'); return false; }
    const g = gestorDe(c);
    S.data.saidas = [...(S.data.saidas || []), {
      id: uid(), colabId: c.id, nome: c.nome, status: 'enviada', enviadaEm: new Date().toISOString(), por: S.user.nome,
      loja: c.loja || '', gestorId: g ? g.id : '', gestorNome: g ? g.nome : '', desligamento: c.desligamento || '', motivoDeslig: c.motivoDeslig || '', auto: !!opt.auto, v: 2
    }];
    save('saidas');
    audit(`${opt.auto ? 'Enviou automaticamente' : 'Enviou'} a entrevista de desligamento para ${c.nome} responder no Portal`);
    if (!opt.quieto) toast('Entrevista enviada ao Portal do funcionário.');
    return true;
  }

  function cancelar(sd) {
    sd.status = 'cancelada'; sd.canceladaEm = new Date().toISOString(); sd.canceladaPor = S.user.nome;
    save('saidas'); audit(`Cancelou o envio da entrevista de desligamento de ${sd.nome || ''}`);
  }

  function marcarEtapa(c, txt) {
    c.checkDem = c.checkDem || {};
    if (c.checkDem[ETAPA]) return false;
    c.checkDem[ETAPA] = txt; return true;
  }

  /* ---------- formulário do RH (as mesmas perguntas do Portal) ---------- */
  function selNota(id, v) {
    return `<select class="inp" id="${id}"><option value="">Escolha</option>${Array.from({ length: 11 }, (_, i) => `<option value="${i}" ${v === i ? 'selected' : ''}>${i}</option>`).join('')}</select>`;
  }
  function formRH(c) {
    const s = c.saida || {}, sd = docAtivo(c), podeEnv = portalPode(c) && !sd;
    modal(`Entrevista de desligamento · ${c.nome}`, `
      <p class="hint" style="margin-top:0">Converse com a pessoa e registre o motivo real da saída. As respostas aparecem em Demissão &gt; Entrevistas.</p>
      ${podeEnv ? `<div class="es27-aviso">${ic('env')}<span>${E(primeiro(c.nome))} tem o Portal aberto${fimPortal(c) ? ` até ${fmtDH(fimPortal(c))}` : ''}. Se preferir, envie para ${E(primeiro(c.nome))} responder lá, com calma.</span></div>` : ''}
      <div class="grid">
        <div class="fld full"><label for="e27-m">Principal motivo da saída</label><select class="inp" id="e27-m">${opts(MOTIVOS.map((m) => [m, m]), normMotivo(s.motivo) || MOTIVOS[0])}</select></div>
        ${NOTAS.map(([k, l]) => `<div class="fld"><label for="e27-${k}">${E(l)} (0 a 10)</label>${selNota('e27-' + k, typeof s[k] === 'number' ? s[k] : null)}</div>`).join('')}
        <div class="fld"><label for="e27-v">Voltaria a trabalhar aqui?</label><select class="inp" id="e27-v">${opts([['sim', 'Sim'], ['talvez', 'Talvez'], ['nao', 'Não']], s.voltaria || 'talvez')}</select></div>
        <div class="fld"><label for="e27-i">Indicaria a empresa a um amigo?</label><select class="inp" id="e27-i">${opts([['sim', 'Sim'], ['talvez', 'Talvez'], ['nao', 'Não']], s.indicaria || 'talvez')}</select></div>
        <div class="fld full"><label for="e27-c">O que poderíamos ter feito diferente?</label><textarea class="inp" id="e27-c" maxlength="1500">${E(s.comentario || '')}</textarea></div>
        <div class="fld full"><label for="e27-p">O que a empresa fazia bem?</label><textarea class="inp" id="e27-p" maxlength="800">${E(s.positivo || '')}</textarea></div>
      </div>`, {
      foot: `${podeEnv ? `<button class="btn ghost" id="e27-env" style="margin-right:auto">${ic('env')}Enviar ao Portal</button>` : ''}<button class="btn sec" data-close>Pular</button><button class="btn" id="e27-ok">Salvar</button>`,
      onMount: (m) => {
        const b = q1('#e27-env', m);
        if (b) b.onclick = () => { if (enviar(c)) { closeModal(); modalEnviada(c); } };
        q1('#e27-ok', m).onclick = () => {
          const n = {};
          for (const [k, l] of NOTAS) {
            const v = q1('#e27-' + k, m).value;
            if (v === '') { toast(`Escolha a nota para ${l.toLowerCase()}.`, true); q1('#e27-' + k, m).focus(); return; }
            n[k] = Math.max(0, Math.min(10, parseInt(v, 10) || 0));
          }
          c.saida = {
            motivo: q1('#e27-m', m).value, ...n, voltaria: q1('#e27-v', m).value, indicaria: q1('#e27-i', m).value,
            comentario: q1('#e27-c', m).value.trim().slice(0, 1500), positivo: q1('#e27-p', m).value.trim().slice(0, 800),
            em: iso(hoje()), por: S.user.nome, origem: 'rh', v: 2
          };
          marcarEtapa(c, `${new Date().toLocaleDateString('pt-BR')} · feita pelo RH (${S.user.nome})`);
          save('colab'); audit(`Registrou a entrevista de desligamento de ${c.nome}`);
          closeModal(); toast('Entrevista registrada.');
          redesenhar();
        };
      }
    });
  }

  function modalEnviada(c) {
    const f = fimPortal(c), n = E(primeiro(c.nome));
    modal('Entrevista enviada ao Portal', `
      <div class="es27-okc">${ic('env')}</div>
      <p style="margin:0 0 8px;text-align:center"><b>${n}</b> recebeu a entrevista de desligamento no Portal do Colaborador.</p>
      <p class="hint" style="margin:0 0 6px;text-align:center">${f ? `Dá para responder enquanto o Portal estiver aberto, até ${fmtDH(f)}.` : 'Dá para responder enquanto o Portal estiver aberto.'} As respostas aparecem em Demissão &gt; Entrevistas.</p>`, {
      size: 'sm',
      foot: `<button class="btn sec" id="e27-eu">Registrar a conversa eu mesmo</button><button class="btn" data-close>Ok</button>`,
      onMount: (m) => { q1('#e27-eu', m).onclick = () => formRH(c); }
    });
  }

  /* depois de "Registrar desligamento" o sistema chama entrevistaSaida(c): agora envia sozinho ao Portal */
  window.entrevistaSaida = function (c) {
    if (!c) return;
    const sd = docAtivo(c);
    if (sd && sd.status === 'enviada') return modalEnviada(c);
    if (!sd && !c.saida && auto() && portalPode(c) && podeEditar()) {
      if (enviar(c, { auto: true, quieto: true })) return modalEnviada(c);
    }
    return formRH(c);
  };
  window.NX_ENTREVISTA27 = { enviar, formRH, ver: (c) => verResp(c) };

  /* ---------- copia o que foi respondido no Portal e envia aos desligados novos ---------- */
  function sinc() {
    if (!(S.user && S.data && S.data.colab && S.data.saidas && podeEditar() && can('admin', 'rh'))) return;
    let mc = false, ms = false;
    (S.data.saidas || []).forEach((sd) => {
      if (sd.status !== 'respondida' || sd.imp27) return;
      const c = colabById(sd.colabId), r = sd.respostas || {};
      if (c) {
        if (!c.saida || c.saida.por === 'respondida no portal' || c.saida.origem === 'portal') {
          c.saida = {
            motivo: r.motivo || 'Outro', notaEmpresa: +r.notaEmpresa || 0, notaGestao: +r.notaGestao || 0,
            ...(r.notaSalario != null ? { notaSalario: +r.notaSalario || 0 } : {}), ...(r.notaAmbiente != null ? { notaAmbiente: +r.notaAmbiente || 0 } : {}),
            voltaria: r.voltaria || 'talvez', ...(r.indicaria ? { indicaria: r.indicaria } : {}), comentario: r.comentario || '', ...(r.positivo ? { positivo: r.positivo } : {}),
            em: String(sd.respondidaEm || '').slice(0, 10), por: 'respondida no portal', origem: 'portal', v: r.v || 1
          };
          mc = true;
        }
        const d = sd.respondidaEm ? new Date(sd.respondidaEm).toLocaleDateString('pt-BR') : '';
        if (marcarEtapa(c, `${d} · respondida no Portal`)) mc = true;
      }
      sd.imp27 = true; sd.importada = true; ms = true;
    });
    if (auto()) {
      S.data.colab.forEach((c) => {
        if (c.status !== 'desligado' || c.saida) return;
        const reg = (c.rescisao && c.rescisao.em) || c.desligamento || '';
        if (reg < INICIO || docsDe(c).length || !portalPode(c)) return;
        if (enviar(c, { auto: true, quieto: true })) ms = false; // enviar já salvou
      });
    }
    if (mc) save('colab');
    if (ms) save('saidas');
    if (mc || ms) redesenhar();
  }
  setInterval(() => { try { sinc(); } catch (e) { self.__eng && __eng(e); } }, 9000);
  setTimeout(() => { try { sinc(); } catch (e) { self.__eng && __eng(e); } }, 4000);

  /* ---------- dados do resumo ---------- */
  function respostaDe(c) {
    const sd = docsDe(c).filter((x) => x.status === 'respondida').pop();
    if (sd) return { orig: 'portal', em: String(sd.respondidaEm || '').slice(0, 10), ...(sd.respostas || {}) };
    if (c.saida) return { orig: c.saida.origem || (c.saida.por === 'respondida no portal' ? 'portal' : 'rh'), ...c.saida };
    return null;
  }
  function registros(per, loja) {
    let ini = '';
    if (per === 'ano') ini = `${hoje().getFullYear()}-01-01`;
    else if (per !== 'tudo') ini = iso(addD(hoje(), -(+per || 365)));
    return S.data.colab.filter((c) => c.status === 'desligado' && c.desligamento && c.desligamento >= ini
      && (typeof noEscopoLoja !== 'function' || noEscopoLoja(c)) && (!loja || (c.loja || '') === loja))
      .sort((a, b) => b.desligamento.localeCompare(a.desligamento))
      .map((c) => {
        const r = respostaDe(c), sd = ultimoDoc(c), g = r && r.orig === 'portal' && sd && sd.gestorNome ? { nome: sd.gestorNome } : gestorDe(c);
        const st = r ? 'respondida' : sd && sd.status === 'enviada' ? (portalPode(c) ? 'enviada' : 'expirada') : 'sem';
        return { c, r, sd, st, gestor: g ? g.nome : '' };
      });
  }
  const media = (arr, k) => { const v = arr.map((x) => x.r[k]).filter((n) => typeof n === 'number' && !isNaN(n)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const f1 = (n) => (n == null ? '—' : n.toFixed(1).replace('.', ','));
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const corNota = (n) => (n == null ? '' : n >= 7 ? 'ok' : n >= 5 ? 'warn' : 'bad');
  function contaMotivos(rs) {
    const t = {}; rs.forEach((x) => { const m = normMotivo(x.r.motivo); t[m] = (t[m] || 0) + 1; });
    return Object.entries(t).sort((a, b) => b[1] - a[1]);
  }

  /* ---------- aba Entrevistas em Demissão ---------- */
  let ultimaArea = null;
  function redesenhar() { if (ultimaArea && ultimaArea.isConnected && S.demAba === 'entr') painel(ultimaArea); }

  function painel(area) {
    ultimaArea = area;
    if (!podeVer()) { area.innerHTML = '<div class="panel empty"><b>Só Administrador e RH veem as entrevistas</b>As respostas de quem saiu ficam com o RH.</div>'; return; }
    const per = S.es27Per || '365', loja = S.es27Loja || '';
    const regs = registros(per, loja), resp = regs.filter((x) => x.r), pend = regs.filter((x) => !x.r);
    const lojas = S.data.config.lojas || [];
    const motivos = contaMotivos(resp);
    const volt = resp.filter((x) => x.r.voltaria === 'sim').length, indRs = resp.filter((x) => x.r.indicaria), ind = indRs.filter((x) => x.r.indicaria === 'sim').length;
    const aguard = regs.filter((x) => x.st === 'enviada').length;
    const kpi = (v, l, s, t) => `<div class="es27-k ${t || ''}"><b>${v}</b><span>${E(l)}</span>${s ? `<small>${s}</small>` : ''}</div>`;
    const porLoja = [...new Set(regs.map((x) => x.c.loja || ''))].map((id) => {
      const g = regs.filter((x) => (x.c.loja || '') === id), gr = g.filter((x) => x.r), m = contaMotivos(gr)[0];
      return { id, n: g.length, nr: gr.length, mot: m ? m[0] : '—', lid: media(gr, 'notaGestao'), amb: media(gr, 'notaAmbiente'), volt: gr.filter((x) => x.r.voltaria === 'sim').length };
    }).sort((a, b) => b.n - a.n);
    const gestores = [...new Set(resp.map((x) => x.gestor).filter(Boolean))].map((nome) => {
      const g = resp.filter((x) => x.gestor === nome);
      return { nome, n: g.length, lid: media(g, 'notaGestao'), gest: g.filter((x) => normMotivo(x.r.motivo) === 'Relação com a gestão').length };
    }).sort((a, b) => b.n - a.n);

    area.innerHTML = `
    <section class="panel es27-top">
      <div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end">
        <div class="fld" style="margin:0"><label for="es27-per">Período (último dia de trabalho)</label><select class="inp" id="es27-per">${opts([['90', 'Últimos 3 meses'], ['180', 'Últimos 6 meses'], ['365', 'Últimos 12 meses'], ['ano', 'Este ano'], ['tudo', 'Todo o período']], per)}</select></div>
        ${lojas.length > 1 ? `<div class="fld" style="margin:0"><label for="es27-loja">Loja</label><select class="inp" id="es27-loja">${opts([['', 'Todas as lojas'], ...lojas.map((l) => [l.id, l.nome])], loja)}</select></div>` : ''}
        <span class="sp" style="flex:1"></span>
        <button class="btn sec sm" id="es27-csv"${regs.length ? '' : ' disabled'}>${ic('baixar')}Baixar planilha</button>
      </div>
      <label class="es27-sw"><input type="checkbox" id="es27-auto" ${auto() ? 'checked' : ''} ${podeEditar() ? '' : 'disabled'}> <span><b>Enviar a entrevista ao Portal sozinho quando eu registrar a demissão</b><br><span class="hint">O funcionário responde pelo Portal enquanto ele estiver aberto depois do desligamento. Ele vê que as respostas não mudam nada nas verbas.</span></span></label>
    </section>
    ${regs.length ? `
    <div class="es27-ks">
      ${kpi(regs.length, 'Desligamentos', 'no período')}
      ${kpi(`${resp.length}`, 'Entrevistas feitas', `${pct(resp.length, regs.length)}% dos desligamentos`, resp.length ? 'ok' : '')}
      ${kpi(aguard, 'Aguardando resposta', 'no Portal', aguard ? 'warn' : '')}
      ${kpi(resp.length ? pct(volt, resp.length) + '%' : '—', 'Voltariam', resp.length ? `${volt} de ${resp.length}` : '')}
      ${kpi(indRs.length ? pct(ind, indRs.length) + '%' : '—', 'Indicariam a empresa', indRs.length ? `${ind} de ${indRs.length}` : '')}
    </div>
    <div class="es27-g2">
      <section class="panel"><h2>Motivos mais comuns</h2>${motivos.length ? motivos.map(([m, n]) => `<div class="es27-bar"><span>${E(m)}</span><div class="bar"><i style="width:${pct(n, resp.length)}%"></i></div><b>${n}</b><small>${pct(n, resp.length)}%</small></div>`).join('') : '<p class="hint">Ainda sem respostas neste período.</p>'}</section>
      <section class="panel"><h2>Notas de 0 a 10</h2>${NOTAS.map(([k, l]) => { const v = media(resp, k); return `<div class="es27-bar"><span>${E(l)}</span><div class="bar es27-${corNota(v)}"><i style="width:${v == null ? 0 : v * 10}%"></i></div><b>${f1(v)}</b><small></small></div>`; }).join('')}<p class="hint" style="margin:8px 0 0">Média de quem respondeu. Entrevistas antigas não têm salário e ambiente.</p></section>
    </div>
    <section class="panel"><h2>Por loja</h2><div class="es27-tw"><table class="tbl"><thead><tr><th>Loja</th><th class="n">Saídas</th><th class="n">Entrevistas</th><th>Motivo mais comum</th><th class="n">Liderança</th><th class="n">Ambiente</th><th class="n">Voltariam</th></tr></thead><tbody>
      ${porLoja.map((l) => `<tr><td>${E(lojaNome(l.id))}</td><td class="n">${l.n}</td><td class="n">${l.nr}</td><td>${E(l.mot)}</td><td class="n">${f1(l.lid)}</td><td class="n">${f1(l.amb)}</td><td class="n">${l.nr ? `${l.volt} de ${l.nr}` : '—'}</td></tr>`).join('')}
    </tbody></table></div></section>
    ${gestores.length ? `<section class="panel"><h2>Por liderança direta</h2><p class="hint" style="margin-top:0">Quem era o gestor de quem saiu, pelo organograma. Ajuda a ver onde a relação com a gestão pesa.</p><div class="es27-tw"><table class="tbl"><thead><tr><th>Gestor</th><th class="n">Entrevistas</th><th class="n">Nota da liderança</th><th class="n">Saíram pela relação com a gestão</th></tr></thead><tbody>
      ${gestores.map((g) => `<tr><td>${E(g.nome)}</td><td class="n">${g.n}</td><td class="n"><span class="pill ${corNota(g.lid)}">${f1(g.lid)}</span></td><td class="n">${g.gest}</td></tr>`).join('')}
    </tbody></table></div></section>` : ''}
    ${pend.length ? `<section class="panel"><h2>Sem entrevista</h2><ul class="list es27-l">${pend.map((x) => {
      const c = x.c, sd = x.sd;
      const sit = x.st === 'enviada' ? `<span class="pill warn">Enviada em ${new Date(sd.enviadaEm).toLocaleDateString('pt-BR')}${fimPortal(c) ? ` · Portal aberto até ${fmtDH(fimPortal(c))}` : ''}</span>`
        : x.st === 'expirada' ? '<span class="pill">Enviada, o Portal já fechou</span>'
          : portalPode(c) ? '<span class="pill">Não enviada</span>' : '<span class="pill">Sem Portal aberto</span>';
      const acoes = podeEditar() ? `${x.st === 'sem' && portalPode(c) ? `<button class="btn sec sm" data-es-env="${c.id}">${ic('env')}Enviar ao Portal</button>` : ''}${x.st === 'enviada' ? `<button class="btn ghost sm" data-es-can="${sd.id}">${ic('x')}Cancelar envio</button>` : ''}<button class="btn ghost sm" data-es-reg="${c.id}">${ic('pena')}Registrar a conversa</button>` : '';
      return `<li><div style="flex:1;min-width:180px"><b>${E(c.nome)}</b><div class="hint">${E(lojaNome(c.loja))} · último dia ${fd(c.desligamento)}${c.motivoDeslig ? ' · ' + E(c.motivoDeslig) : ''}</div><div style="margin-top:4px">${sit}</div></div><div class="row es27-ac">${acoes}</div></li>`;
    }).join('')}</ul></section>` : ''}
    ${resp.length ? `<section class="panel"><h2>Respostas</h2><ul class="list es27-l">${resp.map((x) => {
      const c = x.c, r = x.r;
      return `<li data-es-ver="${c.id}" class="es27-cl"><div style="flex:1;min-width:180px"><b>${E(c.nome)}</b><div class="hint">${E(lojaNome(c.loja))} · último dia ${fd(c.desligamento)} · ${r.orig === 'portal' ? 'respondida no Portal' : 'feita pelo RH'}</div><div style="margin-top:4px"><span class="pill pri">${E(normMotivo(r.motivo))}</span> ${NOTAS.filter(([k]) => typeof r[k] === 'number').map(([k, l]) => `<span class="pill ${corNota(r[k])}" title="${E(l)}">${E(l.split(' ')[0])} ${r[k]}</span>`).join(' ')} <span class="pill">Voltaria: ${SN[r.voltaria] || '—'}</span></div>${r.comentario ? `<div class="es27-com">${ic('msg')}${E(r.comentario.length > 140 ? r.comentario.slice(0, 140) + '…' : r.comentario)}</div>` : ''}</div><button class="btn ghost sm">${ic('olho')}Ver</button></li>`;
    }).join('')}</ul></section>` : ''}
    ` : `<div class="panel empty"><b>Nenhum desligamento neste período</b>Quando você registrar uma demissão, a entrevista vai ao Portal do funcionário e as respostas aparecem aqui.</div>`}`;

    const p = q1('#es27-per', area); if (p) p.onchange = () => { S.es27Per = p.value; painel(area); };
    const l = q1('#es27-loja', area); if (l) l.onchange = () => { S.es27Loja = l.value; painel(area); };
    q1('#es27-auto', area).onchange = (ev) => {
      S.data.config.saidaAuto = !!ev.target.checked; save('config');
      audit(`${ev.target.checked ? 'Ligou' : 'Desligou'} o envio automático da entrevista de desligamento ao Portal`);
      toast(ev.target.checked ? 'Envio automático ligado.' : 'Envio automático desligado. Você ainda pode enviar pela lista.');
    };
    const cv = q1('#es27-csv', area); if (cv) cv.onclick = () => baixarCsv(regs);
    qa('[data-es-env]', area).forEach((b) => b.onclick = () => { const c = colabById(b.dataset.esEnv); if (c && enviar(c)) painel(area); });
    qa('[data-es-reg]', area).forEach((b) => b.onclick = () => { const c = colabById(b.dataset.esReg); if (c) formRH(c); });
    qa('[data-es-can]', area).forEach((b) => b.onclick = () => {
      const sd = (S.data.saidas || []).find((x) => x.id === b.dataset.esCan); if (!sd) return;
      confirmar(`Cancelar o envio da entrevista para <b>${E(sd.nome || '')}</b>? Ela some do Portal da pessoa.`, () => { cancelar(sd); painel(area); }, 'Cancelar envio', true);
    });
    qa('[data-es-ver]', area).forEach((li) => li.onclick = () => { const c = colabById(li.dataset.esVer); if (c) verResp(c); });
  }

  function verResp(c) {
    const r = respostaDe(c); if (!r) return;
    const sd = ultimoDoc(c), g = (sd && sd.gestorNome) || (gestorDe(c) || {}).nome || '';
    modal(`Entrevista de desligamento · ${c.nome}`, `
      <div class="hint" style="margin-bottom:12px">${E(lojaNome(c.loja))}${c.cargo ? ' · ' + E(c.cargo) : ''} · último dia ${fd(c.desligamento)}${c.motivoDeslig ? ' · ' + E(c.motivoDeslig) : ''}${g ? ' · gestor ' + E(g) : ''}<br>${r.orig === 'portal' ? 'Respondida pela pessoa no Portal' : 'Registrada pelo RH' + (r.por ? ' (' + E(r.por) + ')' : '')}${r.em ? ' em ' + fd(r.em) : ''}</div>
      <div class="es27-det"><span>Principal motivo</span><b>${E(normMotivo(r.motivo))}</b></div>
      ${NOTAS.map(([k, l]) => `<div class="es27-det"><span>${E(l)}</span><b>${typeof r[k] === 'number' ? `<span class="pill ${corNota(r[k])}">${r[k]} de 10</span>` : '—'}</b></div>`).join('')}
      <div class="es27-det"><span>Voltaria a trabalhar aqui</span><b>${SN[r.voltaria] || '—'}</b></div>
      <div class="es27-det"><span>Indicaria a empresa a um amigo</span><b>${SN[r.indicaria] || '—'}</b></div>
      <h3 class="es27-h3">O que poderíamos ter feito diferente</h3><p class="es27-txt">${r.comentario ? E(r.comentario) : '<span class="hint">Não escreveu.</span>'}</p>
      <h3 class="es27-h3">O que a empresa fazia bem</h3><p class="es27-txt">${r.positivo ? E(r.positivo) : '<span class="hint">Não escreveu.</span>'}</p>`, {
      foot: '<button class="btn" data-close>Fechar</button>'
    });
  }

  function baixarCsv(regs) {
    const sit = { respondida: 'Feita', enviada: 'Aguardando no Portal', expirada: 'Enviada, Portal fechou', sem: 'Sem entrevista' };
    const linhas = [['Nome', 'Loja', 'Cargo', 'Gestor', 'Último dia', 'Tipo de desligamento', 'Situação', 'Origem', 'Motivo', ...NOTAS.map(([, l]) => l), 'Voltaria', 'Indicaria', 'O que poderíamos ter feito diferente', 'O que a empresa fazia bem']];
    regs.forEach((x) => {
      const r = x.r || {};
      linhas.push([x.c.nome, lojaNome(x.c.loja), x.c.cargo || '', x.gestor, fd(x.c.desligamento), x.c.motivoDeslig || '', sit[x.st], x.r ? (r.orig === 'portal' ? 'Portal' : 'RH') : '',
        x.r ? normMotivo(r.motivo) : '', ...NOTAS.map(([k]) => (typeof r[k] === 'number' ? r[k] : '')), SN[r.voltaria] || '', SN[r.indicaria] || '', r.comentario || '', r.positivo || '']);
    });
    const csv = '\ufeff' + linhas.map((l) => l.map((v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`).join(';')).join('\r\n');
    const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `entrevistas-desligamento-${iso(hoje())}.csv`; D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    audit('Baixou a planilha das entrevistas de desligamento');
  }

  /* ---------- a aba entra na tela Demissão ---------- */
  if (typeof vDem === 'function') {
    const vDem0 = vDem;
    window.vDem = function (a, e) {
      const aba = e || S.demAba || 'calc';
      const r = vDem0(a, aba === 'entr' ? 'proc' : aba);
      try {
        S.demAba = aba;
        const tabs = q1('.tabs', a);
        if (tabs && !q1('[data-a="entr"]', tabs)) {
          const pend = podeVer() ? registros('tudo', '').filter((x) => x.st === 'enviada').length : 0;
          tabs.insertAdjacentHTML('beforeend', `<button data-a="entr" class="${aba === 'entr' ? 'on' : ''}">Entrevistas de desligamento${pend ? ` <span class="es27-n">${pend}</span>` : ''}</button>`);
          q1('[data-a="entr"]', tabs).onclick = () => window.vDem(a, 'entr');
        }
        if (aba === 'entr') {
          qa('button', tabs).forEach((b) => b.classList.toggle('on', b.dataset.a === 'entr'));
          const dm = q1('#dm', a); if (dm) painel(dm);
        }
      } catch (err) { self.__eng && __eng(err); }
      return r;
    };
  }

  /* Relatórios: o painel "Por que as pessoas saem" ganha o atalho para a aba nova */
  if (typeof painelSaidas === 'function') {
    const ps0 = painelSaidas;
    window.painelSaidas = function (a) {
      const r = ps0(a);
      try {
        const h = qa('section.panel h2', a).find((x) => /Por que as pessoas saem/.test(x.textContent));
        if (h && podeVer() && !q1('[data-es27-rel]', h.parentNode)) {
          h.parentNode.insertAdjacentHTML('beforeend', `<div class="row end"><button class="btn sec sm" data-es27-rel>Ver entrevistas de desligamento</button></div>`);
          q1('[data-es27-rel]', h.parentNode).onclick = () => { S.demAba = 'entr'; go('resc'); };
        }
      } catch (err) { self.__eng && __eng(err); }
      return r;
    };
  }

  const st = D.createElement('style'); st.id = 'es27-css';
  st.textContent = `
.es27-i{width:15px;height:15px;vertical-align:-3px;margin-right:6px;flex:none}
.es27-top .fld label{font-size:12px}.es27-top select.inp{min-width:190px;padding-right:34px}
.es27-sw{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:var(--soft);cursor:pointer}
.es27-sw input{width:18px;height:18px;margin-top:2px;flex:none}
.es27-ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:0 0 16px}
.es27-k{background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:2px}
.es27-k b{font-size:26px;line-height:1.1;color:var(--txt)}.es27-k span{font-weight:600;font-size:13px}.es27-k small{color:var(--mut);font-size:12px}
.es27-k.ok b{color:var(--ok)}.es27-k.warn b{color:var(--warn)}
.es27-g2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.es27-g2>.panel{margin-bottom:16px}
@media (max-width:900px){.es27-g2{grid-template-columns:1fr}}
.es27-bar{display:grid;grid-template-columns:minmax(120px,1.3fr) 2fr 34px 38px;gap:10px;align-items:center;margin-bottom:8px;font-size:13.5px}
.es27-bar .bar{margin:0}.es27-bar b{text-align:right}.es27-bar small{color:var(--mut);text-align:right}
.bar.es27-ok i{background:var(--ok)!important}.bar.es27-warn i{background:var(--warn)!important}.bar.es27-bad i{background:#C62D46!important}
.es27-tw{overflow-x:auto}.es27-tw table{width:100%;min-width:560px}
.es27-l li{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.es27-l .pill{margin:2px 0}.es27-ac{gap:6px;flex-wrap:wrap}
.es27-cl{cursor:pointer}.es27-cl:hover{background:var(--soft)}
.es27-com{margin-top:6px;font-size:13px;color:var(--mut);display:flex;gap:4px;align-items:flex-start}
.es27-n{display:inline-block;min-width:18px;padding:0 6px;border-radius:9px;background:var(--warn);color:#fff;font-size:11px;line-height:18px;margin-left:4px}
.es27-aviso{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:var(--soft);border:1px solid var(--line);margin:0 0 12px;font-size:13.5px}
.es27-okc{width:56px;height:56px;border-radius:50%;margin:4px auto 12px;display:flex;align-items:center;justify-content:center;background:#E7F6EF;color:var(--ok)}
.es27-okc .es27-i{width:26px;height:26px;margin:0}
.es27-det{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line2);font-size:14px}.es27-det span{color:var(--mut)}
.es27-h3{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);margin:16px 0 6px}
.es27-txt{margin:0;white-space:pre-wrap;line-height:1.5}
`;
  D.head.appendChild(st);
})();
