// Support field data collection and submission workflows.

const form = document.getElementById('field-entry-form');
const date = document.getElementById('observed_at');

const submitButton = document.getElementById('submit-entry');

const photoInput = document.getElementById('field-photo');
const photoPreview = document.getElementById('photo-preview');
const photoConsent = document.getElementById('photo-consent');
const removePhoto = document.getElementById('remove-photo');
const photoStatus = document.getElementById('photo-status');

let currentStep = 1;
let compressedPhoto = null;
let processingPhoto = false;
let savingEntry = false;
let photoVersion = 0;
let photoCapturedAt = null;


// Set the default visit date.
function setDate() {

    const now = new Date();

    date.value = new Date(
        now - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

}

setDate();


// Update the connection status.
function updateConnectionStatus() {

    const banner =
        document.getElementById('connection-banner');

    const title =
        document.getElementById('connection-title');

    const message =
        document.getElementById('connection-message');

    banner.classList.toggle('offline', !navigator.onLine);

    if (navigator.onLine) {

        title.textContent = 'Network connected';

        message.textContent =
            'Entries are saved locally before synchronization.';

    } else {

        title.textContent = 'You are offline';

        message.textContent =
            'Save entries on this device and synchronize later.';

    }

}


// Display the selected form step.
function showStep(step, scroll = true) {

    currentStep = step;

    document.querySelectorAll('.entry-step')
        .forEach(section => {

            section.hidden =
                Number(section.dataset.step) !== step;

        });

    document.querySelectorAll('.entry-progress .step')
        .forEach((item, index) => {

            item.classList.toggle(
                'active',
                index + 1 === step
            );

            item.classList.toggle(
                'completed',
                index + 1 < step
            );

            if (index + 1 === step) {
                item.setAttribute('aria-current', 'step');
            } else {
                item.removeAttribute('aria-current');
            }

        });

    if (scroll) {

        document.getElementById('new-entry')
            .scrollIntoView({ behavior: 'smooth' });

    }

}


// Validate the fields in the current step.
function validateStep(step) {

    const section = document.querySelector(
        `.entry-step[data-step="${step}"]`
    );

    const fields = section.querySelectorAll(
        'input, select, textarea'
    );

    for (const field of fields) {

        if (!field.reportValidity()) {
            return false;
        }

    }

    return true;

}


// Next button.
document.querySelectorAll('[data-next]')
    .forEach(button => {

        button.addEventListener('click', () => {

            if (validateStep(currentStep)) {

                showStep(Math.min(currentStep + 1, 3));

            }

        });

    });


// Back button.
document.querySelectorAll('[data-back]')
    .forEach(button => {

        button.addEventListener('click', () => {

            showStep(Math.max(currentStep - 1, 1));

        });

    });


// Reveal invalid fields in hidden steps.
form.addEventListener('invalid', event => {

    const section = event.target.closest('.entry-step');

    if (section && section.hidden) {

        showStep(Number(section.dataset.step));

    }

}, true);


// Populate the GPS coordinate fields.
function setCoordinates(latitude, longitude) {

    document.getElementById('latitude').value = latitude;

    document.getElementById('longitude').value = longitude;

}


// Capture the device's GPS location.
document.getElementById('capture-gps')
    .addEventListener('click', () => {

        const status = document.getElementById('gps-status');

        if (!navigator.geolocation) {

            status.textContent =
                'GPS is unavailable on this device.';

            return;

        }

        status.textContent = 'Finding your location...';

        navigator.geolocation.getCurrentPosition(

            position => {

                setCoordinates(
                    position.coords.latitude,
                    position.coords.longitude
                );

                document.getElementById('demo-location')
                    .value = '';

                const locationName =
                    document.getElementById('location_name');

                if (locationName.value.startsWith('DEMO - ')) {

                    locationName.value = '';

                }

                status.textContent =
                    'GPS captured successfully. Accuracy: ' +
                    Math.round(position.coords.accuracy) +
                    ' meters.';

            },

            error => {

                status.textContent =
                    'Unable to capture GPS: ' + error.message;

            },

            {
                enableHighAccuracy: true,
                timeout: 20000,
                maximumAge: 0
            }

        );

    });


// Select sample Solomon Islands coordinates.
document.getElementById('demo-location')
    .addEventListener('change', event => {

        if (!event.target.value) {
            return;
        }

        const [name, latitude, longitude] =
            event.target.value.split(',');

        setCoordinates(latitude, longitude);

        document.getElementById('location_name')
            .value = 'DEMO - ' + name;

        document.getElementById('gps-status')
            .textContent =
            'Demonstration coordinates selected.';

    });


// Load a selected image for compression.
function loadImage(file) {

    return new Promise((resolve, reject) => {

        const image = new Image();

        const url = URL.createObjectURL(file);

        image.onload = () => {

            URL.revokeObjectURL(url);
            resolve(image);

        };

        image.onerror = () => {

            URL.revokeObjectURL(url);
            reject(new Error('Unsupported image format.'));

        };

        image.src = url;

    });

}


// Resize and compress the selected photo.
async function compressPhoto(file) {

    if (file.size > 20 * 1024 * 1024) {

        throw new Error('Please choose a photo under 20 MB.');

    }

    const image = await loadImage(file);

    const maxSize = 1200;

    const scale = Math.min(
        1,
        maxSize / Math.max(
            image.naturalWidth,
            image.naturalHeight
        )
    );

    const canvas = document.createElement('canvas');

    canvas.width = Math.max(
        1,
        Math.round(image.naturalWidth * scale)
    );

    canvas.height = Math.max(
        1,
        Math.round(image.naturalHeight * scale)
    );

    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Image processing unavailable.');
    }

    context.fillStyle = '#ffffff';

    context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
    );

    let quality = 0.7;

    let result = canvas.toDataURL(
        'image/jpeg',
        quality
    );

    // Reduce large photos further.
    while (result.length > 600000 && quality > 0.3) {

        quality -= 0.1;

        result = canvas.toDataURL(
            'image/jpeg',
            quality
        );

    }

    if (result.length > 600000) {

        throw new Error('Photo is too large after compression.');

    }

    return result;

}


