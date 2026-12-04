// Retrieve stories eligible for public display.
const db = require('../config/db');

// Helper: get public stories.
async function getPublicStories() {
    const result = await db.raw(`
        SELECT
            p.page_id,
            v.version_id,
            p.title,
            p.slug,
            v.body,
            v.published_at,
            pr.name AS project_name

        FROM src.content_pages p

        JOIN LATERAL (
            SELECT *
            FROM src.content_versions cv
            WHERE cv.page_id = p.page_id
            ORDER BY cv.version_no DESC, cv.version_id DESC
            LIMIT 1
        ) v ON TRUE

        LEFT JOIN src.projects pr
            ON p.project_id = pr.project_id

        WHERE p.slug LIKE 'story-%'
          AND p.status = 'published'
          AND v.published_at IS NOT NULL

          AND EXISTS (
              SELECT 1
              FROM src.content_consents cc
              WHERE cc.version_id = v.version_id
          )

          AND NOT EXISTS (
              SELECT 1

              FROM src.content_consents cc

              LEFT JOIN src.consents c
                  ON cc.consent_id = c.consent_id

              LEFT JOIN src.field_entries e
                  ON c.entry_id = e.entry_id

              WHERE cc.version_id = v.version_id

                AND (
                    c.consent_id IS NULL

                    OR c.granted IS DISTINCT FROM TRUE

                    OR c.withdrawn_at IS NOT NULL

                    OR c.scope IS NULL

                    OR c.scope NOT IN (
                        'story',
                        'story and photo'
                    )

                    OR c.is_minor IS NULL

                    OR (
                        c.is_minor = TRUE

                        AND (
                            c.guardian_authorized
                                IS DISTINCT FROM TRUE

                            OR NULLIF(
                                TRIM(c.guardian_reference),
                                ''
                            ) IS NULL
                        )
                    )

                    OR e.entry_id IS NULL

                    OR e.review_status
                        IS DISTINCT FROM 'approved'

                    OR e.project_id
                        IS DISTINCT FROM p.project_id
                )
          )

        ORDER BY v.published_at DESC

        LIMIT 100
    `);

    return result.rows;
}

module.exports = {
    getPublicStories
};