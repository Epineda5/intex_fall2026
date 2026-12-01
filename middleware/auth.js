function requireLogin(req, res, next) {
    if (!req.session.user || req.session.mfaVerified !== true) {
        return res.redirect('/staff-login');
    }

    next();
}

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

module.exports = {
    requireLogin,
    requireRole
};