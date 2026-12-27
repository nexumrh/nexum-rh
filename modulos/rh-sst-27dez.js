/* NEXUM RH · Saúde e segurança: ASO, EPI e treinamentos de NR (27/12/2026)
   Pedido dela: controle de exames ocupacionais (ASO), treinamentos de NR e EPI por funcionário,
   com avisos antes de vencer e assinatura da entrega do EPI pelo Portal do Colaborador.
   A tela "Saúde e segurança" (rota sst) já tinha Exames e EPI. Este arquivo troca a tela por uma com 5 abas:
   - Painel: situação de cada funcionário (exame, EPIs, treinamentos), avisos automáticos pelo Portal e a ficha de SST.
   - Exames (ASO): admissional, periódico, retorno, mudança de risco e demissional (NR-7). Periodicidade separada
     para quem é exposto a risco do PGR e para os demais (NR-7, 7.5.8), exame de mudança quando o cargo muda,
     resultado "inapto" que vem do Portal passa a aparecer certo. Encaminhamento e ASO pelo Portal continuam iguais.
   - EPI: catálogo com CA, validade do CA e vida útil; entrega de vários itens e para vários funcionários de uma vez;
     uma ficha por funcionário vai ao Portal para assinar (NR-6); situação da assinatura; troca e devolução;
     ficha de EPI completa para imprimir.
   - Treinamentos (NR): catálogo editável (NR-1, 5, 6, 10, 12, 23, 33, 35 e outros), quem precisa de cada um
     (todos, quem recebe EPI, por cargo ou marcados), registro por turma, certificado com o conteúdo da NR-1
     enviado ao Portal para o funcionário assinar, lista de presença e validade da reciclagem.
   - eSocial (SST): S-2220 (ASO) e S-2240 (condições ambientais) com prazo, visto de enviado e planilha.
     Os mesmos eventos aparecem em Obrigações > eSocial.
   Avisos: Vencimentos e o quadro do Início usam a periodicidade nova do ASO; entram treinamentos vencendo
   e troca de EPI; Alertas mostram treinamentos vencidos; opção de avisar o funcionário pelo chat do Portal.
   Dados: tudo fica no cadastro do funcionário (asos, epis, treinosNR, sst) e na configuração (sstTreinos,
   sstEpis, sstAviso, sstResp, asoMesesDemais). Não precisa de regra nova no Firebase.
   Voltar: tirar a linha <script src="modulos/rh-sst-27dez.js"> do index.html e do src/rh/index.modelo.html.
   A tela antiga volta como era e os dados gravados continuam no cadastro. */
