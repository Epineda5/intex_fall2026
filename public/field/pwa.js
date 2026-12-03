
// Register the service worker for offline access.
window.addEventListener('load', async () => {

    if (!('serviceWorker' in navigator)) {
        return;
    }

    try {

        const registration =
            await navigator.serviceWorker.register(
                '/field/service-worker.js',
                { scope: '/field/' }
            );

        await navigator.serviceWorker.ready;

        console.log('Field app offline worker is ready.');

    } catch (error) {

        console.error('PWA registration failed:', error);

    }

});
