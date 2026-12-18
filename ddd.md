# 📐 Database Design Document (`ddd.md`)

> **System:** Alumni Tracking System  
> **Author:** Ege Gürkan Atalay (`egegurkanatalay@ogr.iu.edu.tr`)  
> **Institution:** Istanbul University · Faculty of Economics · Department of Management Information Systems (MIS)  
> **Course:** Web Programming (YBSB3001 · Fall 2026) · Assoc. Prof. Dr. Emre Akadal  
> **Source of Truth:** This document (`ddd.md`) is the single source of truth for all database tables, columns, data types, domain validation rules, keys, relational links, delete rules, Docker volumes, environment settings, and Guardian error-handling rules. Everything in `migrations/`, `models/`, `middleware/`, and `factories/` is built directly from this specification.

---

## 📑 Table of Contents
1. [Architectural Purpose & The Forgetting Test](#1-architectural-purpose--the-forgetting-test)
2. [Database Engine, Volume & Environment Settings](#2-database-engine-volume--environment-settings)
3. [Entity-Relationship Diagram (ERD)](#3-entity-relationship-diagram-erd)
4. [Table Specifications, Domain Rules & Data Dictionary](#4-table-specifications-domain-rules--data-dictionary)
   - [4.1 `users` Table (Alumni & Students)](#41-users-table-alumni--students)
   - [4.2 `announcements` Table (University & Alumni Notices)](#42-announcements-table-university--alumni-notices)
   - [4.3 `job_postings` Table & `JobPosting` Validation Rules (One-to-Many)](#43-job_postings-table--jobposting-validation-rules-one-to-many)
   - [4.4 `applications` Table (Many-to-Many Join Table)](#44-applications-table-many-to-many-join-table)
5. [Relational Links, Foreign Keys & Unique Constraints](#5-relational-links-foreign-keys--unique-constraints)
6. [The Delete Rule Decision (`CASCADE` vs. `RESTRICT`)](#6-the-delete-rule-decision-cascade-vs-restrict)
7. [Migrations, Factories & Idempotent Seeding Strategy](#7-migrations-factories--idempotent-seeding-strategy)
8. [Middleware Pipeline, Error Guardians & Persistent Error Logs (`logs/error.logs`)](#8-middleware-pipeline-error-guardians--persistent-error-logs-logserrorlogs)
9. [Users, Roles & Role-Based Access Control (RBAC — Week 09)](#9-users-roles--role-based-access-control-rbac--week-09)

---

## 1. Architectural Purpose & The Forgetting Test

In **Week 03** and **Week 04**, all records lived inside an in-memory JavaScript array (`this.users = [...]`) inside the Node.js process heap.
- **The Forgetting Test (Before Database):** Creating a new user via `POST /api/users`, restarting the server process (`docker compose restart` or restarting Node), and checking `GET /api/users` revealed that the newly created record was **gone**. Memory dies with the process.
- **The Forgetting Test (After Database):** By moving state into a dedicated **PostgreSQL 16 DBMS** container backed by a Docker **named volume (`pgdata`)**, records survive process restarts and `docker compose down`. Furthermore, because of our **MVC separation** (Week 04), **only the Model files (`models/*.js`) changed** when transitioning from the in-memory array to SQL queries; the Controllers only learned to `await` the asynchronous database response, while Routes and Views remained untouched.

---

## 2. Database Engine, Volume & Environment Settings

| Component | Setting / Name | Location & Purpose |
| :--- | :--- | :--- |
| **DBMS Engine** | **PostgreSQL 16** (`postgres:16-alpine`) | Defined as the `db` service in [`docker-compose.yml`](./docker-compose.yml). |
| **Named Volume** | `pgdata` (`/var/lib/postgresql/data`) | Docker folder stored outside the container. Survives `docker compose down`; only deleted when running `docker compose down -v`. |
| **Connection Pool** | [`models/db.js`](./models/db.js) (`pg.Pool`) | Centralized PostgreSQL connection pool reading `DATABASE_URL` or individual `POSTGRES_*` variables. |
| **Local Secrets** | `.env` | **Stays home, never committed to GitHub.** Listed in [`.gitignore`](./.gitignore) and [`.dockerignore`](./.dockerignore). |
| **Template Keys** | [`.env.example`](./.env.example) | Committed to GitHub with the exact same keys (`PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DB_HOST`, `DB_PORT`, `DATABASE_URL`) and no real password. |

---

## 3. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ JOB_POSTINGS : "posts (1:N, FK: user_id)"
    USERS ||--o{ APPLICATIONS : "submits (1:N, FK: user_id)"
    JOB_POSTINGS ||--o{ APPLICATIONS : "receives (1:N, FK: job_posting_id)"

    USERS {
        serial id PK "Primary Key"
        varchar(120) name "NOT NULL"
        varchar(255) email UK "NOT NULL, UNIQUE (-> 409 Conflict)"
        varchar(150) department "NOT NULL, DEFAULT 'Management Information Systems'"
        smallint graduation_year "NOT NULL, CHECK (1950..2100)"
        boolean is_alumni "NOT NULL, DEFAULT false"
        varchar(20) role "NOT NULL, CHECK ('student','alumni','admin')"
        varchar(255) password_hash "NULLABLE (bcryptjs hash, never exposed)"
        boolean email_verified "NOT NULL, DEFAULT false"
        varchar(255) verification_token "NULLABLE"
        varchar(255) reset_password_token "NULLABLE"
        timestamptz reset_password_expires "NULLABLE"
        varchar(150) company "NULLABLE"
        varchar(150) job_title "NULLABLE"
        varchar(500) avatar_url "NULLABLE"
        text bio "NULLABLE"
        timestamptz created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamptz updated_at "DEFAULT CURRENT_TIMESTAMP"
    }

    ANNOUNCEMENTS {
        serial id PK "Primary Key"
        varchar(200) title "NOT NULL"
        text content "NOT NULL, DEFAULT ''"
        varchar(50) category "CHECK ('General','Event','Career','Academic')"
        varchar(100) author "NOT NULL, DEFAULT 'Alumni Office'"
        date publication_date "NOT NULL, DEFAULT CURRENT_DATE"
        timestamptz created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamptz updated_at "DEFAULT CURRENT_TIMESTAMP"
    }

    JOB_POSTINGS {
        serial id PK "Primary Key"
        integer user_id FK "NOT NULL, REFERENCES users(id) ON DELETE CASCADE"
        varchar(120) title "NOT NULL, CHECK (1..120 chars)"
        varchar(150) company "NOT NULL, CHECK (>= 1 char)"
        varchar(100) city "NULLABLE (Optional)"
        varchar(150) location "NULLABLE (Optional)"
        varchar(50) job_type "CHECK ('Full-time','Part-time','Contract','Internship','Remote')"
        text description "NULLABLE (Optional)"
        text requirements "NOT NULL, DEFAULT ''"
        varchar(100) salary "NULLABLE"
        varchar(255) contact_email "NOT NULL"
        varchar(20) status "CHECK ('Active','Closed','Draft')"
        date application_deadline "NULLABLE"
        timestamptz created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamptz updated_at "DEFAULT CURRENT_TIMESTAMP"
    }

    APPLICATIONS {
        serial id PK "Primary Key"
        integer user_id FK "NOT NULL, REFERENCES users(id) ON DELETE CASCADE"
        integer job_posting_id FK "NOT NULL, REFERENCES job_postings(id) ON DELETE CASCADE"
        varchar(30) status "NOT NULL, DEFAULT 'applied'"
        text cover_note "NOT NULL, DEFAULT ''"
        varchar(500) resume_url "NULLABLE"
        timestamptz applied_at "DEFAULT CURRENT_TIMESTAMP"
        timestamptz created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamptz updated_at "DEFAULT CURRENT_TIMESTAMP"
    }
```

---

## 4. Table Specifications, Domain Rules & Data Dictionary

### 4.1 `users` Table (Alumni & Students)
* **One Resource Principle (Week 03):** An alumnus is a user who graduated; being an alumnus is a field (`is_alumni` / `isAlumni`, `graduation_year` / `graduationYear`), not a separate table.
* **Migration File:** [`migrations/001_create_users_and_announcements.sql`](./migrations/001_create_users_and_announcements.sql)

| Column Name | SQL Type | Keys & Constraints | Model Property | Validation & HTTP Rule |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | `id` | Auto-incrementing integer; never reused after deletion. |
| `name` | `VARCHAR(120)` | `NOT NULL` | `name` | Non-empty string (`400 Bad Request` if empty). |
| `email` | `VARCHAR(255)` | `NOT NULL, UNIQUE` | `email` | **Mandatory (`400 Bad Request` if missing/invalid); Unique (`409 Conflict` if sent twice).** |
| `department` | `VARCHAR(150)` | `NOT NULL, DEFAULT 'Management Information Systems'` | `department` | Academic department name. |
| `graduation_year` | `SMALLINT` | `NOT NULL, CHECK (1950..2100)` | `graduationYear` | Integer between 1950 and 2100 (`400 Bad Request` otherwise). |
| `is_alumni` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` | `isAlumni` | `true` for graduated alumni, `false` for current students. |
| `role` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'student', CHECK ('student','alumni','admin')` | `role` | **RBAC system role.** Assigned `'admin'` for platform owner `egegurkanatalay@ogr.iu.edu.tr`. |
| `password_hash` | `VARCHAR(255)` | `NULL` | *(internal only)* | Salted `bcryptjs` hash (cost 10). **Never returned in JSON/API responses.** |
| `email_verified` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` | `emailVerified` | Set to `true` after clicking verification link sent via Mailtrap. |
| `verification_token` | `VARCHAR(255)` | `NULL` | *(internal only)* | One-time hex token generated on registration. |
| `reset_password_token` | `VARCHAR(255)` | `NULL` | *(internal only)* | One-time hex token generated on forgot-password request. |
| `reset_password_expires` | `TIMESTAMPTZ` | `NULL` | *(internal only)* | Expiry timestamp (1 hour from issue). |
| `avatar_url` | `VARCHAR(500)` | `NULL` | `avatarUrl` | Optional Cloudinary / external avatar URL. |
| `bio` | `TEXT` | `NULL` | `bio` | Optional member profile biography. |
| `company` | `VARCHAR(150)` | `NULL` | `company` | Current employer (optional). |
| `job_title` | `VARCHAR(150)` | `NULL` | `jobTitle` | Current role/title (optional). |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT CURRENT_TIMESTAMP` | `created_at` | Creation timestamp. |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT CURRENT_TIMESTAMP` | `updated_at` | Auto-updated via trigger `trg_users_updated_at`. |

---

### 4.2 `announcements` Table (University & Alumni Notices)
* **Migration File:** [`migrations/001_create_users_and_announcements.sql`](./migrations/001_create_users_and_announcements.sql)

| Column Name | SQL Type | Keys & Constraints | Model Property | Validation & HTTP Rule |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | `id` | Auto-incrementing primary key. |
| `title` | `VARCHAR(200)` | `NOT NULL` | `title` | Required headline, min 2 chars (`400 Bad Request` if missing). |
| `content` | `TEXT` | `NOT NULL, DEFAULT ''` | `content` | Announcement body text. |
| `category` | `VARCHAR(50)` | `NOT NULL, CHECK IN ('General','Event','Career','Academic')` | `category` | Categorization tag. |
| `author` | `VARCHAR(100)` | `NOT NULL, DEFAULT 'Alumni Office'` | `author` | Publishing unit or author. |
| `publication_date`| `DATE` | `NOT NULL, DEFAULT CURRENT_DATE` | `date` | ISO date `YYYY-MM-DD`. |

---

### 4.3 `job_postings` Table & `JobPosting` Validation Rules (One-to-Many)
* **Relationship:** One user (`users.id`) has many job postings; each job posting belongs to exactly one user (`job_postings.user_id`).
* **Migration Files:**
  - [`migrations/002_create_job_postings_and_applications.sql`](./migrations/002_create_job_postings_and_applications.sql) (Initial table creation)
  - [`migrations/003_update_job_postings_rules.sql`](./migrations/003_update_job_postings_rules.sql) (Updated `JobPosting` rules: `title` max 120 chars, `company` required, `city` and `description` optional)

#### 📌 `JobPosting` Domain Validation Rules (Week 07 Specification)
- **`title`**:
  - **Required** (cannot be missing, `null`, or whitespace-only ➔ `400 Bad Request`).
  - **Max `120` characters** (`title.trim().length <= 120` and SQL `VARCHAR(120)` + `CHECK (CHAR_LENGTH(BTRIM(title)) BETWEEN 1 AND 120)` ➔ `400 Bad Request` if `> 120` characters).
- **`company`**:
  - **Required** (cannot be missing, `null`, or whitespace-only ➔ `400 Bad Request`).
- **`city`, `description`**:
  - **Optional (`op`)** — both `city` and `description` may be omitted or `null` when creating or updating a `JobPosting` (`201 Created` / `200 OK`). If provided, they must be valid strings (`400 Bad Request` if non-string).

| Column Name | SQL Type | Keys & Constraints | Model Property | Validation & HTTP Rule |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | `id` | Auto-incrementing primary key. |
| `user_id` | `INTEGER` | `NOT NULL, REFERENCES users(id) ON DELETE CASCADE` | `user_id` / `userId` | Foreign Key pointing to `users.id`. **If user does not exist ➔ `404 Not Found` (with `reason`).** |
| `title` | `VARCHAR(120)` | `NOT NULL, CHECK (CHAR_LENGTH(BTRIM(title)) BETWEEN 1 AND 120)` | `title` | **Required, max 120 characters** (`400 Bad Request` if missing, empty, or `> 120` chars). |
| `company` | `VARCHAR(150)` | `NOT NULL, CHECK (CHAR_LENGTH(BTRIM(company)) >= 1)` | `company` | **Required** (`400 Bad Request` if missing or empty). |
| `city` | `VARCHAR(100)` | `NULL` (Optional) | `city` | **Optional (`op`)** city name (`null` when omitted; must be string if provided). |
| `location` | `VARCHAR(150)` | `NULL` (Optional) | `location` | **Optional** workplace location (mirrored with `city` for backward compatibility). |
| `description` | `TEXT` | `NULL` (Optional) | `description` | **Optional (`op`)** role description (`null` when omitted; must be string if provided). |
| `job_type` | `VARCHAR(50)` | `NOT NULL, DEFAULT 'Full-time'` | `jobType` | `Full-time`, `Part-time`, `Contract`, `Internship`, `Remote`. |
| `requirements` | `TEXT` | `NOT NULL, DEFAULT ''` | `requirements` | Candidate qualifications. |
| `salary` | `VARCHAR(100)` | `NULL` | `salary` | Optional compensation range. |
| `contact_email` | `VARCHAR(255)` | `NOT NULL` | `contactEmail` | Contact email address. |
| `status` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'Active'` | `status` | `Active`, `Closed`, `Draft`. |
| `application_deadline` | `DATE` | `NULL` | `applicationDeadline` | Optional cutoff date (`YYYY-MM-DD`). |

---

### 4.4 `applications` Table (Many-to-Many Join Table)
* **Relationship:** Many users apply to many job postings through this join table — one row per `(user_id, job_posting_id)`.
* **Why applicants cannot live in `job_postings` or `users`:** Storing an array of applicant IDs inside `job_postings` or job IDs inside `users` violates First Normal Form (1NF), prevents foreign key enforcement by the DBMS, makes querying both directions slow, and cannot store per-application attributes (`status`, `cover_note`, `applied_at`).
* **Migration File:** [`migrations/002_create_job_postings_and_applications.sql`](./migrations/002_create_job_postings_and_applications.sql)

| Column Name | SQL Type | Keys & Constraints | Model Property | Validation & HTTP Rule |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | `id` | Auto-incrementing primary key. |
| `user_id` | `INTEGER` | `NOT NULL, REFERENCES users(id) ON DELETE CASCADE` | `user_id` / `userId` | Foreign Key to applicant user (`404 Not Found` if user does not exist). |
| `job_posting_id` | `INTEGER` | `NOT NULL, REFERENCES job_postings(id) ON DELETE CASCADE` | `job_posting_id` / `jobPostingId` | Foreign Key to target job (`404 Not Found` if posting does not exist). |
| `status` | `VARCHAR(30)` | `NOT NULL, DEFAULT 'applied'` | `status` | `applied`, `interview`, `accepted`, `rejected`, `withdrawn`. |
| `cover_note` | `TEXT` | `NOT NULL, DEFAULT ''` | `coverNote` | Candidate application note. |
| `resume_url` | `VARCHAR(500)` | `NULL` | `resumeUrl` | Link to CV / portfolio. |
| `applied_at` | `TIMESTAMPTZ` | `DEFAULT CURRENT_TIMESTAMP` | `appliedAt` | Timestamp of application. |

---

## 5. Relational Links, Foreign Keys & Unique Constraints

1. **Nested Route Ownership (`/api/users/:id/jobs`):**
   - In `POST /api/users/:id/jobs` and `GET /api/users/:id/jobs`, the user's ID comes from the **URL path parameter (`:id`)**, never trusted from the request body alone. If `:id` does not exist in `users`, the controller immediately returns **`404 Not Found`** with a descriptive `reason`.
2. **Include / Eager Loading with `LEFT JOIN` (`GET /api/users/:id`):**
   - `GET /api/users/:id` executes a `LEFT JOIN` between `users` and `job_postings` so a single HTTP response returns the user object with `"jobs": [...]` inside.
   - **Why `LEFT JOIN` instead of plain `JOIN` (`INNER JOIN`)?** A user who has not posted any jobs yet must still be returned by `GET /api/users/:id` with an empty array `"jobs": []`. An `INNER JOIN` would exclude users with zero job postings, falsely causing a `404 Not Found`.
3. **Unique Pair Constraint (`UNIQUE (user_id, job_posting_id)`):**
   - Enforced by `CONSTRAINT uq_user_job_application UNIQUE (user_id, job_posting_id)` in PostgreSQL.
   - When the same user applies to the same job posting a second time via `POST /api/jobs/:id/applications`, PostgreSQL raises error `23505` (`unique_violation`), and the controller answers **`409 Conflict`**.

---

## 6. The Delete Rule Decision (`CASCADE` vs. `RESTRICT`)

* **Chosen Rule:** **`ON DELETE CASCADE`**
* **Where Applied:**
  - `job_postings.user_id REFERENCES users(id) ON DELETE CASCADE`
  - `applications.user_id REFERENCES users(id) ON DELETE CASCADE`
  - `applications.job_posting_id REFERENCES job_postings(id) ON DELETE CASCADE`
* **Reason & Justification:**
  1. **No Orphaned Records:** In an Alumni Tracking System, a job posting is published under the authority and contact identity of a specific alumnus (`user_id`), and an application represents that specific user's candidacy. If a user account is deleted (`DELETE /api/users/:id` ➔ `204 No Content`), leaving their job postings or applications behind would create orphaned records or broken references.
  2. **Clean Lifecycle & Compliance:** When a user withdraws from the platform, all dependent postings (`job_postings`) and candidate applications (`applications`) owned by that user are automatically and atomically cleaned up by PostgreSQL (`ON DELETE CASCADE`), preserving referential integrity across all three tables without requiring multi-step manual deletions.

---

## 7. Migrations, Factories & Idempotent Seeding Strategy

1. **Immutable Migration History (`migrations/`):**
   - Tables change **only** through numbered SQL migration files executed by [`scripts/migrate.js`](./scripts/migrate.js) (`npm run migrate`).
   - [`migrations/001_create_users_and_announcements.sql`](./migrations/001_create_users_and_announcements.sql) builds `users` and `announcements` (Week 05).
   - [`migrations/002_create_job_postings_and_applications.sql`](./migrations/002_create_job_postings_and_applications.sql) adds `job_postings` and `applications` as a **new migration** in Week 06 without editing `001`.
   - [`migrations/003_update_job_postings_rules.sql`](./migrations/003_update_job_postings_rules.sql) updates `job_postings` in Week 07 with optional `city` and `description` columns and the `VARCHAR(120)` + `CHECK (1..120)` constraint on `title`.
2. **Idempotent Seeding in Dependency Order (`scripts/seed.js`):**
   - Running `npm run seed` twice in a row always succeeds and produces clean, deterministic IDs starting from `1`.
   - Before inserting rows via [`factories/`](./factories), [`scripts/seed.js`](./scripts/seed.js) empties the tables in child-to-parent order (`applications` ➔ `job_postings` ➔ `announcements` ➔ `users`) and resets all primary key sequences:
     ```sql
     TRUNCATE TABLE applications, job_postings, announcements, users
     RESTART IDENTITY CASCADE;
     ```

---

## 8. Middleware Pipeline, Error Guardians & Persistent Error Logs (`logs/error.logs`)

In **Week 07**, the Express request lifecycle is wrapped by a structured middleware and Guardian layer ([`middleware/`](./middleware)):

| Middleware / File | Responsibility & Behavior |
| :--- | :--- |
| **[`middleware/loggerMiddleware.js`](./middleware/loggerMiddleware.js)** | Mounted at the top of [`index.js`](./index.js). Hooks `res.on('finish')` and writes a terminal log row for every request in the format:<br>`time method route status res.type duration`<br>Example: `12:20:30 POST /api/users 201 json 18ms`. |
| **[`middleware/notFoundGuardian.js`](./middleware/notFoundGuardian.js)** | **404 Guardian Middleware.** Mounted after all routes. Diagnoses why a route was not matched (missing `:id` on `PUT`/`PATCH`/`DELETE`, singular noun typo like `/api/user`, wrong HTTP verb, or unknown path). Returns `404` JSON with a `reason` field for API requests, and redirects (`302`) invalid browser requests to the generic [`/404`](./public/404.html) page. |
| **[`middleware/serverErrorGuardian.js`](./middleware/serverErrorGuardian.js)** | **5xx Guardian Middleware.** 4-argument Express error handler `(err, req, res, next)`. Catches malformed JSON syntax errors (`400 Bad Request`) and unexpected `500–599` server errors, logs stack traces to [`logs/error.logs`](./logs/error.logs), and returns a safe structured response with `reason` without leaking internal stack traces in production. |
| **[`middleware/fileLogger.js`](./middleware/fileLogger.js)** | Ensures the `logs/` folder exists and appends timestamped `4xx` and `5xx` error telemetry to [`logs/error.logs`](./logs/error.logs). |
| **[`views/NotFoundView.js`](./views/NotFoundView.js) & [`public/404.html`](./public/404.html)** | Generic 404 HTML page served at `GET /404` (with HTTP status `404 Not Found`), displaying the invalid path and Guardian diagnostic `reason`. |

---

## 9. Users, Roles & Role-Based Access Control (RBAC — Week 09)

Added via [`migrations/004_add_auth_and_roles.sql`](./migrations/004_add_auth_and_roles.sql) and enforced by [`middleware/authMiddleware.js`](./middleware/authMiddleware.js).

### 9.1 System Roles
| Role | Description | Seeded Example |
| :--- | :--- | :--- |
| **`guest`** *(unauthenticated)* | Public visitor with no JWT session cookie or Bearer token. | Any unauthenticated browser / Postman client |
| **`student`** | Enrolled Istanbul University MIS undergraduate (`is_alumni = false`). | `can.ozturk@ogr.iu.edu.tr` |
| **`alumni`** | Graduated MIS alumnus (`is_alumni = true`) able to publish career opportunities and review applicants. | `elif.kaya@alumni.iu.edu.tr`, `mert.aydin@alumni.iu.edu.tr` |
| **`admin`** | Platform administrator with full governance access to `/admin` and `/api/admin/*`. | **Ege Gürkan Atalay** (`egegurkanatalay@ogr.iu.edu.tr`) |

### 9.2 RBAC Access Matrix
| Capability / Route | `guest` | `student` | `alumni` | `admin` |
| :--- | :---: | :---: | :---: | :---: |
| Home (`/`), About (`/about`), Public Job Board (`/jobs`), Announcements (`/announcements`) | ✅ | ✅ | ✅ | ✅ |
| Register (`/register`, `/api/auth/register`) & Login (`/login`, `/api/auth/login`) | ✅ | — | — | — |
| Personal Dashboard (`/dashboard`), Profile (`/profile`), My Applications (`/my-applications`) | ❌ (`302`/`401`) | ✅ | ✅ | ✅ |
| My Job Postings (`/my-jobs`) | ❌ (`302`/`401`) | ✅ | ✅ | ✅ |
| Admin Panel (`/admin`), Role Assignment (`POST /admin/users/:id/role`), Moderation | ❌ (`302`/`401`) | ❌ (`403`) | ❌ (`403`) | ✅ |
| Admin Governance API (`GET /api/admin/overview`, `PATCH /api/admin/users/:id/role`) | ❌ (`401`) | ❌ (`403`) | ❌ (`403`) | ✅ |
| Dynamic Navbar Items (`views/LayoutView.js`) | `Sign In`, `Register` | `Dashboard`, `Profile`, `My Applications`, `Sign Out` | + `My Jobs` | + **`Admin Panel`** badge |
