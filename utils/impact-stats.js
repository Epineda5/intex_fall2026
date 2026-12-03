const db = require('../config/db');

async function getImpactStats() {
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

    const stats = {};

    for (const row of result.rows) {
        stats[row.metric] = {
            value: Number(row.value),
            isEstimate: row.is_estimate,
            asOfDate: row.as_of_date
        };
    }

    return {
        children: stats['Children supported'],
        wash: stats['WASH stations'],
        employees: stats['Local employees']
    };
}

module.exports = { getImpactStats };