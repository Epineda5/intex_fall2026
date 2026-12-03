const db = require('../config/db');

// Default display when a statistic is unavailable.
function unavailableStat() {
    return {
        value: '—',
        isEstimate: false,
        asOfDate: 'Unavailable'
    };
}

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
            SELECT
                mt.name AS metric,
                ib.baseline_value AS value,
                ib.is_estimate,
                TO_CHAR(
                    ib.reporting_month,
                    'FMMonth YYYY'
                ) AS as_of_date
            FROM src.impact_baselines ib
            JOIN src.metric_types mt
                ON mt.metric_type_id = ib.metric_type_id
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