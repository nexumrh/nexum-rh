/* NEXUM RH — service worker
   Páginas: abrem sempre a versão mais nova da internet; sem internet (ou se demorar), a última salva.
   As abas abertas também se atualizam sozinhas (o sistema confere a versão a cada 5 minutos).
   Sem internet (30/12): o Firebase vem do próprio site (vendor/firebase) e fica guardado junto com as páginas e os
   módulos que elas usam, para o RH, o Portal e o app de ponto abrirem sem conexão. Os dados do Firebase nunca passam
   por aqui: quem guarda os dados no aparelho é o próprio Firebase (cache do Firestore).
   Reconhecimento facial (jsdelivr): baixa uma vez e guarda. */
const VERSAO = 'nexum-v16';
const LIBS = 'nexum-v10-libs'; /* nome fixo: o reconhecimento facial e o Firebase baixados continuam guardados quando a versão muda */
const FB_LOCAL = ['./vendor/firebase/10.12.2/firebase-app-compat.js', './vendor/firebase/10.12.2/firebase-auth-compat.js', './vendor/firebase/10.12.2/firebase-firestore-compat.js'];
const PAGINAS = ['./index.html', './nexum_portal.html', './ponto.html'];
const BASE = ['./', ...PAGINAS, './manifest-rh.webmanifest', './manifest-portal.webmanifest', './manifest-ponto.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', ...FB_LOCAL];
/* Os módulos (modulos/*.js?v=...) das páginas usadas neste aparelho também são guardados na instalação, lidos das
   próprias páginas. Página usada = aberta agora ou com algum módulo já guardado pela versão anterior. Assim o celular
   do funcionário não baixa os módulos do RH, e o computador do RH não baixa os do Portal. */
async function guardarModulos(c) {
  let abertas = [];
  try { abertas = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).map(x => new URL(x.url).pathname.split('/').pop() || 'index.html'); } catch (er) { /* segue */ }
  const antigos = [];
  for (const k of await caches.keys()) if (k !== VERSAO && k !== LIBS) { try { antigos.push(...(await (await caches.open(k)).keys()).map(q => new URL(q.url).pathname)); } catch (er) { /* segue */ } }
  const lista = new Set();
  for (const p of PAGINAS) {
    try {
      const h = await c.match(p); if (!h) continue; const t = await h.text();
      const mods = [...t.matchAll(/(?:src|href)="((?:modulos|vendor)\/[^"]+)"/g)].map(m => m[1]);
      const usada = abertas.includes(p.slice(2)) || mods.some(m => antigos.some(a => a.endsWith('/' + m.split('?')[0])));
      if (usada) mods.forEach(m => lista.add('./' + m));
    } catch (er) { /* segue */ }
  }
  await Promise.all([...lista].map(u => c.match(u).then(h => h || c.add(u)).catch(() => { })));
}
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => Promise.all(BASE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { }))).then(() => guardarModulos(c))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* A página mudou? Confere pela etiqueta do servidor (ETag/data) e, sem ela, pelo conteúdo. */
async function mudou(velha, nova) {
  const ev = velha.headers.get('etag'), en = nova.headers.get('etag'); if (ev && en) return ev !== en;
  const mv = velha.headers.get('last-modified'), mn = nova.headers.get('last-modified'); if (mv && mn) return mv !== mn;
  return (await velha.clone().text()) !== (await nova.clone().text());
}
/* Guardado fixo (arquivo com versão no endereço): usa o salvo; se não tiver, baixa e guarda. Aceita resposta "opaca" (script de outro site sem CORS). */
function fixo(e, r, nome) {
  e.respondWith(caches.open(nome).then(async c => { const h = await c.match(r); if (h) return h; const n = await fetch(r); if (n.ok || n.type === 'opaque') c.put(r, n.clone()).catch(() => { }); return n; }));
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'cdn.jsdelivr.net' && /face-api|xlsx/.test(u.pathname)) return fixo(e, r, LIBS);
  /* Firebase pelo endereço antigo (gstatic), para páginas que ainda o usam: também fica guardado. Os dados nunca passam por aqui. */
  if (u.hostname === 'www.gstatic.com' && /^\/firebasejs\/[\d.]+\/firebase-[a-z-]+\.js$/.test(u.pathname)) return fixo(e, r, LIBS);
  /* Fontes do Google: sem internet usa a guardada (sem elas a tela usa a fonte do aparelho). */
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(LIBS).then(async c => { const h = await c.match(r); const n = fetch(r).then(x => { if (x.ok || x.type === 'opaque') c.put(r, x.clone()).catch(() => { }); return x; }).catch(() => h || Response.error()); return h || n; }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/vendor/')) return fixo(e, r, VERSAO);
  if (/\.(mp4|webm)$/.test(u.pathname)) return; /* videoaulas: o navegador busca em partes, não guarda no cache */
  if (r.mode === 'navigate' || r.destination === 'document') {
    /* Páginas (30/12, mais rápido): busca a versão da internet, mas espera no máximo 1,5 s quando já há uma cópia salva.
       Internet lenta ou sem internet: abre na hora a cópia salva, e a versão nova continua baixando por trás; se mudou,
       aparece "Nova versão disponível" para atualizar. Antes esperava até 5 s e baixava a página inteira a cada abertura. */
    let fim, usouSalvo = false; e.waitUntil(new Promise(ok => { fim = ok; }));
    const rede = fetch(r, { cache: 'no-store' }).then(n => {
      if (!n.ok) { fim(); return n; }
      const p1 = n.clone(), p2 = n.clone();
      (async () => {
        try {
          const c = await caches.open(VERSAO), h = await c.match(r, { ignoreSearch: true });
          if (h && usouSalvo && await mudou(h, p1)) { const cl = await self.clients.matchAll({ type: 'window' }); cl.forEach(x => x.postMessage('nexum-nova-versao')); }
          await c.put(r, p2);
        } catch (er) { /* segue */ }
        fim();
      })();
      return n;
    }, er => { fim(); throw er; });
    e.respondWith((async () => {
      const salvo = await caches.match(r, { ignoreSearch: true, cacheName: VERSAO });
      if (!salvo) { try { return await rede; } catch (er) { return (await caches.match('./')) || Response.error(); } }
      const n = await Promise.race([rede.catch(() => null), new Promise(ok => setTimeout(() => ok(null), 1500))]);
      if (n && n.ok) return n;
      usouSalvo = true; return salvo;
    })());
    return;
  }
  e.respondWith(caches.match(r).then(h => { const n = fetch(r).then(x => { if (x.ok) caches.open(VERSAO).then(c => c.put(r, x.clone())); return x; }).catch(() => h); return h || n; }));
});

/* Notificações no celular (Firebase Cloud Messaging): chegam com o app fechado; tocar abre o NEXUM no lugar certo */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = { data: { titulo: 'NEXUM', corpo: e.data ? e.data.text() : '' } }; }
  const x = d.data || {}, n = d.notification || {}, url = x.url || (d.fcmOptions && d.fcmOptions.link) || './nexum_portal.html', tag = x.tag || '';
  e.waitUntil(self.registration.showNotification(x.titulo || n.title || 'NEXUM', { body: x.corpo || n.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url }, ...(tag ? { tag, renotify: true } : {}) }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL((e.notification.data && e.notification.data.url) || './nexum_portal.html', self.registration.scope).href, portal = url.includes('nexum_portal');
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.includes('nexum_portal') === portal && x.url.startsWith(self.registration.scope));
    if (c) { c.focus(); return; } return clients.openWindow(url);
  }));
});
