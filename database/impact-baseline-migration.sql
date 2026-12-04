-- Database impact baseline migration for the SRCA application.
CREATE TABLE IF NOT EXISTS src.impact_baselines (
    metric_type_id BIGINT PRIMARY KEY
        REFERENCES src.metric_types(metric_type_id),
    baseline_value NUMERIC(14,2) NOT NULL
        CHECK (baseline_value >= 0),
    reporting_month DATE NOT NULL,
    is_estimate BOOLEAN NOT NULL DEFAULT FALSE,
    source TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO src.impact_baselines (
    metric_type_id,
    baseline_value,
    reporting_month,
    is_estimate,
    source
)
SELECT
    mt.metric_type_id,
    v.baseline_value,
    DATE '2026-11-01',
    v.is_estimate,
    'Company-provided SRCA impact statistics'
FROM (
    VALUES
        ('Children supported', 977, FALSE),
        ('WASH stations', 105, FALSE),
        ('Local employees', 110, TRUE)
) AS v(metric_name, baseline_value, is_estimate)
JOIN src.metric_types mt
    ON mt.name = v.metric_name
ON CONFLICT (metric_type_id) DO NOTHING;
