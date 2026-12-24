// Pauli-Express Service Worker
const V = 'pe-v11';
const CORE = ["./", "index.html", "app.js", "scenes.js", "papers.js", "games.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "data/briefe.txt"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.pathname.endsWith('.mp4')) return;            // Filme direkt aus dem Netz (Range-Anfragen)
  if (u.origin === location.origin) {
    // eigene Dateien: erst Netz, damit Änderungen ankommen; offline aus dem Cache
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const cl = r.clone(); caches.open(V).then(c => c.put(e.request, cl)); } return r; });
    e.respondWith(new Promise(res => {
      let done = false; const fin = r => { if (!done && r) { done = true; res(r); } };
      const fromCache = () => caches.match(e.request).then(r => fin(r || (u.pathname.endsWith('/') ? caches.match('index.html') : null)));
      const t = setTimeout(fromCache, 2500);                 // schlechtes Netz: nach 2,5 s aus dem Cache
      net.then(r => { clearTimeout(t); fin(r); }).catch(() => { clearTimeout(t); fromCache().then(() => { if (!done) caches.match('index.html').then(r => fin(r || Response.error())); }); });
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const cl = r.clone(); caches.open(V).then(c => c.put(e.request, cl)); }
    return r;
  })));
});
