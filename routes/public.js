// Handle public website requests and submissions.
const express = require('express');
const db = require('../config/db');
const { getPublishedContent } = require('../utils/website-content');
const { getPublicStories } = require('../utils/public-stories');
const { sendEmail } = require('../utils/email');
const { rateLimit } = require('express-rate-limit');
const { getImpactStats } = require('../utils/impact-stats');
const { eligiblePhotos } = require('../utils/public-photos');

const router = express.Router();
// Creates a router for our public website.

const inquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many inquiry attempts. Please try again in 15 minutes.'
});

// Helper: calculate inquiry deadline.
function calculateInquiryDeadline() {
    const deadline = new Date();
    let businessDays = 0;

    while (businessDays < 5) {
        deadline.setUTCDate(deadline.getUTCDate() + 1);

        const day = deadline.getUTCDay();

        if (day !== 0 && day !== 6) {
            businessDays++;
        }
    }

    return deadline;
}

// Public website content management
function renderManagedPage(slug, template) {
    return async (req, res, next) => {
        try {
            const content = await getPublishedContent(slug);

            const impactPages = [
                'home',
                'impact-map',
                'donors',
                'education',
                'water-shelter',
                'job-creation'
            ];

            const impactStats = impactPages.includes(template)
                ? await getImpactStats()
                : null;

            res.render('public/' + template, {
                content,
                impactStats
            });
        } catch (err) {
            next(err);
        }
    };
}

// Handle GET requests for /.
router.get('/', renderManagedPage('home', 'home'));

// PUBLIC COMMUNITY STORIES

router.get('/stories', async (req, res, next) => {
    try {
        const stories = await getPublicStories();

        // Load eligible photograph references for each published story.
        for (const story of stories) {

            story.photos = await eligiblePhotos(db)
                .join(
                    'src.content_photos as cp',
                    'ph.photo_id', 'cp.photo_id'
                )
                .where('cp.version_id', story.version_id)
                .select('ph.photo_id');

        }

        res.set('Cache-Control', 'no-store');

        res.render('public/stories', {
            stories
        });

    } catch (err) {
        next(err);
    }
});

// Serve photographs only while their story and consent remain valid.
router.get('/stories/photos/:versionId/:photoId', async (req, res, next) => {

    try {

        res.set('Cache-Control', 'no-store');

        const { versionId, photoId } = req.params;

        // Validate the requested identifiers.
        if (
            !/^\d{1,18}$/.test(versionId) ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(photoId)
        ) {
            return res.sendStatus(404);
        }

        // Confirm the story is still publicly available.
        const stories = await getPublicStories();

        const story = stories.find(item =>
            String(item.version_id) === versionId
        );

        if (!story) {
            return res.sendStatus(404);
        }

        // Recheck photograph consent on every request.
        const photo = await eligiblePhotos(db)
            .join(
                'src.content_photos as cp',
                'ph.photo_id', 'cp.photo_id'
            )
            .where('cp.version_id', versionId)
            .where('ph.photo_id', photoId)
            .select('ph.image_data')
            .first();

        if (!photo) {
            return res.sendStatus(404);
        }

        res.set('X-Content-Type-Options', 'nosniff');
        res.type('jpeg');
        res.send(photo.image_data);

    } catch (err) {
        next(err);
    }

});

// Handle GET requests for /about.
router.get('/about',
    renderManagedPage('about', 'about'));

// Handle GET requests for /our-work.
router.get('/our-work',
    renderManagedPage('our-work', 'ourwork'));

// Handle GET requests for /education.
router.get('/education',
    renderManagedPage('education', 'education'));

// Handle GET requests for /water-shelter.
router.get('/water-shelter',
    renderManagedPage('water-shelter', 'water-shelter'));

// Handle GET requests for /job-creation.
router.get('/job-creation',
    renderManagedPage('job-creation', 'job-creation'));

// Handle GET requests for /impact-map.
router.get('/impact-map',
    renderManagedPage('impact-map', 'impact-map'));

