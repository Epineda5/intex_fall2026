// Coordinate synchronization of queued field submissions.
let syncing = false;

const owner = document
    .getElementById('field-entry-form')
    .dataset.user;


// Retrieve this staff member's saved entries.
async function getMyQueue() {

    const entries = await queueList();

    return entries.filter(entry =>
        entry.owner === owner
    );

}


// Display the synchronization queue.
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

    for (const entry of entries) {

        const article = document.createElement('article');
        article.className = 'queue-item';
        article.dataset.entryId = entry.entry_id;

        const heading = document.createElement('div');
        heading.className = 'entry-heading';

        const title = document.createElement('strong');
        title.textContent =
            entry.project_name || 'Field Entry';

        const badge = document.createElement('span');
        badge.className = 'status-badge pending';

        badge.textContent = entry.conflict
            ? 'Conflict detected'
            : 'Pending sync';

        heading.append(title, badge);

        const location = document.createElement('p');
        location.className = 'muted';

        location.textContent =
            entry.location_name || 'Location not specified';

        const date = document.createElement('small');

        date.textContent =
            new Date(entry.observed_at).toLocaleString();

        article.append(heading, location, date);

        if (entry.sync_error) {

            const errorMessage = document.createElement('p');
            errorMessage.className = 'sync-error';
            errorMessage.textContent = entry.sync_error;

            article.appendChild(errorMessage);
        }

        if (entry.photo || entry.photos?.length) {

            const photo = document.createElement('p');
            photo.className = 'form-hint';

            photo.textContent =
                (entry.photos?.length || 1) + ' photo(s) and consent saved on this device.';

            article.appendChild(photo);

        }

        if (entry.entry_type === 'story') {

            const story = document.createElement('p');
            story.className = 'form-hint';

            story.textContent =
                'Story and consent saved on this device.';

            article.appendChild(story);

        }

        // Display both versions when a conflict occurs.
        if (entry.conflict) {

            const details = document.createElement('details');

            const summary = document.createElement('summary');

            summary.textContent = 'Review conflicting versions';

            const localTitle = document.createElement('h4');
            localTitle.textContent = 'Your version';

            const localVersion = document.createElement('p');

            localVersion.textContent =
                entry.notes || 'No notes recorded.';

            const serverTitle = document.createElement('h4');
            serverTitle.textContent = 'Server version';

            const serverVersion = document.createElement('p');

            serverVersion.textContent =
                entry.conflict.server_notes ||
                'Server details unavailable.';

            const instruction = document.createElement('p');

            instruction.className = 'form-hint';

            instruction.textContent =
                'Both versions are preserved. Contact an ' +
                'administrator before resolving this conflict.';

            details.append(
                summary,
                localTitle,
                localVersion,
                serverTitle,
                serverVersion,
                instruction
            );
            // Allow staff to explicitly keep the existing server record.
            const keepServer = document.createElement('button');

            keepServer.type = 'button';
            keepServer.className = 'button';
            keepServer.textContent = 'Keep server version';

            keepServer.addEventListener('click', async () => {

                if (syncing) return;

                // Do not discard local data unless the server version is available.
                if (!entry.conflict?.server_version) {
                    alert('Server version unavailable. Contact an administrator.');
                    return;
                }

                if (!confirm(
                    'Discard your unsynchronized version and keep the server record?'
                )) {
                    return;
                }

                await queueRemove(entry.entry_id);

                await updateQueue('Conflict resolved using the server version.');

            });

            details.appendChild(keepServer);

            article.appendChild(details);

        }

        container.appendChild(article);

    }

}


