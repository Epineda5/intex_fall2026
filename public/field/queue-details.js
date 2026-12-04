// Correct a rejected project's classification.
async function correctQueuedProject(entryId) {

    if (syncing) {
        alert('Please wait for synchronization to finish.');
        return;
    }

    const entries = await getMyQueue();
    const entry = entries.find(item => item.entry_id === entryId);

    if (!entry || entry.conflict ||
        entry.sync_status !== 400 ||
        entry.sync_error !== 'Project and pillar do not match.') {
        return;
    }

    const dialog = document.createElement('dialog');
    dialog.style.cssText =
        'width:90%;max-width:450px;padding:24px;border-radius:16px;';

    const heading = document.createElement('h2');
    heading.textContent = 'Correct Submission';

    const instruction = document.createElement('p');
    instruction.textContent =
        'Correct the pillar and project. All other information will be preserved.';

    // Copy the available pillar and project options.
    const copy = document
        .getElementById('field-entry-form').cloneNode(true);

    window.restoreOfflineProjects(copy);

    const pillar = copy.querySelector('#pillar');
    const project = copy.querySelector('#project_id');

    const projects = Array.from(project.options)
        .filter(option => option.value);

    pillar.removeAttribute('id');
    project.removeAttribute('id');

    const names = {
        education: 'education',
        basic_needs: 'clean water & shelter',
        job_creation: 'job creation'
    };

    function refreshProjects() {

        project.replaceChildren(new Option('Select project', ''));

        projects.forEach(option => {
            if ((option.dataset.pillar || '').trim().toLowerCase()
                === names[pillar.value]) {
                project.appendChild(option.cloneNode(true));
            }
        });
    }

    pillar.value = entry.pillar;
    refreshProjects();
    project.value = entry.project_id;

    pillar.addEventListener('change', refreshProjects);

    const pillarLabel = document.createElement('label');
    pillarLabel.textContent = 'Pillar';
    pillarLabel.appendChild(pillar);

    const projectLabel = document.createElement('label');
    projectLabel.textContent = 'Project';
    projectLabel.appendChild(project);

    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'secondary-button';
    save.textContent = 'Save & Retry';

    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'secondary-button';
    cancel.textContent = 'Cancel';

    cancel.addEventListener('click', () => dialog.close());

    save.addEventListener('click', async () => {

        if (!pillar.value || !project.value) {
            alert('Please select a pillar and project.');
            return;
        }

        if (syncing) {
            alert('Please wait for synchronization to finish.');
            return;
        }

        // Prevent synchronization while updating local storage.
        syncing = true;
        save.disabled = true;

        let saved = false;

        try {

            const latest = (await getMyQueue()).find(
                item => item.entry_id === entryId
            );

            if (!latest || latest.conflict ||
                latest.sync_status !== 400 ||
                latest.sync_error !== 'Project and pillar do not match.') {
                alert('This entry is no longer available for correction.');
                return;
            }

            latest.pillar = pillar.value;
            latest.project_id = project.value;
            latest.project_name =
                project.options[project.selectedIndex].textContent.trim();

            delete latest.sync_error;
            delete latest.sync_status;

            await queueSave(latest);
            saved = true;

            dialog.close();

        } catch (error) {
            alert('Could not update the entry. Please try again.');
        } finally {
            syncing = false;
            save.disabled = false;
        }

        if (saved) {
            await updateQueue();
            await syncEntries();
        }
    });

    dialog.append(
        heading, instruction,
        pillarLabel, projectLabel, save, cancel
    );

    dialog.addEventListener('close', () => dialog.remove());

    document.body.appendChild(dialog);
    dialog.showModal();
}

