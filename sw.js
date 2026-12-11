const CACHE_NAME = 'pyq-monograph-v20261211e';
const CORE_ASSETS = [
  './',
  './index.html',
  './history-of-architecture.html',
  './building-construction.html',
  './theory-of-structures.html',
  './hvac-mobility-fire.html',
  './energy-systems-renewables.html',
  './estimating-costing.html',
  './styles.css',
  './annotate.js',
  './core.js',
  './est-story.js',
  './hoa-story.js',
  './tos-story.js',
  './hvac-story.js',
  './data/exam_intel.json',
  './favicon.svg',
  './manifest.webmanifest',
  './assets/img/paper-texture.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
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

  // Cache-first for images & diagrams
  if (url.pathname.includes('/assets/img/')) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first with cache fallback (ignoring query string ?v=...) for HTML/CSS/JS/JSON
  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
