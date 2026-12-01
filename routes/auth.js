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

    const isLocal =
        ['127.0.0.1', '::1', '::ffff:127.0.0.1']
            .includes(req.socket.remoteAddress) &&
        !req.headers['x-forwarded-for'];

    const demoEnabled =
        process.env.NODE_ENV === 'development' &&
        isLocal;

    if (
        demoEnabled &&
        email === 'admin@example.com' &&
        password === 'AdminTest123!'
    ) {
        return req.session.regenerate(err => {
            if (err) return next(err);

            req.session.user = {
                id: -1,
                first_name: 'Demo',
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