// Upload saved entries when connected.
async function syncEntries() {

    if (syncing) {
        return;
    }

    if (!navigator.onLine) {

        await updateQueue(
            'You are offline. Entries remain saved locally.'
        );

        return;

    }

    syncing = true;

    const button = document.getElementById('sync-now');

    button.disabled = true;

    try {

        const entries = await getMyQueue();

        if (!entries.length) {

            await updateQueue(
                'All entries are synchronized.'
            );

            return;

        }

        const session = await fetch(
            '/field/sync-session',
            {
                cache: 'no-store',
                credentials: 'same-origin'
            }
        );

        if (!session.ok || session.redirected) {

            throw new Error(
                'Sign in again to synchronize entries.'
            );

        }

        const auth = await session.json();

        // Protect entries belonging to another account.
        if (String(auth.user) !== owner) {

            throw new Error(
                'Sign in as the original staff member.'
            );

        }

        let uploaded = 0;
        let failed = 0;
        let waiting = 0;
        let conflicts = 0;

        await updateQueue('Synchronizing entries...');

        for (const entry of entries) {

            // Never overwrite unresolved conflicts.
            if (entry.conflict) {

                conflicts++;
                continue;

            }

            // Require server support for the new photo array format.
            if (
                entry.photos?.length &&
                auth.multiple_photo_upload_supported !== true
            ) {
                waiting++;
                continue;
            }

            // Wait for permanent photo storage support.
            if (
                (entry.photo || entry.photos?.length) &&
                auth.photo_upload_supported !== true
            ) {

                waiting++;
                continue;

            }

            // Wait for story consent storage support.
            if (
                entry.entry_type === 'story' &&
                auth.story_consent_supported !== true
            ) {

                waiting++;
                continue;

            }

            // Protect the new activity classification fields.
            if (
                (entry.pillar || entry.entry_type) &&
                auth.activity_fields_supported !== true
            ) {

                waiting++;
                continue;

            }

            const {
                owner: ignoredOwner,
                project_name: ignoredName,
                conflict: ignoredConflict,
                sync_error: ignoredSyncError,
                sync_status: ignoredSyncStatus,
                photo,
                photos,
                ...data
            } = entry;

            if (photos?.length) {

                data.photos = JSON.stringify(photos);

            } else if (photo) {

                data.photo = JSON.stringify(photo);

            }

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

                // Preserve conflicting records.
                if (response.status === 409) {

                    const result = await response.json();

                    entry.conflict = {

                        detected_at:
                            new Date().toISOString(),

                        server_notes:
                            result.server_version?.notes || '',

                        server_version:
                            result.server_version || null

                    };

                    await queueSave(entry);

                    conflicts++;

                    continue;

                }

                if (!response.ok) {

                    const result = await response.json()
                        .catch(() => ({}));

                    entry.sync_status = response.status;

                    entry.sync_error =
                        result.error ||
                        'Synchronization failed (HTTP ' +
                        response.status + ').';

                    await queueSave(entry);

                    failed++;
                    continue;

                }

                const result = await response.json();

                const entrySaved =
                    result.saved === true &&
                    result.entry_id === entry.entry_id;

                const photoSaved =
                    (!photo && !photos?.length) ||
                    result.photo_saved === true;

                const storySaved =
                    entry.entry_type !== 'story' ||
                    result.story_consent_saved === true;

                const activitySaved =
                    !(entry.pillar || entry.entry_type) ||
                    result.activity_fields_saved === true;

                // Delete only after confirmed permanent storage.
                if (
                    entrySaved &&
                    photoSaved &&
                    storySaved &&
                    activitySaved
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

                console.error(
                    'Synchronization failed:',
                    entry.entry_id,
                    error.message
                );

            }

        }

        let message =
            `${uploaded} entries synchronized.`;

        if (waiting) {

            message +=
                ` ${waiting} entries awaiting server support.`;

        }

        if (failed) {

            message +=
                ` ${failed} entries will need another sync attempt.`;

        }

        if (conflicts) {

            message +=
                ` ${conflicts} conflicts require review.`;

        }

        if (!waiting && !failed && !conflicts) {

            message +=
                ' Refresh to see updated submission history.';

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