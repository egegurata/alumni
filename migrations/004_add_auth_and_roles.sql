-- =============================================================================
-- Migration 004: Add Authentication, Roles (RBAC) & Member Profile Fields
-- Week 09: Authentication, Authorization, Admin Panel & User-Specific Pages
-- Source of Truth: ddd.md
-- =============================================================================

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'student',
    ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS reset_password_token VARCHAR(255) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS reset_password_expires TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS bio TEXT DEFAULT NULL;

ALTER TABLE users
    DROP CONSTRAINT IF EXISTS chk_users_role_valid,
    ADD CONSTRAINT chk_users_role_valid
        CHECK (role IN ('student', 'alumni', 'admin'));

-- Sync existing records: alumni users default to 'alumni' role if still 'student'
UPDATE users
SET role = 'alumni'
WHERE is_alumni = TRUE AND role = 'student';

-- Assign Admin role to platform owner (Ege Gürkan Atalay)
UPDATE users
SET role = 'admin', email_verified = TRUE
WHERE LOWER(email) = 'egegurkanatalay@ogr.iu.edu.tr';

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_verification_token ON users (verification_token);
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users (reset_password_token);
