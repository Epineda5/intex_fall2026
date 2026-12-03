// Connect the PWA manifest.
const manifest = document.createElement('link');

manifest.rel = 'manifest';
manifest.href = '/field/manifest.json';

document.head.appendChild(manifest);


// Set the mobile browser theme.
const theme = document.createElement('meta');

theme.name = 'theme-color';
theme.content = '#263c36';

document.head.appendChild(theme);


// Register the service worker.
window.addEventListener('load', async () => {

    if (!('serviceWorker' in navigator)) {
        return;
    }

    try {

        const registration =
            await navigator.serviceWorker.register(
                '/field/service-worker.js',
                {
                    scope: '/field/'
                }
            );

        await registration.update();

        console.log('Field app PWA registered.');

    } catch (error) {

        console.error(
            'PWA registration failed:',
            error.message
        );

    }

});