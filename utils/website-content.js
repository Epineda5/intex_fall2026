// Support managed website content and default values.
const db = require('../config/db');
const { getDefaults } = require('../config/website-content');

// Helper: get published content.
async function getPublishedContent(slug) {
    const defaults = getDefaults(slug);

    const version = await db('src.content_versions as v')
        .join('src.content_pages as p', 'v.page_id', 'p.page_id')
        .where('p.slug', slug)
        .where('p.status', 'published')
        .whereNotNull('v.published_at')
        .select('v.body')
        .orderBy('v.version_no', 'desc')
        .first();

    if (!version) {
        return defaults;
    }

    try {
        const saved = JSON.parse(version.body);
        const content = { ...defaults };

        for (const key of Object.keys(defaults)) {
            if (typeof saved[key] === 'string' && saved[key].trim()) {
                content[key] = saved[key];
            }
        }

        return content;
    } catch (err) {
        return defaults;
    }
}

module.exports = { getPublishedContent };