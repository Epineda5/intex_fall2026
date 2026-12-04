// Handle service worker lifecycle and offline resource requests.
const CACHE_NAME = 'srca-field-v14';

const STATIC_FILES = [
    '/field/field.css',
    '/field/field.js',
    '/field/offline-db.js',
    '/field/sync.js',
    '/field/project-filter.js',
    '/field/queue-details.js',
    '/field/pwa.js',
    '/field/offline-access.js',
    '/field/entry-types.js',
    '/field/manifest.json',
    '/field/offline.html',
    '/images/logo.png'
];


// Download application files.
self.addEventListener('install', event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_FILES))
            .then(() => self.skipWaiting())
    );

});


// Remove outdated application files.
self.addEventListener('activate', event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys.filter(key =>
                    key.startsWith('srca-field-') &&
                    key !== CACHE_NAME
                ).map(key => caches.delete(key))

            );

        }).then(() => self.clients.claim())

    );

});


// Support offline navigation and cached assets.
self.addEventListener('fetch', event => {

    const url = new URL(event.request.url);

    if (
        event.request.method !== 'GET' ||
        url.origin !== self.location.origin
    ) {
        return;
    }

    if (
        event.request.mode === 'navigate' &&
        (
            url.pathname.startsWith('/field/')
        )
    ) {

        event.respondWith(

            fetch(event.request).catch(async () => {

                const offlinePage = await caches.match(
                    '/field/offline-recording'
                );

                return offlinePage ||
                    await caches.match('/field/offline.html');

            })

        );

        return;

    }

    if (STATIC_FILES.includes(url.pathname)) {

        event.respondWith(

            caches.match(url.pathname).then(cached =>
                cached || fetch(event.request)
            )

        );

    }

});