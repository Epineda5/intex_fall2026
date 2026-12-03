// Connect the web app manifest.
const manifest = document.createElement('link');

manifest.rel = 'manifest';
manifest.href = '/field/manifest.json';

document.head.appendChild(manifest);


// Set the mobile browser theme color.
const themeColor = document.createElement('meta');

themeColor.name = 'theme-color';
themeColor.content = '#263c36';

document.head.appendChild(themeColor);


// Register the service worker.
if ('serviceWorker' in navigator) {

    window.addEventListener('load', async () => {

        try {

            await navigator.serviceWorker.register(
                '/field/service-worker.js',
                {
                    scope: '/field/'
                }
            );

            console.log('Field app service worker registered.');

        } catch (error) {

            console.error(
                'Service worker registration failed:',
                error
            );

        }

    });

}