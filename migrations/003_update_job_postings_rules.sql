-- =============================================================================
-- Migration 003: Update job_postings Domain Validation Rules
-- Week 07: Middleware, Error Guardians & ddd.md Rule Updates
-- Source of Truth: ddd.md
--
-- Updated JobPosting Rules:
--   * title: required, max 120 characters
--   * company: required
--   * city, description: optional (nullable)
-- =============================================================================

-- 1. Add optional `city` column and backfill from `location` if present
ALTER TABLE job_postings
    ADD COLUMN IF NOT EXISTS city VARCHAR(100) DEFAULT NULL;

UPDATE job_postings
SET city = location
WHERE city IS NULL AND location IS NOT NULL;

-- 2. Ensure `location` and `description` are optional (nullable)
ALTER TABLE job_postings
    ALTER COLUMN location DROP NOT NULL,
    ALTER COLUMN location SET DEFAULT NULL,
    ALTER COLUMN description DROP NOT NULL,
    ALTER COLUMN description SET DEFAULT NULL;

-- 3. Enforce `title` max 120 characters (truncate any legacy values > 120 chars safely first)
UPDATE job_postings
SET title = LEFT(BTRIM(title), 120)
WHERE CHAR_LENGTH(title) > 120;

ALTER TABLE job_postings
    ALTER COLUMN title TYPE VARCHAR(120);

-- 4. Add explicit CHECK constraints for required `title` (1..120 chars) and required `company`
ALTER TABLE job_postings
    DROP CONSTRAINT IF EXISTS chk_job_postings_title_length,
    ADD CONSTRAINT chk_job_postings_title_length
        CHECK (CHAR_LENGTH(BTRIM(title)) BETWEEN 1 AND 120);

ALTER TABLE job_postings
    DROP CONSTRAINT IF EXISTS chk_job_postings_company_required,
    ADD CONSTRAINT chk_job_postings_company_required
        CHECK (CHAR_LENGTH(BTRIM(company)) >= 1);

CREATE INDEX IF NOT EXISTS idx_job_postings_city ON job_postings (city);
