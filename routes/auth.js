// Handle authentication and access checks for the application.
const express = require('express');
const bcrypt = require('bcryptjs');
const { authenticator } = require('otplib');
const QRCode = require('qrcode');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

const db = require('../config/db');
const {
    encryptSecret,
    decryptSecret
} = require('../utils/mfa');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: 'Too many attempts. Please try again later.'
});

// Helper: csrf token.
function csrfToken(req) {
    if (!req.session.authCsrf) {
        req.session.authCsrf = crypto.randomBytes(32).toString('hex');
    }

    return req.session.authCsrf;
}

// Helper: verify csrf.
function verifyCsrf(req, res, next) {
    if (!req.session.authCsrf ||
        req.body.csrfToken !== req.session.authCsrf) {
        return res.status(403).send('Invalid security token.');
    }

    next();
}

// Helper: render login.
function renderLogin(req, res, error = null) {
    return res.render('admin/login', {
        title: 'Staff Login',
        error,
        csrfToken: csrfToken(req)
    });
}

// Helper: get staff.
function getStaff() {
    return db('src.staff_users as u')
        .join('src.roles as r', 'u.role_id', 'r.role_id')
        .select('u.*', 'r.name as role');
}

// Helper: pending valid.
function pendingValid(req) {
    return req.session.pendingUserId &&
        req.session.pendingUntil > Date.now();
}

// Handle GET requests for /staff-login.
router.get('/staff-login', (req, res) => {
    renderLogin(req, res);
});

// Handle POST requests for /staff-login.
router.post('/staff-login', loginLimiter, verifyCsrf,
    async (req, res, next) => {
        try {
            const email = String(req.body.email || '')
                .trim()
                .toLowerCase();

            const password = String(req.body.password || '');

            const user = await getStaff()
                .whereRaw('LOWER(u.email) = ?', [email])
                .where('u.active', true)
                .first();

            if (!user ||
                !await bcrypt.compare(password, user.password_hash)) {
                return renderLogin(req, res, 'Invalid email or password.');
            }

            if (!['admin', 'editor', 'viewer'].includes(user.role)) {
                return renderLogin(req, res, 'Invalid staff role.');
            }

            req.session.regenerate(err => {
                if (err) return next(err);

                req.session.pendingUserId = user.user_id;
                req.session.pendingUntil = Date.now() + 5 * 60 * 1000;

                req.session.save(err => {
                    if (err) return next(err);

                    res.redirect('/staff-mfa');
                });
            });

        } catch (err) {
            next(err);
        }
    }
);

// Handle GET requests for /staff-mfa.
router.get('/staff-mfa', async (req, res, next) => {
    try {
        if (!pendingValid(req)) {
            return res.redirect('/staff-login');
        }

        const user = await getStaff()
            .where('u.user_id', req.session.pendingUserId)
            .where('u.active', true)
            .first();

        if (!user) {
            return res.redirect('/staff-login');
        }

        let qrCode = null;
        let setupSecret = null;

        if (!user.mfa_enabled) {
            if (!req.session.pendingMfaSecret) {
                req.session.pendingMfaSecret = encryptSecret(
                    authenticator.generateSecret()
                );
            }

            setupSecret = decryptSecret(
                req.session.pendingMfaSecret
            );

            const uri = authenticator.keyuri(
                user.email,
                'SRCA Staff Portal',
                setupSecret
            );

            qrCode = await QRCode.toDataURL(uri);
        }

        res.set('Cache-Control', 'no-store');

        res.render('admin/mfa', {
            title: 'Multi-Factor Authentication',
            setup: !user.mfa_enabled,
            qrCode,
            setupSecret,
            error: null,
            csrfToken: csrfToken(req)
        });

    } catch (err) {
        next(err);
    }
});

// Handle POST requests for /staff-mfa.
router.post('/staff-mfa', loginLimiter, verifyCsrf,
    async (req, res, next) => {
        try {
            if (!pendingValid(req)) {
                return res.redirect('/staff-login');
            }

            const user = await getStaff()
                .where('u.user_id', req.session.pendingUserId)
                .where('u.active', true)
                .first();

            if (!user ||
                !['admin', 'editor', 'viewer'].includes(user.role)) {
                return res.redirect('/staff-login');
            }

            const encryptedSecret = user.mfa_enabled
                ? user.mfa_secret_encrypted
                : req.session.pendingMfaSecret;

            if (!encryptedSecret) {
                return res.redirect('/staff-mfa');
            }

            const secret = decryptSecret(encryptedSecret);
            const token = String(req.body.token || '').trim();

            if (!/^\d{6}$/.test(token) ||
                !authenticator.check(token, secret)) {
                return res.status(401).send(
                    'Invalid verification code. Go back and try again.'
                );
            }

            if (!user.mfa_enabled) {
                const updated = await db('src.staff_users')
                    .where('user_id', user.user_id)
                    .where('active', true)
                    .where('mfa_enabled', false)
                    .update({
                        mfa_enabled: true,
                        mfa_secret_encrypted: encryptedSecret
                    });

                if (updated !== 1) {
                    return res.redirect('/staff-login');
                }
            }

            req.session.regenerate(err => {
                if (err) return next(err);

                req.session.user = {
                    id: user.user_id,
                    email: user.email,
                    display_name: user.display_name,
                    first_name: user.display_name.split(' ')[0],
                    role: user.role
                };

                req.session.mfaVerified = true;

                req.session.save(err => {
                    if (err) return next(err);

                    res.redirect('/admin');
                });
            });

        } catch (err) {
            next(err);
        }
    }
);

module.exports = router;