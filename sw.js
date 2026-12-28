// Red primero: una versión publicada se ve de inmediato; la caché solo sirve sin conexión.
// El origen github.io se comparte con otras PWA: tocar únicamente cachés con este prefijo.
const PREFIJO = 'trazador-planos-';
const CACHE = PREFIJO + 'v1';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Teselas y DEM (otros orígenes) pasan directo, sin caché.
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request)
    .then(r => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
      return r;
    })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