// PUBLIC IMPACT MAP AND COMMUNITY PROJECTS
router.get('/api/impact-projects', async (req, res) => {
    try {
        const projects = await db('src.projects as p')
            .join('src.pillars as pi',
                'p.pillar_id', 'pi.pillar_id')
            .leftJoin('src.locations as l',
                'p.location_id', 'l.location_id')
            .select(
                'p.project_id',
                'p.name as title',
                'pi.code as program',
                'p.description',
                'l.name as location',
                'l.latitude',
                'l.longitude'
            )

            // Require an approved field entry.
            .whereExists(function() {
                this.select(db.raw('1'))
                    .from('src.field_entries as fe')
                    .whereColumn(
                        'fe.project_id',
                        'p.project_id'
                    )
                    .where('fe.review_status', 'approved');
            })

            // Require a published story with valid consent.
            .whereExists(function() {
                this.select(db.raw('1'))
                    .from('src.content_pages as cp')
                    .joinRaw(`
                        JOIN LATERAL (
                            SELECT cv.*
                            FROM src.content_versions cv
                            WHERE cv.page_id = cp.page_id
                            ORDER BY cv.version_no DESC,
                                     cv.version_id DESC
                            LIMIT 1
                        ) v ON TRUE
                    `)
                    .whereColumn(
                        'cp.project_id',
                        'p.project_id'
                    )
                    .where('cp.status', 'published')
                    .where('cp.slug', 'like', 'story-%')
                    .whereNotNull('v.published_at')

                    // Require at least one consent record.
                    .whereExists(function() {
                        this.select(db.raw('1'))
                            .from('src.content_consents as cc')
                            .whereColumn(
                                'cc.version_id',
                                'v.version_id'
                            );
                    })

                    // Exclude stories with invalid consent.
                    .whereNotExists(function() {
                        this.select(db.raw('1'))
                            .from('src.content_consents as cc')
                            .leftJoin('src.consents as c',
                                'cc.consent_id', 'c.consent_id')
                            .leftJoin('src.field_entries as fe',
                                'c.entry_id', 'fe.entry_id')
                            .whereColumn(
                                'cc.version_id',
                                'v.version_id'
                            )
                            .whereRaw(`
                                (
                                    c.consent_id IS NULL
                                    OR c.granted IS DISTINCT FROM TRUE
                                    OR c.withdrawn_at IS NOT NULL
                                    OR c.scope IS NULL
                                    OR c.scope NOT IN (
                                        'story', 'story and photo'
                                    )
                                    OR c.is_minor IS NULL
                                    OR (
                                        c.is_minor = TRUE
                                        AND (
                                            c.guardian_authorized
                                                IS DISTINCT FROM TRUE
                                            OR NULLIF(
                                                TRIM(c.guardian_reference),
                                                ''
                                            ) IS NULL
                                        )
                                    )
                                    OR fe.entry_id IS NULL
                                    OR fe.review_status
                                        IS DISTINCT FROM 'approved'
                                    OR fe.project_id
                                        IS DISTINCT FROM cp.project_id
                                )
                            `);
                    });
            })
            .orderBy('p.name');

        res.set('Cache-Control', 'no-store');
        res.json(projects);

    } catch (error) {
        console.error('Error loading impact projects:', error);

        res.status(500).json({
            error: 'Unable to load project information.'
        });
    }
});

// Handle GET requests for /businesses.
router.get('/businesses',
    renderManagedPage('businesses', 'businesses'));

// Handle GET requests for /accountability.
router.get('/accountability',
    renderManagedPage('accountability', 'accountability'));

// Handle GET requests for /get-involved.
router.get('/get-involved',
    renderManagedPage('get-involved', 'get-involved'));

// Handle GET requests for /donors.
router.get('/donors',
    renderManagedPage('donors', 'donors'));

// Handle GET requests for /universities.
router.get('/universities',
    renderManagedPage('universities', 'universities'));

// Handle GET requests for /business-partners.
router.get('/business-partners',
    renderManagedPage('business-partners', 'business-partners'));

