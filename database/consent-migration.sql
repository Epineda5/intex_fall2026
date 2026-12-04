-- Database consent migration for the SRCA application.
ALTER TABLE src.consents
ADD COLUMN IF NOT EXISTS is_minor BOOLEAN,
ADD COLUMN IF NOT EXISTS guardian_reference VARCHAR(120),
ADD COLUMN IF NOT EXISTS guardian_authorized BOOLEAN NOT NULL DEFAULT FALSE;
