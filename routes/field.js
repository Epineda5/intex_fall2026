// Support field data collection and submission workflows.
const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('../config/db');
const { parsePhotos, savePhoto } = require('../utils/field-upload');
const { requireRole } = require('../middleware/auth');

// Only authorized staff can access the field app.
router.use(requireRole('admin', 'editor'));

// Protect POST requests using CSRF tokens.
router.use((req, res, next) => {

    if (!req.session.csrfToken) {
        req.session.csrfToken =
            crypto.randomBytes(32).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;

    if (
        req.method === 'POST' &&
        req.body._csrf !== req.session.csrfToken
    ) {
        return res.status(403).send('Invalid form token.');
    }

    next();

});


// Load the field app dashboard.
router.get('/', async (req, res, next) => {

    try {

        const projects = await db('src.projects as p')
            .join('src.pillars as pl',
                'p.pillar_id', 'pl.pillar_id')
            .where('p.status', 'active')
            .select('p.*', 'pl.name as pillar_name')
            .orderBy('p.name');

        const metrics = await db('src.metric_types')
            .orderBy('name');

        const entries = await db('src.field_entries as e')
            .join(
                'src.projects as p',
                'e.project_id',
                'p.project_id'
            )
            .where('e.user_id', req.session.user.id)
            .select('e.*', 'p.name as project_name')
            .orderBy('e.observed_at', 'desc')
            .limit(20);

        res.render('field/index', {
            projects,
            metrics,
            entries,
            currentUser: req.session.user,
            success: req.query.success === '1'
        });

    } catch (err) {

        next(err);

    }

});


// Get a fresh session token before synchronization.
router.get('/sync-session', async (req, res, next) => {

    try {

        res.set('Cache-Control', 'no-store');



        const photoReady = await db.schema.withSchema('src').hasColumn(
            'photos', 'image_data'
        );

        const activityReady = await db.schema.withSchema('src').hasColumn(
            'field_entries', 'entry_type'
        );

        const consentReady = await db.schema.withSchema('src').hasColumn(
            'consents', 'guardian_authorized'
        );

        res.json({
            user: String(req.session.user.id),
            csrf: req.session.csrfToken,
            photo_upload_supported: photoReady && consentReady,
            multiple_photo_upload_supported: photoReady && consentReady,
            activity_fields_supported: activityReady,
            story_consent_supported: consentReady && activityReady
        });

    } catch (err) {
        next(err);
    }

});


// Receive entries from the phone's offline queue.
router.post('/submit', async (req, res, next) => {

    try {

        const {
            project_id,
            metric_type_id,
            value,
            notes,
            entry_id,
            observed_at,
            location_name,
            latitude,
            longitude
        } = req.body;

        const photos = parsePhotos(req.body.photos, req.body.photo);

        const { pillar, entry_type } = req.body;

        const allowedTypes = [
            'visit',
            'people_served',
            'business_metrics',
            'story'
        ];

        const pillarNames = {
            education: 'Education',
            basic_needs: 'Clean Water & Shelter',
            job_creation: 'Job Creation'
        };

        // Validate the selected activity fields.
        if (
            !Object.hasOwn(pillarNames, pillar) ||
            !allowedTypes.includes(entry_type)
        ) {
            return res.status(400).json({
                error: 'Invalid pillar or entry type.'
            });
        }
        const amount = Number(value);

        // Validate the recorded metric.
        if (
            !project_id ||
            !metric_type_id ||
            typeof value !== 'string' ||
            !value.trim() ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            amount >= 1e12
        ) {
            return res.status(400).json({
                error: 'Invalid submission.'
            });
        }

        const lat = Number(latitude);
        const lon = Number(longitude);
        const observed = new Date(observed_at);

        // Validate the unique entry ID.
        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        // Validate the GPS coordinates and visit date.
        if (
            !uuidPattern.test(entry_id || '') ||
            !String(location_name || '').trim() ||
            String(location_name).length > 120 ||
            !String(latitude ?? '').trim() ||
            !String(longitude ?? '').trim() ||
            !Number.isFinite(lat) ||
            Math.abs(lat) > 90 ||
            !Number.isFinite(lon) ||
            Math.abs(lon) > 180 ||
            !Number.isFinite(observed.getTime())
        ) {
            return res.status(400).json({
                error: 'Invalid location, date or entry ID.'
            });
        }

        // Save everything in one database transaction.
        await db.transaction(async trx => {

            // Prevent simultaneous retries from creating duplicates.
            await trx.raw(
                'SELECT pg_advisory_xact_lock(hashtext(?))',
                [entry_id]
            );

            const existing = await trx('src.field_entries')
                .where({ entry_id })
                .first();

            if (existing) {

                if (
                    String(existing.user_id) !==
                    String(req.session.user.id)
                ) {
                    throw Object.assign(
                        new Error('Entry owner mismatch.'),
                        { status: 409 }
                    );
                }

                // Retrieve the existing metric and location for comparison.
                const existingMetric = await trx('src.metric_values')
                    .where('entry_id', entry_id)
                    .first();

                const existingLocation = await trx('src.locations')
                    .where('location_id', existing.location_id)
                    .first();

                // Distinguish identical retries from conflicting submissions.
                const matches =
                    String(existing.project_id) === String(project_id) &&
                    existing.entry_type === entry_type &&
                    String(existing.notes || '').trim() ===
                    String(notes || '').trim() &&
                    new Date(existing.observed_at).getTime() ===
                    observed.getTime() &&
                    existingMetric &&
                    String(existingMetric.metric_type_id) ===
                    String(metric_type_id) &&
                    Number(existingMetric.value) === amount &&
                    existingLocation &&
                    existingLocation.name === location_name.trim() &&
                    Math.abs(Number(existingLocation.latitude) - lat) < 0.000001 &&
                    Math.abs(Number(existingLocation.longitude) - lon) < 0.000001;

                // Preserve both versions instead of overwriting the server.
                if (!matches) {
                    throw Object.assign(
                        new Error('Conflicting entry versions.'),
                        {
                            status: 409,
                            server_version: {
                                entry_id: existing.entry_id,
                                notes: existing.notes,
                                revision: existing.revision,
                                review_status: existing.review_status,
                                value: existingMetric?.value,
                                metric_type_id: existingMetric?.metric_type_id
                            }
                        }
                    );
                }

                // Identical retry: the entry has already been stored.
                return;

            }

            // Verify the selected project.
            const project = await trx('src.projects')
                .where('project_id', project_id)
                .where('status', 'active')
                .first();

            // Verify the selected metric.
            const metric = await trx('src.metric_types')
                .where('metric_type_id', metric_type_id)
                .first();

            if (!project || !metric) {

                const err =
                    new Error('Invalid project or metric.');

                err.status = 400;

                throw err;

            }

            // Verify that the project belongs to the selected pillar.
            const selectedPillar = await trx('src.pillars')
                .where('pillar_id', project.pillar_id)
                .first();

            if (
                !selectedPillar ||
                selectedPillar.name.trim().toLowerCase() !==
                pillarNames[pillar].toLowerCase()
            ) {
                throw Object.assign(
                    new Error('Project and pillar do not match.'),
                    { status: 400 }
                );
            }

            // Save the captured GPS location.
            const [location] = await trx('src.locations')
                .insert({
                    name: location_name.trim(),
                    latitude: lat,
                    longitude: lon
                })
                .returning('location_id');

            // Save the field entry for administrative review.
            await trx('src.field_entries').insert({

                entry_id: entry_id,
                project_id: project.project_id,
                entry_type: entry_type,
                user_id: req.session.user.id,
                location_id: location.location_id,
                observed_at: observed,
                notes: String(notes || '').trim(),
                review_status: 'pending',
                revision: 1,
                updated_at: new Date()

            });

            // Save the recorded impact metric.
            await trx('src.metric_values').insert({

                entry_id: entry_id,
                metric_type_id: metric.metric_type_id,
                value: amount

            });

            // Save the photo and consent in the same transaction.
            for (const [index, photo] of photos.entries()) {
                await savePhoto(trx, entry_id, photo, index);
            }

            // Record consent for submitted stories.
            if (entry_type === 'story') {

                const {
                    story_person,
                    story_permission,
                    story_child,
                    story_guardian,
                    story_guardian_permission,
                    story_consent_date
                } = req.body;

                const isMinor = story_child === 'true' ||
                    story_child === 'on';

                const authorized =
                    story_guardian_permission === 'true' ||
                    story_guardian_permission === 'on';

                const person = String(story_person || '').trim();
                const guardian = String(story_guardian || '').trim();
                const consentDate = new Date(story_consent_date);

                if (
                    !person ||
                    person.length > 120 ||
                    !['true', 'on'].includes(story_permission) ||
                    !Number.isFinite(consentDate.getTime()) ||
                    (isMinor && (!guardian ||
                        guardian.length > 120 || !authorized))
                ) {
                    throw Object.assign(
                        new Error('Valid story consent is required.'),
                        { status: 400 }
                    );
                }

                await trx('src.consents').insert({
                    entry_id,
                    subject_reference: person,
                    scope: 'story',
                    granted: true,
                    recorded_at: consentDate,
                    is_minor: isMinor,
                    guardian_reference: isMinor ? guardian : null,
                    guardian_authorized: isMinor && authorized
                });
            }

        });

        // Confirm that the database transaction succeeded.
        // Verify the stored entry before confirming synchronization.
        const savedEntry = await db('src.field_entries')
            .where({
                entry_id,
                user_id: req.session.user.id
            })
            .first();

        const savedPhotos = photos.length
            ? await db('src.photos')
                .where({ entry_id })
                .whereNotNull('image_data')
            : [];

        const savedStory = entry_type === 'story'
            ? await db('src.consents')
                .where({
                    entry_id,
                    scope: 'story',
                    granted: true
                })
                .whereNull('withdrawn_at')
                .first()
            : null;

        const activitySaved = Boolean(
            savedEntry &&
            savedEntry.entry_type === entry_type &&
            String(savedEntry.project_id) === String(project_id)
        );

        const unmatchedPhotos = [...savedPhotos];

        const photoSaved =
            photos.length === 0 ||
            (
                savedPhotos.length === photos.length &&
                photos.every(photo => {
                    const index = unmatchedPhotos.findIndex(saved =>
                        Buffer.isBuffer(saved.image_data) &&
                        saved.image_data.equals(photo.image)
                    );

                    if (index === -1) return false;

                    unmatchedPhotos.splice(index, 1);
                    return true;
                })
            );

        const storySaved =
            entry_type !== 'story' || Boolean(savedStory);

        // Preserve the offline submission if its photos differ
        // from the permanently stored server version.
        if (savedEntry && !photoSaved) {
            return res.status(409).json({
                saved: false,
                error: 'The submitted photos differ from the server record.',
                server_version: {
                    entry_id: savedEntry.entry_id,
                    notes: savedEntry.notes,
                    revision: savedEntry.revision,
                    review_status: savedEntry.review_status
                }
            });
        }

        res.json({
            saved: activitySaved && photoSaved && storySaved,
            entry_id,
            activity_fields_saved: activitySaved,
            photo_saved: photoSaved,
            story_consent_saved: storySaved
        });

    } catch (err) {

        // Return validation errors without exposing database details.
        if (err.status === 400) {
            return res.status(400).json({
                saved: false,
                error: err.message
            });
        }

        // Return authorized conflict details for staff review.
        if (err.status === 409) {
            return res.status(409).json({
                saved: false,
                error: 'Entry conflict detected.',
                server_version: err.server_version || null
            });
        }

        console.error('Field submission failed:', err.code || err.name);

        return res.status(500).json({
            saved: false,
            error: 'Server could not save this entry. Please try again.'
        });

    }

});


// Retrieve the details of a submitted field entry.
router.get('/entries/:id', async (req, res, next) => {

    try {

        const entry = await db('src.field_entries as e')
            .join('src.projects as p',
                'e.project_id', 'p.project_id')
            .join('src.pillars as pl',
                'p.pillar_id', 'pl.pillar_id')
            .join('src.locations as l',
                'e.location_id', 'l.location_id')
            .where('e.entry_id', req.params.id)
            .where('e.user_id', req.session.user.id)
            .select(
                'e.*',
                'p.name as project_name',
                'pl.name as pillar_name',
                'l.name as location_name',
                'l.latitude',
                'l.longitude'
            )
            .first();

        // Staff can only view their own submissions.
        if (!entry) {
            return res.status(404).send('Entry not found.');
        }

        const metrics = await db('src.metric_values as mv')
            .join('src.metric_types as mt',
                'mv.metric_type_id', 'mt.metric_type_id')
            .where('mv.entry_id', entry.entry_id)
            .select('mt.name', 'mt.unit', 'mv.value');

        const photos = await db('src.photos')
            .where('entry_id', entry.entry_id)
            .whereNotNull('image_data')
            .select('photo_id', 'image_data', 'captured_at');

        const consents = await db('src.consents')
            .where('entry_id', entry.entry_id);

        res.set('Cache-Control', 'no-store');

        res.render('field/details', {
            entry,
            metrics,
            photos,
            consents
        });

    } catch (err) {
        next(err);
    }

});

module.exports = router;