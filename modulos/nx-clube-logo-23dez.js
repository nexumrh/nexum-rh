/* NEXUM RH: logo do parceiro no Clube de descontos (23/12/2026).
   RH (Comunicação > Clube de descontos):
   - a janela "Novo parceiro" ganha o campo "Logo do parceiro (opcional)", com prévia e botão para tirar;
   - cada cartão mostra a logo e, para quem pode editar, o botão "Pôr logo" ou "Trocar logo";
   Portal do Colaborador (Clube de descontos): os cartões mostram a logo.
   A logo é reduzida no próprio aparelho (até 200 px, poucos KB) e fica junto do parceiro,
   em config.clube[].logo, no mesmo lugar onde o parceiro já é salvo: nenhuma regra nova do Firestore
   e nenhum serviço novo. Parceiro sem logo continua como antes.
   Voltar: tirar a linha deste arquivo no index.html, no src/rh/index.modelo.html e no nexum_portal.html.
   As logos já salvas ficam guardadas e somem da tela. */
(function () {
  'use strict';
  if (typeof S === 'undefined' && typeof P === 'undefined') return;

  const MAX_LADO = 200;       // px do maior lado
  const MAX_BYTES = 30000;    // tamanho máximo da imagem já reduzida (texto base64)
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const logoOk = (t) => typeof t === 'string' && t.length < 60000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(t);
  const ini = (n) => String(n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
  const ICO = {
    img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const svg = (p, t) => `<svg viewBox="0 0 24 24" width="${t || 16}" height="${t || 16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  const css = document.createElement('style');
  css.textContent = [
    '.cbl23-lg{min-width:48px;height:48px;flex:none;box-sizing:border-box;padding:3px;border-radius:12px;border:1px solid var(--line,#E2E8F2);background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-right:10px}',
    '.cbl23-lg img{height:40px;width:auto;max-width:72px;object-fit:contain;display:block;border-radius:8px}',
    '.cbl23-lg.sem{width:48px;background:#EEF3FB;color:#2E6BE6;font-weight:800;font-size:15px;letter-spacing:.02em}',
    '.cbl23-row{align-items:center}',
    '.cbl23-f{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:12px;border:1px dashed var(--line,#D5DEEC);border-radius:12px}',
    '.cbl23-pv{width:72px;height:72px;flex:none;border-radius:14px;border:1px solid var(--line,#E2E8F2);background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#8A97AD}',
    '.cbl23-pv img{max-width:100%;max-height:100%;object-fit:contain;display:block}',
    '.cbl23-bt{display:flex;gap:8px;flex-wrap:wrap}',
    '.cbl23-bt .btn{display:inline-flex;align-items:center;gap:6px}',
    'html.nxdark .cbl23-lg.sem{background:#1C2A44;color:#8DB4FF}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- reduzir a imagem no aparelho ---------- */
  function lerImagem(arq) {
    return new Promise((ok, falha) => {
      if (!arq || !/^image\//.test(arq.type || '')) return falha(new Error('Escolha uma imagem (PNG, JPG ou WEBP).'));
      const url = URL.createObjectURL(arq), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); ok(img); };
      img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('Não consegui abrir esta imagem. Tente salvar a logo como PNG ou JPG.')); };
      img.src = url;
    });
  }
  function desenhar(img, lado, fundo) {
    const w0 = img.naturalWidth || img.width || lado, h0 = img.naturalHeight || img.height || lado;
    const k = Math.min(1, lado / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const g = c.getContext('2d');
    if (fundo) { g.fillStyle = fundo; g.fillRect(0, 0, c.width, c.height); }
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  async function reduzirLogo(arq) {
    const img = await lerImagem(arq);
    for (const lado of [MAX_LADO, 160, 120]) {
      const c = desenhar(img, lado);
      const w = c.toDataURL('image/webp', 0.86);           // mantém o fundo transparente
      if (/^data:image\/webp/.test(w) && w.length <= MAX_BYTES) return w;
      const p = c.toDataURL('image/png');
      if (p.length <= MAX_BYTES) return p;
      const cj = desenhar(img, lado, '#ffffff');            // sem transparência: fundo branco
      for (const q of [0.86, 0.75, 0.62]) { const j = cj.toDataURL('image/jpeg', q); if (j.length <= MAX_BYTES) return j; }
    }
    throw new Error('Esta imagem ficou grande demais mesmo reduzida. Tente outra logo.');
  }

  /* ---------- campo de logo (janela) ---------- */
  function campoHTML(id, rotulo) {
    return `<div class="fld full" id="${id}"><label for="${id}-b">${rotulo}</label><div class="cbl23-f">
      <div class="cbl23-pv" id="${id}-pv">${svg(ICO.img, 26)}</div>
      <div style="flex:1;min-width:200px"><div class="cbl23-bt"><button type="button" class="btn sec sm" id="${id}-b">${svg(ICO.img)} <span>Anexar logo</span></button><button type="button" class="btn ghost sm" id="${id}-x" hidden>${svg(ICO.x)} Tirar</button></div>
      <p class="hint" style="margin:6px 0 0">PNG, JPG ou WEBP. A logo aparece no cartão do parceiro aqui e no Portal do Colaborador.</p></div>
      <input type="file" id="${id}-f" accept="image/png,image/jpeg,image/webp,image/*" hidden></div></div>`;
  }
  function montarCampo(raiz, id, inicial) {
    const st = { logo: logoOk(inicial) ? inicial : '', mexeu: false };
    const pv = raiz.querySelector('#' + id + '-pv'), b = raiz.querySelector('#' + id + '-b'), x = raiz.querySelector('#' + id + '-x'), f = raiz.querySelector('#' + id + '-f');
    if (!pv || !b || !x || !f) return st;
    const pinta = () => {
      pv.innerHTML = st.logo ? `<img src="${st.logo}" alt="Logo do parceiro">` : svg(ICO.img, 26);
      b.querySelector('span').textContent = st.logo ? 'Trocar logo' : 'Anexar logo';
      x.hidden = !st.logo;
    };
    b.onclick = () => f.click();
    x.onclick = () => { st.logo = ''; st.mexeu = true; pinta(); };
    f.onchange = async () => {
      const arq = f.files && f.files[0]; f.value = '';
      if (!arq) return;
      const txt = b.querySelector('span').textContent; b.disabled = true; b.querySelector('span').textContent = 'Preparando a logo…';
      try { st.logo = await reduzirLogo(arq); st.mexeu = true; } catch (e) { typeof toast === 'function' && toast(e && e.message || 'Não consegui ler a imagem.', true); }
      b.disabled = false; b.querySelector('span').textContent = txt; pinta();
    };
    pinta();
    return st;
  }

  const caixaLogo = (p) => logoOk(p.logo)
    ? `<span class="cbl23-lg"><img src="${p.logo}" alt="Logo de ${ESC(p.nome)}" loading="lazy"></span>`
    : `<span class="cbl23-lg sem" aria-hidden="true">${ESC(ini(p.nome))}</span>`;

  // põe a logo na primeira linha (nome + desconto) de cada cartão, na ordem da lista
  function enfeitarCartoes(cartoes, lista) {
    const algum = lista.some((p) => logoOk(p.logo));
    cartoes.forEach((c, i) => {
      const p = lista[i]; if (!p || c.querySelector('.cbl23-lg')) return;
      if (!algum) return;
      const linha = c.querySelector('.row'); if (!linha) return;
      linha.classList.add('cbl23-row');
      linha.insertAdjacentHTML('afterbegin', caixaLogo(p));
    });
  }

  /* ---------- RH ---------- */
  if (typeof vClube === 'function' && typeof S !== 'undefined') {
    const v0 = vClube;
    vClube = function (a) {
      const r = v0.apply(this, arguments);
      try { enfeitarRH(a); } catch (e) { console.warn('[clube-logo]', e); }
      return r;
    };

    const enfeitarRH = (a) => {
      const lista = (S.data.config && S.data.config.clube) || [];
      const cartoes = [...a.querySelectorAll('.cb-g > .cb-c')];
      enfeitarCartoes(cartoes, lista);
      const pode = typeof podeEditar !== 'function' || podeEditar();
      if (pode) cartoes.forEach((c, i) => {
        const p = lista[i]; if (!p || c.querySelector('[data-cbl23]')) return;
        const ex = c.querySelector('[data-cbx]'); if (!ex) return;
        ex.insertAdjacentHTML('beforebegin', `<button class="btn ghost sm" data-cbl23="${ESC(p.id)}" style="display:inline-flex;align-items:center;gap:6px">${svg(ICO.img, 15)} ${logoOk(p.logo) ? 'Trocar logo' : 'Pôr logo'}</button>`);
        c.querySelector('[data-cbl23]').onclick = () => janelaLogo(a, p.id);
      });
      // janela "Novo parceiro": mesmo botão, com o campo da logo
      const bn = a.querySelector('#cb-n');
      if (bn && !bn.dataset.cbl23n) {
        bn.dataset.cbl23n = '1';
        const abrir0 = bn.onclick;
        bn.onclick = function () {
          const r = abrir0 && abrir0.apply(this, arguments);
          try { novoParceiro(); } catch (e) { console.warn('[clube-logo]', e); }
          return r;
        };
      }
    };

    function novoParceiro() {
      const m = document.querySelector('#modal-root .modal'); if (!m) return;
      const como = m.querySelector('#cn-h'), ok = m.querySelector('#cn-ok');
      if (!como || !ok || m.querySelector('#cbl23n')) return;
      como.closest('.fld').insertAdjacentHTML('afterend', campoHTML('cbl23n', 'Logo do parceiro (opcional)'));
      const st = montarCampo(m, 'cbl23n', '');
      const salvar0 = ok.onclick;
      ok.onclick = function () {
        const antes = new Set(((S.data.config && S.data.config.clube) || []).map((p) => p.id));
        const sv = save;
        // põe a logo no parceiro novo antes de gravar (uma gravação só)
        save = function (k) {
          if (k === 'config' && st.logo) {
            const novo = ((S.data.config && S.data.config.clube) || []).find((p) => !antes.has(p.id));
            if (novo) novo.logo = st.logo;
          }
          return sv.apply(this, arguments);
        };
        try { return salvar0 && salvar0.apply(this, arguments); } finally { save = sv; }
      };
    }

    function janelaLogo(a, id) {
      const p = ((S.data.config && S.data.config.clube) || []).find((x) => x.id === id); if (!p) return;
      modal('Logo do parceiro', `<p class="hint" style="margin:0 0 12px">${ESC(p.nome)}${p.desconto ? ' · ' + ESC(p.desconto) : ''}</p><div class="grid">${campoHTML('cbl23e', 'Logo')}</div>`, {
        size: 'sm',
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cbl23e-ok">Salvar</button>',
        onMount: (m) => {
          const st = montarCampo(m, 'cbl23e', p.logo);
          m.querySelector('#cbl23e-ok').onclick = () => {
            if (!st.mexeu) return closeModal();
            const lista = (S.data.config.clube || []).map((x) => {
              if (x.id !== id) return x;
              const n = { ...x };
              if (st.logo) n.logo = st.logo; else delete n.logo;
              return n;
            });
            S.data.config.clube = lista;
            save('config');
            typeof audit === 'function' && audit(`${st.logo ? 'Pôs a logo do' : 'Tirou a logo do'} parceiro ${p.nome} no clube de descontos`);
            typeof toast === 'function' && toast(st.logo ? 'Logo salva.' : 'Logo tirada.');
            closeModal(); vClube(a);
          };
        }
      });
    }
  }

  /* ---------- Portal do Colaborador ---------- */
  if (typeof vClubeP === 'function' && typeof P !== 'undefined') {
    const p0 = vClubeP;
    vClubeP = function (a) {
      const r = p0.apply(this, arguments);
      try {
        const lista = (P.cfg && P.cfg.clube) || [];
        enfeitarCartoes([...a.querySelectorAll('.cb-g > .panel')], lista);
      } catch (e) { console.warn('[clube-logo]', e); }
      return r;
    };
  }
})();
