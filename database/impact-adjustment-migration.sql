-- Database impact adjustment migration for the SRCA application.
BEGIN;

-- Identify fictional or demonstration projects.
ALTER TABLE src.projects
ADD COLUMN IF NOT EXISTS is_demo BOOLEAN
NOT NULL DEFAULT FALSE;

-- Mark our existing fictional project.
UPDATE src.projects
SET is_demo = TRUE
WHERE project_id = -1001;

-- Store the verified net contribution to public impact.
ALTER TABLE src.metric_values
ADD COLUMN IF NOT EXISTS impact_adjustment
NUMERIC(14,2);

COMMIT;