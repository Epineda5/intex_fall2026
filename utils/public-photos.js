// Return only uploaded photos with valid participant consent.
function eligiblePhotos(db) {

    return db('src.photos as ph')
        .join(
            'src.field_entries as e',
            'ph.entry_id', 'e.entry_id'
        )
        .where('e.review_status', 'approved')
        .where('ph.upload_status', 'uploaded')
        .whereNotNull('ph.image_data')

        // Require at least one recorded consent.
        .whereExists(function () {
            this.select(db.raw('1'))
                .from('src.photo_consents as pc')
                .whereRaw('pc.photo_id = ph.photo_id');
        })

        // Reject photos with any invalid or withdrawn consent.
        .whereNotExists(function () {
            this.select(db.raw('1'))
                .from('src.photo_consents as pc')
                .leftJoin(
                    'src.consents as c',
                    'pc.consent_id', 'c.consent_id'
                )
                .whereRaw('pc.photo_id = ph.photo_id')
                .whereRaw(`
                    (
                        c.consent_id IS NULL
                        OR c.entry_id IS DISTINCT FROM ph.entry_id
                        OR c.granted IS DISTINCT FROM TRUE
                        OR c.withdrawn_at IS NOT NULL
                        OR c.scope IS NULL
                        OR c.scope NOT IN ('photo', 'story and photo')
                        OR c.is_minor IS NULL
                        OR (
                            c.is_minor = TRUE
                            AND (
                                c.guardian_authorized IS DISTINCT FROM TRUE
                                OR NULLIF(TRIM(c.guardian_reference), '') IS NULL
                            )
                        )
                    )
                `);
        });

}

module.exports = { eligiblePhotos };