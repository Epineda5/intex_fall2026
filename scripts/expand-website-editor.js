const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const configPath = path.join(root, 'config/website-content.js');

const { pages } = require(configPath);

const websitePages = [
    ['home', 'Homepage', '/', 'home'],
    ['about', 'About Us', '/about', 'about'],
    ['our-work', 'Our Work', '/our-work', 'ourwork'],
    ['education', 'Education', '/education', 'education'],
    ['water-shelter', 'Clean Water & Shelter', '/water-shelter', 'water-shelter'],
    ['job-creation', 'Job Creation', '/job-creation', 'job-creation'],
    ['businesses', 'Small Businesses', '/businesses', 'businesses'],
    ['impact-map', 'Impact Map', '/impact-map', 'impact-map'],
    ['accountability', 'Accountability', '/accountability', 'accountability'],
    ['get-involved', 'Get Involved', '/get-involved', 'get-involved'],
    ['donors', 'Donors', '/donors', 'donors'],
    ['universities', 'Universities', '/universities', 'universities'],
    ['business-partners', 'Business Partners', '/business-partners', 'business-partners']
];

for (const [slug, title, url, template] of websitePages) {

    const filePath = path.join(
        root,
        'views/public',
        template + '.ejs'
    );

    let html = fs.readFileSync(filePath, 'utf8');

    if (!pages[slug]) {
        pages[slug] = {
            title,
            url,
            fields: []
        };
    }

    const fields = pages[slug].fields;

    let counter = fields.length + 1;

    html = html.replace(
        /<(h[1-4]|p)\b([^>]*)>([^<>]+)<\/\1>/gi,
        (match, tag, attributes, text) => {

            const value = text.replace(/\s+/g, ' ').trim();

            if (!value || value.length < 3) {
                return match;
            }

            if (value.includes('&')) {
                return match;
            }

            let key;

            do {
                key = 'contentField' + counter++;
            } while (fields.some(field => field.key === key));

            fields.push({
                key,
                label: value.length > 65
                    ? value.slice(0, 65) + '...'
                    : value,
                type: tag.toLowerCase() === 'p'
                    ? 'textarea'
                    : 'text',
                default: value
            });

            return `<${tag}${attributes}><%= content.${key} %></${tag}>`;
        }
    );

    fs.writeFileSync(filePath, html);

    console.log(`${title}: ${fields.length} editable fields`);
}

const config = `const pages = ${JSON.stringify(pages, null, 4)};

function getDefaults(slug) {
    if (!Object.hasOwn(pages, slug)) return {};

    return Object.fromEntries(
        pages[slug].fields.map(field => [
            field.key,
            field.default
        ])
    );
}

module.exports = {
    pages,
    getDefaults
};
`;

fs.writeFileSync(configPath, config);

console.log('Website editor expansion complete.');