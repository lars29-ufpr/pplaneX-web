const CACHE_NAME = 'pplanex-v2.0.5';
const ASSETS = [
  './docs/models-guide/GUIA_MODELOS_zh.md',
  './docs/models-guide/GUIA_MODELOS_uk.md',
  './docs/models-guide/GUIA_MODELOS_ru.md',
  './docs/models-guide/GUIA_MODELOS_ja.md',
  './docs/models-guide/GUIA_MODELOS_it.md',
  './docs/models-guide/GUIA_MODELOS_fr.md',
  './docs/models-guide/GUIA_MODELOS_es.md',
  './docs/models-guide/GUIA_MODELOS_en.md',
  './docs/models-guide/GUIA_MODELOS_de.md',
  './docs/models-guide/GUIA_MODELOS_bg.md',
  './docs/models-guide/GUIA_MODELOS.md',
  './js/models-guide-i18n.js',
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png',
  './icons/apple-touch-icon.png',
  './css/style.css',
  './js/app.js',
  './js/i18n.js',
  './js/models-2d.js',
  './js/math-expr.js',
  './js/dp54-solver.js',
  './js/analysis-2d.js',
  './js/compute-pool.js',
  './js/pplane-worker.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
  );
});
