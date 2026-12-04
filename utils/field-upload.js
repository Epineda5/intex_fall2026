// Helper: invalid.
function invalid(message) {
    return Object.assign(new Error(message), { status: 400 });
}

// Validate the uploaded photo before saving.
function parsePhoto(raw) {
    if (!raw) return null;

    let photo;

    try {
        photo = JSON.parse(raw);
    } catch {
        throw invalid('Invalid photo data.');
    }

    if (!photo || typeof photo.image !== 'string') {
        throw invalid('Missing photo.');
    }

    const prefix = 'data:image/jpeg;base64,';

    if (!photo.image.startsWith(prefix)) {
        throw invalid('Only JPEG photos are supported.');
    }

    const image = Buffer.from(
        photo.image.slice(prefix.length), 'base64'
    );

    if (
        image.length < 4 ||
        image.length > 500000 ||
        image[0] !== 255 ||
        image[1] !== 216
    ) {
        throw invalid('Invalid photo or photo size.');
    }

    const consent = photo.consent || {};

    if (consent.no_people !== true) {
        if (
            consent.granted !== true ||
            !String(consent.names || '').trim()
        ) {
            throw invalid('Photo consent is required.');
        }

        if (
            consent.children_present === true &&
            (
                consent.guardian_consent !== true ||
                !String(consent.guardian_name || '').trim()
            )
        ) {
            throw invalid('Guardian consent is required.');
        }
    }

    return { image, consent };
}

// Save the photo and its consent records.
async function savePhoto(trx, entryId, photo, index = 0) {
    if (!photo) return;

    const [saved] = await trx('src.photos')
        .insert({
            entry_id: entryId,
            storage_key: `field/${entryId}-${index}.jpg`,
            image_data: photo.image,
            upload_status: 'uploaded',
            captured_at: new Date()
        })
        .returning('photo_id');

    const consent = photo.consent;

    if (consent.no_people === true) return;

    const names = String(consent.names)
        .split(/[,;\n]/)
        .map(name => name.trim())
        .filter(Boolean);

    for (const name of names) {

        if (name.length > 120) {
            throw invalid('Consent name is too long.');
        }

        const [record] = await trx('src.consents')
            .insert({
                entry_id: entryId,
                subject_reference: name,
                scope: 'photo',
                granted: true,
                recorded_at: new Date(),
                is_minor: consent.children_present === true,
                guardian_reference:
                    consent.guardian_name || null,
                guardian_authorized:
                    consent.guardian_consent === true
            })
            .returning('consent_id');

        await trx('src.photo_consents').insert({
            photo_id: saved.photo_id,
            consent_id: record.consent_id
        });
    }
}

// Support both old single-photo entries and new multiple-photo entries.
function parsePhotos(rawPhotos, rawPhoto) {

    if (!rawPhotos) {
        const photo = parsePhoto(rawPhoto);
        return photo ? [photo] : [];
    }

    let photos;

    try {
        photos = JSON.parse(rawPhotos);
    } catch {
        throw invalid('Invalid photos data.');
    }

    if (!Array.isArray(photos) || photos.length > 3) {
        throw invalid('A maximum of three photos is allowed.');
    }

    return photos.map(photo => {
        const parsed = parsePhoto(JSON.stringify(photo));

        if (!parsed) {
            throw invalid('Invalid photo.');
        }

        return parsed;
    });
}

module.exports = { parsePhoto, parsePhotos, savePhoto };
