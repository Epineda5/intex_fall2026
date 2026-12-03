const express = require('express');
// Imports Express.

const router = express.Router();
// Creates a router for our public website.

router.get('/', (req, res) => {
    res.render('public/home');
});
// Displays our charity homepage.

router.get('/our-work', (req, res) => {
    res.render('public/ourwork');
});
// Displays the outwork.ejs page.

router.get('/education', (req, res) => {
    res.render('public/education');
});
// Displays the education.ejs page.

router.get('/water-shelter', (req, res) => {
    res.render('public/water-shelter');
});
// Displays the water-shelter.ejs page.

router.get('/job-creation', (req, res) => {
    res.render('public/job-creation');
});
// Displays the job-creation.ejs page.

router.get('/about', (req, res) => {
    res.render('public/about');
});
// Displays the About Us page.

router.get('/impact-map', (req, res) => {
    res.render('public/impact-map');
});
// Displays the Impact Map page.

router.get('/businesses', (req, res) => {
    res.render('public/businesses');
});
// Displays the Our Businesses page.

router.get('/accountability', (req, res) => {
    res.render('public/accountability');
});
// Displays the Accountability page.

router.get('/get-involved', (req, res) => {
    res.render('public/get-involved');
});
// Displays the Get Involved page.

router.get('/donors', (req, res) => {
    res.render('public/donors');
});
// Displays the donor opportunities page.

router.get('/universities', (req, res) => {
    res.render('public/universities');
});
// Displays the university partnerships page.

router.get('/business-partners', (req, res) => {
    res.render('public/business-partners');
});
// Displays the business partnerships page.

router.get('/university-projects', (req, res) => {

    res.render('public/university-projects', {
        projects: [],
        loadError: true
    });

});
// Displays the project board.
// The database connection will replace these temporary values.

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
        'donor', 'university', 'business', 'general'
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

router.post('/contact', (req, res) => {

    res.status(503).render('public/contact', {

        formData: req.body || {},
        // Preserves the visitor's entered information.

        error: 'Inquiry submission is temporarily unavailable. Please try again later.',
        // Does not claim that the inquiry has been saved.

        success: false

    });

});

router.get('/privacy', (req, res) => {
    res.render('public/privacy');
});
// Displays the public privacy policy page.

module.exports = router;
// Allows index.js to use this router.