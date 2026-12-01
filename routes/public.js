const express = require('express');
// Imports Express.

const router = express.Router();
// Creates a router for our public website.

router.get('/', (req, res) => {
    res.render('public/home');
});
// Displays our charity homepage.

module.exports = router;
// Allows index.js to use this router.