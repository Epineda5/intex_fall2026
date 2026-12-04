-- Database session migration for the SRCA application.
CREATE TABLE IF NOT EXISTS src.staff_sessions (
    sid VARCHAR PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_staff_sessions_expire
ON src.staff_sessions (expire);