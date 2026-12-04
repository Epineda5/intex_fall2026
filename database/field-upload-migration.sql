-- Database field upload migration for the SRCA application.
BEGIN;

ALTER TABLE src.photos
ADD COLUMN IF NOT EXISTS image_data BYTEA;

ALTER TABLE src.field_entries
ADD COLUMN IF NOT EXISTS entry_type VARCHAR(30);

COMMIT;
