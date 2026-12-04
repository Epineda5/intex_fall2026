-- Database mfa migration for the SRCA application.
ALTER TABLE src.staff_users
ADD COLUMN IF NOT EXISTS mfa_secret_encrypted TEXT;