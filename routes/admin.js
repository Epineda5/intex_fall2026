const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.render('admin/dashboard', {
        title: 'Admin Dashboard',
        activePage: 'dashboard',
        metrics: {
            peopleServed: null,
            activeProjects: null,
            activeBusinesses: null,
            newInquiries: null,
            pendingReviews: null,
            overdueInquiries: null
        }
    });
});

const pages = [
    ['crm', 'Contacts & Inquiries'],
    ['field-reviews', 'Field Entry Reviews'],
    ['content', 'Website Management'],
    ['university', 'University Projects'],
    ['stories', 'Stories & Consent'],
    ['ai-assistant', 'AI Assistant'],
    ['staff', 'Staff Management'],
    ['audit-log', 'Audit Log']
];

pages.forEach(([page, title]) => {
    router.get('/' + page, (req, res) => {
        res.render('admin/' + page, {
            title: title,
            activePage: page
        });
    });
});

module.exports = router;