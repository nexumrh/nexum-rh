/* =====================================================================
   Copiar (21/12): um jeito só de copiar texto em todo o NEXUM RH,
   no Portal do Colaborador e nos Pagamentos.
   - O botão Copiar do "Link da avaliação" chamava copiar(), que não
     existia no sistema: dava erro e nada era copiado. Agora existe.
   - nxCopiar(texto, aviso) tenta, nesta ordem:
       1. a área de transferência do navegador;
       2. o jeito antigo (campo escondido + comando copiar);
       3. se nada funcionar, seleciona o texto na tela e avisa
          "Link selecionado. Use Ctrl+C para copiar." (ou mostra o texto
          numa janelinha para copiar à mão).
   - Os outros botões de copiar do sistema chamam a área de transferência
     direto. Ela ganhou o passo 2 como reserva, então eles também
     passam a copiar quando o navegador recusa.
   Não mexe em biometria nem em dados. Para voltar: tirar a linha <script>
   deste arquivo do index.html, do nexum_portal.html e do pay.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nxCopiar) return; window.__nxCopiar = true;

  const cb = navigator.clipboard;
  const nativo = cb && typeof cb.writeText === 'function' ? cb.writeText.bind(cb) : null;

  /* passo 2: campo escondido + comando copiar (funciona mesmo quando a área de transferência recusa) */
  function copiarAntigo(texto) {
    const ativo = document.activeElement;
    const sel = document.getSelection();
    const faixa = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
    const t = document.createElement('textarea');
    t.value = texto;
    t.setAttribute('readonly', '');
    t.setAttribute('aria-hidden', 'true');
    t.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none;font-size:16px';
    /* dentro da janela aberta, se houver, para não perder o foco dela */
    const lugar = (ativo && ativo.closest && ativo.closest('[role="dialog"],.modal')) || document.body;
    lugar.appendChild(t);
    let ok = false;
    try {
      t.focus({ preventScroll: true });
      t.select();
      t.setSelectionRange(0, texto.length);
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    t.remove();
    try { if (faixa && sel) { sel.removeAllRanges(); sel.addRange(faixa); } } catch (e) { }
    try { if (ativo && ativo.focus) ativo.focus({ preventScroll: true }); } catch (e) { }
    return ok;
  }

  /* a área de transferência do navegador, com o jeito antigo de reserva */
  async function escrever(texto) {
    texto = String(texto == null ? '' : texto);
    if (nativo) {
      try { await nativo(texto); return true; } catch (e) { }
    }
    return copiarAntigo(texto);
  }

  function avisar(msg, ruim) {
    if (typeof window.toast === 'function') { try { window.toast(msg, !!ruim); return; } catch (e) { } }
    if (typeof window.msg === 'function') { try { window.msg(msg, !!ruim); return; } catch (e) { } }
    const d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.textContent = msg;
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:' + (ruim ? '#b42318' : '#0f172a') + ';color:#fff;padding:10px 16px;border-radius:10px;font:500 14px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.2);max-width:90vw';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }

  /* passo 3: acha o texto na tela (campo ou bloco) e deixa selecionado */
  function selecionarNaTela(texto) {
    const raiz = document.querySelector('#modal-root .modal') || document.querySelector('[role="dialog"]') || document.body;
    const campos = raiz.querySelectorAll('input,textarea');
    for (const c of campos) {
      if (c.value === texto) { try { c.focus(); c.select(); c.setSelectionRange(0, texto.length); return true; } catch (e) { } }
    }
    const blocos = raiz.querySelectorAll('div,span,p,code,pre,b,strong,a');
    for (const b of blocos) {
      if (b.children.length === 0 && b.textContent.trim() === texto.trim()) {
        try { const r = document.createRange(); r.selectNodeContents(b); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } catch (e) { }
      }
    }
    return false;
  }

  async function nxCopiar(texto, aviso) {
    texto = String(texto == null ? '' : texto);
    const link = /^https?:\/\//i.test(texto.trim());
    if (await escrever(texto)) { avisar(aviso || (link ? 'Link copiado.' : 'Copiado.')); return true; }
    if (selecionarNaTela(texto)) {
      avisar((link ? 'Link selecionado.' : 'Texto selecionado.') + ' Use Ctrl+C para copiar.');
      return false;
    }
    if (typeof window.nxPrompt === 'function') { try { await window.nxPrompt('Selecione e copie:', texto); return false; } catch (e) { } }
    try { window.prompt('Selecione e copie:', texto); } catch (e) { }
    return false;
  }

  window.nxCopiar = nxCopiar;
  if (typeof window.copiar !== 'function') window.copiar = nxCopiar;

  /* os botões que chamam a área de transferência direto também ganham a reserva */
  if (nativo) {
    try {
      cb.writeText = function (texto) {
        return escrever(texto).then(ok => { if (!ok) throw new Error('Não foi possível copiar.'); });
      };
    } catch (e) { }
  }
})();
