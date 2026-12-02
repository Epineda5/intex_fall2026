const pages = {
    home: {
        title: 'Homepage',
        url: '/',
        fields: [
            {
                key: 'heroLabel',
                label: 'Hero Label',
                type: 'text',
                default: 'Solomon Islands / Community-led opportunity'
            },
            {
                key: 'heroTitle',
                label: 'Main Heading',
                type: 'text',
                default: 'A stronger future starts here.'
            },
            {
                key: 'heroDescription',
                label: 'Main Description',
                type: 'textarea',
                default: 'We work alongside communities to expand access to education, essential needs and meaningful employment.'
            },
            {
                key: 'heroButton',
                label: 'Main Button Text',
                type: 'text',
                default: 'Explore our work →'
            },
            {
                key: 'pillarsLabel',
                label: 'Pillars Section Label',
                type: 'text',
                default: 'Three pillars'
            },
            {
                key: 'pillarsTitle',
                label: 'Pillars Section Heading',
                type: 'text',
                default: 'Three ways to build opportunity.'
            }
        ]
    }
};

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