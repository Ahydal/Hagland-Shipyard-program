// Service worker: gjør at appen virker uten nett (f.eks. inne i skroget).
// Øk versjonen når filene endres, så hentes ny versjon ved neste oppstart.
const CACHE = 'tilsynsdagbok-v3.18.0';
const TANKS = 'tanks-page'; // tanks/index.html er stor: hentes én gang, oppdateres i bakgrunnen
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/db.js',
  './js/summary.js',
  './js/sync.js',
  './js/tanks.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(Promise.all([
    caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))),
    // Tank-siden lastes bare første gang, så den virker uten nett om bord (feiler stille uten nett)
    caches.open(TANKS).then(async (c) => (await c.match('./tanks/index.html')) || c.add('./tanks/index.html')).catch(() => {}),
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== TANKS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Stale-while-revalidate: svar raskt fra hurtigbuffer, oppdater i bakgrunnen når nett er tilgjengelig.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const tanks = new URL(req.url).pathname.includes('/tanks/');
  event.respondWith(
    caches.open(tanks ? TANKS : CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached || (req.mode === 'navigate' ? cache.match(tanks ? './tanks/index.html' : './index.html') : Response.error()));
      return cached || network;
    }),
  );
});
