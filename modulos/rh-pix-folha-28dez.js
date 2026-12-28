/* NEXUM RH - Pagar a folha por PIX de uma vez (28/12/2026)
   - Uma janela só para pagar o mês: lista todos os funcionários com o líquido do holerite e a chave PIX do cadastro,
     com caixa para tirar alguém da lista e o total do que está marcado.
   - Para pagar no banco: planilha do lote (CSV), lista para copiar, impressão com espaço para marcar, e em cada pessoa
     o "Pix copia e cola" e o QR Code com a chave e o valor. Com a folha fechada, também abre a remessa CNAB 240.
   - O NEXUM não faz pagamento nenhum. "Marcar como pagos" só registra que o RH já pagou no banco (holerite.pagoEm,
     ou folha.pixPagos quando o holerite ainda não foi publicado; vale: pixPagoEm), e avisa no portal quem tem acesso.
   - Avisa quem está sem chave PIX ou com a chave em formato estranho. O CPF aparece com parte escondida na tela e na
     impressão; inteiro só na planilha do banco.
   - Folha aberta: dá para montar e conferir, mas para marcar salário como pago é preciso fechar a folha.
   - No Fechamento do mês, a etapa "Pagar os salários" abre esta janela.
   Substitui a janela antiga pagarPixLote (o botão "Pagar por Pix" da folha abre esta). Sem regra nova e sem servidor.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (window.__rhPix28) return; window.__rhPix28 = 1;
  if (typeof S === 'undefined' || typeof pagarPixLote !== 'function' || typeof pixCodigo !== 'function') return;

  const svg = (p, w) => `<svg viewBox="0 0 24 24" width="${w || 16}" height="${w || 16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const IC = {
    pix: '<path d="M12 3l9 9-9 9-9-9z"/><path d="M8.5 12h7"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    planilha: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h8"/>',
    imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    alerta: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    banco: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-4M17 21h0"/>'
  };

  const st = document.createElement('style');
  st.id = 'px28-css';
  st.textContent = `
.px28-al{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:13.5px;line-height:1.45}
.px28-al>i{flex:none;margin-top:1px}
.px28-al.wa{background:var(--warn-s,#FFF4DC);color:#7A4E00}
.px28-al.in{background:#EEF3FF;color:#1E3A8A}
.px28-tw{overflow-x:auto;border:1px solid var(--line,#E2E7F1);border-radius:12px}
.px28-t{width:100%;border-collapse:collapse;font-size:13.5px}
.px28-t th{text-align:left;font-size:12px;font-weight:700;color:var(--mut,#5A6680);padding:9px 10px;border-bottom:1px solid var(--line,#E2E7F1);white-space:nowrap}
.px28-t td{padding:10px;border-bottom:1px solid var(--line,#E2E7F1);vertical-align:middle}
.px28-t tr:last-child td{border-bottom:0}
.px28-t tr.fora td{opacity:.5}
.px28-t .n{text-align:right;white-space:nowrap}
.px28-t .sub{font-size:12px;color:var(--mut,#5A6680);margin-top:2px}
.px28-t .ch{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;overflow-wrap:anywhere}
.px28-t input[type=checkbox]{width:18px;height:18px}
.px28-ac{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 0 -8px}
.px28-t td.nm{min-width:150px}
.px28-t td.nm .sub{white-space:nowrap}
.px28-t td.bt{text-align:right;white-space:nowrap}
.px28-qr{width:170px;margin:8px 0 0}
.px28-tot{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;padding:12px 14px;border-radius:12px;background:#EEF3FF;margin-top:12px}
.px28-tot span{font-size:13px;font-weight:600;color:#1E3A8A}
.px28-tot b{font-size:20px;color:#0A1733}
.px28-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 12px}
.px28-top .sp{flex:1}
@media (max-width:640px){
  .px28-t thead{display:none}
  .px28-t tr{display:grid;grid-template-columns:28px 1fr;gap:4px 10px;padding:10px;border-bottom:1px solid var(--line,#E2E7F1)}
  .px28-t td{border:0;padding:0}
  .px28-t td:first-child{grid-row:span 4}
  .px28-t td.bt:empty{display:none}
  .px28-t .n{text-align:left}
  .px28-t td.bt{text-align:left}
}`;
  document.head.appendChild(st);

  const r2 = (v) => Math.round((+v || 0) * 100) / 100;
  const dig = (s) => String(s || '').replace(/\D/g, '');
  const cpfOk = (c) => { try { return cpfValido(c); } catch (e) { return dig(c).length === 11; } };
  const pode = () => { try { return podeEditar() && !(S.user && S.user.contador); } catch (e) { return false; } };
  const mesLongo = (comp) => { const [a, m] = comp.split('-').map(Number); return new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
  // CPF com parte escondida: ***.456.789-**
  const cpfMasc = (c) => { const d = dig(c); return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : ''; };
  const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const uuidOk = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

  // tipo da chave e se parece certa (pelo tipo do cadastro e pelo formato)
  function tipoChave(c) {
    const s = String(c.pix || '').trim(), t = String(c.pixTipo || '').toLowerCase(), d = dig(s);
    if (!s) return { tipo: '', ok: false };
    const tel = () => { const n = d.replace(/^55(?=\d{10,11}$)/, ''); return n.length === 10 || n.length === 11; };
    if (t.includes('mail')) return { tipo: 'E-mail', ok: emailOk(s) };
    if (t.includes('aleat')) return { tipo: 'Chave aleatória', ok: uuidOk(s) };
    if (t.includes('cnpj')) return { tipo: 'CNPJ', ok: d.length === 14 };
    if (t.includes('cpf')) return { tipo: 'CPF', ok: cpfOk(d) };
    if (t.includes('cel') || t.includes('tel')) return { tipo: 'Celular', ok: tel() };
    if (emailOk(s)) return { tipo: 'E-mail', ok: true };
    if (uuidOk(s)) return { tipo: 'Chave aleatória', ok: true };
    if (/^\+/.test(s) || /\(\d{2}\)/.test(s)) return { tipo: 'Celular', ok: tel() };
    if (d.length === 14 && /^[\d./ -]+$/.test(s)) return { tipo: 'CNPJ', ok: true };
    if (d.length === 11 && /^[\d. -]+$/.test(s) && cpfOk(d)) return { tipo: 'CPF', ok: true };
    if ((d.length === 10 || d.length === 11 || d.length === 13) && /^[\d\s()+-]+$/.test(s)) return { tipo: 'Celular', ok: true };
    return { tipo: 'Chave', ok: false };
  }

  /* ---------- montar a lista ---------- */
  function montar(comp, aba) {
    const f = S.data.folhas.find((x) => !x.tipo && x.comp === comp);
    const hol = (id) => S.data.holerites.find((h) => h.colabId === id && h.comp === comp);
    if (aba === 'vale') {
      return (S.data.adiant || []).filter((a) => (a.data || '').slice(0, 7) === comp && a.tipo !== 'emprestimo').map((a) => {
        const c = S.data.colab.find((x) => x.id === a.colabId); if (!c) return null;
        const tk = tipoChave(c);
        return { tipo: 'vale', id: a.id, x: a, c, valor: r2(num(a.valor)), chave: pixChave(c), tk, pago: a.pixPagoEm || '', origem: `${(typeof TIPOS_ADI !== 'undefined' && TIPOS_ADI[a.tipo]) || 'Vale'} de ${fd(a.data)}` };
      }).filter((l) => l && l.valor > 0);
    }
    if (!f) return [];
    return (f.itens || []).map((i) => {
      const c = S.data.colab.find((x) => x.id === i.colabId); if (!c) return null;
      const h = hol(c.id), tk = tipoChave(c);
      return { tipo: 'sal', id: c.id, c, h, f, valor: r2(folhaItem(i).liq), chave: pixChave(c), tk, pago: (h && h.pagoEm) || (f.pixPagos || {})[c.id] || '', origem: h ? 'Líquido do holerite' : 'Líquido da folha (holerite ainda não publicado)' };
    }).filter((l) => l && l.valor > 0).sort((a, b) => String(a.c.nome).localeCompare(String(b.c.nome)));
  }

  const cidade = () => { const e = S.data.config.empresa || {}; return e.cidade || (e.cidadeUF || '').split('/')[0] || 'BRASIL'; };
  const copiaCola = (l, comp) => pixCodigo({ chave: l.chave, nome: l.c.nome, cidade: cidade(), valor: l.valor, txid: `${l.tipo === 'sal' ? 'SAL' : 'VALE'}${comp.replace('-', '')}${String(l.c.id).replace(/[^A-Za-z0-9]/g, '').slice(0, 8)}` });
  const rotulo = (aba) => (aba === 'sal' ? 'Salário' : 'Vale');

  function texto(ls, comp, aba) {
    const tot = r2(ls.reduce((s, l) => s + l.valor, 0));
    return `PIX ${aba === 'sal' ? 'dos salários' : 'dos vales'} de ${mesLongo(comp)}\n\n` +
      ls.map((l, i) => `${i + 1}. ${l.c.nome}\n   Chave (${l.tk.tipo}): ${l.chave}\n   Valor: ${brl(l.valor)}`).join('\n\n') +
      `\n\nTotal: ${brl(tot)} (${ls.length} ${ls.length === 1 ? 'pessoa' : 'pessoas'})`;
  }
  function csv(ls, comp, aba) {
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lin = [['Nome', 'CPF', 'Tipo da chave', 'Chave PIX', 'Valor', 'Descrição'].join(';')].concat(ls.map((l) => [q(l.c.nome), q(dig(l.c.cpf)), q(l.tk.tipo), q(l.chave), l.valor.toFixed(2).replace('.', ','), q(`${rotulo(aba)} ${mesLongo(comp)}`)].join(';')));
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + lin.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }));
    a.href = u; a.download = `pix-${aba === 'sal' ? 'salarios' : 'vales'}-${comp}.csv`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  function imprimir(ls, comp, aba) {
    const e = S.data.config.empresa || {}, tot = r2(ls.reduce((s, l) => s + l.valor, 0));
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>PIX ${esc(aba === 'sal' ? 'dos salários' : 'dos vales')} de ${esc(mesLongo(comp))}</title><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#0A1733;font-size:12px;margin:24px}h1{font-size:18px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:12px}td,th{border:1px solid #D5DBEA;padding:6px 8px;text-align:left}th{background:#EEF3FB}.n{text-align:right;white-space:nowrap}.m{font-family:monospace;word-break:break-all}.tot{margin-top:12px;font-size:15px;text-align:right}.ck{width:22px;text-align:center}</style></head><body>` +
      `<h1>PIX ${aba === 'sal' ? 'dos salários' : 'dos vales'} de ${esc(mesLongo(comp))}</h1><div>${esc(e.nome || '')}${e.nome ? ' · ' : ''}gerado em ${esc(new Date().toLocaleString('pt-BR'))}</div>` +
      `<table><thead><tr><th class="ck"></th><th>Nome</th><th>CPF</th><th>Tipo</th><th>Chave PIX</th><th class="n">Valor</th></tr></thead><tbody>` +
      ls.map((l) => `<tr><td class="ck">&#9744;</td><td>${esc(l.c.nome)}</td><td>${esc(cpfMasc(l.c.cpf))}</td><td>${esc(l.tk.tipo)}</td><td class="m">${esc(l.chave)}</td><td class="n">${brl(l.valor)}</td></tr>`).join('') +
      `</tbody></table><div class="tot">Total: <b>${brl(tot)}</b> (${ls.length} ${ls.length === 1 ? 'pessoa' : 'pessoas'})</div><p>Marque cada linha depois de fazer o PIX no banco. Depois registre no NEXUM RH em Folha > Pagar por PIX > Marcar como pagos.</p><script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`;
    if (typeof abrirImpressao === 'function') abrirImpressao(html);
    else { const w = window.open('', '_blank'); if (!w) return toast('Permita pop-ups para imprimir.', true); w.document.write(html); w.document.close(); }
  }
  function copiar(t, msg) {
    const ok = () => toast(msg);
    const falha = () => { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Não foi possível copiar.', true); } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, falha); else falha();
  }

  /* ---------- registrar como pago ---------- */
  function marcarPagos(sel, comp, aba) {
    const hojeIso = iso(hoje());
    let avisados = 0;
    sel.forEach((l) => {
      if (l.tipo === 'vale') { l.x.pixPagoEm = hojeIso; l.x.pixForma = 'pix'; return; }
      const h = S.data.holerites.find((x) => x.colabId === l.c.id && x.comp === comp);
      if (h) { h.pagoEm = hojeIso; h.pagoForma = 'pix'; }
      else { l.f.pixPagos = l.f.pixPagos || {}; l.f.pixPagos[l.c.id] = hojeIso; }
      if (l.c.portal && l.c.portal.ativo && Array.isArray(S.data.chat)) {
        S.data.chat.push({ id: uid(), colabId: l.c.id, de: 'rh', texto: `Olá, ${String(l.c.nome).split(' ')[0]}! Seu salário de ${mesNome(comp)} foi pago por PIX em ${fd(hojeIso)}. Confira no seu extrato bancário e, se o valor estiver diferente, use o botão "Valor diferente" no holerite para enviar o comprovante.`, em: new Date().toISOString(), por: (S.user && S.user.nome) || 'RH', lido: false });
        avisados++;
      }
    });
    if (aba === 'vale') save('adiant');
    else { save('holerites'); save('folhas'); if (avisados) save('chat'); }
    try { audit(`Registrou o pagamento por PIX de ${sel.length} ${aba === 'sal' ? 'salário(s)' : 'vale(s)'} de ${mesNome(comp)} (${brl(r2(sel.reduce((s, l) => s + l.valor, 0)))})`); } catch (e) { self.__eng && __eng(e); }
    toast(`${sel.length} pagamento(s) registrado(s).${avisados ? ` ${avisados} funcionário(s) avisado(s) no portal.` : ''}`);
  }

  /* ---------- janela ---------- */
  function janela(comp) {
    comp = comp || S.folhaComp;
    const f = S.data.folhas.find((x) => !x.tipo && x.comp === comp);
    if (!f || !(f.itens || []).length) return toast('Gere a folha do mês primeiro.', true);
    const aba = S.pixAba === 'vale' ? 'vale' : 'sal';
    const L = montar(comp, aba);
    const outra = montar(comp, aba === 'sal' ? 'vale' : 'sal');
    const ed = pode(), aberta = aba === 'sal' && !f.fechada;
    L.forEach((l) => { l.marcado = !!l.chave && l.tk.ok && !l.pago; });
    const sem = L.filter((l) => !l.chave && !l.pago), estranha = L.filter((l) => l.chave && !l.tk.ok && !l.pago);
    const nSal = aba === 'sal' ? L.length : outra.length, nVale = aba === 'vale' ? L.length : outra.length;

    const linha = (l, i) => `<tr data-px28="${i}">
      <td><input type="checkbox" data-pxk="${i}"${l.marcado ? ' checked' : ''}${!l.chave || l.pago ? ' disabled' : ''} aria-label="Pagar ${esc(l.c.nome)}"></td>
      <td class="nm"><b>${esc(l.c.nome)}</b><div class="sub">${esc(l.c.matricula ? 'Matrícula ' + l.c.matricula : '')}${l.c.matricula ? '<br>' : ''}${esc(cpfMasc(l.c.cpf) ? 'CPF ' + cpfMasc(l.c.cpf) : 'sem CPF no cadastro')}</div></td>
      <td>${l.chave ? `<span class="ch">${esc(l.chave)}</span><div class="sub">${esc(l.tk.tipo)}${l.tk.ok ? '' : ' · <b style="color:#9A6200">confira a chave</b>'}</div>${l.pago ? '' : `<div class="px28-ac"><button type="button" class="btn ghost sm" data-pq="${i}">${svg(IC.qr, 14)} QR Code</button><button type="button" class="btn ghost sm" data-pc="${i}">${svg(IC.copiar, 14)} Copiar Pix</button></div>`}` : '<span class="pill bad">Sem chave PIX</span>'}</td>
      <td class="n"><b>${brl(l.valor)}</b><div class="sub">${esc(l.origem)}</div><div style="margin-top:4px">${l.pago ? `<span class="pill ok">Pago em ${esc(fd(String(l.pago).slice(0, 10)))}</span>` : '<span class="pill warn">A pagar</span>'}</div></td>
      <td class="bt">${l.chave && !l.pago && ed && !aberta ? `<button type="button" class="btn sec sm" data-pp="${i}">Paguei</button>` : ''}${!l.chave && ed ? `<button type="button" class="btn ghost sm" data-pe="${esc(l.c.id)}">Pôr a chave</button>` : ''}</td></tr>`;

    const corpo = `<div class="tabs" style="margin-bottom:12px"><button class="${aba === 'sal' ? 'on' : ''}" data-pa="sal">Salários (${nSal})</button><button class="${aba === 'vale' ? 'on' : ''}" data-pa="vale">Vales do mês (${nVale})</button></div>
      ${aberta ? `<div class="px28-al wa"><i>${svg(IC.alerta, 16)}</i><span>A folha de ${esc(mesLongo(comp))} ainda está aberta: os valores podem mudar. Dá para montar e conferir a lista, mas para marcar como pago feche a folha antes.</span></div>` : ''}
      ${sem.length ? `<div class="px28-al wa"><i>${svg(IC.alerta, 16)}</i><span>Sem chave PIX no cadastro: ${sem.map((l) => esc(l.c.nome)).join(', ')}. Use "Pôr a chave" na linha da pessoa.</span></div>` : ''}
      ${estranha.length ? `<div class="px28-al wa"><i>${svg(IC.alerta, 16)}</i><span>A chave PIX parece errada para ${estranha.map((l) => esc(l.c.nome)).join(', ')}. Confira antes de pagar: essa pessoa começa fora da lista.</span></div>` : ''}
      <div class="px28-al in"><i>${svg(IC.info, 16)}</i><span>O NEXUM não faz o pagamento. Pague no app ou no site do banco: todos de uma vez com a planilha no "pagamento em lote", ou um a um com o "Pix copia e cola" ou o QR Code. Depois toque em Marcar como pagos: o funcionário vê no portal.</span></div>
      ${L.length ? `<div class="px28-tw"><table class="px28-t"><thead><tr><th style="width:36px">Pagar</th><th>Funcionário</th><th>Chave PIX</th><th class="n">Valor e situação</th><th></th></tr></thead><tbody>${L.map(linha).join('')}</tbody></table></div><div class="px28-tot" id="px28-tot" aria-live="polite"></div>` : `<div class="empty">${aba === 'sal' ? 'Ninguém com líquido a receber nesta folha.' : 'Nenhum vale lançado neste mês.'}</div>`}`;

    const temCnab = aba === 'sal' && f.fechada && typeof window.nxTelaPagamento === 'function';
    modal(`Pagar por PIX · ${mesLongo(comp)}`, corpo, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Fechar</button>${temCnab ? `<button class="btn ghost" id="px28-cnab">${svg(IC.banco, 15)} Remessa CNAB</button>` : ''}<button class="btn sec" id="px28-cp">${svg(IC.copiar, 15)} Copiar a lista</button><button class="btn sec" id="px28-csv">${svg(IC.planilha, 15)} Planilha do lote</button><button class="btn sec" id="px28-im">${svg(IC.imprimir, 15)} Imprimir</button>${ed ? `<button class="btn" id="px28-ok">${svg(IC.ok, 15)} Marcar como pagos</button>` : ''}`,
      onMount: (m) => {
        const sel = () => L.filter((l) => l.marcado && l.chave && !l.pago && l.valor > 0);
        const pinta = () => {
          const s = sel(), tot = r2(s.reduce((a, l) => a + l.valor, 0));
          const t = $('#px28-tot', m); if (t) t.innerHTML = `<span>${s.length} de ${L.length} ${L.length === 1 ? 'pessoa' : 'pessoas'} marcadas para pagar</span><b>${brl(tot)}</b>`;
          ['#px28-cp', '#px28-csv', '#px28-im'].forEach((q) => { const b = $(q, m); if (b) b.disabled = !s.length; });
          const ok = $('#px28-ok', m); if (ok) { ok.disabled = !s.length || aberta; ok.title = aberta ? 'Feche a folha antes de registrar os pagamentos' : ''; }
          $$('tr[data-px28]', m).forEach((tr) => { const l = L[+tr.dataset.px28]; tr.classList.toggle('fora', !l.marcado && !l.pago); });
        };
        $$('[data-pa]', m).forEach((b) => b.onclick = () => { S.pixAba = b.dataset.pa; closeModal(true); janela(comp); });
        $$('[data-pxk]', m).forEach((c) => c.onchange = () => { L[+c.dataset.pxk].marcado = c.checked; pinta(); });
        $$('[data-pc]', m).forEach((b) => b.onclick = () => copiar(copiaCola(L[+b.dataset.pc], comp), 'Pix copiado. Cole no app do banco em "Pix copia e cola".'));
        $$('[data-pq]', m).forEach((b) => b.onclick = () => {
          const td = b.closest('td'); const q = $('.px28-qr', td);
          if (q) return q.remove();
          td.insertAdjacentHTML('beforeend', `<div class="px28-qr">${pixQR(copiaCola(L[+b.dataset.pq], comp), 4)}</div>`);
        });
        $$('[data-pp]', m).forEach((b) => b.onclick = () => {
          const l = L[+b.dataset.pp];
          confirmar(`Registrar que você pagou ${brl(l.valor)} por PIX para <b>${esc(l.c.nome)}</b>? O NEXUM não faz o pagamento: isto só registra que você já pagou no banco.`, () => { marcarPagos([l], comp, aba); setTimeout(() => janela(comp), 320); }, 'Registrar');
        });
        $$('[data-pe]', m).forEach((b) => b.onclick = () => { closeModal(true); try { formColab(b.dataset.pe); } catch (e) { go('colab'); } });
        const cp = $('#px28-cp', m); if (cp) cp.onclick = () => copiar(texto(sel(), comp, aba), 'Lista copiada.');
        const cv = $('#px28-csv', m); if (cv) cv.onclick = () => { const s = sel(); csv(s, comp, aba); try { audit(`Baixou a planilha de PIX ${aba === 'sal' ? 'dos salários' : 'dos vales'} de ${mesNome(comp)} (${s.length} pessoas)`); } catch (e) { self.__eng && __eng(e); } };
        const im = $('#px28-im', m); if (im) im.onclick = () => imprimir(sel(), comp, aba);
        const cn = $('#px28-cnab', m); if (cn) cn.onclick = () => { closeModal(true); window.nxTelaPagamento(comp); };
        const ok = $('#px28-ok', m);
        if (ok) ok.onclick = () => {
          const s = sel(); if (!s.length) return toast('Marque pelo menos uma pessoa.', true);
          if (aberta) return toast('Feche a folha antes de registrar os pagamentos.', true);
          const tot = r2(s.reduce((a, l) => a + l.valor, 0));
          confirmar(`Registrar que você pagou <b>${brl(tot)}</b> por PIX para ${s.length} ${s.length === 1 ? 'pessoa' : 'pessoas'}? Faça isso só depois de pagar no banco: o NEXUM não faz o pagamento, só registra.`, () => { marcarPagos(s, comp, aba); setTimeout(() => janela(comp), 320); }, 'Marcar como pagos');
        };
        pinta();
      }
    });
  }

  // a janela antiga passa a abrir esta (botão "Pagar por Pix" da folha)
  pagarPixLote = janela;
  window.pagarPixLote = janela;

  // Fechamento do mês: a etapa "Pagar os salários" abre esta janela
  if (typeof passosFechamento === 'function') {
    const _p = passosFechamento;
    passosFechamento = function (comp) {
      const l = _p.apply(this, arguments);
      try {
        const pg = l.find((x) => x.id === 'pagar'), f = S.data.folhas.find((x) => !x.tipo && x.comp === comp);
        if (pg && f && (f.itens || []).length && !pg.ok) pg.acao = ['Pagar por PIX', () => janela(comp), false];
      } catch (e) { console.warn('[NEXUM] pix folha', e); }
      return l;
    };
  }
  window.nxPixFolha = { janela, montar, tipoChave, cpfMasc, texto };
})();
