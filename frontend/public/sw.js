/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

const CACHE_VERSION = 'v1';
const CACHE_NAMES = {
  static: `${CACHE_VERSION}-static`,
  dynamic: `${CACHE_VERSION}-dynamic`,
  api: `${CACHE_VERSION}-api`,
};

const STATIC_ASSETS = [
  '/',
  '/index.html',
];

// Install: Cache static assets
self.addEventListener('install', (event: ExtendableEvent) => {
  console.log('[ServiceWorker] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAMES.static).then((cache) => {
      console.log('[ServiceWorker] Caching static assets');
      return cache.addAll(STATIC_ASSETS).catch(() => {
        // Some assets might not exist, that's ok
        console.log('[ServiceWorker] Some static assets failed to cache');
      });
    })
  );
  self.skipWaiting();
});

// Activate: Clean up old caches
self.addEventListener('activate', (event: ExtendableEvent) => {
  console.log('[ServiceWorker] Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!Object.values(CACHE_NAMES).includes(cacheName)) {
            console.log('[ServiceWorker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch: Network-first for API, Cache-first for static
self.addEventListener('fetch', (event: FetchEvent) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // API requests: Network-first with cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (!response.ok) return response;
          
          caches.open(CACHE_NAMES.api).then((c) => {
            c.put(request, response.clone());
          });
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cached) => {
            if (cached) {
              console.log('[ServiceWorker] Serving from cache:', url.pathname);
              return cached;
            }
            console.log('[ServiceWorker] Offline and no cache for:', url.pathname);
            return new Response(
              JSON.stringify({ error: 'Offline - no cached data available' }),
              { 
                status: 503, 
                headers: { 'Content-Type': 'application/json' },
              }
            );
          });
        })
    );
    return;
  }

  // Static assets: Cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        console.log('[ServiceWorker] Cache hit:', url.pathname);
        return cached;
      }

      return fetch(request)
        .then((response) => {
          if (!response.ok) return response;

          caches.open(CACHE_NAMES.static).then((c) => {
            c.put(request, response.clone());
          });
          return response;
        })
        .catch(() => {
          console.log('[ServiceWorker] Offline and no cache for:', url.pathname);
          return new Response('Offline', { status: 503 });
        });
    })
  );
});

export {};
