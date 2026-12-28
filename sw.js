const CACHE_NAME = 'babuino-3d-v10';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/styles.css?v=26',
  './assets/bundle.js?v=26'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function networkFirst(req, fallbackKeys) {
  return fetch(req, { cache: 'no-cache' })
    .then((res) => {
      if (res && res.ok && (res.type === 'basic' || res.type === 'default')) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() =>
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        if (fallbackKeys && fallbackKeys.length) {
          return fallbackKeys.reduce(
            (p, key) => p.then((hit) => hit || caches.match(key, { ignoreSearch: true })),
            Promise.resolve(null)
          );
        }
        return undefined;
      })
    );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-First for navigations, HTML, JS, CSS, and manifest so mobile browsers
  // NEVER stay stuck on a stale cached bundle, while retaining full offline fallback!
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, ['./index.html', './']));
    return;
  }

  const pathname = url.pathname.toLowerCase();
  const isCoreAsset =
    pathname.endsWith('.html') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.webmanifest') ||
    pathname.endsWith('/');

  if (isCoreAsset) {
    event.respondWith(networkFirst(req, null));
    return;
  }

  // Static icons / media: cache-first with network refresh fallback
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
