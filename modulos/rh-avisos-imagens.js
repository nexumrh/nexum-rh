/* Imagens nos avisos da NEXUM para o RH das empresas.
   O Painel do Dono (Avisos > Novo aviso) pode anexar até 3 imagens. Elas ficam num documento à parte,
   avisosPlataforma/{id do aviso}__img (sem o campo "ativo", então não entram na lista de avisos), e o aviso
   guarda só quantas são (campo "imagens"). Aqui a janela do aviso busca as imagens quando abre, mostra cada
   uma inteira e amplia com um toque. Sem imagens, a janela fica exatamente como antes. */
(function () {
  'use strict';
  if (typeof avisoJanela !== 'function') return;
  const original = avisoJanela, cache = {};
  const X = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  document.head.insertAdjacentHTML('beforeend', '<style id="av-img-css">#av-mod>div{max-height:calc(100vh - 36px);overflow:auto}.av-imgs-rh{display:flex;flex-direction:column;gap:10px;margin-top:14px}.av-imgs-rh img{display:block;width:100%;max-height:380px;object-fit:contain;background:#F3F5FA;border:1px solid #E1E6F0;border-radius:10px;cursor:zoom-in}.av-imgs-rh .av-carr{font-size:13px;color:#6B7392;padding:14px;border:1px dashed #D5DBEA;border-radius:10px;text-align:center}.av-zoom-rh{position:fixed;inset:0;z-index:2100;background:rgba(6,12,30,.92);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}.av-zoom-rh img{max-width:100%;max-height:100%;border-radius:8px}.av-zoom-rh button{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}</style>');

  async function buscar(id) {
    if (cache[id]) return cache[id];
    if (typeof FB_ON === 'undefined' || !FB_ON) return [];
    const d = await FB.db.doc(`avisosPlataforma/${id}__img`).get();
    return (cache[id] = d.exists ? (d.data().imgs || []).filter((s) => /^data:image\/(jpeg|png|webp|gif);base64,/.test(s)) : []);
  }

  function ampliar(src) {
    const o = document.createElement('div');
    o.className = 'av-zoom-rh'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Imagem do aviso');
    o.innerHTML = `<img alt="Imagem do aviso"><button type="button" aria-label="Fechar">${X}</button>`;
    o.querySelector('img').src = src;
    const fechar = (e) => { if (e.type === 'click' || e.key === 'Escape') { e.stopPropagation(); o.remove(); document.removeEventListener('keydown', fechar, true); } };
    o.addEventListener('click', fechar); document.addEventListener('keydown', fechar, true);
    document.body.appendChild(o);
  }

  avisoJanela = function (a, e) {
    const jaTinha = !!document.getElementById('av-mod');
    const r = original.apply(this, arguments);
    const n = Math.min(3, +(a && a.imagens) || 0), m = document.getElementById('av-mod');
    if (jaTinha || !n || !m) return r;
    const txt = m.querySelector('[style*="pre-wrap"]');
    const box = document.createElement('div');
    box.className = 'av-imgs-rh';
    box.innerHTML = `<div class="av-carr">Carregando ${n === 1 ? 'a imagem' : 'as imagens'} do aviso…</div>`;
    if (txt) txt.insertAdjacentElement('afterend', box); else return r;
    buscar(a.id).then((l) => {
      if (!box.isConnected) return;
      if (!l.length) { box.innerHTML = '<div class="av-carr">Não foi possível carregar a imagem do aviso.</div>'; return; }
      box.innerHTML = '';
      l.forEach((s, i) => { const im = document.createElement('img'); im.src = s; im.alt = `Imagem ${i + 1} do aviso. Toque para ampliar.`; im.title = 'Toque para ampliar'; im.onclick = () => ampliar(s); box.appendChild(im); });
    }).catch(() => { if (box.isConnected) box.innerHTML = '<div class="av-carr">Não foi possível carregar a imagem do aviso. Verifique a internet.</div>'; });
    return r;
  };
})();
