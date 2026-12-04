// Retrieve and prepare impact statistics.
const db = require('../config/db');

// Default display when a statistic is unavailable.
function unavailableStat() {
    return {
        value: '—',
        isEstimate: false,
        asOfDate: 'Unavailable'
    };
}

// Helper: get impact stats.
async function getImpactStats() {

    // Ensure every expected statistic always exists.
    const stats = {
        children: unavailableStat(),
        wash: unavailableStat(),
        employees: unavailableStat()
    };

    const metricKeys = {
        'Children supported': 'children',
        'WASH stations': 'wash',
        'Local employees': 'employees'
    };

    try {
        const result = await db.raw(`
            WITH approved_adjustments AS (
                SELECT
                    mv.metric_type_id,
                    SUM(mv.impact_adjustment) AS total_adjustment,
                    MAX(fe.observed_at) AS latest_observation
                FROM src.metric_values mv
                JOIN src.field_entries fe
                    ON mv.entry_id = fe.entry_id
                JOIN src.projects p
                    ON fe.project_id = p.project_id
                WHERE fe.review_status = 'approved'
                    AND p.is_demo = FALSE
                    AND mv.impact_adjustment IS NOT NULL
                    AND mv.impact_adjustment <> 0
                GROUP BY mv.metric_type_id
            )
            SELECT
                mt.name AS metric,
                ib.baseline_value +
                    COALESCE(aa.total_adjustment, 0) AS value,
                ib.is_estimate,
                TO_CHAR(
                    GREATEST(
                        ib.reporting_month,
                        aa.latest_observation
                    ),
                    'FMMonth YYYY'
                ) AS as_of_date
            FROM src.impact_baselines ib
            JOIN src.metric_types mt
                ON mt.metric_type_id = ib.metric_type_id
            LEFT JOIN approved_adjustments aa
                ON aa.metric_type_id = ib.metric_type_id
        `);

        for (const row of result.rows) {

            const key = metricKeys[row.metric];

            if (!key) continue;

            const value = Number(row.value);

            if (
                row.value === null ||
                !Number.isFinite(value) ||
                value < 0
            ) {
                continue;
            }

            stats[key] = {
                value: value,
                isEstimate: row.is_estimate === true,
                asOfDate: row.as_of_date || 'Unavailable'
            };
        }

        // Log missing statistics for troubleshooting.
        for (const key of Object.keys(stats)) {
            if (stats[key].value === '—') {
                console.warn(
                    `Impact statistic unavailable: ${key}`
                );
            }
        }

    } catch (error) {
        console.error(
            'Unable to load impact statistics:',
            error.message
        );
    }

    return stats;
}

module.exports = { getImpactStats };