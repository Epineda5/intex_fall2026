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
    },
    about: {
        title: 'About Us',
        url: '/about',
        fields: [
            {
                key: 'heroLabel',
                label: 'Hero Label',
                type: 'text',
                default: 'Who we are / Solomon Islands'
            },
            {
                key: 'heroTitle',
                label: 'Main Heading',
                type: 'text',
                default: 'About Us'
            },
            {
                key: 'heroDescription',
                label: 'Organization Description',
                type: 'textarea',
                default: 'Established in 2025, Solomon Rise & Care Association is a nonprofit charitable association in the Solomon Islands.'
            },
            {
                key: 'heroDescription2',
                label: 'Organization Focus',
                type: 'textarea',
                default: 'Our work focuses on education, basic human needs, and sustainable job creation.'
            },
            {
                key: 'missionTitle',
                label: 'Mission Heading',
                type: 'text',
                default: 'Building opportunities. Strengthening communities.'
            },
            {
                key: 'missionDescription',
                label: 'Mission Description',
                type: 'textarea',
                default: 'We work alongside local communities to address essential needs and create opportunities for long-term growth.'
            },
            {
                key: 'missionDescription2',
                label: 'Mission Description 2',
                type: 'textarea',
                default: 'Through education, improved living conditions, and employment, we aim to help individuals and families build a stronger future.'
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