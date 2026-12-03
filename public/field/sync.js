
// Prevent multiple synchronization processes.
let syncing = false;


// Identify the currently signed-in staff member.
const owner = document
    .getElementById('field-entry-form')
    .dataset.user;


// Retrieve entries belonging to this staff member.
async function getMyQueue() {

    const entries = await queueList();

    return entries.filter(entry => entry.owner === owner);

}


// Display the pending entries.
async function updateQueue(message) {

    const entries = await getMyQueue();

    document.getElementById('sync-count')
        .textContent = entries.length;

    document.getElementById('queue-status')
        .textContent =
            message ||
            `${entries.length} entries waiting to sync.`;

    const container =
        document.getElementById('queue-list');

    container.replaceChildren();

    // Display each pending entry safely.
    for (const entry of entries) {

        const article = document.createElement('article');

        article.className = 'queue-item';

        const heading = document.createElement('div');

        heading.className = 'entry-heading';

        const title = document.createElement('strong');

        title.textContent =
            entry.project_name || 'Field Entry';

        const badge = document.createElement('span');

        badge.className = 'status-badge pending';

        badge.textContent = 'Pending sync';

        heading.append(title, badge);

        const location = document.createElement('div');

        location.className = 'muted';

        location.textContent =
            entry.location_name || 'Location not specified';

        const date = document.createElement('small');

        date.className = 'muted';

        date.textContent =
            new Date(entry.observed_at).toLocaleString();

        article.append(heading, location, date);

        if (entry.photo) {

            const photo = document.createElement('p');

            photo.className = 'form-hint';

            photo.textContent =
                'Photo and consent saved locally. Upload pending.';

            article.appendChild(photo);

        }

        container.appendChild(article);

    }

}


// Synchronize locally saved entries.
async function syncEntries() {

    if (syncing) {
        return;
    }

    if (!navigator.onLine) {

        await updateQueue(
            'You are offline. Entries remain saved on this device.'
        );

        return;

    }

    syncing = true;

    const button = document.getElementById('sync-now');

    button.disabled = true;

    try {

        const entries = await getMyQueue();

        if (!entries.length) {

            await updateQueue('All entries are synchronized.');

            return;

        }

        // Obtain a fresh authentication and CSRF token.
        const session = await fetch(
            '/field/sync-session',
            {
                cache: 'no-store',
                credentials: 'same-origin'
            }
        );

        if (!session.ok || session.redirected) {

            throw new Error(
                'Sign in again to synchronize your entries.'
            );

        }

        const auth = await session.json();

        // Prevent uploading entries under another account.
        if (String(auth.user) !== owner) {

            throw new Error(
                'Sign in as the original staff member.'
            );

        }

        await updateQueue('Synchronizing entries...');

        let uploaded = 0;
        let pendingPhotos = 0;
        let failed = 0;

        for (const entry of entries) {

            // Preserve photos until backend upload is implemented.
            if (entry.photo) {

                pendingPhotos++;

                continue;

            }

            const {
                owner: ignoredOwner,
                photo: ignoredPhoto,
                project_name: ignoredProjectName,
                ...data
            } = entry;

            try {

                const response = await fetch(
                    '/field/submit',
                    {

                        method: 'POST',

                        credentials: 'same-origin',

                        body: new URLSearchParams({

                            ...data,

                            _csrf: auth.csrf

                        })

                    }
                );

                if (
                    response.redirected ||
                    response.status === 401 ||
                    response.status === 403
                ) {

                    throw new Error('AUTH_REQUIRED');

                }

                if (!response.ok) {

                    failed++;

                    continue;

                }

                const result = await response.json();

                // Remove the local copy only after confirmation.
                if (
                    result.saved === true &&
                    result.entry_id === entry.entry_id
                ) {

                    await queueRemove(entry.entry_id);

                    uploaded++;

                } else {

                    failed++;

                }

            } catch (error) {

                if (error.message === 'AUTH_REQUIRED') {

                    throw new Error(
                        'Sign in again to finish synchronization.'
                    );

                }

                failed++;

            }

        }

        let message =
            `${uploaded} entries synchronized.`;

        if (pendingPhotos) {

            message +=
                ` ${pendingPhotos} photo entries awaiting upload support.`;

        }

        if (failed) {

            message +=
                ` ${failed} entries could not sync and remain saved locally.`;

        }

        if (!pendingPhotos && !failed) {

            message +=
                ' Refresh to see your updated submission history.';

        }

        await updateQueue(message);

    } catch (error) {

        await updateQueue(
            'Synchronization paused: ' + error.message
        );

    } finally {

        syncing = false;

        button.disabled = false;

    }

}
