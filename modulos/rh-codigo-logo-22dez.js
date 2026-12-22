/* NEXUM RH: código da empresa embaixo da logo do menu lateral (22/12/2026).
   Mostra o mesmo código que o sistema já usa em todo lugar como "Código da empresa" (S.tenant.id):
   o que o funcionário digita para entrar no Portal do Colaborador. Clicar copia o código.
   Com o menu recolhido, aparece só o código, pequeno, embaixo do botão de abrir.
   Só aparência: não grava nada. Voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html. */
(function () {
  'use strict';
  const css = document.createElement('style');
  css.textContent = [
    '.side .brand{padding-bottom:8px}',
    '.side .cod22{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 6px;width:100%;margin:0 0 18px;padding:2px 8px;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer;line-height:1.2}',
    '.side .cod22-l{font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.45);white-space:nowrap}',
    '.side .cod22-v{font-size:12px;font-weight:700;letter-spacing:.04em;color:rgba(255,255,255,.82);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:nowrap}',
    '.side .cod22:hover .cod22-v{color:#fff;text-decoration:underline;text-underline-offset:3px}',
    '.side .cod22:focus-visible{outline:2px solid #1E7BFF;outline-offset:2px;border-radius:6px}',
    '.app.mini36 .side .cod22{justify-content:center;padding:2px 0;margin-bottom:14px}',
    '.app.mini36 .side .cod22-l{display:none}',
    '.app.mini36 .side .cod22-v{font-size:9px;letter-spacing:0;white-space:normal;word-break:break-all;text-align:center;overflow:visible}'
  ].join('\n');
  document.head.appendChild(css);

  function codigo() {
    try { return (typeof S !== 'undefined' && S && S.tenant && S.tenant.id) ? String(S.tenant.id) : ''; } catch (e) { return ''; }
  }

  function por() {
    const brand = document.querySelector('.side .brand');
    if (!brand) return;
    const c = codigo();
    let el = brand.nextElementSibling && brand.nextElementSibling.classList.contains('cod22') ? brand.nextElementSibling : null;
    if (!c) { if (el) el.remove(); return; }
    if (el && el.dataset.c === c) return;
    if (!el) {
      el = document.createElement('button');
      el.type = 'button';
      el.className = 'cod22';
      el.innerHTML = '<span class="cod22-l">Código da empresa</span><b class="cod22-v"></b>';
      el.addEventListener('click', async () => {
        const v = el.dataset.c;
        try { await navigator.clipboard.writeText(v); typeof toast === 'function' && toast('Código da empresa copiado: ' + v); }
        catch (e) { typeof toast === 'function' && toast('Código da empresa: ' + v); }
      });
      brand.insertAdjacentElement('afterend', el);
    }
    el.dataset.c = c;
    el.querySelector('.cod22-v').textContent = c;
    el.title = 'Código da empresa: ' + c + ' (clique para copiar)';
    el.setAttribute('aria-label', 'Código da empresa ' + c + '. Clique para copiar.');
  }

  let pend = false;
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; try { por(); } catch (e) { self.__eng && __eng(e); } }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  por();
})();
