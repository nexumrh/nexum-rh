/* NEXUM RH - Cerca da loja no mapa (20/12/2026)
   1) No cadastro da loja, um mapa mostra o ponto da loja e o círculo onde o ponto pelo celular vale.
      Dá para arrastar o marcador, clicar no mapa e mudar o raio, e os números acompanham.
   2) Em Ponto Biométrico > Geolocalização, um mapa com todas as lojas e as batidas de hoje
      (verde dentro da cerca, vermelho fora) e a escolha de só aceitar a batida dentro da loja.
      O app de ponto do celular da loja já recusa batida fora; a escolha vale para o Portal.
   Mapa: Leaflet 1.9.4 (unpkg) com o mapa do OpenStreetMap. Sem internet para o mapa, os campos continuam valendo.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined') return;
  const LF = 'https://unpkg.com/leaflet@1.9.4/dist/';
  function leaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (window._nxLf) return window._nxLf;
    window._nxLf = new Promise((ok, no) => {
      const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = LF + 'leaflet.css'; c.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; c.crossOrigin = ''; document.head.appendChild(c);
      const s = document.createElement('script'); s.src = LF + 'leaflet.js'; s.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; s.crossOrigin = '';
      s.onload = () => ok(window.L); s.onerror = () => { window._nxLf = null; no(new Error('mapa')); };
      document.head.appendChild(s);
    });
    return window._nxLf;
  }
  const camada = (L) => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' });
  const CORES = { loja: '#2E6BE6', ok: '#1E9E62', fora: '#C62D46' };
  const st = document.createElement('style');
  st.textContent = '.cm-map{height:260px;border-radius:12px;border:1px solid var(--line);overflow:hidden;background:#EEF1F6;position:relative;z-index:0}.cm-map.alto{height:380px}.cm-off{display:flex;align-items:center;justify-content:center;height:100%;color:var(--mut);font-size:13px;text-align:center;padding:16px}.cm-leg{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px}.cm-leg i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px}';
  document.head.appendChild(st);

  // ---------- 1) mapa no cadastro da loja ----------
  function mapaLoja(box) {
    const la = $('#lo-la', box), lo = $('#lo-lo', box), ra = $('#lo-ra', box);
    if (!la || !lo || !ra || $('#cm-map', box)) return;
    ra.closest('.fld').insertAdjacentHTML('afterend', `<div class="fld full"><div class="cm-map" id="cm-map"><div class="cm-off">Carregando o mapa...</div></div><div class="hint" style="margin-top:6px">Arraste o marcador até a porta da loja ou clique no mapa. O círculo azul é onde o ponto pelo celular vale. Para lojas de shopping, um raio de 100 a 150 metros costuma bastar.</div></div>`);
    const el = $('#cm-map', box);
    leaflet().then((L) => {
      el.innerHTML = '';
      const tem = () => num(la.value) && num(lo.value), pos = () => [num(la.value), num(lo.value)];
      const m = L.map(el, { scrollWheelZoom: false }).setView(tem() ? pos() : [-25.5163, -54.5854], tem() ? 16 : 13);
      camada(L).addTo(m);
      const mk = L.marker(tem() ? pos() : m.getCenter(), { draggable: true, keyboard: true, title: 'Loja' });
      const ci = L.circle(mk.getLatLng(), { radius: Math.max(30, parseInt(ra.value) || 150), color: CORES.loja, weight: 2, fillOpacity: 0.12 });
      if (tem()) { mk.addTo(m); ci.addTo(m); }
      const por = (ll) => { la.value = ll.lat.toFixed(6); lo.value = ll.lng.toFixed(6); mk.setLatLng(ll); ci.setLatLng(ll); if (!m.hasLayer(mk)) { mk.addTo(m); ci.addTo(m); } };
      mk.on('drag', (e) => { ci.setLatLng(e.latlng); }); mk.on('dragend', () => por(mk.getLatLng()));
      m.on('click', (e) => por(e.latlng));
      const dosCampos = () => { if (!tem()) return; const ll = L.latLng(pos()); mk.setLatLng(ll); ci.setLatLng(ll); if (!m.hasLayer(mk)) { mk.addTo(m); ci.addTo(m); } m.setView(ll, Math.max(m.getZoom(), 16)); };
      [la, lo].forEach((i) => i.addEventListener('change', dosCampos));
      // os botões "Localizar pelo endereço" e "Estou na loja agora" preenchem os campos: o mapa segue
      const obs = setInterval(() => { if (!document.body.contains(el)) return clearInterval(obs); const p = pos(); const c = mk.getLatLng(); if (tem() && (Math.abs(p[0] - c.lat) > 1e-6 || Math.abs(p[1] - c.lng) > 1e-6)) dosCampos(); }, 700);
      ra.addEventListener('input', () => ci.setRadius(Math.max(30, parseInt(ra.value) || 150)));
      setTimeout(() => m.invalidateSize(), 120);
    }).catch(() => { el.innerHTML = '<div class="cm-off">Não foi possível abrir o mapa agora. A latitude, a longitude e o raio continuam valendo.</div>'; });
  }
  if (typeof formLoja === 'function') {
    const orig = formLoja;
    formLoja = function () {
      const r = orig.apply(this, arguments);
      setTimeout(() => { try { const n = document.getElementById('lo-n'); mapaLoja((n && n.closest('.modal, [role="dialog"]')) || document); } catch (e) { self.__eng && __eng(e); } }, 140);
      return r;
    };
  }

  // ---------- 2) mapa da cerca e das batidas de hoje ----------
  function batidasHoje() {
    const l = [], h = iso(hoje());
    S.data.ponto.filter((r) => r.data === h).forEach((r) => Object.entries(r.ev || {}).forEach(([hr, e]) => { if (r.marc.includes(hr) && e && e.geo && isFinite(+e.geo.lat)) l.push({ r, hr, e }); }));
    return l;
  }
  function painelGeo(bi) {
    if (!bi || $('#cm-geo', bi)) return;
    const c = S.data.config, lojas = (c.lojas || []).filter((l) => isFinite(+l.lat) && +l.lat), semLoc = (c.lojas || []).length - lojas.length, bt = batidasHoje(), fora = bt.filter((b) => b.e.cerca && !b.e.cerca.dentro).length;
    const modo = (c.cerca || {}).modo || 'alertar', pode = typeof podeEditar === 'function' && podeEditar() && can('admin', 'rh');
    bi.insertAdjacentHTML('afterbegin', `<section class="panel" id="cm-geo"><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px"><h2 style="margin:0">Cerca no mapa</h2><span class="sp"></span>
<span class="pill ${modo === 'bloquear' ? 'ok' : 'warn'}">${modo === 'bloquear' ? 'Portal: só aceita batida dentro da loja' : 'Portal: aceita fora e manda para revisão'}</span>
${pode ? `<button class="btn ${modo === 'bloquear' ? 'sec' : ''} sm" id="cm-modo">${modo === 'bloquear' ? 'Aceitar fora com revisão' : 'Só aceitar dentro da loja'}</button>` : ''}</div>
<div class="cm-map alto" id="cm-g"><div class="cm-off">Carregando o mapa...</div></div>
<div class="cm-leg hint"><span><i style="background:${CORES.loja};opacity:.6"></i>Loja e raio permitido</span><span><i style="background:${CORES.ok}"></i>Batida de hoje dentro da cerca</span><span><i style="background:${CORES.fora}"></i>Batida de hoje fora da cerca (${fora})</span></div>
<p class="hint" style="margin:8px 0 0">${lojas.length} loja${lojas.length === 1 ? '' : 's'} no mapa${semLoc ? `, ${semLoc} sem localização (a cerca não vale para ela${semLoc > 1 ? 's' : ''}: abra Minha loja > Editar)` : ''}. O app de ponto do celular da loja sempre recusa a batida fora da cerca.</p></section>`);
    const mb = $('#cm-modo', bi);
    if (mb) mb.onclick = () => {
      const novo = modo === 'bloquear' ? 'alertar' : 'bloquear';
      const fz = () => { c.cerca = Object.assign({}, c.cerca || {}, { modo: novo }); save('config'); audit(`Cerca virtual do Portal: ${novo === 'bloquear' ? 'só aceita batida dentro da loja' : 'aceita fora e manda para revisão'}`); toast('Regra da cerca salva.'); vBio(bi.parentElement, 'geo'); };
      if (novo === 'bloquear') confirmar(`Só aceitar a batida pelo Portal dentro da cerca da loja?${semLoc ? ` ${semLoc} loja${semLoc > 1 ? 's estão' : ' está'} sem localização: quem trabalha nela${semLoc > 1 ? 's' : ''} continua batendo sem conferência.` : ''} Funcionário externo ou em viagem vai precisar pedir ajuste de ponto.`, fz, 'Só aceitar dentro');
      else fz();
    };
    const el = $('#cm-g', bi);
    if (!lojas.length && !bt.length) { el.innerHTML = '<div class="cm-off">Nenhuma loja com localização ainda. Cadastre em Minha loja > Editar, com o mapa.</div>'; return; }
    leaflet().then((L) => {
      el.innerHTML = '';
      const m = L.map(el, { scrollWheelZoom: false }); camada(L).addTo(m);
      const pts = [];
      lojas.forEach((l) => { const p = [+l.lat, +l.lng]; pts.push(p); L.circle(p, { radius: +l.raio || 150, color: CORES.loja, weight: 2, fillOpacity: 0.12 }).addTo(m).bindTooltip(`${esc(l.nome)} · ${+l.raio || 150} m`, { permanent: true, direction: 'bottom', offset: [0, 8] }); L.circleMarker(p, { radius: 5, color: CORES.loja, fillOpacity: 1 }).addTo(m); });
      bt.forEach((b) => { const p = [+b.e.geo.lat, +b.e.geo.lng], dentro = !b.e.cerca || b.e.cerca.dentro, nm = (colabById(b.r.colabId) || {}).nome || 'Funcionário'; pts.push(p); L.circleMarker(p, { radius: 7, color: '#fff', weight: 2, fillColor: dentro ? CORES.ok : CORES.fora, fillOpacity: 0.95 }).addTo(m).bindTooltip(`${esc(nm)} às ${esc(b.hr)}${b.e.cerca ? ` · ${b.e.cerca.dist} m de ${esc(b.e.cerca.loja)}` : ''}`); });
      if (pts.length === 1) m.setView(pts[0], 16); else m.fitBounds(pts, { padding: [30, 30], maxZoom: 17 });
      setTimeout(() => m.invalidateSize(), 120);
    }).catch(() => { el.innerHTML = '<div class="cm-off">Não foi possível abrir o mapa agora. A cerca continua valendo.</div>'; });
  }
  if (typeof vBio === 'function') {
    const orig = vBio;
    vBio = function (a, e) {
      const r = orig.apply(this, arguments);
      try { if ((e || S.bioAba) === 'geo') painelGeo($('#bi', a)); } catch (err) { self.__eng && __eng(err); }
      return r;
    };
  }
  window.nxCercaMapa = { leaflet, batidasHoje };
})();
