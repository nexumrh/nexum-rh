/* NEXUM RH: documentos pela câmera e pedido de documento ao funcionário (27/12/2026).
   - Escanear documento: o RH aponta o celular ou a webcam para RG, CNH, comprovante, atestado...
     O sistema recorta a folha, gera o PDF, a IA lê, sugere o tipo e o funcionário, e o arquivo vai para a ficha dele.
   - Pedir documento: o RH escolhe a pessoa, o documento e o prazo. O pedido aparece no Portal dela,
     que responde pela câmera. O envio chega em Pedidos do Portal; ao aprovar, o PDF vai para a ficha.
   - Tela Equipe > Documentos digitalizados (pedidos e arquivos) e a seção "Documentos da ficha" no cadastro do funcionário.
   Onde fica: docArq (dados do arquivo, leve) e docArqPdf (o PDF), um registro por documento, lidos só quando abre a ficha
   ou a tela. Pedido = solic tipo 'pedido_doc' (status aberto, entregue, cancelado); resposta do Portal = solic tipo 'documento'.
   Apagar não exclui na hora: o documento fica 30 dias em "Apagados", na mesma tela, e volta com 1 clique.
   Só Administrador e RH veem e mexem (LGPD). A IA (servidor nexumrh, Groq) recebe só a foto da 1ª página para ler.
   Depende de modulos/nx-scanner-27dez.js. Não mexe em ponto, biometria nem nas regras do banco.
   Voltar: tirar a linha <script src="modulos/rh-documentos-camera-27dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__dd27 || typeof S === 'undefined' || typeof modal !== 'function' || !window.nxScanner) return;
  window.__dd27 = 1;

  const ARQ = 'docArq', BIN = 'docArqPdf', ID = 'docdig', TITULO = 'Documentos digitalizados';
  const TP_PED = 'pedido_doc', TP_RESP = 'documento';
  const SC = window.nxScanner;
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const fdx = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—');
  const dtx = (s) => { try { return s ? new Date(s).toLocaleDateString('pt-BR') : '—'; } catch (e) { return '—'; } };
  const hojeIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const somaDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const pode = () => { try { return !S.user.contador && ['admin', 'rh'].includes(S.user.role); } catch (e) { return false; } };
  const edita = () => pode() && (typeof podeEditar !== 'function' || podeEditar());
  const fbOn = () => typeof FB_ON !== 'undefined' && FB_ON && typeof FB !== 'undefined' && FB.tid;
  const nomeDe = (id) => { const c = typeof colabById === 'function' && colabById(id); return c ? c.nome : '—'; };
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    pedir: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/>',
    pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    ia: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
  };

  try {
    if (typeof TIPOS_SOLIC === 'object' && TIPOS_SOLIC) {
      TIPOS_SOLIC[TP_RESP] = TIPOS_SOLIC[TP_RESP] || 'Documento enviado pelo funcionário';
      TIPOS_SOLIC[TP_PED] = TIPOS_SOLIC[TP_PED] || 'Documento pedido pelo RH';
    }
  } catch (e) { /* ok */ }

  const css = document.createElement('style');
  css.textContent = `.dd27-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px}.dd27-bar .btn,.dd27-f .btn{display:inline-flex;gap:7px;align-items:center}
.dd27-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}@media(max-width:900px){.dd27-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dd27-k>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}.dd27-k b{display:block;font-size:26px;letter-spacing:-.02em}.dd27-k span{font-size:13px;color:var(--mut)}
.dd27-seg{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.dd27-seg button{border:1px solid var(--line);background:var(--card);color:var(--txt);border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}.dd27-seg button.on{background:var(--pri,#2E6BE6);border-color:var(--pri,#2E6BE6);color:#fff}
.dd27-t{width:100%;border-collapse:collapse;font-size:14px}.dd27-t th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;padding:8px 8px;border-bottom:1px solid var(--line)}.dd27-t td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.dd27-t td.a{text-align:right;white-space:nowrap}.dd27-t .btn{margin-left:4px}.dd27-t small{display:block;color:var(--mut);font-size:12.5px}
@media(max-width:700px){.dd27-t thead{display:none}.dd27-t tr{display:block;border-bottom:1px solid var(--line);padding:8px 0}.dd27-t td{display:block;border:0;padding:3px 4px}.dd27-t td.a{text-align:left}}
.dd27-l{list-style:none;margin:0;padding:0}.dd27-l li{display:flex;gap:10px;align-items:center;padding:9px 2px;border-bottom:1px solid var(--line)}.dd27-l li:last-child{border-bottom:0}
.dd27-ic{flex:none;width:36px;height:36px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;background:rgba(46,107,230,.1);color:var(--pri,#2E6BE6)}
.dd27-l .t{flex:1;min-width:0}.dd27-l .t b{display:block;font-size:14.5px}.dd27-l .t span{display:block;font-size:12.5px;color:var(--mut)}
.dd27-g{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:18px}@media(max-width:700px){.dd27-g{grid-template-columns:1fr}}
.dd27-pv{border:1px solid var(--line);border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;min-height:200px;overflow:hidden}.dd27-pv img{display:block;width:100%;height:auto}
.dd27-pv .dd27-ic{width:64px;height:64px}
.dd27-ia{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:13.5px;background:rgba(46,107,230,.07);border:1px solid rgba(46,107,230,.25)}
.dd27-ia.bad{background:rgba(198,45,70,.07);border-color:rgba(198,45,70,.3)}.dd27-ia svg{flex:none;margin-top:1px}
.dd27-lg{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:var(--mut);margin:10px 0 0}.dd27-lg svg{flex:none;margin-top:1px}
.dd27-ck{max-height:40vh;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:4px 10px}.dd27-ck label{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line);cursor:pointer}.dd27-ck label:last-child{border-bottom:0}.dd27-ck label.off{opacity:.55;cursor:default}
.dd27-box{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 12px;background:var(--card)}.dd27-box h4{margin:0 0 6px;font-size:14px;display:flex;gap:8px;align-items:center}
#dd27-ficha{margin-top:18px}#dd27-ficha h3{font-size:15px;margin:0 0 4px}`;
  document.head.appendChild(css);

  /* ------------------------------------------------------------------ dados ------------------------------------------------------------------ */
  const local = (c) => (typeof Store !== 'undefined' && S.tenant ? Store.get(S.tenant.id, c, []) : []);
  const localSet = (c, v) => { if (typeof Store !== 'undefined' && S.tenant) Store.set(S.tenant.id, c, v); };
  const ordem = (l) => l.sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
  // apagados ficam 30 dias (apagadoEm) e voltam com 1 clique; depois disso saem de vez
  async function listarTudo(colabId) {
    if (fbOn()) {
      let q = FB.col(ARQ); if (colabId) q = q.where('colabId', '==', colabId);
      const s = await q.get();
      return ordem(s.docs.map((d) => FB.dec(d.data())));
    }
    return ordem(local(ARQ).filter((d) => !colabId || d.colabId === colabId));
  }
  const listar = async (colabId) => (await listarTudo(colabId)).filter((d) => !d.apagadoEm);
  const DIAS_APAGADO = 30;
  const venceuApagado = (d) => d.apagadoEm && Date.now() - new Date(d.apagadoEm).getTime() > DIAS_APAGADO * 864e5;
  async function marcar(id, campos) {
    if (fbOn()) return FB.col(ARQ).doc(id).set(campos, { merge: true });
    localSet(ARQ, local(ARQ).map((d) => (d.id === id ? { ...d, ...campos } : d)));
  }
  async function gravar(meta, pdf) {
    if (fbOn()) {
      const b = FB.db.batch();
      b.set(FB.col(BIN).doc(meta.id), FB.enc({ id: meta.id, colabId: meta.colabId, data: pdf, nome: meta.titulo }));
      b.set(FB.col(ARQ).doc(meta.id), FB.enc(meta));
      return b.commit();
    }
    const bin = local(BIN); bin.push({ id: meta.id, colabId: meta.colabId, data: pdf, nome: meta.titulo }); localSet(BIN, bin);
    const l = local(ARQ); l.push(meta); localSet(ARQ, l);
  }
  async function pdfDe(id) {
    if (fbOn()) { const d = await FB.col(BIN).doc(id).get(); return d.exists ? FB.dec(d.data()).data : null; }
    const x = local(BIN).find((b) => b.id === id); return x ? x.data : null;
  }
  const apagar = (id) => marcar(id, { apagadoEm: new Date().toISOString(), apagadoPor: (S.user && S.user.nome) || '' });
  const restaurar = (id) => marcar(id, { apagadoEm: '', apagadoPor: '' });
  async function apagarDeVez(id) {
    if (fbOn()) { const b = FB.db.batch(); b.delete(FB.col(ARQ).doc(id)); b.delete(FB.col(BIN).doc(id)); return b.commit(); }
    localSet(ARQ, local(ARQ).filter((d) => d.id !== id)); localSet(BIN, local(BIN).filter((d) => d.id !== id));
  }
  async function abrirPDF(meta) {
    try {
      toast('Abrindo o documento...');
      const d = await pdfDe(meta.id);
      if (!d) return toast('O arquivo deste documento não foi encontrado.', true);
      SC.verPDF(d, `${meta.titulo} - ${nomeDe(meta.colabId)}.pdf`);
      try { audit(`Abriu o documento "${meta.titulo}" de ${nomeDe(meta.colabId)}`); } catch (e) { /* ok */ }
    } catch (e) { toast('Não consegui abrir o documento agora.', true); }
  }

  const pedidos = () => (S.data.solic || []).filter((s) => s.tipo === TP_PED);
  const respostasDe = (pid) => (S.data.solic || []).filter((s) => s.tipo === TP_RESP && (s.dados || {}).pedidoId === pid).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
  function situacao(p) {
    const d = p.dados || {};
    if (p.status === 'cancelado') return { k: 'mut', t: 'Cancelado', o: 4 };
    if (p.status === 'entregue') return { k: 'ok', t: 'Recebido e aprovado', o: 3 };
    const r = respostasDe(p.id)[0];
    if (r && r.status === 'pendente') return { k: 'warn', t: 'Chegou: falta analisar', o: 0, r };
    if (r && /aprov/.test(r.status)) return { k: 'ok', t: 'Recebido e aprovado', o: 3 };
    const atras = d.prazo && d.prazo < hojeIso();
    if (r && /recus/.test(r.status)) return { k: 'bad', t: atras ? `Recusado e atrasado (prazo ${fdx(d.prazo)})` : 'Recusado: aguardando novo envio', o: 1, r };
    if (atras) return { k: 'bad', t: `Atrasado: prazo era ${fdx(d.prazo)}`, o: 1 };
    return { k: '', t: `Aguardando o funcionário até ${fdx(d.prazo)}`, o: 2 };
  }
  const temPortal = (c) => !!(c && c.portal && c.portal.ativo);

  /* ------------------------------------------------------------------ IA ------------------------------------------------------------------ */
  const SIS = 'Você lê fotos de documentos pessoais para o RH de uma empresa no Brasil. Responda só um JSON, sem texto fora dele: ' +
    '{"tipo":"rg|cnh|cpf|ctps|titulo|reservista|comprovante|certidao|dependente|escolaridade|atestado|aso|vacina|bancario|outro",' +
    '"nome":"nome completo da pessoa a quem o documento pertence (no comprovante de residência, o titular da conta; no atestado, o paciente)",' +
    '"cpf":"só os 11 números se o CPF da pessoa aparecer, senão vazio",' +
    '"data":"AAAA-MM-DD: data de emissão ou do documento, se houver","validade":"AAAA-MM-DD: só se o documento tiver validade (CNH, ASO)",' +
    '"legivel":true ou false}. Não invente: deixe vazio o que não estiver na imagem.';
  async function iaLer(capa) {
    if (typeof iaFetch !== 'function') throw new Error('A leitura automática não está disponível agora.');
    const r = await iaFetch('/ia/groq', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'qwen/qwen3.8-27b', temperature: 0, max_tokens: 400, messages: [{ role: 'system', content: SIS }, { role: 'user', content: [{ type: 'text', text: 'Leia este documento e preencha o JSON.' }, { type: 'image_url', image_url: { url: capa } }] }] })
    });
    if (!r.ok) throw new Error(r.status === 429 ? 'Limite de uso da IA atingido. Tente em um minuto.' : 'A IA não conseguiu ler agora.');
    const txt = ((((await r.json()).choices || [])[0] || {}).message || {}).content || '';
    const m = txt.match(/\{[\s\S]*\}/); if (!m) throw new Error('A IA não conseguiu ler o documento.');
    const j = JSON.parse(m[0]);
    const tipos = SC.TIPOS.map((t) => t[0]);
    return {
      tipo: tipos.includes(j.tipo) ? j.tipo : 'outro',
      nome: String(j.nome || '').slice(0, 120),
      cpf: String(j.cpf || '').replace(/\D/g, '').slice(0, 11),
      data: /^\d{4}-\d{2}-\d{2}$/.test(j.data || '') ? j.data : '',
      validade: /^\d{4}-\d{2}-\d{2}$/.test(j.validade || '') ? j.validade : '',
      legivel: j.legivel !== false
    };
  }
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !['de', 'da', 'do', 'das', 'dos', 'e'].includes(w));
  function sugerir(lido, lista) {
    if (lido.cpf && lido.cpf.length === 11) {
      const c = lista.find((x) => String(x.cpf || '').replace(/\D/g, '') === lido.cpf);
      if (c) return { c, por: 'pelo CPF' };
    }
    const n = norm(lido.nome); if (!n.length) return null;
    let melhor = null, nota = 0;
    lista.forEach((x) => {
      const m = norm(x.nome); if (!m.length || m[0] !== n[0]) return;
      const iguais = n.filter((w) => m.includes(w)).length, s = iguais / Math.max(n.length, m.length);
      if (s > nota) { nota = s; melhor = x; }
    });
    return melhor && nota >= 0.5 ? { c: melhor, por: 'pelo nome' } : null;
  }

  /* ------------------------------------------------------------------ escanear e arquivar ------------------------------------------------------------------ */
  const listaColabs = (incluir) => (S.data.colab || []).filter((c) => c.status !== 'desligado' || c.id === incluir).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  const optsTipos = (sel) => SC.TIPOS.map(([k, n]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${E(n)}</option>`).join('');

  async function escanear(opt) {
    opt = opt || {};
    if (!edita()) return toast('Só Administrador e RH escaneiam documentos.', true);
    const c0 = opt.colabId ? colabById(opt.colabId) : null;
    const res = await SC.abrir({ titulo: c0 ? `Escanear documento de ${primeiro(c0.nome)}` : 'Escanear documento', maxPaginas: 4 });
    if (!res) return;
    telaArquivar(res, opt);
  }

  function telaArquivar(res, opt) {
    const preso = !!opt.colabId;
    const lista = listaColabs(opt.colabId);
    const optsC = `<option value="">Escolha o funcionário</option>` + lista.map((c) => `<option value="${E(c.id)}" ${c.id === opt.colabId ? 'selected' : ''}>${E(c.nome)}${c.status === 'desligado' ? ' (desligado)' : c.status === 'admissao' ? ' (em admissão)' : ''}</option>`).join('');
    const tipo0 = opt.tipo || 'outro';
    modal('Guardar documento na ficha', `<div class="dd27-g">
      <div><div class="dd27-pv">${res.capa ? `<img src="${res.capa}" alt="Primeira página do documento">` : `<span class="dd27-ic">${svg(I.pdf, 30)}</span>`}</div>
        <p class="hint" style="margin:8px 0 0;font-size:12.5px">PDF com ${res.paginas} página${res.paginas > 1 ? 's' : ''} · ${Math.max(1, Math.round(res.bytes / 1024))} KB</p></div>
      <div>${res.capa ? `<div class="dd27-ia" id="dd27-ia">${svg(I.ia)}<span>A IA está lendo o documento para sugerir o tipo e o funcionário...</span></div>` : `<div class="dd27-ia" id="dd27-ia">${svg(I.ia)}<span>Arquivo PDF: a IA lê só fotos. Preencha os campos.</span></div>`}
        <div class="fld"><label for="dd27-c">Funcionário</label><select class="inp" id="dd27-c" ${preso ? 'disabled' : ''}>${optsC}</select></div>
        <div class="grid" style="gap:10px"><div class="fld"><label for="dd27-tp">Tipo</label><select class="inp" id="dd27-tp">${optsTipos(tipo0)}</select></div>
        <div class="fld"><label for="dd27-ti">Nome do documento</label><input class="inp" id="dd27-ti" maxlength="80" value="${E(opt.titulo || SC.nomeTipo(tipo0))}"></div></div>
        <div class="grid" style="gap:10px"><div class="fld"><label for="dd27-dt">Data do documento</label><input class="inp" type="date" id="dd27-dt"></div>
        <div class="fld"><label for="dd27-vl">Validade (se tiver)</label><input class="inp" type="date" id="dd27-vl"></div></div>
        <p class="dd27-lg">${svg(I.cadeado, 15)}<span>Fica na ficha do funcionário. Só Administrador e RH abrem. Para abonar falta por atestado, lance também em Atestados.</span></p></div></div>`, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="dd27-ver">${svg(I.pdf, 16)} Ver PDF</button><button class="btn" id="dd27-ok">Guardar na ficha</button>`,
      onMount: (m) => {
        const $m = (s) => m.querySelector(s);
        let mexeuTipo = !!opt.tipo, mexeuTit = !!opt.titulo, mexeuC = preso, ia = null;
        $m('#dd27-tp').onchange = () => { mexeuTipo = true; if (!mexeuTit) $m('#dd27-ti').value = SC.nomeTipo($m('#dd27-tp').value); };
        $m('#dd27-ti').oninput = () => { mexeuTit = true; };
        $m('#dd27-c').onchange = () => { mexeuC = true; };
        $m('#dd27-ver').onclick = () => SC.verPDF(res.pdf, ($m('#dd27-ti').value || 'documento') + '.pdf');
        if (res.capa) {
          iaLer(res.capa).then((r) => {
            ia = r; if (!m.isConnected) return;
            if (!mexeuTipo) { $m('#dd27-tp').value = r.tipo; if (!mexeuTit) $m('#dd27-ti').value = SC.nomeTipo(r.tipo); }
            if (r.data && !$m('#dd27-dt').value) $m('#dd27-dt').value = r.data;
            if (r.validade && !$m('#dd27-vl').value) $m('#dd27-vl').value = r.validade;
            const sg = sugerir(r, lista);
            let txt = `A IA leu: ${SC.nomeTipo(r.tipo)}${r.nome ? ` de ${r.nome}` : ''}.`;
            if (!mexeuC && sg) { $m('#dd27-c').value = sg.c.id; txt += ` Sugeri ${sg.c.nome} (${sg.por}). Confira antes de guardar.`; }
            else if (preso && sg && sg.c.id !== opt.colabId) txt += ` Atenção: o nome no documento parece ser de ${sg.c.nome}, não de ${nomeDe(opt.colabId)}.`;
            else if (!mexeuC && !sg && r.nome) txt += ' Não achei este nome entre os funcionários: escolha na lista.';
            else txt += ' Confira os campos antes de guardar.';
            const box = $m('#dd27-ia');
            if (!r.legivel) { box.classList.add('bad'); txt = 'A foto está difícil de ler. Confira os campos, ou escaneie de novo com mais luz. ' + txt; }
            if (preso && sg && sg.c.id !== opt.colabId) box.classList.add('bad');
            box.innerHTML = `${svg(r.legivel ? I.ia : I.alerta)}<span>${E(txt)}</span>`;
          }).catch((e) => {
            if (!m.isConnected) return;
            const box = $m('#dd27-ia'); box.innerHTML = `${svg(I.ia)}<span>${E((e && e.message) || 'A IA não conseguiu ler agora.')} Preencha os campos.</span>`;
          });
        }
        $m('#dd27-ok').onclick = async () => {
          const colabId = $m('#dd27-c').value, tipo = $m('#dd27-tp').value, titulo = $m('#dd27-ti').value.trim() || SC.nomeTipo(tipo);
          if (!colabId) { toast('Escolha o funcionário.', true); $m('#dd27-c').focus(); return; }
          const b = $m('#dd27-ok'); b.disabled = true; b.textContent = 'Guardando...';
          const meta = {
            id: uid(), colabId, tipo, titulo: titulo.slice(0, 80), paginas: res.paginas, bytes: res.bytes,
            dataDoc: $m('#dd27-dt').value || '', validade: $m('#dd27-vl').value || '',
            origem: res.origem === 'arquivo' ? 'arquivo' : res.origem === 'celular' ? 'celular' : 'camera', em: new Date().toISOString(), por: (S.user && S.user.nome) || '',
            iaTipo: ia ? ia.tipo : ''
          };
          try {
            await gravar(meta, res.pdf);
            try { audit(`Guardou "${meta.titulo}" na ficha de ${nomeDe(colabId)} (escaneado)`); } catch (e) { /* ok */ }
            closeModal(); toast(`Documento guardado na ficha de ${primeiro(nomeDe(colabId))}.`);
            if (typeof opt.depois === 'function') opt.depois();
          } catch (e) {
            console.warn('[NEXUM] docArq', e);
            b.disabled = false; b.textContent = 'Guardar na ficha';
            toast(/quota|storage/i.test(String(e && e.message)) ? 'Sem espaço para guardar aqui.' : 'Não consegui guardar agora. Confira a internet e tente de novo.', true);
          }
        };
      }
    });
  }

  /* ------------------------------------------------------------------ pedir documento ------------------------------------------------------------------ */
  function pedir(opt) {
    opt = opt || {};
    if (!edita()) return toast('Só Administrador e RH pedem documentos.', true);
    const um = opt.colabId ? colabById(opt.colabId) : null;
    const lista = (S.data.colab || []).filter((c) => c.status !== 'desligado').slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    if (!um && !lista.length) return toast('Nenhum funcionário cadastrado.', true);
    const linhas = lista.map((c) => { const ok = temPortal(c); return `<label class="${ok ? '' : 'off'}"><input type="checkbox" data-dd27p="${E(c.id)}" ${ok ? '' : 'disabled'}><span style="flex:1"><b>${E(c.nome)}</b><br><span class="hint">${E(c.cargo || '—')}${ok ? '' : ' · sem acesso ao Portal'}</span></span></label>`; }).join('');
    const tipoPad = opt.tipo || 'comprovante';
    modal('Pedir documento ao funcionário', `${um ? `<p style="margin-top:0">Para <b>${E(um.nome)}</b>${temPortal(um) ? '' : ' <span class="pill bad">sem acesso ao Portal</span>'}</p>` : `<div class="fld"><label for="dd27-bu">Para quem</label><input class="inp" id="dd27-bu" placeholder="Buscar pelo nome"></div><div class="dd27-ck" id="dd27-ck">${linhas}</div><p class="hint" id="dd27-q" style="margin:6px 0 12px">Nenhum selecionado</p>`}
      <div class="grid" style="gap:10px"><div class="fld"><label for="dd27-ptp">Documento</label><select class="inp" id="dd27-ptp">${optsTipos(tipoPad)}</select></div>
      <div class="fld"><label for="dd27-pti">Como aparece para o funcionário</label><input class="inp" id="dd27-pti" maxlength="80" value="${E(opt.titulo || (tipoPad === 'comprovante' ? 'Comprovante de residência atualizado' : SC.nomeTipo(tipoPad)))}"></div></div>
      <div class="grid" style="gap:10px"><div class="fld"><label for="dd27-ppz">Prazo</label><input class="inp" type="date" id="dd27-ppz" min="${hojeIso()}" value="${somaDias(7)}"></div><div></div></div>
      <div class="fld"><label for="dd27-pob">Recado (opcional)</label><textarea class="inp" id="dd27-pob" maxlength="300" rows="2" placeholder="Ex.: conta de luz ou água dos últimos 3 meses"></textarea></div>
      <p class="hint" style="margin:0">O pedido aparece no Portal da pessoa, que fotografa e manda em PDF. O envio chega em Pedidos para você aprovar; aprovado, vai para a ficha.</p>`, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="dd27-pok">${um ? 'Pedir' : 'Pedir'}</button>`,
      onMount: (m) => {
        const $m = (s) => m.querySelector(s);
        let mexeuTit = !!opt.titulo;
        $m('#dd27-ptp').onchange = () => { if (!mexeuTit) { const k = $m('#dd27-ptp').value; $m('#dd27-pti').value = k === 'comprovante' ? 'Comprovante de residência atualizado' : SC.nomeTipo(k); } };
        $m('#dd27-pti').oninput = () => { mexeuTit = true; };
        const conta = () => {
          if (um) return;
          const n = m.querySelectorAll('[data-dd27p]:checked').length;
          $m('#dd27-q').textContent = n ? `${n} selecionado${n > 1 ? 's' : ''}` : 'Nenhum selecionado';
          $m('#dd27-pok').textContent = n > 1 ? `Pedir para ${n}` : 'Pedir';
        };
        if (!um) {
          m.querySelectorAll('[data-dd27p]').forEach((x) => x.onchange = conta);
          $m('#dd27-bu').oninput = () => { const q = norm($m('#dd27-bu').value).join(' '); m.querySelectorAll('#dd27-ck label').forEach((l) => { l.style.display = !q || norm(l.textContent).join(' ').includes(q) ? '' : 'none'; }); };
        }
        $m('#dd27-pok').onclick = () => {
          const ids = um ? [um.id] : [...m.querySelectorAll('[data-dd27p]:checked')].map((x) => x.dataset.dd27p);
          if (!ids.length) return toast('Escolha pelo menos um funcionário.', true);
          if (um && !temPortal(um)) return toast('Este funcionário ainda não tem acesso ao Portal. Libere em Portal do Colaborador.', true);
          const docTipo = $m('#dd27-ptp').value, titulo = ($m('#dd27-pti').value.trim() || SC.nomeTipo(docTipo)).slice(0, 80);
          const prazo = $m('#dd27-ppz').value, obs = $m('#dd27-pob').value.trim().slice(0, 300);
          if (!prazo || prazo < hojeIso()) return toast('Escolha um prazo a partir de hoje.', true);
          const ja = ids.filter((id) => pedidos().some((p) => p.colabId === id && p.status === 'aberto' && (p.dados || {}).titulo === titulo));
          const novos = ids.filter((id) => !ja.includes(id));
          if (!novos.length) return toast('Já existe um pedido igual em aberto.', true);
          const agora = new Date().toISOString();
          novos.forEach((id) => S.data.solic.push({ id: uid(), colabId: id, tipo: TP_PED, status: 'aberto', criadoEm: agora, por: (S.user && S.user.nome) || '', dados: { docTipo, titulo, prazo, obs } }));
          save('solic');
          try { audit(`Pediu "${titulo}" a ${novos.length === 1 ? nomeDe(novos[0]) : novos.length + ' funcionários'} (prazo ${fdx(prazo)})`); } catch (e) { /* ok */ }
          try { if (typeof pushEnviar === 'function') pushEnviar({ colabs: novos }, 'O RH pediu um documento', `${titulo}. Envie pelo Portal até ${fdx(prazo)}.`, typeof PUSH_PORTAL !== 'undefined' ? PUSH_PORTAL : '', 'pedidodoc'); } catch (e) { /* ok */ }
          closeModal();
          toast(novos.length === 1 ? `Pedido enviado para ${primeiro(nomeDe(novos[0]))}.` : `Pedido enviado para ${novos.length} funcionários.` + (ja.length ? ` ${ja.length} já tinha${ja.length > 1 ? 'm' : ''} o mesmo pedido.` : ''));
          if (typeof opt.depois === 'function') opt.depois();
        };
      }
    });
  }
  function lembrar(p) {
    try {
      if (typeof pushEnviar !== 'function' || typeof FB_ON === 'undefined' || !FB_ON) return toast('O lembrete vai pelo aviso no celular, que funciona com o sistema on-line.', true);
      pushEnviar({ colabs: [p.colabId] }, 'Lembrete do RH: documento pendente', `${(p.dados || {}).titulo || 'Documento'}. Envie pelo Portal até ${fdx((p.dados || {}).prazo)}.`, typeof PUSH_PORTAL !== 'undefined' ? PUSH_PORTAL : '', 'pedidodoc-' + p.id);
      p.lembradoEm = new Date().toISOString(); save('solic');
      toast(`Lembrete enviado para ${primeiro(nomeDe(p.colabId))}.`);
    } catch (e) { toast('Não consegui enviar o lembrete.', true); }
  }
  function cancelar(p, depois) {
    confirmar(`Cancelar o pedido de <b>${E((p.dados || {}).titulo)}</b> para ${E(nomeDe(p.colabId))}? Ele some do Portal da pessoa.`, () => {
      const x = (S.data.solic || []).find((s) => s.id === p.id); if (!x) return;
      x.status = 'cancelado'; x.canceladoEm = new Date().toISOString(); x.canceladoPor = (S.user && S.user.nome) || '';
      save('solic'); try { audit(`Cancelou o pedido de "${(x.dados || {}).titulo}" para ${nomeDe(x.colabId)}`); } catch (e) { /* ok */ }
      toast('Pedido cancelado.'); if (depois) depois();
    }, 'Cancelar pedido', true);
  }

  /* ------------------------------------------------------------------ resposta do Portal: aprovar = guardar na ficha ------------------------------------------------------------------ */
  if (typeof aplicarSolic === 'function') {
    const ap0 = aplicarSolic;
    aplicarSolic = function (a) {
      if (!a || a.tipo !== TP_RESP) return ap0.apply(this, arguments);
      const d = a.dados || {}, an = d.anexo;
      if (!an || !an.data) return 'O arquivo não veio junto. Peça para enviar de novo.';
      const ped = (S.data.solic || []).find((s) => s.id === d.pedidoId);
      const pd0 = (ped && ped.dados) || {};
      const meta = {
        id: uid(), colabId: a.colabId, tipo: d.docTipo || pd0.docTipo || 'outro', titulo: String(d.titulo || pd0.titulo || 'Documento').slice(0, 80),
        paginas: +d.paginas || 1, bytes: Math.round(String(an.data).length * 0.75), dataDoc: '', validade: '',
        origem: 'portal', pedidoId: d.pedidoId || '', solicId: a.id, em: new Date().toISOString(), por: (S.user && S.user.nome) || ''
      };
      const sid = a.id;
      gravar(meta, an.data).then(() => {
        const s = (S.data.solic || []).find((x) => x.id === sid);
        if (s) { const dd = { ...(s.dados || {}) }; delete dd.anexo; dd.arquivoId = meta.id; s.dados = dd; }
        const p = (S.data.solic || []).find((x) => x.id === meta.pedidoId);
        if (p && p.status === 'aberto') { p.status = 'entregue'; p.entregueEm = meta.em; p.arquivoId = meta.id; p.respostaId = sid; }
        save('solic');
      }).catch((e) => {
        console.warn('[NEXUM] docArq portal', e);
        const s = (S.data.solic || []).find((x) => x.id === sid);
        if (s) { s.status = 'pendente'; delete s.decididoEm; delete s.decididoPor; save('solic'); }
        toast('Não consegui guardar o documento na ficha. O envio voltou para análise: tente aprovar de novo.', true);
      });
      return `Documento guardado na ficha de ${primeiro(nomeDe(a.colabId))}.`;
    };
  }
  if (typeof extraDecisao === 'function') {
    const ex0 = extraDecisao;
    extraDecisao = function (a) {
      const r = ex0.apply(this, arguments);
      try {
        if (!a || a.tipo !== TP_RESP) return r;
        const d = a.dados || {}, p = (S.data.solic || []).find((s) => s.id === d.pedidoId), pd0 = (p && p.dados) || {};
        return (r || '') + `<div class="dd27-box"><h4>${svg(I.pdf, 16)} ${E(d.titulo || pd0.titulo || 'Documento')}</h4>
          <p style="margin:0 0 8px;font-size:13.5px">${p ? `Resposta ao pedido feito em ${dtx(p.criadoEm)}, com prazo até ${fdx(pd0.prazo)}.` : 'Enviado pelo Portal.'} ${d.paginas ? `${d.paginas} página${d.paginas > 1 ? 's' : ''}.` : ''}</p>
          ${d.anexo && d.anexo.data ? `<button type="button" class="btn sec sm" data-dd27v="${E(a.id)}">${svg(I.pdf, 15)} Abrir o PDF</button>` : ''}
          <p class="hint" style="margin:8px 0 0;font-size:12.5px">Aprovar guarda o PDF na ficha e conclui o pedido. Recusar mantém o pedido aberto: escreva o motivo, e a pessoa manda de novo.</p></div>`;
      } catch (e) { return r; }
    };
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest && ev.target.closest('[data-dd27v]'); if (!b) return;
      const s = (S.data.solic || []).find((x) => x.id === b.dataset.dd27v);
      if (s && s.dados && s.dados.anexo) SC.verPDF(s.dados.anexo.data, (s.dados.titulo || 'documento') + '.pdf');
    });
  }
  if (typeof resumoSolic === 'function') {
    const rs0 = resumoSolic;
    resumoSolic = function (a) {
      try {
        const d = (a && a.dados) || {};
        if (a && a.tipo === TP_RESP) return `${d.titulo || 'Documento'}${d.paginas ? ` · ${d.paginas} página${d.paginas > 1 ? 's' : ''} em PDF` : ''}`;
        if (a && a.tipo === TP_PED) return `${d.titulo || 'Documento'} · prazo ${fdx(d.prazo)}`;
      } catch (e) { /* ok */ }
      return rs0.apply(this, arguments);
    };
  }

  /* ------------------------------------------------------------------ tela Documentos digitalizados ------------------------------------------------------------------ */
  let filtro = 'abertos', busca = '';
  function render(el) {
    if (!pode()) { el.innerHTML = '<div class="panel empty"><b>Sem acesso</b>Só Administrador e RH veem os documentos digitalizados.</div>'; return; }
    const ps = pedidos();
    const sit = ps.map((p) => ({ p, s: situacao(p) }));
    const abertos = sit.filter((x) => x.p.status === 'aberto');
    const analisar = abertos.filter((x) => x.s.o === 0).length, atrasados = abertos.filter((x) => /Atrasado|atrasado/.test(x.s.t)).length;
    const fil = sit.filter((x) => filtro === 'todos' || (filtro === 'abertos' ? x.p.status === 'aberto' : filtro === 'feitos' ? x.p.status === 'entregue' : x.p.status === 'cancelado'))
      .sort((a, b) => a.s.o - b.s.o || String(b.p.criadoEm || '').localeCompare(String(a.p.criadoEm || '')));
    el.innerHTML = `<div class="dd27-bar">${edita() ? `<button class="btn" id="dd27-esc">${svg(I.scan)} Escanear documento</button><button class="btn sec" id="dd27-ped">${svg(I.pedir)} Pedir documento</button>` : ''}<span class="sp" style="flex:1"></span><span class="hint">Documentos pessoais ficam na ficha de cada funcionário. Só Administrador e RH abrem.</span></div>
      <div class="dd27-k"><div><b>${abertos.length}</b><span>pedidos em aberto</span></div><div><b>${analisar}</b><span>chegaram e falta analisar</span></div><div><b>${atrasados}</b><span>pedidos atrasados</span></div><div><b id="dd27-narq">—</b><span>documentos guardados</span></div></div>
      <section class="panel"><h2 style="margin:0 0 4px">Pedidos de documento</h2><p class="hint" style="margin:0 0 10px">Quem já mandou e quem ainda falta. O que chega fica em "falta analisar" até você aprovar.</p>
      <div class="dd27-seg" role="group" aria-label="Filtro">${[['abertos', `Em aberto (${abertos.length})`], ['feitos', 'Concluídos'], ['cancel', 'Cancelados'], ['todos', 'Todos']].map(([k, n]) => `<button type="button" data-f="${k}" class="${filtro === k ? 'on' : ''}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div>
      ${fil.length ? `<table class="dd27-t"><thead><tr><th>Funcionário</th><th>Documento</th><th>Prazo</th><th>Situação</th><th></th></tr></thead><tbody>${fil.map(({ p, s }) => `<tr>
        <td><b>${E(nomeDe(p.colabId))}</b><small>pedido em ${dtx(p.criadoEm)}${p.por ? ' por ' + E(primeiro(p.por)) : ''}</small></td>
        <td>${E((p.dados || {}).titulo)}${(p.dados || {}).obs ? `<small>${E(p.dados.obs)}</small>` : ''}</td><td>${fdx((p.dados || {}).prazo)}</td>
        <td><span class="pill ${s.k}">${E(s.t)}</span>${s.r && /recus/.test(s.r.status) && s.r.resposta ? `<small>Motivo: ${E(s.r.resposta)}</small>` : ''}</td>
        <td class="a">${s.o === 0 ? `<button class="btn sm" data-an="${E(s.r.id)}">Analisar</button>` : ''}${p.status === 'entregue' && p.arquivoId ? `<button class="btn sm sec" data-ab="${E(p.arquivoId)}">Abrir</button>` : ''}${p.status === 'aberto' && edita() && s.o !== 0 ? `<button class="btn sm ghost" data-lb="${E(p.id)}" title="Mandar lembrete no celular">${svg(I.sino, 15)} Lembrar</button><button class="btn sm ghost" data-cn="${E(p.id)}">Cancelar</button>` : ''}</td></tr>`).join('')}</tbody></table>`
        : `<div class="empty" style="padding:22px 6px"><b>${filtro === 'abertos' ? 'Nenhum pedido em aberto' : 'Nada por aqui'}</b>Use "Pedir documento" para pedir, por exemplo, o comprovante de residência atualizado.</div>`}</section>
      <section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px"><h2 style="margin:0;flex:1">Guardados recentemente</h2><input class="inp" id="dd27-bq" placeholder="Buscar funcionário ou documento" value="${E(busca)}" style="max-width:280px"></div>
      <div id="dd27-arq"><p class="hint">Carregando...</p></div></section>`;
    const rer = () => render(el);
    const q = (s) => el.querySelector(s);
    if (q('#dd27-esc')) q('#dd27-esc').onclick = () => escanear({ depois: rer });
    if (q('#dd27-ped')) q('#dd27-ped').onclick = () => pedir({ depois: rer });
    el.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { filtro = b.dataset.f; rer(); });
    el.querySelectorAll('[data-an]').forEach((b) => b.onclick = () => { const s = (S.data.solic || []).find((x) => x.id === b.dataset.an); if (s && typeof decidirSolic === 'function') decidirSolic(s, rer); });
    el.querySelectorAll('[data-lb]').forEach((b) => b.onclick = () => { const p = pedidos().find((x) => x.id === b.dataset.lb); if (p) lembrar(p); });
    el.querySelectorAll('[data-cn]').forEach((b) => b.onclick = () => { const p = pedidos().find((x) => x.id === b.dataset.cn); if (p) cancelar(p, rer); });
    el.querySelectorAll('[data-ab]').forEach((b) => b.onclick = async () => { const l = await listar(); const mt = l.find((x) => x.id === b.dataset.ab); if (mt) abrirPDF(mt); else toast('O documento não está mais na ficha.', true); });
    listarTudo().then((tudo) => {
      if (!el.isConnected) return;
      if (edita()) tudo.filter(venceuApagado).forEach((d) => apagarDeVez(d.id).catch(() => { }));
      const l = tudo.filter((d) => !d.apagadoEm), ap = tudo.filter((d) => d.apagadoEm && !venceuApagado(d));
      q('#dd27-narq').textContent = String(l.length);
      if (ap.length) { q('#dd27-arq').insertAdjacentHTML('afterend', `<p style="margin:10px 0 0"><button type="button" class="btn sm ghost" id="dd27-apg">${svg(I.lixo, 15)} Apagados nos últimos ${DIAS_APAGADO} dias (${ap.length})</button></p>`); q('#dd27-apg').onclick = () => verApagados(ap, rer); }
      const desenha = () => {
        const t = norm(busca).join(' ');
        const v = l.filter((d) => !t || norm(`${nomeDe(d.colabId)} ${d.titulo} ${SC.nomeTipo(d.tipo)}`).join(' ').includes(t)).slice(0, 40);
        q('#dd27-arq').innerHTML = v.length ? listaHtml(v, true) : `<div class="empty" style="padding:22px 6px"><b>${l.length ? 'Nada encontrado' : 'Nenhum documento guardado ainda'}</b>${l.length ? 'Tente outro nome.' : 'Use "Escanear documento" com o celular ou a webcam.'}</div>`;
        ligarLista(q('#dd27-arq'), v, rer);
      };
      desenha();
      q('#dd27-bq').oninput = () => { busca = q('#dd27-bq').value; desenha(); };
    }).catch((e) => { console.warn('[NEXUM] docArq listar', e); if (el.isConnected) q('#dd27-arq').innerHTML = '<p class="hint">Não consegui carregar os documentos agora.</p>'; });
  }
  const origemTxt = (d) => (d.origem === 'portal' ? 'enviado pelo Portal' : d.origem === 'arquivo' ? 'arquivo enviado' : d.origem === 'celular' ? 'escaneado pelo celular' : 'escaneado');
  function listaHtml(v, comNome) {
    return `<ul class="dd27-l">${v.map((d) => `<li><span class="dd27-ic">${svg(I.pdf)}</span><span class="t"><b>${E(d.titulo)}${comNome ? ` · ${E(nomeDe(d.colabId))}` : ''}</b><span>${E(SC.nomeTipo(d.tipo))} · ${origemTxt(d)} em ${dtx(d.em)}${d.paginas ? ` · ${d.paginas} pág.` : ''}${d.validade ? ` · validade ${fdx(d.validade)}${d.validade < hojeIso() ? ' (vencido)' : ''}` : ''}</span></span>
      <button class="btn sm sec" data-dv="${E(d.id)}">Abrir</button>${edita() ? `<button class="btn sm ghost" data-dx="${E(d.id)}" aria-label="Apagar ${E(d.titulo)}" title="Apagar">${svg(I.lixo, 15)}</button>` : ''}</li>`).join('')}</ul>`;
  }
  function ligarLista(box, v, depois) {
    box.querySelectorAll('[data-dv]').forEach((b) => b.onclick = () => { const d = v.find((x) => x.id === b.dataset.dv); if (d) abrirPDF(d); });
    box.querySelectorAll('[data-dx]').forEach((b) => b.onclick = () => {
      const d = v.find((x) => x.id === b.dataset.dx); if (!d) return;
      confirmar(`Apagar <b>${E(d.titulo)}</b> da ficha de ${E(nomeDe(d.colabId))}? Ele fica ${DIAS_APAGADO} dias em Equipe > Documentos digitalizados > Apagados e volta com 1 clique.`, async () => {
        try { await apagar(d.id); try { audit(`Apagou o documento "${d.titulo}" da ficha de ${nomeDe(d.colabId)} (fica ${DIAS_APAGADO} dias em Apagados)`); } catch (e) { /* ok */ } toast('Documento apagado. Ele fica 30 dias em Apagados.'); if (depois) depois(); }
        catch (e) { toast('Não consegui apagar agora.', true); }
      }, 'Apagar', true);
    });
  }

  function verApagados(ap, depois) {
    modal('Documentos apagados', `<p class="hint" style="margin-top:0">Ficam ${DIAS_APAGADO} dias aqui e depois saem de vez.</p><ul class="dd27-l">${ap.map((d) => `<li><span class="dd27-ic">${svg(I.pdf)}</span><span class="t"><b>${E(d.titulo)} · ${E(nomeDe(d.colabId))}</b><span>apagado em ${dtx(d.apagadoEm)}${d.apagadoPor ? ' por ' + E(primeiro(d.apagadoPor)) : ''} · sai de vez em ${dtx(new Date(new Date(d.apagadoEm).getTime() + DIAS_APAGADO * 864e5).toISOString())}</span></span>${edita() ? `<button class="btn sm" data-rs="${E(d.id)}">Restaurar</button><button class="btn sm ghost" data-dz="${E(d.id)}">Apagar de vez</button>` : ''}</li>`).join('')}</ul>`, {
      size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>',
      onMount: (m) => {
        m.querySelectorAll('[data-rs]').forEach((b) => b.onclick = async () => {
          const d = ap.find((x) => x.id === b.dataset.rs); if (!d) return;
          try { await restaurar(d.id); try { audit(`Restaurou o documento "${d.titulo}" na ficha de ${nomeDe(d.colabId)}`); } catch (e) { /* ok */ } closeModal(); toast('Documento restaurado na ficha.'); if (depois) depois(); }
          catch (e) { toast('Não consegui restaurar agora.', true); }
        });
        m.querySelectorAll('[data-dz]').forEach((b) => b.onclick = () => {
          const d = ap.find((x) => x.id === b.dataset.dz); if (!d) return;
          confirmar(`Apagar <b>${E(d.titulo)}</b> de vez? Não dá para desfazer.`, async () => {
            try { await apagarDeVez(d.id); try { audit(`Apagou de vez o documento "${d.titulo}" de ${nomeDe(d.colabId)}`); } catch (e) { /* ok */ } toast('Documento apagado de vez.'); if (depois) depois(); }
            catch (e) { toast('Não consegui apagar agora.', true); }
          }, 'Apagar de vez', true);
        });
      }
    });
  }

  /* ------------------------------------------------------------------ ficha do funcionário ------------------------------------------------------------------ */
  function secaoFicha(c, host) {
    if (!host || !pode() || host.querySelector('#dd27-ficha')) return;
    const sec = document.createElement('section');
    sec.id = 'dd27-ficha';
    const abertos = pedidos().filter((p) => p.colabId === c.id && p.status === 'aberto');
    sec.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><h3 style="flex:1">Documentos da ficha</h3>${edita() ? `<button class="btn sm" id="dd27-fe">${svg(I.scan, 15)} Escanear</button><button class="btn sm sec" id="dd27-fp">${svg(I.pedir, 15)} Pedir documento</button>` : ''}</div>
      ${abertos.length ? `<p class="hint" style="margin:0 0 6px">Pedidos em aberto: ${abertos.map((p) => `${E((p.dados || {}).titulo)} (${E(situacao(p).t.toLowerCase())})`).join('; ')}.</p>` : ''}
      <div id="dd27-fl"><p class="hint">Carregando...</p></div>`;
    host.appendChild(sec);
    const recarregar = () => { const s2 = document.querySelector('#dd27-ficha'); if (s2) { s2.remove(); secaoFicha(c, host); } };
    const fe = sec.querySelector('#dd27-fe'), fp = sec.querySelector('#dd27-fp');
    if (fe) fe.onclick = () => { closeModal(true); escanear({ colabId: c.id, depois: () => verColab(c.id) }); };
    if (fp) fp.onclick = () => { closeModal(true); pedir({ colabId: c.id, depois: () => verColab(c.id) }); };
    listar(c.id).then((l) => {
      const box = sec.querySelector('#dd27-fl'); if (!box || !box.isConnected) return;
      box.innerHTML = l.length ? listaHtml(l, false) : '<p class="hint" style="margin:0">Nenhum documento guardado. Escaneie RG, CNH, comprovante e outros pela câmera.</p>';
      ligarLista(box, l, recarregar);
    }).catch(() => { const box = sec.querySelector('#dd27-fl'); if (box) box.innerHTML = '<p class="hint">Não consegui carregar os documentos agora.</p>'; });
  }
  if (typeof verColab === 'function') {
    const vc0 = verColab;
    verColab = function (id) {
      const r = vc0.apply(this, arguments);
      try {
        const c = colabById(id), host = document.querySelector('#modal-root .modal-b');
        if (c && host) secaoFicha(c, host);
      } catch (e) { console.warn('[NEXUM] dd27 ficha', e); }
      return r;
    };
  }

  /* ------------------------------------------------------------------ menu ------------------------------------------------------------------ */
  if (typeof VIEWS65 !== 'undefined') {
    VIEWS65[ID] = [TITULO, render];
    try {
      if (typeof ICO !== 'undefined') ICO[ID] = I.scan;
      if (typeof NAV !== 'undefined' && !NAV.some((n) => n[0] === ID)) {
        const j = NAV.findIndex((n) => n[0] === 'docs');
        NAV.splice(j >= 0 ? j + 1 : NAV.length, 0, [ID, TITULO, ['admin', 'rh'], 'EQUIPE']);
      }
    } catch (e) { self.__eng && __eng(e); }
  }

  window.nxDocDig = { escanear, pedir, listar, listarTudo, restaurar, abrirPDF, situacao, sugerir, iaLer, _gravar: gravar };
})();