// Helper: show queued entry.
async function showQueuedEntry(entryId) {

    const entries = await queueList();

    const entry = entries.find(item =>
        item.entry_id === entryId &&
        String(item.owner) === String(owner)
    );

    if (!entry) {
        alert('Entry not found.');
        return;
    }

    const dialog = document.createElement('dialog');

    dialog.style.cssText = `
        width: 90%;
        max-width: 500px;
        max-height: 85vh;
        overflow-y: auto;
        padding: 24px;
        border: 1px solid #d9d5c9;
        border-radius: 16px;
        background: #fffdf7;
        color: #263c36;
    `;

    const heading = document.createElement('h2');
    heading.textContent = 'Submission Details';
    dialog.appendChild(heading);

    function addDetail(label, value) {

        const row = document.createElement('p');
        const title = document.createElement('strong');

        title.textContent = label + ': ';

        row.appendChild(title);
        row.appendChild(document.createTextNode(
            String(value ?? 'Not recorded')
        ));

        dialog.appendChild(row);
    }

    // Display information saved on the device.
    addDetail('Status', 'Pending Sync');
    addDetail('Project', entry.project_name);
    addDetail('Pillar', entry.pillar?.replace(/_/g, ' '));
    addDetail('Entry Type', entry.entry_type?.replace(/_/g, ' '));
    addDetail('Recorded Value', entry.value);
    addDetail('Visit Date', new Date(entry.observed_at).toLocaleString());
    addDetail('Community', entry.location_name);
    addDetail('Latitude', entry.latitude);
    addDetail('Longitude', entry.longitude);
    addDetail('Field Notes', entry.notes);

    const photoHeading = document.createElement('h3');
    photoHeading.textContent = 'Submitted Photos';
    dialog.appendChild(photoHeading);

    // Display the locally saved photo.
    const photos = entry.photos ||
        (entry.photo ? [entry.photo] : []);

    if (photos.length === 0) {
        addDetail('Photo', 'No photo attached');
    }

    for (const photo of photos) {

        if (!photo.image?.startsWith('data:image/jpeg;base64,')) {
            continue;
        }

        const image = document.createElement('img');

        image.src = photo.image;
        image.alt = 'Recorded field activity';
        image.style.cssText = `
            width: 100%;
            height: auto;
            border-radius: 12px;
            margin: 12px 0;
        `;

        dialog.appendChild(image);

        const consent = photo.consent || {};

        addDetail('No People in Photo',
            consent.no_people ? 'Yes' : 'No');

        addDetail('Photo Consent',
            consent.granted ? 'Granted' :
                consent.no_people ? 'Not required' : 'Not recorded');

        addDetail('Names', consent.names);

        if (consent.children_present) {
            addDetail('Guardian', consent.guardian_name);
            addDetail('Guardian Consent',
                consent.guardian_consent ? 'Granted' : 'Not granted');
        }

    }

    if (entry.entry_type === 'story') {
        addDetail('Story Subject', entry.story_person);
        addDetail('Story Permission', entry.story_permission);
        addDetail('Story Guardian', entry.story_guardian);
        addDetail('Guardian Permission', entry.story_guardian_permission);
    }

    const close = document.createElement('button');

    close.textContent = 'Close';
    close.style.cssText = `
        width: 100%;
        padding: 14px;
        margin-top: 16px;
        background: #263c36;
        color: white;
        border: none;
        border-radius: 10px;
    `;

    close.addEventListener('click', () => dialog.close());

    if (!entry.conflict &&
        entry.sync_status === 400 &&
        entry.sync_error === 'Project and pillar do not match.') {

        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'secondary-button';
        edit.textContent = 'Correct Project & Retry';

        edit.addEventListener('click', () => {
            dialog.close();
            correctQueuedProject(entryId);
        });

        dialog.appendChild(edit);
    }

    dialog.appendChild(close);

    dialog.addEventListener('close', () => dialog.remove());

    document.body.appendChild(dialog);
    dialog.showModal();
}

// Add a details button to each queued entry.
async function addQueueDetailsButtons() {

    const list = document.getElementById('queue-list');

    if (!list) return;

    const cards = list.querySelectorAll('article');

    cards.forEach(card => {

        if (!card.dataset.entryId) return;

        if (card.querySelector('.queue-details-button')) return;

        const button = document.createElement('button');

        button.type = 'button';
        button.className =
            'submission-details-link queue-details-button';

        button.textContent = 'View Details';

        const entryId = card.dataset.entryId;

        button.addEventListener('click', () => {
            showQueuedEntry(entryId);
        });

        card.appendChild(button);
    });
}

const queueContainer = document.getElementById('queue-list');

if (queueContainer) {

    const queueObserver = new MutationObserver(() => {
        addQueueDetailsButtons().catch(console.error);
    });

    queueObserver.observe(queueContainer, {
        childList: true
    });

    addQueueDetailsButtons().catch(console.error);
}
