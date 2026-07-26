/*
 * Lumina service worker — offline-first app shell.
 *
 * The books themselves already live in IndexedDB, but without this the app
 * shell (HTML/JS/CSS) still needs the network, so opening Lumina on a subway
 * with no signal gave a blank page. Runtime caching keeps the whole reader
 * working offline after the first visit.
 *
 * Bump CACHE_VERSION to force old caches out on the next launch.
 */
const CACHE_VERSION = 'lumina-v1';
const SHELL_URL = '/index.html';

// Only the entry doc is precached; Vite's asset names are hashed at build time,
// so everything else is cached on first request instead.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll([SHELL_URL, '/'])).catch(() => {}),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Lets the page ask a waiting worker to take over immediately.
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function isCacheable(url) {
  // Never cache the Drive proxy or Supabase traffic — those must hit the network.
  if (url.pathname.startsWith('/api/')) return false;
  if (url.hostname.endsWith('supabase.co')) return false;
  return (
    url.origin === self.location.origin ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!isCacheable(url)) return;

  // Navigations: try the network so updates land, fall back to the cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(SHELL_URL, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(SHELL_URL).then((cached) => cached || caches.match('/'))),
    );
    return;
  }

  // Assets: serve from cache immediately, refresh in the background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && (response.ok || response.type === 'opaque')) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
