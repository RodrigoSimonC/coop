/**
 * Service Worker Configuration para Next.js
 * Caché agresivo de assets estáticos para minimizar transferencia
 */

// Este archivo debe ser copiado a /public/sw.js después de build

const CACHE_VERSION = 'v1';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const DATA_CACHE = `data-${CACHE_VERSION}`;
const IMAGE_CACHE = `images-${CACHE_VERSION}`;

// Assets que SIEMPRE cachear (alta prioridad)
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  // Agregar rutas de tu app aquí
];

// Estrategias de caché
const CACHE_STRATEGIES = {
  // Cache First (para assets estáticos)
  cacheFirst: async (request) => {
    const cache = await caches.open(STATIC_CACHE);
    const cached = await cache.match(request);
    
    if (cached) {
      console.log('[SW] Cache HIT:', request.url);
      return cached;
    }

    console.log('[SW] Cache MISS, fetching:', request.url);
    const response = await fetch(request);
    
    if (response.ok) {
      cache.put(request, response.clone());
    }
    
    return response;
  },

  // Network First (para datos dinámicos)
  networkFirst: async (request, cacheName = DATA_CACHE) => {
    try {
      console.log('[SW] Network First, fetching:', request.url);
      const response = await fetch(request);
      
      if (response.ok) {
        const cache = await caches.open(cacheName);
        cache.put(request, response.clone());
      }
      
      return response;
    } catch (error) {
      console.log('[SW] Network failed, trying cache:', request.url);
      const cache = await caches.open(cacheName);
      const cached = await cache.match(request);
      
      if (cached) {
        return cached;
      }
      
      throw error;
    }
  },

  // Stale While Revalidate (para balance)
  staleWhileRevalidate: async (request, cacheName = DATA_CACHE) => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);

    const fetchPromise = fetch(request).then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    });

    return cached || fetchPromise;
  },
};

// Determinar estrategia según URL
function getStrategy(url) {
  // JS, CSS, Fonts, Images -> Cache First
  if (url.match(/\.(js|css|woff2?|ttf|eot|svg|png|jpg|jpeg|gif|webp|ico)$/)) {
    return 'cacheFirst';
  }

  // API calls -> Network First
  if (url.includes('/api/')) {
    return 'networkFirst';
  }

  // HTML pages -> Stale While Revalidate
  return 'staleWhileRevalidate';
}

// Install event
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log('[SW] Caching static assets');
      return cache.addAll(STATIC_ASSETS);
    })
  );

  // Activar inmediatamente
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Eliminar caches viejos
          if (
            cacheName !== STATIC_CACHE &&
            cacheName !== DATA_CACHE &&
            cacheName !== IMAGE_CACHE
          ) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );

  // Tomar control inmediatamente
  return self.clients.claim();
});

// Fetch event
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorar requests que no son HTTP/HTTPS
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Ignorar requests de Chrome extensions
  if (url.protocol === 'chrome-extension:') {
    return;
  }

  const strategy = getStrategy(url.href);

  if (strategy === 'cacheFirst') {
    event.respondWith(CACHE_STRATEGIES.cacheFirst(request));
  } else if (strategy === 'networkFirst') {
    event.respondWith(CACHE_STRATEGIES.networkFirst(request));
  } else {
    event.respondWith(CACHE_STRATEGIES.staleWhileRevalidate(request));
  }
});

// Background Sync (para offline writes)
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);

  if (event.tag === 'sync-data') {
    event.waitUntil(syncPendingData());
  }
});

// Sincronizar datos pendientes
async function syncPendingData() {
  // TODO: Implementar sincronización de datos offline
  console.log('[SW] Syncing pending data...');
}

// Push notifications (opcional)
self.addEventListener('push', (event) => {
  console.log('[SW] Push received');
  
  const data = event.data?.json() ?? {};
  
  const options = {
    body: data.body || 'Nueva notificación',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    data: data.url,
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'LearnHub', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.notification.data) {
    event.waitUntil(
      self.clients.openWindow(event.notification.data)
    );
  }
});

export {};
