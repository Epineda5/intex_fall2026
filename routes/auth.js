const express = require('express');
const router = express.Router();

router.get('/staff-login', (req, res) => {
    res.render('admin/login', {
        title: 'Staff Login',
        error: null
    });
});

module.exports = router;