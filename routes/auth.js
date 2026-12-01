const express = require('express');
const router = express.Router();

router.get('/staff-login', (req, res) => {
    res.render('admin/login', {
        title: 'Staff Login',
        error: null
    });
});

router.post('/staff-login', (req, res, next) => {
    const { email, password } = req.body;

    const devLoginEnabled =
        process.env.NODE_ENV === 'development' &&
        process.env.DEV_ADMIN_ENABLED === 'true' &&
        ['127.0.0.1', '::1', '::ffff:127.0.0.1']
            .includes(req.socket.remoteAddress) &&
        !req.headers['x-forwarded-for'];

    if (
        devLoginEnabled &&
        process.env.DEV_ADMIN_EMAIL &&
        process.env.DEV_ADMIN_PASSWORD &&
        email === process.env.DEV_ADMIN_EMAIL &&
        password === process.env.DEV_ADMIN_PASSWORD
    ) {
        return req.session.regenerate(err => {
            if (err) return next(err);

            req.session.user = {
                id: -1,
                first_name: 'Test',
                last_name: 'Admin',
                email: email,
                role: 'admin'
            };

            req.session.mfaVerified = true;

            req.session.save(err => {
                if (err) return next(err);
                res.redirect('/admin');
            });
        });
    }

    res.status(401).render('admin/login', {
        title: 'Staff Login',
        error: 'Invalid email or password.'
    });
});

module.exports = router;