// Display open university projects from the database.
router.get('/university-projects', async (req, res) => {

    try {

        const projects = await db('src.university_projects as up')
            .leftJoin(
                'src.projects as p',
                'up.project_id', 'p.project_id'
            )
            .leftJoin(
                'src.pillars as pl',
                'p.pillar_id', 'pl.pillar_id'
            )
            .whereRaw('LOWER(up.status) = ?', ['open'])
            .where(function() {
                this.whereNull('up.deadline')
                    .orWhere(
                        'up.deadline',
                        '>=',
                        db.raw('CURRENT_DATE')
                    );
            })
            .select(
                'up.university_project_id as id',
                'up.title',
                'up.description',
                'up.deadline',
                'pl.name as category'
            )
            .orderBy('up.deadline', 'asc');

        // Send available opportunities to the existing project board.
        res.render('public/university-projects', {
            projects,
            loadError: false
        });

    } catch (error) {

        // Display a friendly error without exposing database details.
        console.error('University project board failed:', error.code);

        res.status(503).render('public/university-projects', {
            projects: [],
            loadError: true
        });

    }

});

router.all('/contact', async (req, res, next) => {
    try {
        res.locals.content = await getPublishedContent('contact');
        next();
    } catch (err) {
        next(err);
    }
});

// Handle GET requests for /contact.
router.get('/contact', (req, res) => {

    const interest = typeof req.query.interest === 'string'
        ? req.query.interest.slice(0, 200) : '';
    // Reads the visitor's area of interest from the URL.

    let partner = typeof req.query.partner === 'string'
        ? req.query.partner : '';
    // Reads the partnership type from the URL.

    const projectId = typeof req.query.projectId === 'string'
        ? req.query.projectId.slice(0, 100) : '';
    // Preserves the selected university project ID.

    const allowedPartners = [
        'general',
        'donor',
        'university',
        'business',
        'volunteer',
        'other'
    ];
    // Defines the supported partnership types.

    if (!allowedPartners.includes(partner)) {

        partner = allowedPartners.includes(interest)
            ? interest : 'general';

    }
    // Determines the partnership type if one was not provided.

    res.render('public/contact', {

        formData: {
            interest: interest.replace(/-/g, ' '),
            partner: partner,
            projectId: projectId
        },

        error: null,

        success: false

    });
    // Sends the prefilled information to the contact page.

});