// Reset consent information for a new photo.
function resetConsent() {

    document.getElementById('consent-names').value = '';

    document.getElementById('guardian-name').value = '';

    photoConsent.querySelectorAll('input[type="checkbox"]')
        .forEach(input => {

            input.checked = false;

        });

    document.getElementById('guardian-section')
        .hidden = true;

}


// Remove the selected photo.
function clearPhoto() {

    photoVersion++;

    compressedPhoto = null;
    photoCapturedAt = null;
    processingPhoto = false;

    photoInput.value = '';

    if (cameraInput) {
        cameraInput.value = '';
    }

    photoPreview.removeAttribute('src');
    photoPreview.hidden = true;

    photoConsent.hidden = true;
    removePhoto.hidden = true;

    photoStatus.textContent = '';

    resetConsent();

    submitButton.disabled = savingEntry;

}


// Process the selected photo.
const cameraInput = document.getElementById('camera-photo');

// Helper: process selected photo.
async function processSelectedPhoto(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const version = ++photoVersion;

    processingPhoto = true;
    compressedPhoto = null;
    renderCompletedPhotos();

    photoPreview.hidden = true;
    photoConsent.hidden = true;

    resetConsent();

    submitButton.disabled = true;

    photoStatus.textContent = 'Compressing photo...';

    try {

        const result = await compressPhoto(file);

        if (version !== photoVersion) {
            return;
        }

        compressedPhoto = result;

        photoCapturedAt = new Date().toISOString();

        photoPreview.src = compressedPhoto;
        photoPreview.hidden = false;

        photoConsent.hidden = false;
        removePhoto.hidden = false;

        const estimatedKB = Math.round(
            compressedPhoto.split(',')[1].length * 0.75 / 1024
        );

        photoStatus.textContent =
            'Photo ready (' + estimatedKB + ' KB approximately).';

    } catch (error) {

        if (version === photoVersion) {

            clearPhoto();

            photoStatus.textContent = error.message;

        }

    } finally {

        if (version === photoVersion) {

            processingPhoto = false;
            submitButton.disabled = savingEntry;
            renderCompletedPhotos();

        }

    }

}

