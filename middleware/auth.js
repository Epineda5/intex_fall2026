// Handle authentication and access checks for the application.
const db = require('../config/db');

// Helper: require login.
async function requireLogin(req, res, next) {
    if (!req.session.user || req.session.mfaVerified !== true) {
        return res.redirect('/staff-login');
    }

    try {
        const user = await db('src.staff_users as s')
            .join('src.roles as r', 's.role_id', 'r.role_id')
            .where('s.user_id', req.session.user.id)
            .select(
                's.user_id',
                's.display_name',
                's.email',
                's.active',
                'r.name as role'
            )
            .first();

        if (!user || !user.active) {
            return req.session.destroy(() => {
                res.clearCookie('connect.sid');
                res.redirect('/staff-login');
            });
        }

        req.session.user = {
            id: user.user_id,
            email: user.email,
            display_name: user.display_name,
            first_name: user.display_name.split(' ')[0],
            role: user.role
        };

        next();
    } catch (err) {
        next(err);
    }
}

// Helper: require role.
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.session.user || req.session.mfaVerified !== true) {
            return res.redirect('/staff-login');
        }

        if (!allowedRoles.includes(req.session.user.role)) {
            return res.status(403).send(
                'You do not have permission to access this page.'
            );
        }

        next();
    };
}

module.exports = { requireLogin, requireRole };