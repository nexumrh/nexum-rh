/* NEXUM RH: enviar por e-mail e WhatsApp (15/12).
   - Escala do mês: botão "Enviar" ao lado de "Imprimir". Gera o PDF do mês (loja escolhida ou um funcionário)
     e manda por e-mail (servidor, rota /api/escala/email) ou pelo WhatsApp (compartilhar o arquivo ou WhatsApp com o texto).
   - Holerite: na janela "Portal: assinaturas e pagamento", enviar por e-mail o holerite assinado (um a um ou todos)
     e a opção de mandar sozinho quando o funcionário assinar (rota /api/doc/email).
   - Advertências e suspensões: botão "E-mail" na lista. Manda o PDF para o e-mail do funcionário, com o link do Portal,
     onde a ciência já é pedida e registrada com data e hora (isso não muda).
   O texto dos e-mails é montado no servidor. Nada aqui mexe na biometria nem no ponto. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const EMAIL_OK = (v) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v) && v.length <= 120;
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const empresa = () => (S.data.config.empresa || {}).nome || (S.tenant && S.tenant.nome) || '';
  const demo = () => !window.__nxEnvioTeste && ((typeof DEMO !== 'undefined' && DEMO) || (typeof FB_ON !== 'undefined' && !FB_ON));
  const nomeArq = (t) => String(t).replace(/[\\/:*?"<>|]+/g, '-').slice(0, 90) + '.pdf';
  const ICO = {
    enviar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
    email: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    conversa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/></svg>',
    baixar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>',
  };
  const liberaBotao = (b) => { if (!b) return; b.__nxAte = 0; clearTimeout(b.__nxTm); setTimeout(() => b.classList.remove('nx-busy'), 300); };
  const msgErro = (e) => {
    const s = e && e.status;
    if (s === 404 && /Rota/i.test(e.message || '')) return 'O servidor ainda não tem esta função. Cole o servidor novo no Cloudflare e tente de novo.';
    if (!s) return 'Sem conexão com o servidor. Tente de novo.';
    return (e && e.message) || 'O e-mail não saiu. Tente de novo.';
  };
  const telWa = (t) => { let d = String(t || '').replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return d.length >= 12 ? d : ''; };
  function b64ParaBlob(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: 'application/pdf' }); }

  /* PDF a partir de um HTML (mesmo gerador do holerite por e-mail); deitado para a escala */
  async function pdfDe(html, deitado) {
    if (!deitado && typeof pdfBase64 === 'function') return pdfBase64(html);
    await carregarH2P();
    const capa = document.createElement('div');
    capa.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;align-items:center;justify-content:center;font:600 16px Arial,sans-serif;color:#0B1E4A';
    capa.textContent = 'Preparando o PDF...';
    const box = document.createElement('div');
    box.style.cssText = `width:${deitado ? 1060 : 700}px;background:#fff;padding:0;position:relative`; box.innerHTML = html;
    document.body.appendChild(capa); document.body.prepend(box);
    const y = window.scrollY; window.scrollTo(0, 0);
    try {
      await new Promise((r) => setTimeout(r, 80));
      const u = await window.html2pdf().set({ margin: [8, 8, 10, 8], image: { type: 'jpeg', quality: 0.92 }, html2canvas: { scale: 1.6, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 }, jsPDF: { unit: 'mm', format: 'a4', orientation: deitado ? 'landscape' : 'portrait' }, pagebreak: { mode: ['css', 'legacy'] } }).from(box).outputPdf('datauristring');
      return String(u).split(',')[1];
    } finally { box.remove(); capa.remove(); window.scrollTo(0, y); }
  }
  window.nxPdfDe = pdfDe;

  /* ================= ESCALA DO MÊS ================= */
  const CSS_ESC = `<style>.ex{font-family:Arial,Helvetica,sans-serif;color:#1B2436}.ex h2{font-size:17px;margin:0 0 2px;color:#0B1E4A}.ex .s{font-size:11px;color:#5A6680;margin:0 0 10px}
.ex table{border-collapse:collapse;width:100%;font-size:9px;table-layout:fixed}.ex th,.ex td{border:1px solid #C9D5EA;padding:3px 1px;text-align:center;overflow:hidden}
.ex th{background:#EEF3FB;color:#0B1E4A}.ex th.dom{background:#FDE7E7}.ex .nm{width:118px;text-align:left;padding-left:4px}.ex .nm .hint{color:#5A6680;font-size:8px}
.ex .c{display:block;border-radius:3px;padding:1px 0}.ex .c.T{background:#E8F0FF;color:#1E4FC2;font-weight:700}.ex .c.F{background:#F1F3F7;color:#5A6680}.ex .c.FR{background:#FEF3C7}.ex .c.FE{background:#DCFCE7}
.ex tr.tot td{font-weight:700;background:#F6F8FC}.ex .leg{font-size:9px;color:#5A6680;margin-top:8px}.ex .rod{font-size:8.5px;color:#5A6680;margin-top:10px;border-top:1px solid #0B1E4A;padding-top:4px;display:flex;justify-content:space-between}</style>`;
  function escalaInfo(view) {
    const mes = S.esc49 || iso(hoje()).slice(0, 7), loja = S.esc49l || '';
    const lista = ativos().filter((a) => a.tipo !== 'pj' && (!loja || a.loja === loja)).sort((a, b) => a.nome.localeCompare(b.nome));
    const nLoja = loja ? ((S.data.config.lojas || []).find((l) => l.id === loja) || {}).nome || '' : '';
    const [a, m] = mes.split('-'); const nomeMes = new Date(+a, +m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return { mes, loja, nLoja, lista, nomeMes, tabela: view.querySelector('.esc49 table') };
  }
  function escalaHTML(info, colabId) {
    const t = info.tabela.cloneNode(true);
    const linhas = [...t.querySelectorAll('tbody tr')];
    if (colabId) {
      const i = info.lista.findIndex((c) => c.id === colabId);
      linhas.forEach((tr, k) => { if (k !== i) tr.remove(); });
    }
    t.querySelectorAll('[title]').forEach((x) => x.removeAttribute('title'));
    t.querySelectorAll('th').forEach((x) => x.classList.remove('hj'));
    const c = colabId ? colabById(colabId) : null;
    const tit = c ? `Escala de ${info.nomeMes} · ${c.nome}` : `Escala de ${info.nomeMes}${info.nLoja ? ' · ' + info.nLoja : ''}`;
    return `${CSS_ESC}<div class="ex"><h2>${ESC(tit)}</h2><p class="s">${ESC(empresa())}${c && c.cargo ? ' · ' + ESC(c.cargo) : ''} · gerado em ${new Date().toLocaleString('pt-BR')}</p>${t.outerHTML}
<p class="leg">Horário = dia de trabalho (hora de entrada) · Folga · Fer = feriado · Fé = férias</p><div class="rod"><span>Documento gerado pelo NEXUM RH</span><span>${ESC(empresa())}</span></div></div>`;
  }
  function escalaTexto(info, c) {
    const dias = { F: [], FR: [], FE: [] }, horas = {}; const i = info.lista.findIndex((x) => x.id === c.id);
    const tr = info.tabela.querySelectorAll('tbody tr')[i];
    if (tr) [...tr.querySelectorAll('td .c')].forEach((sp, d) => {
      if (sp.classList.contains('T')) (horas[sp.textContent.trim()] = horas[sp.textContent.trim()] || []).push(d + 1);
      else { const k = ['F', 'FR', 'FE'].find((x) => sp.classList.contains(x)); if (k) dias[k].push(d + 1); }
    });
    const linhas = [`Olá, ${primeiro(c.nome)}! Sua escala de ${info.nomeMes} na ${empresa()}:`];
    if (dias.F.length) linhas.push(`Folgas: ${dias.F.join(', ')}`);
    if (dias.FR.length) linhas.push(`Feriados: ${dias.FR.join(', ')}`);
    if (dias.FE.length) linhas.push(`Férias: ${dias.FE.join(', ')}`);
    const hs = Object.keys(horas);
    if (hs.length === 1) linhas.push(`Nos outros dias, entrada às ${hs[0]}.`);
    else hs.sort().forEach((h) => linhas.push(`Entrada às ${h}: dias ${horas[h].join(', ')}`));
    linhas.push('Qualquer dúvida, fale com o RH.');
    return linhas.join('\n');
  }
  function modalEnviarEscala(view) {
    const info = escalaInfo(view);
    if (!info.tabela || !info.lista.length) return toast('Não há funcionários nesta seleção.', true);
    const comEmail = info.lista.filter((c) => String(c.email || '').trim());
    const semEmail = info.lista.filter((c) => !String(c.email || '').trim());
    modal(`Enviar a escala de ${info.nomeMes}`, `
      <div class="fld"><label for="ee-q">Escala de quem</label><select class="inp" id="ee-q">
        <option value="">${ESC(info.nLoja ? 'Toda a ' + info.nLoja : 'Todos da seleção')} (${info.lista.length})</option>
        ${info.lista.map((c) => `<option value="${ESC(c.id)}">Só ${ESC(c.nome)}</option>`).join('')}</select></div>
      <p class="hint" id="ee-h" style="margin:6px 0 12px"></p>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <button class="btn" id="ee-em">${ICO.email}Enviar por e-mail</button>
        <button class="btn sec" id="ee-wa">${ICO.conversa}Enviar pelo WhatsApp</button>
        <button class="btn sec" id="ee-pdf">${ICO.baixar}Baixar o PDF</button></div>
      <p class="hint" id="ee-s" aria-live="polite" style="margin:12px 0 0"></p>
      <p class="pill bad" id="ee-err" style="white-space:normal;display:none;margin-top:10px"></p>`, {
      onMount: (m) => {
        const q = $('#ee-q', m), h = $('#ee-h', m), st = $('#ee-s', m), err = $('#ee-err', m);
        const erro = (t) => { err.textContent = t || ''; err.style.display = t ? '' : 'none'; };
        const quem = () => (q.value ? [colabById(q.value)].filter(Boolean) : info.lista);
        const dica = () => {
          const l = quem();
          if (q.value) { const c = l[0]; h.innerHTML = `${c.email ? 'E-mail: <b>' + ESC(c.email) + '</b>' : 'Sem e-mail na ficha.'} · ${telWa(c.telefone) ? 'WhatsApp: ' + ESC(c.telefone) : 'Sem celular na ficha.'}`; }
          else h.innerHTML = `Cada pessoa recebe o PDF da escala no próprio e-mail. <b>${comEmail.length}</b> com e-mail${semEmail.length ? ` · ${semEmail.length} sem e-mail: ${semEmail.slice(0, 5).map((c) => ESC(primeiro(c.nome))).join(', ')}${semEmail.length > 5 ? '...' : ''}` : ''}. No WhatsApp, o PDF vai para a conversa ou grupo que você escolher.`;
          $('#ee-em', m).disabled = !l.some((c) => String(c.email || '').trim());
        };
        q.onchange = () => { erro(''); st.textContent = ''; dica(); }; dica();
        let cache = {};
        const gerar = async () => { const k = q.value || '*'; if (!cache[k]) cache[k] = await pdfDe(escalaHTML(info, q.value), true); return cache[k]; };
        const arq = () => nomeArq(q.value ? `Escala ${info.nomeMes} - ${colabById(q.value).nome}` : `Escala ${info.nomeMes}${info.nLoja ? ' - ' + info.nLoja : ''}`);
        $('#ee-pdf', m).onclick = async (ev) => {
          const b = ev.currentTarget; erro('');
          try { const p = await gerar(); baixar(arq(), b64ParaBlob(p), 'application/pdf'); audit(`Baixou o PDF da escala de ${info.nomeMes}`); }
          catch (e) { erro('Não foi possível gerar o PDF. Confira a internet e tente de novo.'); } finally { liberaBotao(b); }
        };
        $('#ee-wa', m).onclick = async (ev) => {
          const b = ev.currentTarget; erro('');
          const c = q.value ? colabById(q.value) : null;
          const texto = c ? escalaTexto(info, c) : `Escala de ${info.nomeMes}${info.nLoja ? ' da ' + info.nLoja : ''} (${empresa()}). O PDF está em anexo.`;
          try {
            const p = await gerar(), file = new File([b64ParaBlob(p)], arq(), { type: 'application/pdf' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              try { await navigator.share({ files: [file], title: arq().replace(/\.pdf$/, ''), text: texto }); audit(`Compartilhou a escala de ${info.nomeMes}${c ? ' de ' + c.nome : ''}`); st.textContent = 'Escolha o WhatsApp e a conversa para mandar o PDF.'; return; }
              catch (e) { if (e && e.name === 'AbortError') return; }
            }
            baixar(arq(), file, 'application/pdf');
            const tel = c ? telWa(c.telefone) : '';
            window.open(`https://wa.me/${tel}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
            audit(`Abriu o WhatsApp com a escala de ${info.nomeMes}${c ? ' de ' + c.nome : ''}`);
            st.textContent = c && !tel ? 'O PDF foi baixado. A ficha não tem celular: escolha a conversa no WhatsApp e anexe o arquivo.' : 'O PDF foi baixado e o WhatsApp abriu com a mensagem. Anexe o arquivo na conversa antes de enviar.';
          } catch (e) { erro('Não foi possível gerar o PDF. Confira a internet e tente de novo.'); } finally { liberaBotao(b); }
        };
        $('#ee-em', m).onclick = async (ev) => {
          const b = ev.currentTarget; erro('');
          const l = quem().filter((c) => String(c.email || '').trim());
          if (!l.length) return erro('Ninguém desta seleção tem e-mail na ficha.');
          if (demo()) { st.textContent = `Na demonstração o e-mail não é enviado. Iriam ${l.length} e-mail${l.length > 1 ? 's' : ''}.`; liberaBotao(b); return; }
          b.disabled = true;
          try {
            st.textContent = 'Preparando o PDF...';
            const p = await gerar(); let env = 0; const fora = [];
            for (let i = 0; i < l.length; i += 30) {
              const lote = l.slice(i, i + 30);
              st.textContent = `Enviando ${Math.min(i + lote.length, l.length)} de ${l.length}...`;
              const r = await nxApi('/api/escala/email', { tid: S.tenant.id, mes: info.mes, titulo: q.value ? colabById(q.value).nome : info.nLoja, arquivo: arq(), pdf: p, para: lote.map((c) => String(c.email).trim()) }, { tempo: 60000 });
              env += r.enviados || 0; fora.push(...(r.fora || []), ...(r.falhas || []));
            }
            audit(`Enviou a escala de ${info.nomeMes} por e-mail para ${env} pessoa(s)`);
            st.textContent = `Escala enviada para ${env} e-mail${env === 1 ? '' : 's'}.${fora.length ? ` Não foram: ${fora.slice(0, 5).join(', ')}${fora.length > 5 ? '...' : ''}.` : ''}`;
            toast(`Escala enviada para ${env} e-mail${env === 1 ? '' : 's'}.`);
          } catch (e) { st.textContent = ''; erro(msgErro(e)); }
          finally { b.disabled = false; liberaBotao(b); }
        };
      },
    });
  }
  window.modalEnviarEscala = modalEnviarEscala;

  /* ================= HOLERITE ASSINADO ================= */
  const assinHol = (comp, colabId) => (typeof aceitePortal === 'function' ? aceitePortal('holerite', comp, colabId) : null);
  function holAssinado(comp, colabId) {
    const h = (S.data.holerites || []).find((x) => x.comp === comp && x.colabId === colabId), s = assinHol(comp, colabId);
    if (!h || !s || (s.versao || 1) !== (h.versao || 1) || s.aceito === false) return null;
    return { h, s };
  }
  function holHTML(comp, colabId, x) {
    const f = S.data.folhas.find((a) => !a.tipo && a.comp === comp), it = (f && f.itens.find((a) => a.colabId === colabId)) || x.h.item;
    const c = colabById(colabId) || { nome: it.nome, cargo: it.cargo };
    const bloco = typeof blocoAceitePortal === 'function' ? blocoAceitePortal(x.s, c.nome) : '';
    return holeriteProf(c, S.data.config.empresa || {}, comp, it, folhaItem(it), { pago: x.h.pagoEm, assinatura: bloco });
  }
  async function mandarHolAssinado(comp, colabId, auto) {
    const x = holAssinado(comp, colabId); if (!x) throw new Error('Holerite ainda não assinado.');
    const c = colabById(colabId); if (!c || !String(c.email || '').trim()) throw new Error(`${c ? primeiro(c.nome) : 'Funcionário'}: sem e-mail na ficha.`);
    const pdf = await pdfDe(holHTML(comp, colabId, x));
    const r = await nxApi('/api/doc/email', { tid: S.tenant.id, colabId, tipo: 'holerite', ref: comp, assinado: true, auto: !!auto, arquivo: nomeArq(`Holerite ${mesNome(comp)} - ${c.nome}`), pdf }, { tempo: 60000 });
    if (!r.ja) {
      x.h.emailAssin = x.h.versao || 1; x.h.emailAssinEm = new Date().toISOString();
      audit(`${auto ? 'Mandou sozinho' : 'Enviou'} o holerite assinado de ${c.nome} (${mesNome(comp)}) por e-mail`);
    }
    return r;
  }
  const holJaFoi = (h) => h && Number(h.emailAssin) === (h.versao || 1);
  function enfeitarHolerites(comp) {
    const raiz = document.getElementById('modal-root'), m = raiz && raiz.querySelector('.modal');
    if (!m || m.querySelector('#hp-eml')) return;
    const f = S.data.folhas.find((a) => !a.tipo && a.comp === comp); if (!f) return;
    const pode = typeof podeEditar === 'function' && podeEditar() && can('admin', 'rh');
    const linhas = [...m.querySelectorAll('tbody tr')];
    const assinados = f.itens.filter((it) => holAssinado(comp, it.colabId));
    if (pode) linhas.forEach((tr, i) => {
      const it = f.itens[i]; if (!it || !holAssinado(comp, it.colabId)) return;
      const c = colabById(it.colabId) || {}, h = (S.data.holerites || []).find((x) => x.comp === comp && x.colabId === it.colabId);
      const td = tr.lastElementChild; if (!td) return;
      td.insertAdjacentHTML('afterbegin', `<button class="btn ghost sm" data-hem="${ESC(it.colabId)}" ${c.email ? '' : 'disabled title="Sem e-mail na ficha"'}>${ICO.email}${holJaFoi(h) ? 'Enviar de novo' : 'E-mail'}</button>`);
    });
    const auto = (S.data.config.holEmailAuto || {}).liga;
    const sem = assinados.filter((it) => !String((colabById(it.colabId) || {}).email || '').trim()).length;
    const pend = assinados.filter((it) => !holJaFoi((S.data.holerites || []).find((x) => x.comp === comp && x.colabId === it.colabId)) && String((colabById(it.colabId) || {}).email || '').trim());
    const corpo = m.querySelector('.modal-b'); if (!corpo) return;
    corpo.insertAdjacentHTML('afterbegin', `<div class="panel" id="hp-eml" style="padding:12px 14px;margin:0 0 12px">
      <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><span style="flex:1;min-width:220px"><b>Holerite assinado por e-mail</b><br><span class="hint">${assinados.length} assinado${assinados.length === 1 ? '' : 's'}${sem ? ` · ${sem} sem e-mail na ficha` : ''}. O PDF vai com o registro da assinatura.</span></span>
      ${pode ? `<button class="btn sm" id="hp-eall" ${pend.length ? '' : 'disabled'}>${ICO.email}Enviar ${pend.length ? pend.length + ' que ainda não foram' : 'assinados'}</button>` : ''}</div>
      ${pode ? `<label class="row hint" style="gap:8px;margin-top:8px"><input type="checkbox" id="hp-auto" ${auto ? 'checked' : ''}> Mandar sozinho por e-mail quando o funcionário assinar (funciona com o NEXUM RH aberto em algum computador)</label>` : ''}
      <p class="hint" id="hp-es" aria-live="polite" style="margin:6px 0 0"></p></div>`);
    const st = m.querySelector('#hp-es');
    m.querySelectorAll('[data-hem]').forEach((b) => b.onclick = async () => {
      const id = b.dataset.hem, c = colabById(id);
      if (demo()) return toast('Na demonstração o e-mail não é enviado.');
      b.disabled = true; const t0 = b.innerHTML; b.textContent = 'Enviando...';
      try { await mandarHolAssinado(comp, id, false); save('holerites'); b.innerHTML = ICO.email + 'Enviado'; toast(`Holerite assinado enviado para ${c.email}.`); }
      catch (e) { b.disabled = false; b.innerHTML = t0; toast(msgErro(e), true); }
    });
    const all = m.querySelector('#hp-eall');
    if (all) all.onclick = async () => {
      if (demo()) { st.textContent = `Na demonstração o e-mail não é enviado. Iriam ${pend.length}.`; liberaBotao(all); return; }
      all.disabled = true; let ok = 0; const er = [];
      for (let i = 0; i < pend.length; i++) {
        st.textContent = `Enviando ${i + 1} de ${pend.length}: ${(colabById(pend[i].colabId) || {}).nome || ''}`;
        try { await mandarHolAssinado(comp, pend[i].colabId, false); ok++; } catch (e) { er.push(msgErro(e)); if (e && (e.status === 503 || e.status === 403 || (e.status === 404 && /Rota/.test(e.message)))) break; }
      }
      if (ok) save('holerites');
      st.textContent = `${ok} enviado${ok === 1 ? '' : 's'}.${er.length ? ' ' + er[0] : ''}`;
      toast(`${ok} holerite${ok === 1 ? '' : 's'} assinado${ok === 1 ? '' : 's'} enviado${ok === 1 ? '' : 's'} por e-mail.`, !ok && er.length > 0);
    };
    const cb = m.querySelector('#hp-auto');
    if (cb) cb.onchange = () => {
      S.data.config.holEmailAuto = cb.checked ? { liga: true, desde: new Date().toISOString() } : { liga: false };
      save('config'); audit(`${cb.checked ? 'Ligou' : 'Desligou'} o envio automático do holerite assinado por e-mail`);
      toast(cb.checked ? 'Ligado: quem assinar daqui em diante recebe o holerite no e-mail.' : 'Envio automático desligado.');
    };
  }
  if (typeof modalHolerites === 'function') {
    const origHol = modalHolerites;
    window.modalHolerites = function (comp) { const r = origHol.apply(this, arguments); try { enfeitarHolerites(comp); } catch (e) { console.warn(e); } return r; };
  }
  /* envio automático: só assinaturas feitas depois de ligar; um por vez */
  let rodando = false; const tentou = new Set();
  async function autoHolerites() {
    if (rodando || demo() || !S.tenant || !S.user || !S.data || !S.data.config) return;
    const cfg = S.data.config.holEmailAuto; if (!cfg || !cfg.liga || !cfg.desde) return;
    if (!(typeof podeEditar === 'function' && podeEditar() && can('admin', 'rh'))) return;
    rodando = true; let mudou = false;
    try {
      for (const h of (S.data.holerites || []).slice()) {
        const x = holAssinado(h.comp, h.colabId); if (!x || holJaFoi(h) || String(x.s.em || '') < cfg.desde) continue;
        const c = colabById(h.colabId); if (!c || c.status === 'desligado' || !String(c.email || '').trim()) continue;
        const k = `${h.comp}_${h.colabId}_${h.versao || 1}`; if (tentou.has(k)) continue; tentou.add(k);
        try { const r = await mandarHolAssinado(h.comp, h.colabId, true); if (!r.ja) mudou = true; else { h.emailAssin = h.versao || 1; } }
        catch (e) { if (e && (e.status === 503 || e.status === 403 || (e.status === 404 && /Rota/.test(e.message)))) break; }
      }
    } finally { rodando = false; if (mudou) save('holerites'); }
  }
  setTimeout(() => { autoHolerites(); setInterval(autoHolerites, 120000); }, 25000);
  window.nxAutoHolerites = autoHolerites;

  /* ================= ADVERTÊNCIA E SUSPENSÃO ================= */
  /* O Portal já mostra toda advertência e suspensão com os botões de ciência (data e hora ficam registradas).
     Aqui só falta o e-mail: o PDF vai anexo e, se ainda não houve ciência, o e-mail leva o link do Portal. */
  function cienciaOcorr(oc) {
    const doc = oc.docId ? (S.data.docs || []).find((d) => d.id === oc.docId) : null;
    if (doc) return doc.status === 'assinado' ? { em: (doc.assinatura || {}).em, ok: true, doc } : doc.status === 'recusado' ? { em: (doc.recusa || {}).em, ok: false, doc } : null;
    const r = typeof aceitePortal === 'function' ? aceitePortal('ocorr', oc.id, oc.colabId) : null;
    return r ? { em: r.em, ok: r.aceito !== false } : null;
  }
  function modalOcorrEmail(oc) {
    const c = colabById(oc.colabId); if (!c) return toast('Funcionário não encontrado.', true);
    const rot = oc.tipo === 'suspensao' ? 'suspensão' : 'advertência', atual = String(c.email || '').trim();
    const ci = cienciaOcorr(oc), portal = !!c.portal && !ci;
    modal(`Enviar a ${rot} de ${fd(oc.data)}`, `
      <p style="margin-top:0">${ESC(primeiro(c.nome))} recebe o documento em PDF no e-mail.${ci ? ' O PDF vai com o registro da resposta no Portal.' : ''}</p>
      <div class="fld"><label for="oe-e">E-mail de ${ESC(primeiro(c.nome))}</label><input class="inp" id="oe-e" type="email" autocomplete="off" value="${ESC(atual)}" placeholder="nome@exemplo.com"></div>
      ${atual ? '' : '<p class="hint" style="margin:4px 0 0">A ficha não tem e-mail. O e-mail digitado aqui também fica guardado na ficha.</p>'}
      ${ci ? `<p class="pill ${ci.ok ? 'ok' : 'bad'}" style="white-space:normal;margin-top:10px">${ci.ok ? 'Ciente' : 'Recusou'} no Portal${ci.em ? ' em ' + new Date(ci.em).toLocaleString('pt-BR') : ''}</p>`
        : c.portal ? '<p class="hint" style="margin-top:10px">A ' + rot + ' já está no Portal do Colaborador para dar ciência, com data e hora registradas. O e-mail leva o link do Portal.</p>'
          : '<p class="hint" style="margin-top:10px">Sem acesso ao Portal: vai só por e-mail. Libere o Portal na ficha para pedir a ciência pelo celular.</p>'}
      <p class="pill bad" id="oe-err" style="white-space:normal;display:none;margin-top:10px"></p>`, {
      size: 'sm',
      foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="oe-ok">${ICO.email}Enviar</button>`,
      onMount: (m) => {
        const inp = $('#oe-e', m), err = $('#oe-err', m), ok = $('#oe-ok', m);
        const erro = (t) => { err.textContent = t; err.style.display = t ? '' : 'none'; if (t) liberaBotao(ok); };
        ok.onclick = async () => {
          const v = inp.value.trim().toLowerCase();
          if (!EMAIL_OK(v)) { erro('Digite um e-mail válido.'); inp.focus(); return; }
          erro('');
          if (!atual) { const x = colabById(c.id); if (x && !String(x.email || '').trim()) { x.email = v; save('colab'); audit(`Guardou o e-mail de ${x.nome} ao enviar a ${rot}`); } }
          if (demo()) { closeModal(); toast('Na demonstração o e-mail não é enviado.'); return; }
          ok.disabled = true; ok.textContent = 'Enviando...';
          try {
            const css = typeof CSS_NXD !== 'undefined' ? `<style>${CSS_NXD}</style>` : '';
            const html = css + docOcorr(oc) + (ci && ci.doc && ci.doc.status === 'assinado' && typeof blocoAssin === 'function' ? blocoAssin(ci.doc) : '');
            const pdf = await pdfDe(html);
            await nxApi('/api/doc/email', { tid: S.tenant.id, colabId: c.id, tipo: oc.tipo, ref: oc.id, para: v, portal: portal, arquivo: nomeArq(`${TIPOS_OCORR[oc.tipo]} ${fd(oc.data).replace(/\//g, '-')} - ${c.nome}`), pdf }, { tempo: 60000 });
            oc.emailEm = new Date().toISOString(); save('ocorr');
            audit(`Enviou por e-mail a ${rot} de ${c.nome} (${fd(oc.data)})`);
            closeModal(); toast(`Enviado para ${v}.`);
          } catch (e) { ok.disabled = false; ok.innerHTML = ICO.email + 'Tentar de novo'; erro(msgErro(e)); }
        };
      },
    });
  }
  window.modalOcorrEmail = modalOcorrEmail;

  /* botões nas telas (a lista é refeita a cada mudança, então o observador põe de novo) */
  function enfeitar() {
    const v = document.getElementById('view'); if (!v) return;
    const pr = v.querySelector('#e49-pr');
    if (pr && !v.querySelector('#e49-env')) {
      pr.insertAdjacentHTML('afterend', `<button class="btn sm" id="e49-env">${ICO.enviar}Enviar</button>`);
      v.querySelector('#e49-env').onclick = () => modalEnviarEscala(v);
    }
    if (typeof podeEditar === 'function' && podeEditar()) v.querySelectorAll('button[data-pr]').forEach((b) => {
      if (b.nextElementSibling && b.nextElementSibling.dataset && b.nextElementSibling.dataset.oem) return;
      const oc = (S.data.ocorr || []).find((o) => o.id === b.dataset.pr);
      if (!oc || !['advertencia', 'suspensao'].includes(oc.tipo)) return;
      b.insertAdjacentHTML('afterend', `<button class="btn ghost sm" data-oem="${ESC(oc.id)}" title="Enviar por e-mail">${ICO.email}${oc.emailEm ? 'E-mail enviado' : 'E-mail'}</button>`);
      b.nextElementSibling.onclick = () => { const o = (S.data.ocorr || []).find((x) => x.id === b.dataset.pr); if (o) modalOcorrEmail(o); };
    });
  }
  let agendado = 0;
  new MutationObserver(() => { if (agendado) return; agendado = requestAnimationFrame(() => { agendado = 0; try { enfeitar(); } catch (e) { console.warn(e); } }); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
