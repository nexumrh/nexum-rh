/* NEXUM RH: base dos módulos novos (RH e Portal). Carregado depois do sistema, antes dos outros módulos.
   - nxApi: chama as rotas da empresa no servidor (mesmo endereço da IA), com o login do Firebase.
   - nxIco: ícones em SVG (as telas não usam emoji).
   - nxCfg: chaves novas guardadas na config da empresa (S.data.config.nx). */
(function () {
  'use strict';
  const URL_PADRAO = 'https://nexum-rh.nexumrh1.workers.dev';
  window.nxServidor = function () { return (typeof NEXUM_IA_URL === 'string' && NEXUM_IA_URL) || URL_PADRAO; };
  window.nxApi = async function (rota, corpo, opt) {
    const h = { 'Content-Type': 'application/json' };
    try {
      const u = typeof FB !== 'undefined' && FB && FB.auth && FB.auth.currentUser;
      if (u) h.Authorization = 'Bearer ' + (await u.getIdToken());
    } catch (e) { /* segue sem login: o servidor responde 401 */ }
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), (opt && opt.tempo) || 15000) : null;
    try {
      const r = await fetch(nxServidor() + rota, { method: 'POST', headers: h, body: JSON.stringify(corpo || {}), signal: ctrl ? ctrl.signal : undefined });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || 'O servidor não respondeu.'), { status: r.status });
      return j;
    } finally { if (t) clearTimeout(t); }
  };
  const P = {
    escudo: '<path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z"/>',
    rosto: '<circle cx="12" cy="10" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/><path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3"/>',
    lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    arquivo: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    baixar: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    banco: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
    whats: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z"/>',
    importar: '<path d="M12 20V9M7 14l5-5 5 5M4 4h16"/>',
    predio: '<path d="M4 21V5l8-2v18M12 8h8v13M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01M3 21h18"/>',
    cartao: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',
    ok: '<path d="M5 12l4 4 10-10"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  window.nxIco = function (n, tam) {
    const s = tam || 18;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px">${P[n] || ''}</svg>`;
  };
  window.nxCfg = function () {
    if (typeof S === 'undefined' || !S.data || !S.data.config) return {};
    return S.data.config.nx || {};
  };
  window.nxCfgSalvar = function (parcial) {
    S.data.config.nx = Object.assign({}, S.data.config.nx || {}, parcial);
    save('config');
  };
  window.nxEsc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); };
  window.nxBaixar = function (nome, conteudo, tipo) {
    if (typeof baixar === 'function') return baixar(nome, conteudo, tipo);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo || 'text/plain' }));
    a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
})();

/* Abas novas em Configurações do RH: NX_ABAS.push({id, nome, render(elemento)}) */
(function () {
  'use strict';
  window.NX_ABAS = window.NX_ABAS || [];
  if (typeof vConfig !== 'function') return;
  const vc = vConfig;
  vConfig = function (a, e) {
    const aba = e || S.cfgAba || 'empresa', minha = NX_ABAS.find((x) => x.id === aba && (!x.pode || x.pode()));
    vc.call(this, a, minha ? 'empresa' : aba);
    const tabs = a.querySelector('.tabs');
    if (tabs) NX_ABAS.filter((x) => !x.pode || x.pode()).forEach((x) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.a = x.id; b.textContent = x.nome;
      if (minha && x.id === minha.id) { tabs.querySelectorAll('button').forEach((z) => z.classList.remove('on')); b.classList.add('on'); }
      b.onclick = () => vConfig(a, x.id); tabs.appendChild(b);
    });
    if (minha) { const o = a.querySelector('#cf'); o.innerHTML = ''; try { minha.render(o); } catch (err) { console.warn('[NEXUM]', err); o.innerHTML = '<div class="panel empty">Não foi possível abrir esta aba.</div>'; } }
  };
})();
