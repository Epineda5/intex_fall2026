-- Prevent duplicate contacts based on normalized email.
CREATE UNIQUE INDEX IF NOT EXISTS contacts_email_unique_idx
ON src.contacts (LOWER(TRIM(email)));