// Handle POST requests for /contact.
router.post('/contact', inquiryLimiter, async (req, res) => {

    if (req.body.website_url) {
        return res.status(400).send('Invalid inquiry submission.');
    }

    const data = req.body || {};

    // Normalize individual form fields.
    const clean = value =>
        typeof value === 'string' ? value.trim() : '';

    // Normalize checkbox selections into arrays.
    const selections = value =>
        [...new Set([].concat(value || []).map(clean))]
            .filter(Boolean);

    const firstName = clean(data.firstName);
    const lastName = clean(data.lastName);
    const email = clean(data.email).toLowerCase();
    const partner = clean(data.partner);
    const message = clean(data.message);

    const selectedPillars = selections(data.pillars);
    const selectedSupport = selections(data.supportTypes);

    const allowedPartners = [
        'general',
        'donor',
        'university',
        'business',
        'volunteer',
        'other'
    ];

    const allowedPillars = [
        'education',
        'water-shelter',
        'job-creation'
    ];

    const allowedSupport = [
        'financial',
        'expertise',
        'resources',
        'research'
    ];

    const allowedGivingRanges = [
        'Under $100',
        '$100–$499',
        '$500–$999',
        '$1,000+',
        'Prefer to discuss'
    ];

    const givingRange = clean(data.givingRange);

    // Redisplay the form when validation fails.
    const invalid = error => {
        return res.status(400).render('public/contact', {
            formData: data,
            error: error,
            success: false
        });
    };

    // Validate required information.
    if (!firstName || !lastName || !email || !message) {
        return invalid('Please complete all required fields.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return invalid('Please enter a valid email address.');
    }

    if (!allowedPartners.includes(partner)) {
        return invalid('Please select a valid inquiry type.');
    }

    if (data.consent !== 'yes') {
        return invalid('Please accept the privacy policy.');
    }

    if (selectedPillars.some(
        code => !allowedPillars.includes(code)
    )) {
        return invalid('Invalid pillar selection.');
    }

    if (selectedSupport.some(
        code => !allowedSupport.includes(code)
    )) {
        return invalid('Invalid support type selection.');
    }

    if (givingRange &&
        !allowedGivingRanges.includes(givingRange)) {
        return invalid('Invalid giving range.');
    }

    // Validate database column lengths.
    const limitedFields = [
        [firstName, 80],
        [lastName, 80],
        [email, 254],
        [clean(data.phone), 40],
        [clean(data.organization), 150],
        [clean(data.country), 100],
        [clean(data.state), 100],
        [clean(data.role), 150],
        [clean(data.interest), 150],
        [clean(data.sourcePage), 255],
        [clean(data.university), 150],
        [clean(data.academicProgram), 150],
        [message, 10000]
    ];

    if (limitedFields.some(
        ([value, max]) => value.length > max
    )) {
        return invalid('One or more fields are too long.');
    }

    const projectId = clean(data.projectId);

    // Require university information for project applications.
    if (projectId) {

        if (partner !== 'university') {
            return invalid('Please select the university inquiry type.');
        }

        if (!clean(data.university)) {
            return invalid('Please enter your university name.');
        }

    }

    if (projectId && !/^-?\d{1,19}$/.test(projectId)) {
        return invalid('Invalid university project.');
    }

    try {

        const savedInquiryId = await db.transaction(async trx => {

            // 1. Find or create the contact.
            // The unique email index prevents duplicates.

            const insertedContacts = await trx
                .withSchema('src')
                .table('contacts')
                .insert({
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    phone: clean(data.phone) || null,
                    organization: clean(data.organization) || null,
                    contact_type: partner,
                    country: clean(data.country) || null,
                    state_province: clean(data.state) || null,
                    organization_role: clean(data.role) || null
                })
                .onConflict(
                    trx.raw('(LOWER(TRIM(email)))')
                )
                .ignore()
                .returning('contact_id');

            let contact = insertedContacts[0];

            // Reuse the existing contact if the email exists.

            if (!contact) {
                contact = await trx
                    .withSchema('src')
                    .table('contacts')
                    .select('contact_id')
                    .whereRaw(
                        'LOWER(TRIM(email)) = ?',
                        [email]
                    )
                    .first();
            }

            if (!contact) {
                throw new Error('Contact could not be resolved.');
            }

            // 2. Validate the selected university project.

            if (projectId) {

                const project = await trx
                    .withSchema('src')
                    .table('university_projects')
                    .where('university_project_id', projectId)
                    .whereRaw('LOWER(status) = ?', ['open'])
                    .where(function() {
                        this.whereNull('deadline')
                            .orWhere('deadline', '>=', trx.raw('CURRENT_DATE'));
                    })
                    .forUpdate()
                    .first();

                if (!project) {
                    const error = new Error('Invalid university project.');
                    error.validation = true;
                    throw error;
                }
            }

            // 3. Create the inquiry.

            const [inquiry] = await trx
                .withSchema('src')
                .table('inquiries')
                .insert({
                    contact_id: contact.contact_id,
                    subject: `${partner} inquiry`,
                    message: message,
                    category: partner,
                    status: 'new',
                    received_at: trx.fn.now(),
                    due_at: calculateInquiryDeadline(),

                    interest: clean(data.interest) || null,
                    source_page: clean(data.sourcePage) || null,

                    represents_organization:
                        data.representOrganization === 'yes',

                    university:
                        clean(data.university) || null,

                    academic_program:
                        clean(data.academicProgram) || null,

                    giving_range: givingRange || null,

                    privacy_accepted: true,

                    newsletter_opt_in:
                        data.newsletter === 'yes',

                    university_project_id:
                        projectId || null
                })
                .returning('inquiry_id');

            // 4. Save selected pillars.

            if (selectedPillars.length > 0) {

                const pillars = await trx
                    .withSchema('src')
                    .table('pillars')
                    .select('pillar_id')
                    .whereIn('code', selectedPillars);

                if (pillars.length !== selectedPillars.length) {
                    throw new Error('Pillar configuration mismatch.');
                }

                await trx
                    .withSchema('src')
                    .table('inquiry_pillars')
                    .insert(pillars.map(pillar => ({
                        inquiry_id: inquiry.inquiry_id,
                        pillar_id: pillar.pillar_id
                    })));
            }

            // 5. Save selected support types.

            if (selectedSupport.length > 0) {

                const supportTypes = await trx
                    .withSchema('src')
                    .table('support_types')
                    .select('support_type_id')
                    .whereIn('code', selectedSupport);

                if (supportTypes.length !== selectedSupport.length) {
                    throw new Error('Support configuration mismatch.');
                }

                await trx
                    .withSchema('src')
                    .table('inquiry_support_types')
                    .insert(supportTypes.map(support => ({
                        inquiry_id: inquiry.inquiry_id,
                        support_type_id: support.support_type_id
                    })));
            }

            // Create a university application alongside the CRM inquiry.
            if (projectId && partner === 'university') {

                const teamName =
                    clean(data.organization) ||
                    `${firstName} ${lastName}`;

                // Prevent duplicate applications from the same contact.
                const existingApplication = await trx('src.applications')
                    .where({
                        university_project_id: projectId,
                        contact_id: contact.contact_id
                    })
                    .first();

                if (!existingApplication) {

                    await trx('src.applications').insert({
                        university_project_id: projectId,
                        contact_id: contact.contact_id,
                        team_name: teamName.slice(0, 150),
                        university: clean(data.university),
                        proposal: message,
                        status: 'Submitted',
                        submitted_at: trx.fn.now()
                    });

                }

            }

            return inquiry.inquiry_id;
        });

        // The transaction has successfully committed.

        const confirmationBody =
            'Thank you for contacting Solomon Rise & Care Association.\n\n' +
            'We have received your inquiry. A member of our team ' +
            'will review your message and respond as soon as possible.\n\n' +
            'Thank you for your interest in supporting our communities.\n\n' +
            'Solomon Rise & Care Association';

        const notificationBody =
            'A new inquiry has been submitted through the SRCA website.\n\n' +
            `Inquiry reference: ${savedInquiryId}\n\n` +
            'Please sign in to the staff portal to review it.';

        const emailJobs = [
            {
                to: email,
                subject: 'Thank you for contacting SRCA',
                text: confirmationBody
            }
        ];

        if (process.env.STAFF_NOTIFICATION_EMAIL) {
            emailJobs.push({
                to: process.env.STAFF_NOTIFICATION_EMAIL,
                subject: 'New SRCA Website Inquiry',
                text: notificationBody
            });
        }

        const emailResults = await Promise.allSettled(
            emailJobs.map(job => sendEmail(job))
        );

        for (const result of emailResults) {
            if (result.status === 'rejected') {
                console.error('Inquiry email could not be sent.');
            }
        }

        return res.render('public/contact', {
            formData: {},
            error: null,
            success: true
        });

    } catch (error) {

        if (error.validation) {
            return invalid(error.message);
        }

        // Log diagnostic information without logging form data.

        console.error('Inquiry submission failed:', {
            code: error.code,
            constraint: error.constraint,
            table: error.table
        });

        return res.status(503).render('public/contact', {
            formData: data,
            error: 'Inquiry submission is temporarily unavailable. Please try again later.',
            success: false
        });

    }

});

// Handle GET requests for /privacy.
router.get('/privacy', (req, res) => {
    res.render('public/privacy');
});
// Displays the public privacy policy page.

module.exports = router;
// Allows index.js to use this router.