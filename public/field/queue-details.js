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
    photoHeading.textContent = 'Submitted Photo';
    dialog.appendChild(photoHeading);

    // Display the locally saved photo.
    if (entry.photo?.image?.startsWith('data:image/jpeg;base64,')) {

        const image = document.createElement('img');

        image.src = entry.photo.image;
        image.alt = 'Recorded field activity';
        image.style.cssText = `
            width: 100%;
            height: auto;
            border-radius: 12px;
            margin: 12px 0;
        `;

        dialog.appendChild(image);

        const consent = entry.photo.consent || {};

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

    } else {
        addDetail('Photo', 'No photo attached');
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
