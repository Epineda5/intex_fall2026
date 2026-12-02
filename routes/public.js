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

module.exports = router;
// Allows index.js to use this router.