// Save a minimal offline form for this device.
async function prepareOfflineAccess() {

    const form = document.getElementById('field-entry-form');

    if (!form || !navigator.onLine) {
        return;
    }

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'secondary-button';
    button.textContent = 'Enable Offline Access';

    form.parentElement.insertBefore(button, form);

    button.addEventListener('click', async () => {

        const confirmed = confirm(
            'Enable offline recording on this trusted device? ' +
            'Do not enable this on a shared or public device.'
        );

        if (!confirmed) {
            return;
        }

        try {

            // Verify the service worker is controlling this page.
            if (!('serviceWorker' in navigator) ||
                !navigator.serviceWorker.controller) {

                throw new Error(
                    'Offline service is not ready. Open /field/ and refresh the page.'
                );
            }

            // Copy the form without staff history or profile details.
            const offlineForm = form.cloneNode(true);
            // Remove generated photo controls from the offline copy.
            offlineForm.querySelectorAll(
                '#completed-photos, #confirm-photo-consent'
            ).forEach(element => element.remove());

            offlineForm.querySelector('#photo-preview')
                .removeAttribute('src');

            ['photo-preview', 'photo-consent', 'remove-photo']
                .forEach(id => {
                    offlineForm.querySelector('#' + id).hidden = true;
                });

            offlineForm.querySelector('#field-photo').disabled = false;

            const cameraInput = offlineForm.querySelector('#camera-photo');

            if (cameraInput) {
                cameraInput.disabled = false;
            }
            offlineForm.querySelector('#photo-status').textContent = '';


            if (window.restoreOfflineProjects) {
                window.restoreOfflineProjects(offlineForm);
            }


            offlineForm.querySelectorAll(
                'input[name="_csrf"]'
            ).forEach(input => input.remove());

            // Remove any previously entered information.
            offlineForm.querySelectorAll(
                'input, textarea'
            ).forEach(input => {

                if (
                    input.type === 'checkbox' ||
                    input.type === 'radio'
                ) {
                    input.checked = false;
                    input.removeAttribute('checked');
                } else {
                    input.value = '';
                    input.removeAttribute('value');

                    if (input.tagName === 'TEXTAREA') {
                        input.textContent = '';
                    }
                }

            });

            offlineForm.querySelectorAll('select')
                .forEach(select => {

                    select.selectedIndex = 0;

                    select.querySelectorAll('option')
                        .forEach(option =>
                            option.removeAttribute('selected')
                        );

                });

            const cache = await caches.open(
                'srca-offline-access'
            );

            const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport"
      content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<title>SRCA Offline Field App</title>
<link rel="stylesheet" href="/field/field.css">
<script src="/field/offline-db.js" defer></script>
<script src="/field/sync.js" defer></script>
<script src="/field/field.js" defer></script>
<script src="/field/entry-types.js" defer></script>
<script src="/field/queue-details.js" defer></script>
<script src="/field/project-filter.js" defer></script>
</head>
<body>

<header class="field-header">
    <strong>SRCA Field App</strong>
</header>

<main class="field-container" id="home">

<section class="connection-banner offline"
         id="connection-banner">

    <strong id="connection-title">Offline mode</strong>

    <p id="connection-message">
        Record entries and synchronize later.
    </p>

</section>

<section class="field-card" id="new-entry">

    <h2>New Field Entry</h2>

    ${offlineForm.outerHTML}

    <p id="save-message" hidden></p>

</section>

<section class="field-card" id="sync-queue">

    <h2>Sync Queue</h2>

    <strong id="sync-count">0</strong>

    <p id="queue-status"></p>

    <div id="queue-list"></div>

    <button type="button"
            id="sync-now"
            class="primary-button">
        Sync Now
    </button>

</section>

<a href="/field/" class="secondary-button">
    Return to Online Dashboard
</a>

</main>
</body>
</html>`;

            await cache.put(
                '/field/offline-recording',
                new Response(page, {
                    headers: {
                        'Content-Type': 'text/html; charset=utf-8'
                    }
                })
            );

            button.textContent = 'Offline Access Enabled';

            alert('Offline recording is ready on this device.');

        } catch (error) {

            alert(
                'Unable to enable offline access: ' +
                error.message
            );

        }

    });

}

prepareOfflineAccess();