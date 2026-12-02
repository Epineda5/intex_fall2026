const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('../config/db');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('admin', 'editor'));

router.use((req, res, next) => {
    if (!req.session.csrfToken) {
        req.session.csrfToken =
            crypto.randomBytes(32).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;

    if (req.method === 'POST' &&
        req.body._csrf !== req.session.csrfToken) {
        return res.status(403).send('Invalid form token.');
    }

    next();
});

router.get('/', async (req, res, next) => {
    try {
        const projects = await db('src.projects')
            .where('status', 'active')
            .orderBy('name');

        const metrics = await db('src.metric_types')
            .orderBy('name');

        const entries = await db('src.field_entries as e')
            .join('src.projects as p',
                'e.project_id', 'p.project_id')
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

router.post('/submit', async (req, res, next) => {
    try {
        const {
            project_id,
            metric_type_id,
            value,
            notes
        } = req.body;

        const amount = Number(value);

        if (!project_id || !metric_type_id ||
            typeof value !== 'string' ||
            !value.trim() ||
            !Number.isFinite(amount) ||
            amount < 0 || amount >= 1e12) {
            return res.status(400).send('Invalid submission.');
        }

        await db.transaction(async trx => {
            const project = await trx('src.projects')
                .where('project_id', project_id)
                .where('status', 'active')
                .first();

            const metric = await trx('src.metric_types')
                .where('metric_type_id', metric_type_id)
                .first();

            if (!project || !metric) {
                const err = new Error('Invalid project or metric.');
                err.status = 400;
                throw err;
            }

            const entryId = crypto.randomUUID();

            await trx('src.field_entries').insert({
                entry_id: entryId,
                project_id: project.project_id,
                user_id: req.session.user.id,
                location_id: project.location_id,
                observed_at: new Date(),
                notes: String(notes || '').trim(),
                review_status: 'pending',
                revision: 1,
                updated_at: new Date()
            });

            await trx('src.metric_values').insert({
                entry_id: entryId,
                metric_type_id: metric.metric_type_id,
                value: amount
            });
        });

        res.redirect('/field?success=1');

    } catch (err) {
        next(err);
    }
});

module.exports = router;