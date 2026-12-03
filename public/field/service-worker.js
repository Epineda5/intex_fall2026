const CACHE_NAME = 'srca-field-v2';

// Cache the static application resources.
const STATIC_FILES = [
    '/field/field.css',
    '/field/field.js',
    '/field/offline-db.js',
    '/field/sync.js',
    '/field/pwa.js',
    '/field/manifest.json',
    '/images/logo.png'
];

// Install the service worker.
self.addEventListener('install', event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_FILES))
            .then(() => self.skipWaiting())
    );

});

// Remove outdated caches.
self.addEventListener('activate', event => {

    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key =>
                    key.startsWith('srca-field-') &&
                    key !== CACHE_NAME
                ).map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );

});

// Serve cached resources when offline.
self.addEventListener('fetch', event => {

    const request = event.request;
    const url = new URL(request.url);

    if (
        request.method !== 'GET' ||
        url.origin !== self.location.origin ||
        !STATIC_FILES.includes(url.pathname)
    ) {
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then(async cache => {

            const cached = await cache.match(request);

            if (cached) {
                return cached;
            }

            const response = await fetch(request);

            if (response.ok) {
                await cache.put(request, response.clone());
            }

            return response;

        })
    );

});