photoInput.addEventListener('change', processSelectedPhoto);

if (cameraInput) {
    cameraInput.addEventListener('change', processSelectedPhoto);
}


removePhoto.addEventListener('click', () => {
    clearPhoto();
    renderCompletedPhotos();
});


// Show guardian consent when children are present.
document.getElementById('children-present')
    .addEventListener('change', event => {

        document.getElementById('guardian-section')
            .hidden = !event.target.checked;

        if (!event.target.checked) {

            document.getElementById('guardian-name')
                .value = '';

            document.getElementById('guardian-consent')
                .checked = false;

        }

    });


// Validate photo consent before saving.
function validatePhotoConsent() {

    if (processingPhoto) {

        alert('Please wait for the photo to finish processing.');

        return false;

    }

    if (!compressedPhoto) {
        return true;
    }

    const noPeople =
        document.getElementById('no-people').checked;

    const granted =
        document.getElementById('consent-granted').checked;

    const names =
        document.getElementById('consent-names').value.trim();

    const children =
        document.getElementById('children-present').checked;

    const guardian =
        document.getElementById('guardian-consent').checked;

    const guardianName =
        document.getElementById('guardian-name').value.trim();

    if (noPeople && (children || granted || names)) {

        alert('Please correct the conflicting consent selections.');

        return false;

    }

    if (!noPeople && (!granted || !names)) {

        alert('Record permission and names for everyone shown.');

        return false;

    }

    if (children && (!guardian || !guardianName)) {

        alert('Guardian consent is required for photos of children.');

        return false;

    }

    return true;

}


// Prepare photo and consent information for local storage.
function getPhotoData() {

    if (!compressedPhoto) {
        return null;
    }

    return {

        image: compressedPhoto,

        captured_at: photoCapturedAt,

        consent: {

            names: document
                .getElementById('consent-names')
                .value.trim(),

            no_people: document
                .getElementById('no-people')
                .checked,

            granted: document
                .getElementById('consent-granted')
                .checked,

            children_present: document
                .getElementById('children-present')
                .checked,

            guardian_name: document
                .getElementById('guardian-name')
                .value.trim(),

            guardian_consent: document
                .getElementById('guardian-consent')
                .checked,

            recorded_at: new Date().toISOString()

        }

    };

}


// Store completed photos with their individual consent.
const completedPhotos = [];

const photoList = document.createElement('div');
photoList.id = 'completed-photos';

const addAnotherPhoto = document.createElement('button');
addAnotherPhoto.type = 'button';
addAnotherPhoto.id = 'confirm-photo-consent';
addAnotherPhoto.className = 'secondary-button';
addAnotherPhoto.textContent = 'Confirm Photo & Consent';

photoConsent.appendChild(addAnotherPhoto);
photoConsent.after(photoList);

// Display saved photos and allow individual removal.
function renderCompletedPhotos() {

    photoList.replaceChildren();

    completedPhotos.forEach((photo, index) => {

        const card = document.createElement('div');
        card.className = 'saved-photo-card';

        const image = document.createElement('img');
        image.src = photo.image;
        image.className = 'photo-preview';
        image.alt = 'Project photo ' + (index + 1);

        const label = document.createElement('p');
        label.textContent =
            'Photo ' + (index + 1) + ' - Consent recorded';

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'secondary-button';
        remove.textContent = 'Remove Photo';

        remove.addEventListener('click', () => {
            completedPhotos.splice(index, 1);
            renderCompletedPhotos();
        });

        card.append(image, label, remove);
        photoList.appendChild(card);
    });

    photoInput.disabled =
        completedPhotos.length >= 3 ||
        processingPhoto ||
        Boolean(compressedPhoto);

    if (cameraInput) {
        cameraInput.disabled = photoInput.disabled;
    }

    addAnotherPhoto.hidden = !compressedPhoto || processingPhoto;

    const photoLabel = document.querySelector('label[for="field-photo"]');

    if (photoLabel) {
        photoLabel.textContent = completedPhotos.length === 0
            ? 'Upload Photo'
            : 'Upload Another Photo';
    }

    addAnotherPhoto.disabled = completedPhotos.length >= 3;

    addAnotherPhoto.textContent =
        completedPhotos.length + '/3 saved - Confirm Photo & Consent';
}