(function () {
  'use strict';
  if (window.__sst27) return;
  if (typeof S === 'undefined' || typeof vSST !== 'function' || typeof enviarDoc !== 'function' || typeof itensVencimento !== 'function') return;
  window.__sst27 = 1;

  const vSST0 = vSST;
  const itens0 = itensVencimento;
  const alertas0 = typeof alertasDP2 === 'function' ? alertasDP2 : null;
  const es0 = typeof eventosESocial === 'function' ? eventosESocial : null;
  const aplicar0 = typeof aplicarSolic === 'function' ? aplicarSolic : null;
  const exames0 = typeof painelExames === 'function' ? painelExames : null;
  const eng = (e) => { try { self.__eng && __eng(e); } catch (x) { /* ok */ } };
  const E = (s) => esc(s);
  try { if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC && !TIPOS_SOLIC.epi_troca) TIPOS_SOLIC.epi_troca = 'Troca de EPI'; } catch (e) { /* ok */ }

  // ---------- ícones ----------
  const SV = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const I = {
    painel: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    aso: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
    epi: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    trein: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    es: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    baixar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'
  };

  // ---------- estilos ----------
  if (!document.getElementById('sst27-css')) {
    const st = document.createElement('style');
    st.id = 'sst27-css';
    st.textContent = [
      '.sst27-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 16px}',
      '.sst27-tabs button{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);background:var(--card);color:inherit;border-radius:12px;padding:9px 14px;font:inherit;font-weight:600;cursor:pointer}',
      '.sst27-tabs button.on{background:#0B1E4A;border-color:#0B1E4A;color:#fff}',
      '.sst27-tabs .n{min-width:20px;height:20px;border-radius:10px;background:#C62D46;color:#fff;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;padding:0 6px}',
      '.sst27-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:0 0 16px}',
      '.sst27-card{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:14px 16px;cursor:pointer;text-align:left;font:inherit;color:inherit}',
      '.sst27-card b{display:block;font-size:26px;line-height:1.1}.sst27-card span{display:block;font-size:13px;color:var(--mut,#5A6680);margin-top:4px}',
      '.sst27-card.bad b{color:#C62D46}.sst27-card.warn b{color:#B26A00}.sst27-card.ok b{color:#14935B}',
      '.sst27-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}.sst27-row .sp{flex:1}',
      '.sst27-tr{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 12px;background:var(--card)}',
      '.sst27-tr h3{margin:0;font-size:15.5px}.sst27-tr .meta{font-size:13px;color:var(--mut,#5A6680);margin:2px 0 8px}',
      '.sst27-pp{display:flex;flex-wrap:wrap;gap:6px}',
      '.sst27-pp span{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:4px 10px;font-size:13px}',
      '.sst27-pp span i{width:8px;height:8px;border-radius:50%;display:inline-block;background:#9AA5BC}',
      '.sst27-pp span.ok i{background:#14935B}.sst27-pp span.vence i{background:#E0A100}.sst27-pp span.vencido i,.sst27-pp span.falta i{background:#C62D46}',
      '.sst27-it{display:grid;grid-template-columns:2fr 1fr .6fr 1fr 1fr auto;gap:8px;align-items:end;margin:0 0 8px}',
      '@media (max-width:720px){.sst27-it{grid-template-columns:1fr 1fr}}',
      '.sst27-chk{max-height:240px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px}',
      '.sst27-chk label{display:flex;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line);font-size:14px}.sst27-chk label:last-child{border-bottom:0}',
      '.sst27-chk small{color:var(--mut,#5A6680);margin-left:auto}',
      '.sst27-ic{display:inline-flex;vertical-align:-3px}',
      '.sst27-sec{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut,#5A6680);margin:14px 0 6px;font-weight:700}'
    ].join('');
    document.head.appendChild(st);
  }

  // ---------- utilidades ----------
  const cfg = () => S.data.config || {};
  const hj = () => iso(hoje());
  const dd = (d) => diffD(hoje(), pd(d));
  const quando = (d) => { const n = dd(d); return n < 0 ? `venceu há ${-n} dia${n === -1 ? '' : 's'}` : n === 0 ? 'vence hoje' : `vence em ${n} dia${n === 1 ? '' : 's'}`; };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const pill = (st, txt) => `<span class="pill ${st === 'ok' ? 'ok' : st === 'vence' ? 'warn' : st === 'mut' ? 'mut' : 'bad'}">${E(txt)}</span>`;
  const empresa = () => cfg().empresa || {};
  const portalOk = (c) => !!(c && c.portal && c.portal.ativo);
  const clt = () => ativos().filter((c) => c.tipo !== 'pj').sort((a, b) => a.nome.localeCompare(b.nome));
  const ehEditor = () => { try { return podeEditar(); } catch (e) { return false; } };
  const salvarColab = (txt) => { save('colab'); if (txt) audit(txt); };

  // ---------- ASO (NR-7) ----------
  const TIPOS = typeof TIPOS_ASO === 'object' ? TIPOS_ASO : { admissional: 'Admissional', periodico: 'Periódico', retorno: 'Retorno ao trabalho', mudanca: 'Mudança de risco', demissional: 'Demissional' };
  const inapto = (a) => a && (a.apto === false || a.resultado === 'inapto');
  const lista = (c) => (c.asos || []).filter((a) => a && a.data).slice().sort((a, b) => b.data.localeCompare(a.data));
  const mesesExp = () => +cfg().asoMeses || 12;
  const mesesDemais = () => +cfg().asoMesesDemais || mesesExp();
  const mesesDe = (c) => { const s = c.sst || {}; return +s.asoMeses || (s.exposto ? mesesExp() : mesesDemais()); };
  function proximoASO(c) {
    const u = lista(c).find((a) => a.tipo !== 'demissional');
    const base = u ? u.data : c.asoData || '';
    if (u && u.proximo) return { data: u.proximo, base, ult: u };
    if (base) return { data: iso(addM(pd(base), mesesDe(c))), base, ult: u };
    if (c.admissao) return { data: iso(addM(pd(c.admissao), mesesDe(c))), base: '', ult: null, semRegistro: true };
    return { data: '', base: '', ult: null, semRegistro: true };
  }
  function stASO(c) {
    const p = proximoASO(c);
    if (!p.data) return { st: 'falta', p };
    const n = dd(p.data);
    return { st: p.semRegistro ? 'falta' : n < 0 ? 'vencido' : n <= 30 ? 'vence' : 'ok', p, n };
  }
  function examesAFazer(c) {
    const out = [], ls = lista(c), h = hoje();
    const semNada = !ls.some((a) => a.tipo !== 'demissional') && !c.asoData;
    const desde = c.admissao ? diffD(pd(c.admissao), h) : null;
    if (semNada && desde !== null && desde >= -15 && desde <= 30) out.push({ tipo: 'admissional', txt: 'antes de começar as atividades (NR-7, 7.5.8)', urg: desde >= 0 });
    const s = stASO(c);
    if (!s.p.semRegistro && s.p.data && s.n <= 30) out.push({ tipo: 'periodico', txt: `${s.n < 0 ? 'venceu em' : 'até'} ${fd(s.p.data)}`, urg: s.n < 0 });
    else if (semNada && desde !== null && desde > 30) out.push({ tipo: 'periodico', txt: 'nenhum exame registrado no sistema: registre o último ASO ou encaminhe', urg: true });
    try {
      const af = (S.data.ocorr || []).find((o) => o.colabId === c.id && ((o.tipo === 'afast_inss' && o.alta && diffD(pd(o.inicio), pd(o.alta)) >= 29) || (o.tipo === 'atestado' && +o.dias >= 30 && o.data)) && !ls.some((a) => a.tipo === 'retorno' && a.data >= (o.alta || iso(addD(pd(o.data), +o.dias)))));
      if (af) out.push({ tipo: 'retorno', txt: `no primeiro dia de volta ao trabalho (afastamento de 30 dias ou mais, NR-7, 7.5.9)`, urg: true });
    } catch (e) { eng(e); }
    try {
      const mud = (c.historico || []).filter((x) => x.tipo === 'cargo' && x.data && diffD(pd(x.data), h) <= 60).sort((a, b) => b.data.localeCompare(a.data))[0];
      if (mud && !ls.some((a) => a.tipo === 'mudanca' && a.data >= iso(addD(pd(mud.data), -30))) && !(c.sst || {}).mudancaSemRisco) out.push({ tipo: 'mudanca', txt: `mudou de cargo em ${fd(mud.data)}: faça o exame se o risco mudou (NR-7, 7.5.10)`, mud: mud.data });
    } catch (e) { eng(e); }
    return out;
  }

  // ---------- Treinamentos ----------
  const TREINOS_PADRAO = [
    { id: 'nr01', nr: 'NR-1', nome: 'Integração de segurança e saúde no trabalho', meses: 0, carga: 2, quem: 'todos', conteudo: 'Riscos do trabalho e medidas de prevenção do PGR; procedimentos em situações de emergência; direitos e deveres sobre segurança e saúde no trabalho.' },
    { id: 'nr06', nr: 'NR-6', nome: 'Uso, guarda e conservação de EPI', meses: 0, carga: 1, quem: 'epi', conteudo: 'Uso correto e limitações dos EPIs entregues; guarda, higienização e conservação; quando pedir a troca; obrigações do empregado.' },
    { id: 'nr05', nr: 'NR-5', nome: 'CIPA ou designado da CIPA', meses: 12, carga: 8, quem: 'marcados', conteudo: 'Estudo do ambiente e das condições de trabalho; investigação de acidentes; noções de legislação de segurança e saúde; prevenção de doenças e de assédio. Carga horária conforme o grau de risco (NR-5).' },
    { id: 'nr23', nr: 'NR-23', nome: 'Prevenção e combate a incêndio (brigada)', meses: 12, carga: 4, quem: 'marcados', conteudo: 'Prevenção de incêndios; uso de extintores; rotas de fuga e abandono de área; noções de primeiros socorros. Periodicidade conforme a instrução técnica do Corpo de Bombeiros do estado.' },
    { id: 'nr10', nr: 'NR-10', nome: 'Segurança em instalações e serviços em eletricidade (básico)', meses: 24, carga: 40, quem: 'marcados', conteudo: 'Riscos em instalações elétricas; medidas de controle; normas técnicas; EPC e EPI; rotinas de trabalho; documentação; primeiros socorros e combate a incêndio.' },
    { id: 'nr35', nr: 'NR-35', nome: 'Trabalho em altura', meses: 24, carga: 8, quem: 'marcados', conteudo: 'Normas e regulamentos; análise de risco; riscos potenciais e medidas de prevenção; sistemas de proteção contra quedas; acidentes típicos; condutas em emergência.' },
    { id: 'nr33', nr: 'NR-33', nome: 'Espaços confinados (trabalhador autorizado e vigia)', meses: 12, carga: 16, quem: 'marcados', conteudo: 'Definições; reconhecimento, avaliação e controle de riscos; funcionamento de equipamentos; procedimentos e uso da permissão de entrada; noções de resgate e primeiros socorros.' },
    { id: 'nr12', nr: 'NR-12', nome: 'Segurança no trabalho em máquinas e equipamentos', meses: 0, carga: 8, quem: 'marcados', conteudo: 'Descrição e funcionamento da máquina; riscos e proteções; procedimentos seguros de operação e de manutenção.' }
  ];
  const QUEM = { todos: 'Todos os funcionários', epi: 'Quem recebe EPI', cargos: 'Por cargo', marcados: 'Só quem eu marcar' };
  const treinos = () => (Array.isArray(cfg().sstTreinos) && cfg().sstTreinos.length ? cfg().sstTreinos : TREINOS_PADRAO).map((t) => ({ ...t }));
  const temEpi = (c) => (c.epis || []).some((e) => !e.devolvido);
  function precisa(c, t) {
    const marc = ((c.sst || {}).treinos || []).includes(t.id);
    if (marc) return true;
    if (t.quem === 'todos') return true;
    if (t.quem === 'epi') return temEpi(c);
    if (t.quem === 'cargos') { const cg = norm(c.cargo); return String(t.cargos || '').split(/[,;]/).map(norm).filter(Boolean).some((x) => cg.includes(x)); }
    return false;
  }
  const regsDe = (c, t) => (c.treinosNR || []).filter((r) => r.tid === t.id && r.data).sort((a, b) => b.data.localeCompare(a.data));
  function stTreino(c, t) {
    const r = regsDe(c, t)[0];
    if (!r) return { st: 'falta', r: null, val: '' };
    const val = r.validade || (+t.meses ? iso(addM(pd(r.data), +t.meses)) : '');
    if (!val) return { st: 'ok', r, val: '' };
    const n = dd(val);
    return { st: n < 0 ? 'vencido' : n <= 30 ? 'vence' : 'ok', r, val, n };
  }
  const ST_TXT = { ok: 'Em dia', vence: 'Vence logo', vencido: 'Vencido', falta: 'Falta fazer' };

  // ---------- EPI (NR-6) ----------
  const epiCat = () => (Array.isArray(cfg().sstEpis) ? cfg().sstEpis : []).map((x) => ({ ...x }));
  const trocaDe = (e) => e.troca || e.validade || '';
  function docDoEpi(c, e) {
    if (e.docId) return (S.data.docs || []).find((d) => d.id === e.docId) || null;
    return (S.data.docs || []).find((d) => d.colabId === c.id && /^Entrega de EPI/.test(d.titulo || '') && String(d.titulo).includes(e.item)) || null;
  }
  function assinEpi(c, e) {
    const d = docDoEpi(c, e);
    if (!d) return { st: portalOk(c) ? 'sem' : 'papel', d: null };
    return { st: d.status === 'assinado' ? 'assinado' : d.status === 'recusado' ? 'recusado' : 'pendente', d };
  }
  const ASS_TXT = { assinado: ['ok', 'Assinado'], pendente: ['vence', 'Aguardando assinatura'], recusado: ['bad', 'Recusado'], sem: ['mut', 'Sem ficha no Portal'], papel: ['mut', 'Sem Portal (papel)'] };

  function fichaEpiHtml(c, itens, titulo) {
    const emp = empresa();
    const linhas = itens.map((i) => `<tr><td>${E(i.item)}${i.tam ? ` · tamanho ${E(i.tam)}` : ''}</td><td>${i.uni ? 'Uniforme' : E(i.ca || '—')}</td><td class="n">${+i.qtd || 1}</td><td>${fd(i.entrega)}</td><td>${trocaDe(i) ? fd(trocaDe(i)) : '—'}</td>${titulo ? `<td>${i.devolvido ? fd(i.devolvidoEm || '') + (i.motivo ? ' · ' + E(i.motivo) : '') : '—'}</td>` : ''}</tr>`).join('');
    const ini = typeof partesCLT === 'function' ? partesCLT(c, emp) : `<p><b>${E(c.nome)}</b>, CPF ${E(c.cpf || '—')}</p>`;
    const cl = [
      'O(A) EMPREGADO(A) declara ter recebido gratuitamente os equipamentos de proteção individual relacionados acima, em perfeito estado, e ter sido orientado(a) e treinado(a) sobre o uso adequado, a guarda e a conservação (NR-6).',
      'Compromete-se a usar o EPI apenas para a finalidade a que se destina, a responsabilizar-se pela guarda e conservação, a comunicar ao EMPREGADOR qualquer alteração que o torne impróprio para uso e a cumprir as determinações sobre o uso adequado (NR-6).',
      'Está ciente de que a recusa injustificada ao uso do EPI fornecido constitui ato faltoso (CLT, art. 158, parágrafo único, "b") e de que deve devolver os itens no desligamento ou na troca.'
    ];
    return `<h2>${titulo ? 'Ficha de controle de EPI' : 'Ficha de entrega de EPI'}</h2>${ini}<table><thead><tr><th>EPI</th><th>CA</th><th class="n">Qtd.</th><th>Entrega</th><th>Troca prevista</th>${titulo ? '<th>Devolução</th>' : ''}</tr></thead><tbody>${linhas}</tbody></table>${typeof clausulas === 'function' ? clausulas(cl) : cl.map((x) => `<p>${x}</p>`).join('')}${typeof assinCLT === 'function' ? assinCLT(c, emp, 'Empregado(a)', !1) : ''}`;
  }

  // ---------- certificado (NR-1, item 1.7) ----------
  function certificadoHtml(c, t, r) {
    const emp = empresa();
    const val = r.validade ? `Válido até ${fd(r.validade)} (reciclagem a cada ${+t.meses} meses).` : 'Sem prazo fixo de reciclagem: refazer quando mudarem os riscos, os procedimentos ou os equipamentos, ou após afastamento longo.';
    return `<h2>Certificado de treinamento</h2>
<p>Certificamos que <b>${E(c.nome)}</b>, CPF ${E(c.cpf || '—')}, ${E(c.cargo || 'empregado(a)')} de <b>${E(emp.nome || S.tenant.nome)}</b>, CNPJ ${E(emp.cnpj || S.tenant.cnpj || '—')}, participou do treinamento <b>${E(t.nr)} · ${E(t.nome)}</b>, realizado em <b>${fd(r.data)}</b>${r.local ? `, em ${E(r.local)}` : ''}, com carga horária de <b>${E(String(r.carga || t.carga || '—'))} hora(s)</b>.</p>
<h3>Conteúdo programático</h3><p>${E(r.conteudo || t.conteudo || '—')}</p>
<table><tbody><tr><th>Instrutor(a)</th><td>${E(r.instrutor || '—')}${r.qualif ? ` · ${E(r.qualif)}` : ''}</td></tr><tr><th>Responsável técnico</th><td>${E(r.resp || '—')}</td></tr><tr><th>Validade</th><td>${val}</td></tr></tbody></table>
<p>Certificado emitido conforme a NR-1 (item 1.7), que pede o nome e a assinatura do trabalhador, o conteúdo programático, a carga horária, a data, o local, o nome e a qualificação dos instrutores e a assinatura do responsável técnico.</p>
<div class="ass"><div>${E(c.nome)}<br><small>Trabalhador(a)</small></div><div>${E(r.instrutor || '')}<br><small>Instrutor(a)</small></div><div>${E(r.resp || '')}<br><small>Responsável técnico</small></div></div>`;
  }
  function presencaHtml(t, r, cs) {
    return `<h2>Lista de presença de treinamento</h2><table><tbody><tr><th>Treinamento</th><td>${E(t.nr)} · ${E(t.nome)}</td></tr><tr><th>Data e local</th><td>${fd(r.data)}${r.local ? ' · ' + E(r.local) : ''}</td></tr><tr><th>Carga horária</th><td>${E(String(r.carga || t.carga || '—'))} hora(s)</td></tr><tr><th>Instrutor(a)</th><td>${E(r.instrutor || '—')}${r.qualif ? ' · ' + E(r.qualif) : ''}</td></tr></tbody></table>
<h3>Conteúdo programático</h3><p>${E(r.conteudo || t.conteudo || '—')}</p>
<table><thead><tr><th>#</th><th>Nome</th><th>CPF</th><th>Cargo</th><th style="width:34%">Assinatura</th></tr></thead><tbody>${cs.map((c, i) => `<tr><td>${i + 1}</td><td>${E(c.nome)}</td><td>${E(c.cpf || '')}</td><td>${E(c.cargo || '')}</td><td style="height:30px"></td></tr>`).join('')}</tbody></table>
<div class="ass"><div>${E(r.instrutor || '')}<br><small>Instrutor(a)</small></div><div>${E(r.resp || '')}<br><small>Responsável técnico</small></div></div>`;
  }

  // ---------- contagens ----------
  function contar() {
    const r = { aso: 0, asoV: 0, tr: 0, trV: 0, epiAss: 0, epiTroca: 0, es: 0 };
    clt().forEach((c) => {
      const s = stASO(c);
      if (s.st === 'vencido') r.asoV++; else if (s.st === 'vence') r.aso++;
      if (examesAFazer(c).some((x) => x.tipo !== 'periodico')) r.aso++;
      treinos().forEach((t) => { if (!precisa(c, t)) return; const x = stTreino(c, t); if (x.st === 'vencido' || x.st === 'falta') r.trV++; else if (x.st === 'vence') r.tr++; });
      (c.epis || []).filter((e) => !e.devolvido).forEach((e) => {
        if (assinEpi(c, e).st === 'pendente') r.epiAss++;
        const tr = trocaDe(e); if (tr && dd(tr) <= 15) r.epiTroca++;
      });
    });
    try { r.es = eventosSST().filter((x) => !x.feito).length; } catch (e) { eng(e); }
    return r;
  }

  // ---------- tela ----------
  let ULT = null;
  function vNova(a, aba) {
    aba = aba || S.sstAba27 || 'painel';
    S.sstAba27 = aba;
    ULT = a;
    a.dataset.sst27 = '1';
    const n = contar();
    const abas = [
      ['painel', 'Painel', I.painel, 0],
      ['aso', 'Exames (ASO)', I.aso, n.aso + n.asoV],
      ['epi', 'EPI', I.epi, n.epiAss + n.epiTroca],
      ['trein', 'Treinamentos (NR)', I.trein, n.trV],
      ['es', 'eSocial (SST)', I.es, n.es]
    ];
    // abas de outros módulos (ex.: Uniforme e EPI, rh-uniforme-epi-27dez.js): window.nxSST27Abas = [{ k, t, ic, n(), render(b) }]
    const extra = Array.isArray(window.nxSST27Abas) ? window.nxSST27Abas : [];
    extra.forEach((x) => { let q = 0; try { q = x.n ? +x.n() || 0 : 0; } catch (e) { eng(e); } abas.push([x.k, x.t, x.ic, q]); });
    if (!abas.some((x) => x[0] === aba)) { aba = 'painel'; S.sstAba27 = aba; }
    a.innerHTML = `<div class="sst27-tabs" role="tablist">${abas.map(([k, t, ic, q]) => `<button role="tab" class="${k === aba ? 'on' : ''}" data-s27="${k}" aria-selected="${k === aba}">${SV(ic, 17)}${t}${q ? `<span class="n">${q}</span>` : ''}</button>`).join('')}</div><div id="s27-b"></div>`;
    $$('[data-s27]', a).forEach((b) => (b.onclick = () => vNova(a, b.dataset.s27)));
    const b = $('#s27-b', a);
    try {
      const ex = extra.find((x) => x.k === aba);
      (ex ? ex.render : ({ painel: abaPainel, aso: abaASO, epi: abaEPI, trein: abaTrein, es: abaES })[aba])(b, n);
    } catch (e) { eng(e); console.error('[NEXUM SST]', e); b.innerHTML = '<div class="panel empty"><b>Não foi possível abrir esta aba</b>Tente de novo. Se continuar, fale com o suporte.</div>'; }
  }
  const recarregar = () => { if (ULT && document.body.contains(ULT)) vNova(ULT, S.sstAba27); };

  // ===== Painel =====
  function abaPainel(b, n) {
    const av = cfg().sstAviso || {};
    const cs = clt();
    b.innerHTML = `<div class="sst27-cards">
      <button class="sst27-card ${n.asoV ? 'bad' : n.aso ? 'warn' : 'ok'}" data-go="aso"><b>${n.asoV + n.aso}</b><span>Exames a fazer ou vencendo em 30 dias${n.asoV ? ` (${n.asoV} vencido${n.asoV > 1 ? 's' : ''})` : ''}</span></button>
      <button class="sst27-card ${n.trV ? 'bad' : n.tr ? 'warn' : 'ok'}" data-go="trein"><b>${n.trV + n.tr}</b><span>Treinamentos vencidos, faltando ou vencendo em 30 dias</span></button>
      <button class="sst27-card ${n.epiAss ? 'warn' : 'ok'}" data-go="epi"><b>${n.epiAss}</b><span>Fichas de EPI aguardando assinatura no Portal</span></button>
      <button class="sst27-card ${n.epiTroca ? 'warn' : 'ok'}" data-go="epi"><b>${n.epiTroca}</b><span>EPIs com troca prevista em até 15 dias</span></button>
      <button class="sst27-card ${n.es ? 'warn' : 'ok'}" data-go="es"><b>${n.es}</b><span>Eventos do eSocial de SST para enviar</span></button>
    </div>
    <section class="panel"><div class="sst27-row"><span class="sst27-ic">${SV(I.sino, 20)}</span><span style="flex:1"><b>Avisar o funcionário pelo Portal</b><br><span class="hint">Manda uma mensagem no chat do Portal antes de vencer o exame periódico ou um treinamento, e quando chega a data de trocar um EPI. Cada aviso vai uma vez só.</span></span>
      <label class="row hint" style="gap:6px"><input type="checkbox" id="s27-av" ${av.portal ? 'checked' : ''} ${ehEditor() ? '' : 'disabled'}> Ligado</label>
      <label class="hint" for="s27-avd">com</label><input class="inp" id="s27-avd" type="number" min="5" max="90" value="${+av.dias || 30}" style="width:80px" ${ehEditor() ? '' : 'disabled'}><span class="hint">dias de antecedência</span></div></section>
    ${cs.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Exame (ASO)</th><th>EPI</th><th>Treinamentos</th><th></th></tr></thead><tbody>${cs.map((c) => {
      const s = stASO(c), ep = (c.epis || []).filter((e) => !e.devolvido), pa = ep.filter((e) => assinEpi(c, e).st === 'pendente').length;
      const ts = treinos().filter((t) => precisa(c, t)).map((t) => stTreino(c, t).st), ruins = ts.filter((x) => x !== 'ok').length;
      const asoTxt = s.st === 'falta' ? pill('falta', 'Sem exame') : `${pill(s.st, s.st === 'ok' ? 'Em dia' : quando(s.p.data))}<div class="hint">próximo ${fd(s.p.data)}</div>`;
      return `<tr><td><b>${E(c.nome)}</b><div class="hint">${E(c.cargo || '')}${(c.sst || {}).exposto ? ' · exposto a risco' : ''}</div></td><td>${asoTxt}</td><td>${ep.length ? `${ep.length} item${ep.length > 1 ? 's' : ''}${pa ? ` · ${pill('vence', pa + ' a assinar')}` : ''}` : '—'}</td><td>${ts.length ? (ruins ? pill(ts.includes('vencido') || ts.includes('falta') ? 'vencido' : 'vence', `${ruins} de ${ts.length} pendente${ruins > 1 ? 's' : ''}`) : pill('ok', `${ts.length} em dia`)) : '—'}</td><td><button class="btn sec sm" data-fi="${E(c.id)}">Ficha</button></td></tr>`;
    }).join('')}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum funcionário CLT ativo</b>Cadastre os funcionários para controlar exames, EPI e treinamentos.</div>'}
    <p class="note">A empresa precisa ter o PGR (NR-1) e o PCMSO (NR-7) feitos por profissionais habilitados. O NEXUM organiza as datas, as fichas e as assinaturas, mas não substitui esses programas.</p>`;
    $$('[data-go]', b).forEach((x) => (x.onclick = () => vNova(ULT, x.dataset.go)));
    $$('[data-fi]', b).forEach((x) => (x.onclick = () => fichaSST(colabById(x.dataset.fi))));
    const ck = $('#s27-av', b), dias = $('#s27-avd', b);
    const gravar = () => {
      S.data.config.sstAviso = { portal: ck.checked, dias: Math.min(90, Math.max(5, parseInt(dias.value) || 30)) };
      save('config'); audit(`${ck.checked ? 'Ligou' : 'Desligou'} os avisos de saúde e segurança pelo Portal`);
      toast(ck.checked ? 'Avisos pelo Portal ligados.' : 'Avisos pelo Portal desligados.');
      if (ck.checked) setTimeout(() => avisarAuto(true), 300);
    };
    if (ck) ck.onchange = gravar;
    if (dias) dias.onchange = () => { if (ck.checked) gravar(); };
  }

  // ===== Ficha de SST do funcionário =====
  function fichaSST(c) {
    if (!c) return;
    const s = c.sst || {}, rs = s.riscos || {}, ed = ehEditor();
    const ts = treinos();
    const a = stASO(c);
    const ep = c.epis || [];
    const regs = (c.treinosNR || []).slice().sort((x, y) => y.data.localeCompare(x.data));
    modal(`Saúde e segurança · ${c.nome}`, `
      <div class="sst27-sec">Exame periódico</div>
      <div class="grid"><div class="fld full"><label class="row hint" style="gap:8px;justify-content:flex-start;text-align:left"><input type="checkbox" id="fs-exp" ${s.exposto ? 'checked' : ''} ${ed ? '' : 'disabled'}> Exposto a risco identificado no PGR (exame a cada ${mesesExp()} meses; os demais a cada ${mesesDemais()} meses)</label></div>
      <div class="fld"><label for="fs-m">Periodicidade só deste funcionário (meses)</label><input class="inp" id="fs-m" type="number" min="1" max="36" placeholder="usar a regra geral" value="${+s.asoMeses || ''}" ${ed ? '' : 'disabled'}></div>
      <div class="fld"><label>Situação</label><div style="padding-top:8px">${a.st === 'falta' ? pill('falta', 'Sem exame registrado') : `${pill(a.st, a.st === 'ok' ? 'Em dia' : quando(a.p.data))} próximo ${fd(a.p.data)}`}</div></div></div>
      <div class="sst27-sec">Condições do ambiente de trabalho (eSocial S-2240)</div>
      <div class="grid"><div class="fld"><label for="fs-amb">Local / setor</label><input class="inp" id="fs-amb" value="${E(rs.ambiente || '')}" placeholder="Ex.: loja, área de vendas" ${ed ? '' : 'disabled'}></div>
      <div class="fld"><label for="fs-des">Vale desde</label><input class="inp" type="date" id="fs-des" value="${E(rs.desde || c.admissao || hj())}" ${ed ? '' : 'disabled'}></div>
      <div class="fld full"><label for="fs-atv">Atividades</label><input class="inp" id="fs-atv" value="${E(rs.atividade || '')}" placeholder="Ex.: atendimento ao cliente, venda de aparelhos e acessórios" ${ed ? '' : 'disabled'}></div>
      <div class="fld full"><label class="row hint" style="gap:8px;justify-content:flex-start;text-align:left"><input type="checkbox" id="fs-aus" ${rs.fatores && rs.fatores.trim() ? '' : 'checked'} ${ed ? '' : 'disabled'}> Ausência de agente nocivo (código 09.01.001 da Tabela 24 do eSocial)</label></div>
      <div class="fld full"><label for="fs-fat">Agentes nocivos e códigos, se houver (um por linha, como está no PGR/LTCAT)</label><textarea class="inp" id="fs-fat" rows="2" ${ed ? '' : 'disabled'}>${E(rs.fatores || '')}</textarea></div></div>
      <div class="sst27-sec">Treinamentos que este funcionário precisa</div>
      <div class="sst27-chk">${ts.map((t) => { const auto = t.quem !== 'marcados' && precisa({ ...c, sst: { ...s, treinos: [] } }, t); const marc = (s.treinos || []).includes(t.id); const x = stTreino(c, t); return `<label><input type="checkbox" data-ft="${E(t.id)}" ${auto || marc ? 'checked' : ''} ${auto || !ed ? 'disabled' : ''}> ${E(t.nr)} · ${E(t.nome)}<small>${auto ? QUEM[t.quem] + ' · ' : ''}${x.r ? `${ST_TXT[x.st]}${x.val ? ' até ' + fd(x.val) : ''}` : 'sem registro'}</small></label>`; }).join('')}</div>
      <div class="sst27-sec">Histórico</div>
      <ul class="list">${lista(c).slice(0, 6).map((x) => `<li><div class="t"><div>${E(TIPOS[x.tipo] || 'Exame')} · ${fd(x.data)}</div><div>${inapto(x) ? 'Inapto' : 'Apto'}${x.medico ? ' · ' + E(x.medico) : ''}</div></div></li>`).join('')}
      ${ep.slice(-6).reverse().map((e) => `<li><div class="t"><div>EPI: ${E(e.item)} (CA ${E(e.ca || '—')})</div><div>Entregue em ${fd(e.entrega)}${e.devolvido ? ' · devolvido' : ''}</div></div></li>`).join('')}
      ${regs.slice(0, 6).map((r) => `<li><div class="t"><div>${E(r.nr || '')} · ${E(r.nome || '')}</div><div>Feito em ${fd(r.data)}${r.validade ? ' · válido até ' + fd(r.validade) : ''}</div></div></li>`).join('') || ''}</ul>`, {
      size: 'lg',
      foot: `<button class="btn ghost" id="fs-pe">${SV(I.print, 16)} Ficha de EPI</button><span class="sp" style="flex:1"></span><button class="btn sec" data-close>Fechar</button>${ed ? '<button class="btn" id="fs-ok">Salvar</button>' : ''}`,
      onMount: (m) => {
        $('#fs-pe', m).onclick = () => { if (!ep.length) return toast('Nenhum EPI registrado para este funcionário.', !0); printDoc(`Ficha de EPI · ${c.nome}`, fichaEpiHtml(c, ep, true)); };
        const ok = $('#fs-ok', m);
        if (!ok) return;
        ok.onclick = () => {
          const ns = { ...(c.sst || {}) };
          ns.exposto = $('#fs-exp', m).checked;
          const mm = parseInt($('#fs-m', m).value); if (mm > 0) ns.asoMeses = Math.min(36, mm); else delete ns.asoMeses;
          ns.treinos = $$('[data-ft]', m).filter((x) => x.checked && !x.disabled).map((x) => x.dataset.ft);
          const nr = { ambiente: $('#fs-amb', m).value.trim(), atividade: $('#fs-atv', m).value.trim(), fatores: $('#fs-aus', m).checked ? '' : $('#fs-fat', m).value.trim(), desde: $('#fs-des', m).value || hj() };
          const antes = ns.riscos || {};
          const mudou = ['ambiente', 'atividade', 'fatores'].some((k) => (antes[k] || '') !== nr[k]);
          if (mudou || !antes.desde) ns.riscos = nr; else ns.riscos = { ...antes, desde: antes.desde };
          c.sst = ns;
          salvarColab(`Atualizou a ficha de saúde e segurança de ${c.nome}`);
          closeModal(); toast(mudou && antes.desde ? 'Ficha salva. As condições do ambiente mudaram: envie o S-2240 de alteração.' : 'Ficha salva.');
          recarregar();
        };
      }
    });
  }

  // ===== Exames (ASO) =====
  function abaASO(b) {
    const ed = ehEditor(), cs = clt();
    const fazer = [];
    cs.forEach((c) => examesAFazer(c).forEach((x) => fazer.push({ c, ...x })));
    fazer.sort((x, y) => (y.urg ? 1 : 0) - (x.urg ? 1 : 0));
    b.innerHTML = `<div class="sst27-row"><span class="hint">Grau de risco <b>${+cfg().grauRisco || 2}</b> · periódico a cada <b>${mesesExp()} meses</b> para quem é exposto a risco do PGR e a cada <b>${mesesDemais()} meses</b> para os demais (NR-7, 7.5.8; confira no PCMSO).</span><span class="sp"></span>${ed ? `<button class="btn sec sm" id="a27-cfg">Alterar</button><button class="btn" id="a27-n">${SV(I.mais, 16)} Registrar exame</button>` : ''}</div>
      ${fazer.length ? `<section class="panel"><h2>Exames a fazer (${fazer.length})</h2><ul class="list">${fazer.map((x, i) => `<li><div class="t"><div><b>${E(x.c.nome)}</b> · ${E(TIPOS[x.tipo] || x.tipo)} ${x.urg ? pill('vencido', 'urgente') : ''}</div><div>${E(x.txt)}</div></div>${ed ? `<button class="btn sec sm" data-enc="${i}">Encaminhar</button><button class="btn sm" data-reg="${i}">Registrar</button>${x.tipo === 'mudanca' ? `<button class="btn ghost sm" data-sr="${i}">O risco não mudou</button>` : ''}` : ''}</li>`).join('')}</ul></section>` : ''}
      <div id="a27-pa"></div>
      <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Último exame</th><th>Resultado</th><th>Próximo periódico</th><th></th></tr></thead><tbody>${cs.map((c) => {
        const u = lista(c)[0], s = stASO(c);
        return `<tr><td><b>${E(c.nome)}</b><div class="hint">${(c.sst || {}).exposto ? 'exposto a risco' : 'demais'} · a cada ${mesesDe(c)} meses</div></td><td>${u ? `${E(TIPOS[u.tipo] || 'Exame')} · ${fd(u.data)}` : c.asoData ? `Exame · ${fd(c.asoData)}` : pill('vence', 'sem registro')}</td><td>${u ? (inapto(u) ? pill('bad', 'Inapto') : pill('ok', 'Apto')) : '—'}</td><td>${s.p.data && !s.p.semRegistro ? `${fd(s.p.data)} ${s.st !== 'ok' ? pill(s.st, quando(s.p.data)) : ''}` : '—'}</td><td>${ed ? `<button class="btn ghost sm" data-ra="${E(c.id)}">Registrar</button>` : ''}<button class="btn ghost sm" data-fi="${E(c.id)}">Ficha</button></td></tr>`;
      }).join('')}</tbody></table></div>
      <p class="note">Admissional: antes de começar. Retorno: no primeiro dia de volta após afastamento de 30 dias ou mais por doença ou acidente. Mudança de risco: antes da mudança. Demissional: até 10 dias após o fim do contrato, dispensado se o último exame foi há até ${(+cfg().grauRisco || 2) <= 2 ? 135 : 90} dias (NR-7, 7.5.11). Cada ASO entra no eSocial pelo S-2220 até o dia 15 do mês seguinte.</p>`;
    try { if (exames0) exames0($('#a27-pa', b)); if (typeof painelASOs === 'function') painelASOs($('#a27-pa', b)); } catch (e) { eng(e); }
    const cf = $('#a27-cfg', b);
    if (cf) cf.onclick = () => modal('Exame periódico', `<div class="grid"><div class="fld"><label for="ac-g">Grau de risco (NR-4)</label><select class="inp" id="ac-g">${opts([[1, '1'], [2, '2'], [3, '3'], [4, '4']], +cfg().grauRisco || 2)}</select></div>
      <div class="fld"><label for="ac-e">Expostos a risco do PGR: a cada (meses)</label><input class="inp" type="number" id="ac-e" min="1" max="36" value="${mesesExp()}"></div>
      <div class="fld"><label for="ac-d">Demais funcionários: a cada (meses)</label><input class="inp" type="number" id="ac-d" min="1" max="36" value="${mesesDemais()}"></div></div>
      <p class="hint">Pela NR-7 (7.5.8), quem é exposto a risco do PGR faz o periódico todo ano ou antes, a critério do médico; os demais, a cada dois anos. Siga sempre o que o PCMSO da empresa define. Marque quem é exposto na ficha de cada funcionário.</p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ac-ok">Salvar</button>',
      onMount: (m) => ($('#ac-ok', m).onclick = () => {
        S.data.config.grauRisco = Math.min(4, Math.max(1, parseInt($('#ac-g', m).value) || 2));
        S.data.config.asoMeses = Math.min(36, Math.max(1, parseInt($('#ac-e', m).value) || 12));
        S.data.config.asoMesesDemais = Math.min(36, Math.max(1, parseInt($('#ac-d', m).value) || 24));
        save('config'); audit(`Definiu o exame periódico: expostos ${S.data.config.asoMeses} meses, demais ${S.data.config.asoMesesDemais} meses`);
        closeModal(); recarregar();
      })
    });
    const nb = $('#a27-n', b); if (nb) nb.onclick = () => modalASO();
    $$('[data-ra]', b).forEach((x) => (x.onclick = () => modalASO(x.dataset.ra)));
    $$('[data-fi]', b).forEach((x) => (x.onclick = () => fichaSST(colabById(x.dataset.fi))));
    $$('[data-reg]', b).forEach((x) => (x.onclick = () => { const f = fazer[+x.dataset.reg]; modalASO(f.c.id, f.tipo); }));
    $$('[data-enc]', b).forEach((x) => (x.onclick = () => { const f = fazer[+x.dataset.enc]; if (typeof modalEncaminhamento === 'function') modalEncaminhamento(f.c.id, f.tipo, () => recarregar()); }));
    $$('[data-sr]', b).forEach((x) => (x.onclick = () => { const f = fazer[+x.dataset.sr]; f.c.sst = { ...(f.c.sst || {}), mudancaSemRisco: f.mud }; salvarColab(`Registrou que a mudança de cargo de ${f.c.nome} não mudou o risco`); recarregar(); }));
  }
  function modalASO(cid, tipo) {
    const cs = clt();
    modal('Registrar exame ocupacional (ASO)', `<div class="grid"><div class="fld full"><label for="as-c">Funcionário</label><select class="inp" id="as-c">${opts(cs.map((c) => [c.id, c.nome]), cid || '')}</select></div>
      <div class="fld"><label for="as-t">Tipo</label><select class="inp" id="as-t">${opts(Object.entries(TIPOS), tipo || 'periodico')}</select></div>
      <div class="fld"><label for="as-d">Data do exame</label><input class="inp" type="date" id="as-d" value="${hj()}"></div>
      <div class="fld"><label for="as-r">Resultado</label><select class="inp" id="as-r">${opts([['apto', 'Apto'], ['inapto', 'Inapto']], 'apto')}</select></div>
      <div class="fld"><label for="as-p">Próximo exame indicado pelo médico (opcional)</label><input class="inp" type="date" id="as-p"></div>
      <div class="fld"><label for="as-m">Médico</label><input class="inp" id="as-m"></div><div class="fld"><label for="as-crm">CRM e UF</label><input class="inp" id="as-crm" placeholder="Ex.: 12345/PR"></div>
      <div class="fld full"><label for="as-cl">Clínica</label><input class="inp" id="as-cl"></div>
      <div class="fld full"><label for="as-x">Exames complementares feitos (opcional)</label><input class="inp" id="as-x" placeholder="Ex.: audiometria, acuidade visual"></div></div>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="as-ok">Registrar</button>',
      onMount: (m) => ($('#as-ok', m).onclick = () => {
        const c = colabById($('#as-c', m).value), d = $('#as-d', m).value, t = $('#as-t', m).value;
        if (!c || !d) return toast('Informe o funcionário e a data.', !0);
        const ap = $('#as-r', m).value === 'apto';
        const reg = { id: uid(), tipo: t, data: d, apto: ap, resultado: ap ? 'apto' : 'inapto', medico: $('#as-m', m).value.trim(), crm: $('#as-crm', m).value.trim(), clinica: $('#as-cl', m).value.trim(), exames: $('#as-x', m).value.trim(), origem: 'rh' };
        const p = $('#as-p', m).value; if (p) reg.proximo = p;
        c.asos = [...(c.asos || []), reg];
        if (t !== 'demissional' && (!c.asoData || d > c.asoData)) c.asoData = d;
        if (t === 'mudanca' && c.sst) delete c.sst.mudancaSemRisco;
        salvarColab(`Registrou exame ${String(TIPOS[t] || t).toLowerCase()} de ${c.nome}`);
        try { const ad = (S.data.admis || []).find((x) => x.colabId === c.id && x.status !== 'concluida'); if (ad && t === 'admissional' && ad.check) { ad.check['Exame admissional (ASO)'] = `${fd(d)} · ${ap ? 'apto' : 'inapto'}`; save('admis'); } } catch (e) { eng(e); }
        closeModal(); toast(ap ? 'Exame registrado.' : 'Exame registrado como inapto. O funcionário não pode exercer a função até nova avaliação médica.'); recarregar();
      })
    });
  }

  // ===== EPI =====
  function abaEPI(b) {
    const ed = ehEditor(), cs = clt();
    const linhas = cs.flatMap((c) => (c.epis || []).filter((e) => !e.devolvido).map((e) => ({ c, e })));
    const filtro = S.sstEpiF27 || 'todos';
    const vis = linhas.filter(({ c, e }) => filtro === 'todos' || (filtro === 'assinar' && assinEpi(c, e).st === 'pendente') || (filtro === 'troca' && trocaDe(e) && dd(trocaDe(e)) <= 15));
    b.innerHTML = `<div class="sst27-row"><span class="hint">Cada entrega gera uma ficha que o funcionário assina no Portal com foto (NR-6 permite o registro em sistema eletrônico). EPI só com Certificado de Aprovação (CA).</span><span class="sp"></span>${ed ? `<button class="btn sec sm" id="e27-cat">Catálogo de EPIs</button><button class="btn" id="e27-n">${SV(I.mais, 16)} Registrar entrega</button>` : ''}</div>
      <div class="sst27-row"><label class="hint" for="e27-f">Mostrar</label><select class="inp" id="e27-f" style="width:auto">${opts([['todos', 'Todos os EPIs com os funcionários'], ['assinar', 'Aguardando assinatura'], ['troca', 'Troca em até 15 dias']], filtro)}</select></div>
      ${vis.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>EPI</th><th>CA</th><th>Entrega</th><th>Troca prevista</th><th>Assinatura</th><th></th></tr></thead><tbody>${vis.map(({ c, e }) => {
        const as = assinEpi(c, e), tr = trocaDe(e), [cl, tx] = ASS_TXT[as.st];
        const caV = e.caVal && e.caVal < (e.entrega || hj()) ? ` ${pill('bad', 'CA vencido na entrega')}` : '';
        return `<tr><td><b>${E(c.nome)}</b></td><td>${E(e.item)}${e.tam ? ` · ${E(e.tam)}` : ''}${+e.qtd > 1 ? ` (${+e.qtd})` : ''}</td><td>${e.uni ? 'Uniforme' : E(e.ca || '—')}${caV}</td><td>${fd(e.entrega)}</td><td>${tr ? `${fd(tr)} ${dd(tr) <= 15 ? pill(dd(tr) < 0 ? 'vencido' : 'vence', quando(tr)) : ''}` : '—'}</td><td>${pill(cl, tx)}</td><td style="white-space:nowrap">${ed ? `${as.st === 'pendente' ? `<button class="btn ghost sm" data-lb="${E(c.id)}|${E(e.id)}">Lembrar</button>` : ''}${as.st === 'sem' ? `<button class="btn ghost sm" data-ev="${E(c.id)}|${E(e.id)}">Enviar para assinar</button>` : ''}<button class="btn ghost sm" data-tr="${E(c.id)}|${E(e.id)}">Trocar</button><button class="btn ghost sm" data-dv="${E(c.id)}|${E(e.id)}">Devolver</button>` : ''}</td></tr>`;
      }).join('')}</tbody></table></div>` : `<div class="panel empty"><b>${linhas.length ? 'Nada nesta lista' : 'Nenhum EPI registrado'}</b>${linhas.length ? 'Escolha outro filtro.' : 'Para técnicos, estoque e limpeza, registre luvas, óculos, calçados e outros EPIs. Monte o catálogo uma vez e a entrega fica rápida.'}</div>`}
      ${cs.length ? `<div class="sst27-row" style="margin-top:12px"><label class="hint" for="e27-fc">Ficha completa de EPI de</label><select class="inp" id="e27-fc" style="width:auto">${opts(cs.map((c) => [c.id, c.nome]), '')}</select><button class="btn ghost sm" id="e27-pf">${SV(I.print, 16)} Imprimir</button></div>` : ''}`;
    const f = $('#e27-f', b); if (f) f.onchange = () => { S.sstEpiF27 = f.value; recarregar(); };
    const nb = $('#e27-n', b); if (nb) nb.onclick = () => modalEntrega();
    const cat = $('#e27-cat', b); if (cat) cat.onclick = modalCatEpi;
    const pf = $('#e27-pf', b); if (pf) pf.onclick = () => { const c = colabById($('#e27-fc', b).value); if (!c || !(c.epis || []).length) return toast('Nenhum EPI registrado para este funcionário.', !0); printDoc(`Ficha de EPI · ${c.nome}`, fichaEpiHtml(c, c.epis, true)); };
    const par = (v) => { const [ci, ei] = v.split('|'); const c = colabById(ci); return { c, e: c && (c.epis || []).find((x) => x.id === ei) }; };
    $$('[data-lb]', b).forEach((x) => (x.onclick = () => { const { c, e } = par(x.dataset.lb); if (!c) return; chatRH(c, `A ficha de entrega do EPI "${e.item}" aguarda a sua assinatura no Portal, em Documentos.`); toast('Lembrete enviado pelo chat do Portal.'); x.disabled = true; }));
    $$('[data-ev]', b).forEach((x) => (x.onclick = () => { const { c, e } = par(x.dataset.ev); if (!c || !e) return; const id = enviarDoc(c, `Entrega de EPI: ${e.item}`, fichaEpiHtml(c, [e]), 'documento', !0); e.docId = id; salvarColab(); toast('Ficha enviada ao Portal para assinatura.'); recarregar(); }));
    $$('[data-tr]', b).forEach((x) => (x.onclick = () => { const { c, e } = par(x.dataset.tr); if (!c || !e) return; if (window.nxUE27 && (e.uni || e.estoqueId)) return nxUE27.entregar({ colabId: c.id, troca: e }); modalEntrega(c.id, [{ item: e.item, ca: e.ca, caVal: e.caVal || '', qtd: e.qtd || 1, vida: '' }], e); }));
    $$('[data-dv]', b).forEach((x) => (x.onclick = () => { const { c, e } = par(x.dataset.dv); if (!c || !e) return; modalDevolver(c, e); }));
  }
  function modalDevolver(c, e) {
    modal(`Devolver EPI · ${c.nome}`, `<p style="margin-top:0"><b>${E(e.item)}</b> (CA ${E(e.ca || '—')}), entregue em ${fd(e.entrega)}.</p><div class="grid"><div class="fld"><label for="dv-d">Data</label><input class="inp" type="date" id="dv-d" value="${hj()}"></div><div class="fld"><label for="dv-m">Motivo</label><select class="inp" id="dv-m">${opts([['Fim do uso', 'Fim do uso'], ['Danificado', 'Danificado'], ['Extraviado', 'Extraviado'], ['Desligamento', 'Desligamento']], 'Fim do uso')}</select></div></div>`, {
      size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="dv-ok">Registrar devolução</button>',
      onMount: (m) => ($('#dv-ok', m).onclick = () => { e.devolvido = true; e.devolvidoEm = $('#dv-d', m).value || hj(); e.motivo = $('#dv-m', m).value; salvarColab(`Registrou devolução do EPI ${e.item} de ${c.nome} (${e.motivo})`); closeModal(); recarregar(); })
    });
  }
  function linhaItem(i, x) {
    x = x || {};
    return `<div class="sst27-it" data-it="${i}"><div class="fld"><label>EPI</label><input class="inp" data-k="item" list="s27-cat" value="${E(x.item || '')}" placeholder="Ex.: luva de proteção"></div>
      <div class="fld"><label>Nº do CA</label><input class="inp" data-k="ca" inputmode="numeric" value="${E(x.ca || '')}"></div>
      <div class="fld"><label>Qtd.</label><input class="inp" data-k="qtd" type="number" min="1" value="${+x.qtd || 1}"></div>
      <div class="fld"><label>Validade do CA</label><input class="inp" data-k="caVal" type="date" value="${E(x.caVal || '')}"></div>
      <div class="fld"><label>Troca prevista</label><input class="inp" data-k="troca" type="date" value="${E(x.troca || '')}"></div>
      <button class="btn ghost sm" data-rm title="Tirar item" aria-label="Tirar item">${SV(I.lixo, 16)}</button></div>`;
  }
  function modalEntrega(cid, itens, troca) {
    const cs = clt(), cat = epiCat();
    itens = itens && itens.length ? itens : [{}];
    modal(troca ? 'Trocar EPI' : 'Registrar entrega de EPI', `<datalist id="s27-cat">${cat.map((x) => `<option value="${E(x.nome)}">`).join('')}${['Luva de proteção', 'Óculos de proteção', 'Calçado de segurança', 'Protetor auricular', 'Máscara PFF2', 'Avental de proteção'].filter((n) => !cat.some((x) => x.nome === n)).map((n) => `<option value="${E(n)}">`).join('')}</datalist>
      <div class="grid"><div class="fld"><label for="en-d">Data da entrega</label><input class="inp" type="date" id="en-d" value="${hj()}"></div></div>
      <div class="sst27-sec">Itens</div><div id="en-its">${itens.map((x, i) => linhaItem(i, x)).join('')}</div>
      <button class="btn ghost sm" id="en-add">${SV(I.mais, 16)} Mais um item</button>
      <div class="sst27-sec">Para quem</div>
      ${troca ? `<p style="margin:0"><b>${E(colabById(cid).nome)}</b> · o item antigo fica como devolvido (troca).</p>` : `<div class="sst27-row" style="margin-bottom:6px"><input class="inp" id="en-bus" placeholder="Buscar funcionário ou cargo" style="flex:1"><button class="btn ghost sm" id="en-tod">Marcar todos os da busca</button></div><div class="sst27-chk" id="en-cs">${cs.map((c) => `<label data-nm="${E(norm(c.nome + ' ' + (c.cargo || '')))}"><input type="checkbox" value="${E(c.id)}" ${c.id === cid ? 'checked' : ''}> ${E(c.nome)}<small>${E(c.cargo || '')}${portalOk(c) ? '' : ' · sem Portal'}</small></label>`).join('')}</div>`}
      <label class="row hint" style="margin-top:10px;gap:8px"><input type="checkbox" id="en-p" checked> Enviar a ficha para o funcionário assinar no Portal (quem não tem Portal assina a ficha impressa)</label>`, {
      size: 'lg',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="en-ok">Registrar</button>',
      onMount: (m) => {
        const box = $('#en-its', m);
        const ligar = () => {
          $$('[data-rm]', box).forEach((x) => (x.onclick = () => { if ($$('.sst27-it', box).length > 1) x.closest('.sst27-it').remove(); }));
          $$('[data-k="item"]', box).forEach((x) => (x.onchange = () => {
            const k = epiCat().find((y) => norm(y.nome) === norm(x.value)); if (!k) return;
            const row = x.closest('.sst27-it');
            const set = (kk, v) => { const el = $(`[data-k="${kk}"]`, row); if (el && !el.value && v) el.value = v; };
            set('ca', k.ca); set('caVal', k.caVal);
            if (+k.vidaDias) set('troca', iso(addD(pd($('#en-d', m).value || hj()), +k.vidaDias)));
          }));
        };
        ligar();
        $('#en-add', m).onclick = () => { box.insertAdjacentHTML('beforeend', linhaItem(Date.now(), {})); ligar(); };
        const bus = $('#en-bus', m);
        if (bus) {
          bus.oninput = () => { const q = norm(bus.value); $$('#en-cs label', m).forEach((l) => (l.style.display = !q || l.dataset.nm.includes(q) ? '' : 'none')); };
          $('#en-tod', m).onclick = () => $$('#en-cs label', m).forEach((l) => { if (l.style.display !== 'none') $('input', l).checked = true; });
        }
        $('#en-ok', m).onclick = () => {
          const data = $('#en-d', m).value || hj();
          const its = $$('.sst27-it', box).map((r) => { const o = {}; $$('[data-k]', r).forEach((el) => (o[el.dataset.k] = el.value.trim())); return o; }).filter((o) => o.item);
          if (!its.length) return toast('Informe ao menos um EPI.', !0);
          if (its.some((o) => !o.ca)) return toast('Informe o número do CA de cada EPI.', !0);
          const ids = troca ? [cid] : $$('#en-cs input:checked', m).map((x) => x.value);
          if (!ids.length) return toast('Escolha ao menos um funcionário.', !0);
          const venc = its.filter((o) => o.caVal && o.caVal < data);
          const fazer = () => {
            const port = $('#en-p', m).checked;
            let semP = 0;
            ids.forEach((id) => {
              const c = colabById(id); if (!c) return;
              const regs = its.map((o) => ({ id: uid(), item: o.item, ca: o.ca, qtd: Math.max(1, parseInt(o.qtd) || 1), entrega: data, caVal: o.caVal || '', troca: o.troca || '', validade: o.troca || '' }));
              if (troca) { troca.devolvido = true; troca.devolvidoEm = data; troca.motivo = 'Troca'; }
              if (port && portalOk(c)) {
                const docId = enviarDoc(c, `Entrega de EPI: ${regs.map((r) => r.item).join(', ')}`, fichaEpiHtml(c, regs), 'documento', !0);
                regs.forEach((r) => (r.docId = docId));
              } else semP++;
              c.epis = [...(c.epis || []), ...regs];
            });
            salvarColab(`Registrou entrega de EPI (${its.map((o) => o.item).join(', ')}) para ${ids.length} funcionário(s)`);
            closeModal();
            toast(semP ? `Entrega registrada. ${semP} funcionário(s) sem Portal: imprima a ficha para assinar.` : 'Entrega registrada. A ficha foi para o Portal para assinatura.');
            if (semP && ids.length === 1) { const c = colabById(ids[0]); printDoc(`Ficha de entrega de EPI · ${c.nome}`, fichaEpiHtml(c, (c.epis || []).slice(-its.length))); }
            recarregar();
          };
          if (venc.length && typeof confirmar === 'function') return confirmar(`O CA de ${venc.map((o) => E(o.item)).join(', ')} está vencido na data da entrega. Só entregue se o EPI foi fabricado dentro da validade do CA. Registrar mesmo assim?`, fazer, 'Registrar');
          fazer();
        };
      }
    });
  }
  function modalCatEpi() {
    const cat = epiCat();
    const linha = (x, i) => `<div class="sst27-it" data-ci="${i}" style="grid-template-columns:2fr 1fr 1fr 1fr auto"><div class="fld"><label>EPI</label><input class="inp" data-k="nome" value="${E(x.nome || '')}"></div><div class="fld"><label>Nº do CA</label><input class="inp" data-k="ca" value="${E(x.ca || '')}"></div><div class="fld"><label>Validade do CA</label><input class="inp" type="date" data-k="caVal" value="${E(x.caVal || '')}"></div><div class="fld"><label>Trocar a cada (dias)</label><input class="inp" type="number" min="0" data-k="vidaDias" value="${+x.vidaDias || ''}"></div><button class="btn ghost sm" data-rm aria-label="Tirar">${SV(I.lixo, 16)}</button></div>`;
    modal('Catálogo de EPIs da empresa', `<p class="hint" style="margin-top:0">Cadastre uma vez o EPI com o CA e o tempo de troca. Na entrega, ao escrever o nome, o sistema preenche o resto. Confira a validade do CA na consulta do Ministério do Trabalho.</p><div id="ce-l">${(cat.length ? cat : [{}]).map(linha).join('')}</div><button class="btn ghost sm" id="ce-add">${SV(I.mais, 16)} Mais um EPI</button>`, {
      size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ce-ok">Salvar</button>',
      onMount: (m) => {
        const l = $('#ce-l', m);
        const ligar = () => $$('[data-rm]', l).forEach((x) => (x.onclick = () => x.closest('.sst27-it').remove()));
        ligar();
        $('#ce-add', m).onclick = () => { l.insertAdjacentHTML('beforeend', linha({}, Date.now())); ligar(); };
        $('#ce-ok', m).onclick = () => {
          const novo = $$('.sst27-it', l).map((r) => { const o = { id: r.dataset.id || uid() }; $$('[data-k]', r).forEach((el) => (o[el.dataset.k] = el.value.trim())); o.vidaDias = parseInt(o.vidaDias) || 0; return o; }).filter((o) => o.nome);
          S.data.config.sstEpis = novo; save('config'); audit(`Atualizou o catálogo de EPIs (${novo.length} itens)`); closeModal(); toast('Catálogo salvo.');
        };
      }
    });
  }

  // ===== Treinamentos =====
  function abaTrein(b) {
    const ed = ehEditor(), cs = clt(), ts = treinos();
    const f = S.sstTrF27 || 'pend';
    const blocos = ts.map((t) => {
      const ps = cs.filter((c) => precisa(c, t)).map((c) => ({ c, ...stTreino(c, t) }));
      return { t, ps };
    }).filter((x) => x.ps.length || x.t.quem === 'marcados');
    b.innerHTML = `<div class="sst27-row"><span class="hint">Quem precisa de cada treinamento sai do catálogo (todos, quem recebe EPI, por cargo) e da ficha de cada funcionário. O certificado vai ao Portal para o funcionário assinar.</span><span class="sp"></span>${ed ? `<button class="btn sec sm" id="t27-cat">Catálogo de treinamentos</button><button class="btn" id="t27-n">${SV(I.mais, 16)} Registrar treinamento</button>` : ''}</div>
      <div class="sst27-row"><label class="hint" for="t27-f">Mostrar</label><select class="inp" id="t27-f" style="width:auto">${opts([['pend', 'Só o que está pendente'], ['todos', 'Todos']], f)}</select></div>
      ${blocos.map(({ t, ps }) => {
        const vis = f === 'todos' ? ps : ps.filter((p) => p.st !== 'ok');
        if (f !== 'todos' && !vis.length) return '';
        return `<div class="sst27-tr"><div class="sst27-row" style="margin:0"><div style="flex:1"><h3>${E(t.nr)} · ${E(t.nome)}</h3><div class="meta">${+t.meses ? `Reciclagem a cada ${+t.meses} meses` : 'Sem prazo fixo de reciclagem'} · ${E(String(t.carga || '—'))}h · ${QUEM[t.quem] || ''}${t.quem === 'cargos' && t.cargos ? ': ' + E(t.cargos) : ''}</div></div>${ed && ps.length ? `<button class="btn sec sm" data-tn="${E(t.id)}">Registrar turma</button>` : ''}</div>
          ${vis.length ? `<div class="sst27-pp">${vis.map((p) => `<span class="${p.st}" title="${E(ST_TXT[p.st])}"><i></i>${E(p.c.nome)} · ${p.st === 'falta' ? 'falta fazer' : p.val ? (p.st === 'ok' ? 'até ' + fd(p.val) : quando(p.val)) : 'feito em ' + fd(p.r.data)}</span>`).join('')}</div>` : `<div class="hint">${ps.length ? 'Todos em dia.' : 'Ninguém marcado. Marque na ficha do funcionário ou mude "quem precisa" no catálogo.'}</div>`}</div>`;
      }).join('') || '<div class="panel empty"><b>Nada pendente</b>Todos os treinamentos exigidos estão em dia. Escolha "Todos" para ver a lista completa.</div>'}`;
    const fs = $('#t27-f', b); if (fs) fs.onchange = () => { S.sstTrF27 = fs.value; recarregar(); };
    const nb = $('#t27-n', b); if (nb) nb.onclick = () => modalTurma();
    const cb = $('#t27-cat', b); if (cb) cb.onclick = modalCatTrein;
    $$('[data-tn]', b).forEach((x) => (x.onclick = () => modalTurma(x.dataset.tn)));
  }
  function modalTurma(tid) {
    const ts = treinos(), cs = clt();
    const t0 = ts.find((t) => t.id === tid) || ts[0];
    const corpo = (t) => `<div class="grid"><div class="fld full"><label for="tm-t">Treinamento</label><select class="inp" id="tm-t">${opts(ts.map((x) => [x.id, `${x.nr} · ${x.nome}`]), t.id)}</select></div>
      <div class="fld"><label for="tm-d">Data</label><input class="inp" type="date" id="tm-d" value="${hj()}"></div>
      <div class="fld"><label for="tm-c">Carga horária (horas)</label><input class="inp" type="number" min="0.5" step="0.5" id="tm-c" value="${E(String(t.carga || ''))}"></div>
      <div class="fld"><label for="tm-v">Válido até</label><input class="inp" type="date" id="tm-v" value="${+t.meses ? iso(addM(hoje(), +t.meses)) : ''}"><span class="hint">${+t.meses ? `reciclagem a cada ${+t.meses} meses` : 'deixe em branco se não há reciclagem fixa'}</span></div>
      <div class="fld"><label for="tm-l">Local</label><input class="inp" id="tm-l" value="${E((empresa().cidade || ''))}"></div>
      <div class="fld"><label for="tm-i">Instrutor(a)</label><input class="inp" id="tm-i"></div><div class="fld"><label for="tm-q">Qualificação do instrutor</label><input class="inp" id="tm-q" placeholder="Ex.: técnico de segurança, registro"></div>
      <div class="fld full"><label for="tm-r">Responsável técnico</label><input class="inp" id="tm-r" value="${E((cfg().sstResp || {}).nome || '')}"></div>
      <div class="fld full"><label for="tm-ct">Conteúdo programático</label><textarea class="inp" id="tm-ct" rows="3">${E(t.conteudo || '')}</textarea></div></div>
      <div class="sst27-sec">Participantes</div>
      <div class="sst27-chk" id="tm-cs">${cs.map((c) => { const p = precisa(c, t), s = stTreino(c, t); return `<label><input type="checkbox" value="${E(c.id)}" ${p && s.st !== 'ok' ? 'checked' : ''}> ${E(c.nome)}<small>${p ? ST_TXT[s.st] : 'não exigido'}${portalOk(c) ? '' : ' · sem Portal'}</small></label>`; }).join('')}</div>
      <label class="row hint" style="margin-top:10px;gap:8px"><input type="checkbox" id="tm-p" checked> Enviar o certificado para cada participante assinar no Portal</label>`;
    modal('Registrar treinamento', `<div id="tm-x">${corpo(t0)}</div>`, {
      size: 'lg',
      foot: `<button class="btn ghost" id="tm-lp">${SV(I.print, 16)} Lista de presença</button><span class="sp" style="flex:1"></span><button class="btn sec" data-close>Cancelar</button><button class="btn" id="tm-ok">Registrar</button>`,
      onMount: (m) => {
        const ligar = () => { $('#tm-t', m).onchange = () => { $('#tm-x', m).innerHTML = corpo(ts.find((x) => x.id === $('#tm-t', m).value) || t0); ligar(); }; };
        ligar();
        const ler = () => {
          const t = ts.find((x) => x.id === $('#tm-t', m).value) || t0;
          const r = { data: $('#tm-d', m).value, carga: $('#tm-c', m).value, validade: $('#tm-v', m).value, local: $('#tm-l', m).value.trim(), instrutor: $('#tm-i', m).value.trim(), qualif: $('#tm-q', m).value.trim(), resp: $('#tm-r', m).value.trim(), conteudo: $('#tm-ct', m).value.trim() };
          const ids = $$('#tm-cs input:checked', m).map((x) => x.value);
          return { t, r, ids };
        };
        $('#tm-lp', m).onclick = () => { const { t, r, ids } = ler(); if (!ids.length) return toast('Escolha os participantes.', !0); printDoc(`Lista de presença · ${t.nr}`, presencaHtml(t, r, ids.map(colabById).filter(Boolean))); };
        $('#tm-ok', m).onclick = () => {
          const { t, r, ids } = ler();
          if (!r.data) return toast('Informe a data.', !0);
          if (!ids.length) return toast('Escolha os participantes.', !0);
          if (!r.instrutor) return toast('Informe o instrutor (a NR-1 pede no certificado).', !0);
          const port = $('#tm-p', m).checked; let env = 0;
          ids.forEach((id) => {
            const c = colabById(id); if (!c) return;
            const reg = { id: uid(), tid: t.id, nr: t.nr, nome: t.nome, ...r, carga: r.carga || t.carga || '' };
            if (port && portalOk(c)) { reg.docId = enviarDoc(c, `Certificado de treinamento: ${t.nr} ${t.nome}`, certificadoHtml(c, t, reg), 'documento', !0); env++; }
            c.treinosNR = [...(c.treinosNR || []), reg];
          });
          if (r.resp) { S.data.config.sstResp = { ...(cfg().sstResp || {}), nome: (cfg().sstResp || {}).nome || r.resp }; save('config'); }
          salvarColab(`Registrou o treinamento ${t.nr} ${t.nome} de ${ids.length} funcionário(s)`);
          closeModal(); toast(env ? `Treinamento registrado. ${env} certificado(s) enviado(s) ao Portal para assinatura.` : 'Treinamento registrado.'); recarregar();
        };
      }
    });
  }
  function modalCatTrein() {
    const ts = treinos();
    const linha = (t) => `<div class="sst27-tr" data-tid="${E(t.id || uid())}"><div class="grid"><div class="fld"><label>NR</label><input class="inp" data-k="nr" value="${E(t.nr || '')}" placeholder="Ex.: NR-35"></div><div class="fld"><label>Nome</label><input class="inp" data-k="nome" value="${E(t.nome || '')}"></div>
      <div class="fld"><label>Reciclagem a cada (meses, 0 = sem prazo)</label><input class="inp" type="number" min="0" data-k="meses" value="${+t.meses || 0}"></div><div class="fld"><label>Carga horária (horas)</label><input class="inp" type="number" min="0" step="0.5" data-k="carga" value="${E(String(t.carga || ''))}"></div>
      <div class="fld"><label>Quem precisa</label><select class="inp" data-k="quem">${opts(Object.entries(QUEM), t.quem || 'marcados')}</select></div><div class="fld"><label>Cargos (se "por cargo", separados por vírgula)</label><input class="inp" data-k="cargos" value="${E(t.cargos || '')}" placeholder="Ex.: técnico, estoquista"></div>
      <div class="fld full"><label>Conteúdo programático</label><textarea class="inp" rows="2" data-k="conteudo">${E(t.conteudo || '')}</textarea></div></div><button class="btn ghost sm" data-rm>${SV(I.lixo, 16)} Tirar este treinamento</button></div>`;
    modal('Catálogo de treinamentos', `<p class="hint" style="margin-top:0">A lista começa com os treinamentos mais comuns das NRs. Ajuste os prazos conforme o PGR, a NR de cada um e a instrução do Corpo de Bombeiros. O que já foi registrado não muda.</p><div id="ct-l">${ts.map(linha).join('')}</div><button class="btn ghost sm" id="ct-add">${SV(I.mais, 16)} Novo treinamento</button>`, {
      size: 'lg', foot: '<button class="btn ghost" id="ct-pad">Voltar à lista padrão</button><span class="sp" style="flex:1"></span><button class="btn sec" data-close>Cancelar</button><button class="btn" id="ct-ok">Salvar</button>',
      onMount: (m) => {
        const l = $('#ct-l', m);
        const ligar = () => $$('[data-rm]', l).forEach((x) => (x.onclick = () => x.closest('.sst27-tr').remove()));
        ligar();
        $('#ct-add', m).onclick = () => { l.insertAdjacentHTML('beforeend', linha({ quem: 'marcados' })); ligar(); };
        $('#ct-pad', m).onclick = () => { l.innerHTML = TREINOS_PADRAO.map(linha).join(''); ligar(); };
        $('#ct-ok', m).onclick = () => {
          const novo = $$('.sst27-tr', l).map((r) => { const o = { id: r.dataset.tid }; $$('[data-k]', r).forEach((el) => (o[el.dataset.k] = el.value.trim())); o.meses = Math.max(0, parseInt(o.meses) || 0); o.carga = o.carga ? +String(o.carga).replace(',', '.') || o.carga : ''; return o; }).filter((o) => o.nome);
          if (!novo.length) return toast('Deixe ao menos um treinamento.', !0);
          S.data.config.sstTreinos = novo; save('config'); audit(`Atualizou o catálogo de treinamentos de SST (${novo.length})`); closeModal(); toast('Catálogo salvo.'); recarregar();
        };
      }
    });
  }

  // ===== eSocial (SST) =====
  const TP_ES = { admissional: '0', periodico: '1', retorno: '2', mudanca: '3', demissional: '9' };
  const dia15 = (d) => { const x = pd(d); return iso(new Date(x.getFullYear(), x.getMonth() + 1, 15)); };
  function eventosSST() {
    const out = [], lim = 75;
    (S.data.colab || []).filter((c) => c.tipo !== 'pj').forEach((c) => {
      const fe = c.esocial || {};
      lista(c).filter((a) => diffD(pd(a.data), hoje()) <= lim).forEach((a) => {
        let prazo = dia15(a.data);
        if (a.tipo === 'demissional' && c.desligamento) { const p2 = iso(addD(pd(c.desligamento), 10)); if (p2 < prazo) prazo = p2; }
        const k = `S-2220:${a.id}`;
        out.push({ c, k, t: `S-2220 ASO ${String(TIPOS[a.tipo] || '').toLowerCase()} de ${fd(a.data)}`, prazo, info: a.tipo === 'demissional' ? 'Até o dia 15 do mês seguinte ao exame e antes do S-2299' : 'Até o dia 15 do mês seguinte ao exame', feito: fe[k], aso: a });
      });
      if (c.admissao && diffD(pd(c.admissao), hoje()) <= lim && c.status !== 'admissao') {
        const k = 'S-2240:adm';
        out.push({ c, k, t: 'S-2240 Condições ambientais (admissão)', prazo: dia15(c.admissao), info: 'Até o dia 15 do mês seguinte ao início das atividades', feito: fe[k] });
      }
      const rs = (c.sst || {}).riscos;
      if (rs && rs.desde && rs.desde !== c.admissao && diffD(pd(rs.desde), hoje()) <= lim) {
        const k = `S-2240:${rs.desde}`;
        out.push({ c, k, t: 'S-2240 Condições ambientais (alteração)', prazo: dia15(rs.desde), info: 'Até o dia 15 do mês seguinte à mudança', feito: fe[k] });
      }
    });
    return out.sort((a, b) => !!a.feito - !!b.feito || a.prazo.localeCompare(b.prazo));
  }
  function abaES(b) {
    const ed = ehEditor(), ev = eventosSST(), rp = cfg().sstResp || {};
    b.innerHTML = `<div class="sst27-row"><span class="hint">Os eventos de saúde e segurança que a empresa (ou o contador) envia ao eSocial. Marque quando enviar; os mesmos aparecem em Obrigações > eSocial.</span><span class="sp"></span><button class="btn sec" id="es-csv">${SV(I.baixar, 16)} Planilha para o eSocial</button></div>
      ${ev.length ? `<div class="tbl-wrap"><table><thead><tr><th>Enviado</th><th>Evento</th><th>Funcionário</th><th>Prazo</th></tr></thead><tbody>${ev.map((x, i) => `<tr><td><input type="checkbox" data-es27="${i}" ${x.feito ? 'checked' : ''} ${ed ? '' : 'disabled'} aria-label="Enviado"></td><td>${E(x.t)}<div class="hint">${E(x.info)}</div></td><td>${E(x.c.nome)}</td><td>${fd(x.prazo)} ${x.feito ? pill('ok', 'enviado em ' + fd(x.feito)) : x.prazo < hj() ? pill('vencido', 'atrasado') : dd(x.prazo) <= 5 ? pill('vence', quando(x.prazo).replace('vence', 'prazo')) : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum evento de SST nos últimos 75 dias</b>Ao registrar um ASO ou admitir alguém, o evento aparece aqui com o prazo.</div>'}
      <section class="panel" style="margin-top:14px"><h2 style="margin-bottom:4px">Responsável pelos registros ambientais (S-2240)</h2><p class="hint" style="margin-top:0">Quem assina o PGR ou o LTCAT (médico ou engenheiro de segurança). Vai na planilha.</p>
      <div class="grid"><div class="fld"><label for="rp-n">Nome</label><input class="inp" id="rp-n" value="${E(rp.nome || '')}" ${ed ? '' : 'disabled'}></div><div class="fld"><label for="rp-c">CPF</label><input class="inp" id="rp-c" data-mask="cpf" value="${E(rp.cpf || '')}" ${ed ? '' : 'disabled'}></div>
      <div class="fld"><label for="rp-o">Conselho e número</label><input class="inp" id="rp-o" value="${E(rp.conselho || '')}" placeholder="Ex.: CREA 12345/PR" ${ed ? '' : 'disabled'}></div></div>${ed ? '<button class="btn sm" id="rp-ok">Salvar</button>' : ''}</section>
      <p class="note">Códigos do tipo de exame no S-2220: 0 admissional, 1 periódico, 2 retorno, 3 mudança de risco, 9 demissional; resultado: 1 apto, 2 inapto. Os códigos dos exames (Tabela 27) e dos agentes nocivos (Tabela 24) vêm do PCMSO e do PGR/LTCAT.</p>`;
    try { if (typeof masks === 'function') masks(b); } catch (e) { eng(e); }
    $$('[data-es27]', b).forEach((x) => (x.onchange = () => {
      const it = ev[+x.dataset.es27]; it.c.esocial = { ...(it.c.esocial || {}) };
      if (x.checked) it.c.esocial[it.k] = hj(); else delete it.c.esocial[it.k];
      salvarColab(`${it.t} de ${it.c.nome}: ${x.checked ? 'enviado' : 'desmarcado'}`); recarregar();
    }));
    const ok = $('#rp-ok', b);
    if (ok) ok.onclick = () => { S.data.config.sstResp = { nome: $('#rp-n', b).value.trim(), cpf: $('#rp-c', b).value.trim(), conselho: $('#rp-o', b).value.trim() }; save('config'); audit('Atualizou o responsável pelos registros ambientais'); toast('Responsável salvo.'); };
    $('#es-csv', b).onclick = () => baixarCSV();
  }
  function baixarCSV() {
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rp = cfg().sstResp || {};
    const l1 = [['evento', 'cpf', 'matricula', 'nome', 'data_exame', 'tipo_exame', 'cod_tipo', 'resultado', 'cod_resultado', 'medico', 'crm', 'clinica', 'exames_complementares'].join(';')];
    const l2 = [['evento', 'cpf', 'matricula', 'nome', 'cargo', 'vale_desde', 'local_setor', 'atividades', 'agentes_nocivos', 'epis_em_uso_ca', 'responsavel', 'cpf_responsavel', 'conselho'].join(';')];
    (S.data.colab || []).filter((c) => c.tipo !== 'pj').forEach((c) => {
      lista(c).filter((a) => diffD(pd(a.data), hoje()) <= 400).forEach((a) => l1.push(['S-2220', c.cpf, c.matricula || c.id, c.nome, fd(a.data), TIPOS[a.tipo] || a.tipo, TP_ES[a.tipo] || '', inapto(a) ? 'Inapto' : 'Apto', inapto(a) ? '2' : '1', a.medico || '', a.crm || '', a.clinica || '', a.exames || ''].map(q).join(';')));
      if (c.status === 'desligado') return;
      const rs = (c.sst || {}).riscos || {};
      const eps = (c.epis || []).filter((e) => !e.devolvido).map((e) => `${e.item} (CA ${e.ca || '-'})`).join(', ');
      l2.push(['S-2240', c.cpf, c.matricula || c.id, c.nome, c.cargo || '', fd(rs.desde || c.admissao), rs.ambiente || '', rs.atividade || '', rs.fatores ? rs.fatores.replace(/\n/g, ' | ') : '09.01.001 Ausência de agente nocivo', eps, rp.nome || '', rp.cpf || '', rp.conselho || ''].map(q).join(';'));
    });
    baixar(`esocial-sst-${hj()}.csv`, '\ufeff' + l1.join('\r\n') + '\r\n\r\n' + l2.join('\r\n'), 'text/csv;charset=utf-8');
    audit('Baixou a planilha de SST para o eSocial');
  }

  // ---------- chat do Portal ----------
  function chatRH(c, txt) {
    S.data.chat.push({ id: uid(), colabId: c.id, de: 'rh', texto: `Olá, ${String(c.nome).split(' ')[0]}! ${txt}`, em: new Date().toISOString(), por: S.user.nome, lido: !1 });
    save('chat');
  }
  function avisarAuto(forcar) {
    try {
      const av = cfg().sstAviso || {};
      if (!av.portal || !S.tenant || !S.user || S.user.contador || !can('admin', 'rh') || !ehEditor()) return;
      const chave = `nexum:${S.tenant.id}:sst27aviso`;
      if (!forcar && localStorage.getItem(chave) === hj()) return;
      localStorage.setItem(chave, hj());
      const dias = +av.dias || 30; let n = 0, mudou = false;
      clt().filter(portalOk).forEach((c) => {
        const ja = { ...(((c.sst || {}).avisos) || {}) }, msgs = [];
        const s = stASO(c);
        if (!s.p.semRegistro && s.p.data && s.n <= dias && s.n >= -60) { const k = 'aso:' + s.p.data; if (!ja[k]) { ja[k] = hj(); msgs.push(`o seu exame periódico (ASO) ${s.n < 0 ? 'venceu em' : 'vence em'} ${fd(s.p.data)}. O RH vai mandar a guia para a clínica pelo Portal.`); } }
        treinos().forEach((t) => { if (!precisa(c, t)) return; const x = stTreino(c, t); if (x.val && x.n <= dias && x.n >= -60) { const k = `tr:${t.id}:${x.val}`; if (!ja[k]) { ja[k] = hj(); msgs.push(`o treinamento ${t.nr} (${t.nome}) ${x.n < 0 ? 'venceu em' : 'vence em'} ${fd(x.val)}. O RH vai marcar a reciclagem.`); } } });
        (c.epis || []).filter((e) => !e.devolvido && trocaDe(e)).forEach((e) => { const tr = trocaDe(e); if (dd(tr) <= 3 && dd(tr) >= -30) { const k = `epi:${e.id}:${tr}`; if (!ja[k]) { ja[k] = hj(); msgs.push(`está na hora de trocar o EPI "${e.item}" (troca prevista em ${fd(tr)}). Procure o RH ou peça a troca em Saúde e segurança no Portal.`); } } });
        if (msgs.length) {
          S.data.chat.push({ id: uid(), colabId: c.id, de: 'rh', texto: `Olá, ${String(c.nome).split(' ')[0]}! Aviso de saúde e segurança: ${msgs.join(' Também: ')}`, em: new Date().toISOString(), por: 'NEXUM RH (aviso automático)', lido: !1 });
          c.sst = { ...(c.sst || {}), avisos: ja }; n++; mudou = true;
        }
      });
      if (mudou) { save('chat'); save('colab'); audit(`Avisos automáticos de saúde e segurança enviados a ${n} funcionário(s) pelo Portal`); if (forcar) toast(`${n} funcionário(s) avisado(s) pelo chat do Portal.`); }
    } catch (e) { eng(e); }
  }
  setInterval(() => { try { if (S.tenant && S.user && S.data && Array.isArray(S.data.colab) && S.data.colab.length) avisarAuto(false); } catch (e) { eng(e); } }, 6e5);
  setTimeout(() => { try { if (S.tenant && S.user && S.data && Array.isArray(S.data.colab)) avisarAuto(false); } catch (e) { eng(e); } }, 45e3);

  // ---------- ganchos no sistema ----------
  vSST = function (a, e) {
    if (a && a.id === 's27-b') return vSST0.apply(this, arguments);
    const ex = Array.isArray(window.nxSST27Abas) && window.nxSST27Abas.some((x) => x.k === e);
    return vNova(a, e === 'aso' || e === 'epi' || ex ? e : undefined);
  };
  if (exames0) {
    painelExames = function (a) {
      if (a && a.dataset && a.dataset.sst27) return; // a aba Exames já mostra o encaminhamento
      return exames0.apply(this, arguments);
    };
  }
  itensVencimento = function () {
    let r = itens0.apply(this, arguments);
    try {
      r = r.filter((i) => i.tipo !== 'Exame periódico (ASO)');
      const add = (c, tipo, data, txt, acao) => r.push({ c, tipo, data, txt, acao, d: diffD(hoje(), pd(data)) });
      ativos().filter((c) => c.tipo !== 'pj').forEach((c) => {
        const p = proximoASO(c);
        if (p.data && (p.base || (c.admissao && diffD(pd(c.admissao), hoje()) > 30)) && dd(p.data) <= 30) add(c, 'Exame periódico (ASO)', p.data, p.base ? `Último exame em ${fd(p.base)} · a cada ${mesesDe(c)} meses` : 'Data do último exame não informada', ['aso']);
        treinos().forEach((t) => { if (!precisa(c, t)) return; const x = stTreino(c, t); if (x.val && x.n <= 30) add(c, `Treinamento ${t.nr}`, x.val, `${t.nome}: reciclagem ${x.n < 0 ? 'vencida' : 'a fazer'}`, ['lembrar', `Seu treinamento ${t.nr} (${t.nome}) ${x.n < 0 ? 'venceu' : 'vence'} em ${fd(x.val)}. Vamos agendar a reciclagem.`]); });
        (c.epis || []).filter((e) => !e.devolvido && trocaDe(e)).forEach((e) => { const tr = trocaDe(e); if (dd(tr) <= 15) add(c, 'Troca de EPI', tr, `${e.item} (CA ${e.ca || '—'})`, null); });
      });
      r.sort((a, b) => a.d - b.d);
    } catch (e) { eng(e); }
    return r;
  };
  if (alertas0) {
    alertasDP2 = function () {
      const r = alertas0.apply(this, arguments);
      try {
        let tv = 0, nomes = [];
        ativos().filter((c) => c.tipo !== 'pj').forEach((c) => treinos().forEach((t) => { if (precisa(c, t) && stTreino(c, t).st === 'vencido') { tv++; if (nomes.length < 3) nomes.push(`${t.nr} ${String(c.nome).split(' ')[0]}`); } }));
        if (tv) r.push({ p: 2, t: `${tv} treinamento(s) de NR vencido(s)`, s: nomes.join(', '), cls: 'bad', v: 'sst' });
        let av = 0;
        ativos().filter((c) => c.tipo !== 'pj').forEach((c) => (c.epis || []).forEach((e) => { if (!e.devolvido && assinEpi(c, e).st === 'pendente') av++; }));
        if (av) r.push({ p: 3, t: `${av} ficha(s) de EPI sem assinatura`, s: 'Aguardando o funcionário no Portal', cls: 'warn', v: 'sst' });
      } catch (e) { eng(e); }
      return r;
    };
  }
  if (es0) {
    eventosESocial = function () {
      const r = es0.apply(this, arguments);
      try { eventosSST().forEach((x) => r.push({ c: x.c, k: x.k, t: x.t, prazo: x.prazo, info: x.info, feito: x.feito })); r.sort((a, b) => !!a.feito - !!b.feito || a.prazo.localeCompare(b.prazo)); } catch (e) { eng(e); }
      return r;
    };
  }
  if (aplicar0) {
    aplicarSolic = function (s) {
      if (s && s.tipo === 'epi_troca') return 'Pedido aprovado. Registre a entrega do novo EPI em Saúde e segurança > EPI (botão Trocar).';
      return aplicar0.apply(this, arguments);
    };
  }

  window.nxSST27 = { proximoASO, stASO, examesAFazer, treinos, precisa, stTreino, assinEpi, eventosSST, avisarAuto, fichaEpiHtml, certificadoHtml, contar, chatRH, recarregar, abrir: (aba) => { S.sstAba27 = aba; go('sst'); } };
})();
