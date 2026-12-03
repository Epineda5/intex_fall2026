const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('../config/db');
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

        const projects = await db('src.projects')
            .where('status', 'active')
            .orderBy('name');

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
router.get('/sync-session', (req, res) => {

    res.set('Cache-Control', 'no-store');

    res.json({
        user: String(req.session.user.id),
        csrf: req.session.csrfToken
    });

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

                // This entry was already saved.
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

        });

        // Confirm that the database transaction succeeded.
        res.json({
            saved: true,
            entry_id
        });

    } catch (err) {

        next(err);

    }

});

module.exports = router;