// Confirm the current photo before adding another.
addAnotherPhoto.addEventListener('click', () => {

    if (processingPhoto || savingEntry) return;

    if (completedPhotos.length >= 3) return;

    if (!compressedPhoto) {
        alert('Please choose a photo first.');
        return;
    }

    if (!validatePhotoConsent()) return;

    completedPhotos.push(getPhotoData());

    clearPhoto();

    renderCompletedPhotos();

    photoStatus.textContent =
        completedPhotos.length + ' of 3 photos saved.';
});

renderCompletedPhotos();

// Save the field entry locally.
form.addEventListener('submit', async event => {

    event.preventDefault();

    if (savingEntry || processingPhoto) {
        return;
    }

    if (currentStep !== 3) {

        if (validateStep(currentStep)) {

            showStep(Math.min(currentStep + 1, 3));

        }

        return;

    }

    if (!validatePhotoConsent()) {
        return;
    }

    savingEntry = true;

    submitButton.disabled = true;

    const saveMessage =
        document.getElementById('save-message');

    let locallySaved = false;

    try {

        const data = Object.fromEntries(
            new FormData(form)
        );

        // Do not store the CSRF token locally.
        delete data._csrf;

        data.observed_at =
            new Date(data.observed_at).toISOString();

        // Generate a unique entry ID.
        data.entry_id = crypto.randomUUID();

        // Associate the entry with the signed-in user.
        data.owner = owner;

        // Include photo and consent information.
        data.photos = [...completedPhotos];

        const currentPhoto = getPhotoData();

        if (currentPhoto) {
            data.photos.push(currentPhoto);
        }

        if (data.photos.length > 3) {
            throw new Error('Maximum three photos allowed.');
        }

        const projectSelect =
            document.getElementById('project_id');

        data.project_name =
            projectSelect.options[
                projectSelect.selectedIndex
            ].textContent.trim();

        // Save everything to IndexedDB first.
        await queueSave(data);

        locallySaved = true;

        form.reset();

        completedPhotos.length = 0;

        clearPhoto();

        renderCompletedPhotos();

        setDate();

        showStep(1, false);

        document.getElementById('gps-status')
            .textContent = '';

        saveMessage.textContent =
            'Entry saved successfully on this device.';

        saveMessage.hidden = false;

        await updateQueue();

        // Attempt synchronization if connected.
        await syncEntries();

    } catch (error) {

        if (locallySaved) {

            saveMessage.textContent =
                'Entry saved locally. Check the sync queue for upload status.';

            saveMessage.hidden = false;

        } else {

            alert('Unable to save entry: ' + error.message);

        }

    } finally {

        savingEntry = false;

        submitButton.disabled = processingPhoto;

    }

});


// Manual synchronization.
document.getElementById('sync-now')
    .addEventListener('click', syncEntries);


// Synchronize when internet returns.
window.addEventListener('online', () => {

    updateConnectionStatus();

    syncEntries();

});


// Update the offline status.
window.addEventListener('offline', () => {

    updateConnectionStatus();

});


// Highlight the selected navigation item.
const navigationItems =
    document.querySelectorAll('.nav-item');

navigationItems.forEach(item => {

    item.addEventListener('click', () => {

        navigationItems.forEach(link => {

            link.classList.remove('active');

        });

        item.classList.add('active');

    });

});


// Initialize the field app.
showStep(1, false);

updateConnectionStatus();

updateQueue()
    .then(syncEntries)
    .catch(error => {

        document.getElementById('queue-status')
            .textContent =
            'Local storage unavailable: ' + error.message;

        submitButton.disabled = true;

    });
