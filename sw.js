// ============================================================
// ALONE MANAGEMENT - Service Worker (Offline PWA) v5.1
// ============================================================

const CACHE_VERSION = 'v5.1';
const CACHE_NAME    = `alone-mgt-${CACHE_VERSION}`;
const CDN_CACHE     = `alone-mgt-cdn-${CACHE_VERSION}`;

const APP_SHELL = [
    './',
    './index.html',
    './icon-192.png',
    './icon-512.png',
    './manifest.json'
];

// Install: cache app shell
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
            .catch(err => console.warn('[SW] Install cache failed:', err))
    );
});

// Activate: clean up old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(k => k !== CACHE_NAME && k !== CDN_CACHE)
                    .map(k => caches.delete(k))
            )
        ).then(() => self.clients.claim())
    );
});

// Fetch strategy
self.addEventListener('fetch', event => {
    const url = event.request.url;

    // Skip non-GET requests
    if (event.request.method !== 'GET') return;

    // Skip cross-origin requests that aren't CDN
    const isSameOrigin = url.startsWith(self.location.origin);

    // Local app files → Cache First
    if (isSameOrigin) {
        event.respondWith(
            caches.match(event.request).then(cached => {
                if (cached) return cached;
                return fetch(event.request).then(res => {
                    if (!res || res.status !== 200 || res.type === 'opaque') return res;
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
                    return res;
                }).catch(() => {
                    // Return offline fallback for HTML requests
                    if (event.request.headers.get('accept')?.includes('text/html')) {
                        return caches.match('./index.html');
                    }
                });
            })
        );
        return;
    }

    // CDN assets → Stale-While-Revalidate
    const isCDN = url.includes('cdn.tailwindcss.com') ||
                  url.includes('cdn.jsdelivr.net') ||
                  url.includes('cdnjs.cloudflare.com') ||
                  url.includes('unpkg.com') ||
                  url.includes('fonts.googleapis.com') ||
                  url.includes('fonts.gstatic.com');

    if (isCDN) {
        event.respondWith(
            caches.open(CDN_CACHE).then(cache =>
                cache.match(event.request).then(cached => {
                    const fetchPromise = fetch(event.request).then(res => {
                        if (res && res.status === 200) cache.put(event.request, res.clone());
                        return res;
                    }).catch(() => null);
                    return cached || fetchPromise;
                })
            )
        );
        return;
    }

    // Everything else → Network with cache fallback
    event.respondWith(
        fetch(event.request).catch(() => caches.match(event.request))
    );
});
