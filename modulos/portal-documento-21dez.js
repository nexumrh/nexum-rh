/* NEXUM · Portal do Colaborador: janela de leitura e assinatura de documentos com visual novo (21/12/2026)
   Só muda a aparência da janela que abre em Documentos e Meus contratos.
   Não muda o texto do documento, o PDF, a assinatura, a validação nem a biometria:
   o documento continua sendo desenhado pelo Portal e este módulo só arruma o que aparece na tela.
   - Cabeçalho com ícone, nome do documento, tipo, data de envio e situação.
   - Barra de progresso da leitura.
   - Corpo como uma folha de verdade: fonte do sistema, cláusulas em destaque, sem quadro dentro de quadro.
   - Área de aceite separada, mostrando quanto do documento já foi lido.
   - Botões com ícones (Baixar PDF, Recusar e Assinar), bons no celular.
   Para voltar como era: tirar a linha <script src="modulos/portal-documento-21dez.js..."> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__nxDocLeitura21) return;
  window.__nxDocLeitura21 = true;
  const mr = document.getElementById('modal-root');
  if (!mr) return;
  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const svg = (p, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    contrato: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 12h6"/><path d="M9 17c1-1.3 1.8-1.3 2.4 0s1.4 1.3 2.4 0 1.4-.7 2.2.2"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.6 2.6L16.2 9.3"/>',
    olho: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  };
  // ícones dos botões (desenhados pelo CSS, sem mexer no texto dos botões)
  const mask = (p) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
  const M = {
    baixar: mask('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
    recusar: mask('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),
    assinar: mask('<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M14 6l3 3"/><path d="M13 20h7"/>'),
    cadeado: mask('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    foto: mask('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  };

  const css = `
#modal-root .ov.nxdl-ov{align-items:center}
#modal-root .modal.nxdl{max-width:880px;display:flex;flex-direction:column;max-height:calc(100dvh - 40px);overflow:hidden}
.nxdl .modal-h{position:relative;gap:14px;padding:18px 22px 16px;align-items:center;flex:none}
.nxdl-ico{flex:none;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:var(--pri-s,#E8F0FF);color:var(--pri,#1A5CFF)}
.nxdl-ico.ok{background:var(--ok-s,#E6F7EF);color:var(--ok,#12A15C)}.nxdl-ico.bad{background:var(--bad-s,#FDECEC);color:var(--bad,#D92D20)}
.nxdl-tit{flex:1;min-width:0}
.nxdl .modal-h h3{font-size:17.5px!important;line-height:1.3;font-weight:750;margin:0;overflow-wrap:anywhere}
.nxdl-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:5px 0 0;font-size:13px;color:var(--mut,#5B6680)}
.nxdl-meta .pt{width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6}
.nxdl-chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--warn-s,#FFF4E0);color:#9A5B00}
.nxdl-chip i{width:7px;height:7px;border-radius:50%;background:currentColor}
.nxdl-chip.ok{background:var(--ok-s,#E6F7EF);color:#0E7A47}.nxdl-chip.bad{background:var(--bad-s,#FDECEC);color:#B42318}.nxdl-chip.mut{background:var(--line2,#EEF1F6);color:var(--mut,#5B6680)}
.nxdl-prog{position:absolute;left:0;right:0;bottom:-1px;height:3px;background:transparent}
.nxdl-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1A5CFF,#4F86FF);border-radius:0 3px 3px 0;transition:width .15s ease-out}
.nxdl .modal-b{flex:1 1 auto;min-height:0;overflow:auto;background:#F3F5FA;padding:28px 24px 32px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#modal-root .nxdl .doc-prev{max-height:none;overflow:visible;border:0;border-radius:14px;background:#fff;color:#1F2433;max-width:720px;margin:0 auto;padding:48px 56px 44px;box-shadow:0 0 0 1px #E3E8F1,0 1px 2px rgba(16,24,40,.05),0 12px 32px -16px rgba(16,24,40,.18);font-family:var(--f,system-ui,sans-serif);font-size:15.5px;line-height:1.75;letter-spacing:.003em}
#modal-root .nxdl .doc-prev .nxd{max-width:none;width:auto;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;background:transparent;animation:none;color:inherit;font-family:inherit}
#modal-root .nxdl .doc-prev .nxd:not(:has(table)){font-size:inherit!important;line-height:inherit!important}
#modal-root .nxdl .doc-prev .nxd p{white-space:normal;color:inherit;font-size:inherit;line-height:inherit;margin:0 0 14px}
#modal-root .nxdl .doc-prev h2{font-family:var(--f,system-ui,sans-serif);font-size:18px!important;font-weight:800;line-height:1.4;letter-spacing:.02em;color:#0B1E4A;text-align:center;margin:0}
#modal-root .nxdl .doc-prev h2::after{content:"";display:block;width:56px;height:3px;border-radius:3px;background:#1A5CFF;margin:18px auto 28px}
#modal-root .nxdl .doc-prev .nxdl-pcl{position:relative;padding-left:18px;margin:22px 0 16px}
#modal-root .nxdl .doc-prev .nxdl-pcl::before{content:"";position:absolute;left:0;top:4px;bottom:4px;width:3px;border-radius:3px;background:#DCE6FB}
#modal-root .nxdl .doc-prev .nxdl-cl{display:block;font-size:12.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#1A5CFF;line-height:1.4;margin-bottom:4px}
#modal-root .nxdl .doc-prev .nxdl-rot{font-weight:700;color:#0B1E4A}
#modal-root .nxdl .doc-prev .nxdl-data{text-align:right;color:#5B6680;margin-top:30px}
.nxdl-aceite{flex:none;display:flex;align-items:center;gap:12px 18px;flex-wrap:wrap;padding:14px 22px;border-top:1px solid var(--line,#E3E8F1);background:var(--card,#fff)}
#modal-root .nxdl-aceite .nxa-leu{flex:1 1 320px;padding:12px 14px!important;margin:0;border-radius:12px;border:1.5px solid var(--line,#E3E8F1);align-items:center;transition:border-color .15s,background .15s;font-size:14.5px}
#modal-root .nxdl-aceite .nxa-leu:hover{border-color:#B9CCF8}
#modal-root .nxdl-aceite .nxa-leu:has(input:checked){border-color:#1A5CFF;background:var(--pri-s,#EEF4FF)}
#modal-root .nxdl-aceite .nxa-leu input{width:22px;height:22px;accent-color:#1A5CFF;cursor:pointer}
.nxdl-lido{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--mut,#5B6680);white-space:nowrap}
.nxdl-lido svg{width:18px;height:18px}
.nxdl-lido.fim{color:#0E7A47}
.nxdl .modal-f{flex:none;align-items:center;padding:14px 22px;gap:10px}
.nxdl .modal-f .btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:0 20px;border-radius:12px;font-weight:700}
.nxdl .modal-f .btn::before{content:"";flex:none;width:18px;height:18px;background:currentColor;-webkit-mask:var(--nxdl-i) center/contain no-repeat;mask:var(--nxdl-i) center/contain no-repeat}
.nxdl .modal-f .btn:not(#dc-pr):not(#dc-pdf):not(#dc-rc):not(#dc-as):not(#dc-aso)::before{display:none}
.nxdl #dc-pr,.nxdl #dc-pdf{--nxdl-i:${M.baixar};margin-right:auto;background:transparent;border-color:transparent;color:var(--pri,#1A5CFF);padding:0 14px}
.nxdl #dc-pr:hover,.nxdl #dc-pdf:hover{background:var(--pri-s,#EEF4FF)}
.nxdl #dc-rc{--nxdl-i:${M.recusar};color:#B42318;border-color:#F3C7C3;background:var(--card,#fff)}
.nxdl #dc-rc:hover{background:#FEF3F2}
.nxdl #dc-aso{--nxdl-i:${M.foto}}
.nxdl #dc-as{--nxdl-i:${M.assinar};min-width:210px;box-shadow:0 6px 16px -6px rgba(26,92,255,.55)}
.nxdl #dc-as:disabled{--nxdl-i:${M.cadeado};background:#E9EDF5!important;border-color:#E9EDF5!important;color:#8A93A8!important;box-shadow:none;cursor:not-allowed;opacity:1}
html.nxdark .nxdl .modal-b{background:#0B1222}
html.nxdark #modal-root .nxdl .doc-prev{box-shadow:0 0 0 1px #24304B,0 12px 32px -16px rgba(0,0,0,.6)}
html.nxdark .nxdl #dc-rc{color:#F5A3A3;border-color:#5A2A30;background:transparent}
html.nxdark .nxdl #dc-as:disabled{background:#1B2640!important;border-color:#1B2640!important;color:#6B7794!important}
html.nxdark .nxdl-chip{color:#F2C27A}html.nxdark .nxdl-chip.ok{color:#7BE0B4}html.nxdark .nxdl-chip.bad{color:#F5A3A3}
html.nxdark .nxdl-lido.fim{color:#7BE0B4}
@media (max-width:640px){
  #modal-root .modal.nxdl{max-height:94dvh}
  .nxdl .modal-h{padding:14px 16px 14px;gap:12px}
  .nxdl-ico{width:40px;height:40px;border-radius:12px}
  .nxdl .modal-h h3{font-size:16.5px!important}
  .nxdl-meta{font-size:12.5px}
  .nxdl .modal-b{padding:14px 10px 18px}
  #modal-root .nxdl .doc-prev{padding:26px 20px 24px;font-size:15px;line-height:1.7;border-radius:12px}
  #modal-root .nxdl .doc-prev h2{font-size:16px!important}
  #modal-root .nxdl .doc-prev h2::after{margin:14px auto 20px}
  #modal-root .nxdl .doc-prev .nxdl-pcl{padding-left:14px}
  .nxdl-aceite{padding:10px 16px 2px;gap:8px}
  #modal-root .nxdl-aceite .nxa-leu{flex-basis:100%;font-size:14px;padding:10px 12px!important}
  .nxdl-lido{display:none}
  .nxdl .modal-f{padding:10px 16px calc(12px + env(safe-area-inset-bottom))}
  .nxdl .modal-f .btn{padding:0 12px}
  .nxdl #dc-pr,.nxdl #dc-pdf{margin-right:0;border:1px solid var(--line,#E3E8F1)}
  .nxdl #dc-as{min-width:0}
}`;
  const st = document.createElement('style');
  st.id = 'nxdl-css';
  st.textContent = css;
  document.head.appendChild(st);

  // documento que o colaborador tocou por último na lista
  let ultimoId = null;
  document.addEventListener('click', (e) => { const li = e.target && e.target.closest && e.target.closest('[data-d]'); if (li) ultimoId = li.dataset.d; }, true);

  const dataBR = (s) => { const d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleDateString('pt-BR') : ''; };
  function acharDoc(m) {
    const t = ((Q('.modal-h h3', m) || {}).textContent || '').trim();
    let l = [];
    try { l = (typeof G === 'function' ? G('docs') : []) || []; } catch (e) { l = []; }
    let eu = null;
    try { eu = typeof me === 'function' ? me() : null; } catch (e) { eu = null; }
    return (ultimoId && l.find((d) => d.id === ultimoId && (d.titulo || '').trim() === t)) || l.find((d) => (d.titulo || '').trim() === t && (!eu || d.colabId === eu)) || null;
  }
  const TIPO = { contrato: 'Contrato', exame: 'Exame', documento: 'Documento', comprovante: 'Comprovante' };

  function cabecalho(m, d) {
    const h = Q('.modal-h', m), h3 = Q('h3', h);
    if (!h || !h3 || Q('.nxdl-tit', h)) return;
    const st = !d ? '' : d.status;
    const cls = st === 'assinado' ? 'ok' : st === 'recusado' ? 'bad' : '';
    const ico = document.createElement('span');
    ico.className = 'nxdl-ico ' + cls;
    ico.innerHTML = svg(st === 'assinado' ? I.ok : d && d.categoria === 'contrato' ? I.contrato : I.doc, 22);
    const tit = document.createElement('div');
    tit.className = 'nxdl-tit';
    h.insertBefore(ico, h3);
    h.insertBefore(tit, h3);
    tit.appendChild(h3);
    if (d) {
      const chip = st === 'assinado' ? `<span class="nxdl-chip ok"><i></i>Assinado${d.assinatura && d.assinatura.em ? ' em ' + E(dataBR(d.assinatura.em)) : ''}</span>`
        : st === 'recusado' ? '<span class="nxdl-chip bad"><i></i>Recusado</span>'
          : st === 'pendente' && d.requer !== false ? '<span class="nxdl-chip"><i></i>Aguardando sua assinatura</span>'
            : '<span class="nxdl-chip mut"><i></i>Para leitura</span>';
      const env = dataBR(d.enviadoEm);
      tit.insertAdjacentHTML('beforeend', `<p class="nxdl-meta"><span>${E(TIPO[d.categoria] || 'Documento')}</span>${env ? `<span class="pt"></span><span>Enviado em ${E(env)}</span>` : ''}${chip}</p>`);
    }
    h.insertAdjacentHTML('beforeend', '<div class="nxdl-prog" aria-hidden="true"><i></i></div>');
  }

  // destaca títulos das cláusulas, rótulos das partes e a data final, sem trocar nenhuma palavra
  const RE_CL = /^(\s*(?:CL[ÁA]USULA|Cl[áa]usula|PAR[ÁA]GRAFO|Par[áa]grafo)\s+[^\s.:]{1,14}[.:]?)(\s*)/;
  const RE_ROT = /^(\s*)((?:EMPREGADOR|EMPREGADO|CONTRATANTE|CONTRATADA|CONTRATADO|EMPRESA|COLABORADOR|TESTEMUNHA)[A-ZÁÉÍÓÚÂÊÔÃÕÇ()]*:)/;
  const RE_DATA = /^[^\n,]{2,60},\s*\d{1,2}(?:\/\d{1,2}\/\d{4}| de [a-zç]+ de \d{4})\.?$/i;
  function primeiroTexto(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) return n;
    return null;
  }
  function embrulhar(n, re, grupo, cls) {
    const m = re.exec(n.nodeValue);
    if (!m) return false;
    const antes = grupo === 1 ? '' : m[1];
    const alvo = m[grupo];
    const ini = antes.length;
    const meio = n.splitText(ini);
    meio.splitText(alvo.length);
    const sp = document.createElement('span');
    sp.className = cls;
    sp.textContent = meio.nodeValue;
    meio.parentNode.replaceChild(sp, meio);
    return true;
  }
  function realcar(dp) {
    if (dp.dataset.nxdl) return;
    dp.dataset.nxdl = '1';
    QQ('p', dp).forEach((p) => {
      if (p.closest('table')) return;
      const n = primeiroTexto(p);
      if (!n || n.parentNode !== p) return;
      if (embrulhar(n, RE_CL, 1, 'nxdl-cl')) { p.classList.add('nxdl-pcl'); return; }
      if (RE_DATA.test(p.textContent.trim())) { p.classList.add('nxdl-data'); return; }
      // rótulos no começo de cada linha do parágrafo (EMPREGADOR(A):, EMPREGADO(A): ...)
      [...p.childNodes].forEach((c, i, a) => {
        if (c.nodeType !== 3) return;
        const inicioLinha = i === 0 || (a[i - 1].nodeName === 'BR');
        if (inicioLinha) embrulhar(c, RE_ROT, 2, 'nxdl-rot');
      });
    });
  }

  function aceite(m) {
    const lb = Q('.nxa-leu', m);
    if (!lb || lb.parentNode.classList.contains('nxdl-aceite')) return;
    const w = document.createElement('div');
    w.className = 'nxdl-aceite';
    lb.parentNode.insertBefore(w, lb);
    w.appendChild(lb);
    w.insertAdjacentHTML('beforeend', '<span class="nxdl-lido" aria-live="polite"></span>');
    progresso(m);
  }

  function progresso(m) {
    const b = Q('.modal-b', m);
    if (!b) return;
    const max = b.scrollHeight - b.clientHeight;
    const p = max <= 4 ? 100 : Math.min(100, Math.round(b.scrollTop / max * 100));
    const i = Q('.nxdl-prog i', m);
    if (i) i.style.width = p + '%';
    const l = Q('.nxdl-lido', m);
    if (l) {
      const fim = p >= 98;
      const k = fim ? 'fim' : String(Math.floor(p / 5));
      if (l.dataset.k !== k) {
        l.dataset.k = k;
        l.classList.toggle('fim', fim);
        l.innerHTML = fim ? svg(I.ok, 18) + 'Você chegou ao fim do documento' : svg(I.olho, 18) + `Você leu ${p}%`;
      }
    }
  }

  function preparar(m) {
    if (!m.classList.contains('nxdl')) {
      m.classList.add('nxdl');
      const ov = m.closest('.ov');
      if (ov) ov.classList.add('nxdl-ov');
      cabecalho(m, acharDoc(m));
      const b = Q('.modal-b', m);
      if (b) b.addEventListener('scroll', () => progresso(m), { passive: true });
      if (window.ResizeObserver && b) new ResizeObserver(() => progresso(m)).observe(b);
    }
    const dp = Q('.doc-prev', m);
    if (dp) realcar(dp);
    aceite(m);
    progresso(m);
  }

  let tm = null;
  new MutationObserver(() => {
    clearTimeout(tm);
    tm = setTimeout(() => {
      const m = Q('#modal-root .modal');
      if (m && Q('.doc-prev', m) && Q('#dc-pr', m)) preparar(m);
    }, 20);
  }).observe(mr, { childList: true, subtree: true });
})();
