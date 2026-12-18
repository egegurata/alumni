# 🎓 Alumni Tracking System (`alumni`)

[![Node.js](https://img.shields.io/badge/Node.js-20_LTS-339933?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose_Ready-2496ED?style=flat&logo=docker&logoColor=white)](./docker-compose.yml)
[![Swagger UI](https://img.shields.io/badge/OpenAPI_3.0-Swagger_UI-85EA2D?style=flat&logo=swagger&logoColor=black)](https://iu-mis-alumni-xxx5.onrender.com/api/swagger)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Render.com-0F766E?style=flat&logo=render&logoColor=white)](https://iu-mis-alumni-xxx5.onrender.com)
[![DDD Spec](https://img.shields.io/badge/Source_of_Truth-ddd.md-10b981?style=flat)](./ddd.md)
[![Brand Identity](https://img.shields.io/badge/Brand-brand.md-0F2342?style=flat)](./brand.md)
[![Design System](https://img.shields.io/badge/Design_System-DESIGN.md-B45309?style=flat)](./DESIGN.md)

A full-stack **Alumni Tracking System** built week by week for the **Web Programming (YBSB3001)** course at **Istanbul University, Department of Management Information Systems (Fall 2026)**, taught by **Assoc. Prof. Dr. Emre Akadal**.

- **Author:** Ege Gürkan Atalay (`egegurkanatalay@ogr.iu.edu.tr`)
- **Live Production App (Render.com):** 👉 **[`https://iu-mis-alumni-xxx5.onrender.com`](https://iu-mis-alumni-xxx5.onrender.com)**
- **Live Swagger API Docs:** 👉 **[`https://iu-mis-alumni-xxx5.onrender.com/api/swagger`](https://iu-mis-alumni-xxx5.onrender.com/api/swagger)**
- **Live Health Check (`PostgreSQL Connected`):** 👉 **[`https://iu-mis-alumni-xxx5.onrender.com/api/health`](https://iu-mis-alumni-xxx5.onrender.com/api/health)**
- **Repository:** [`https://github.com/egegurata/alumni`](https://github.com/egegurata/alumni)
- **Database Design Document (Source of Truth):** 👉 **[`ddd.md`](./ddd.md)**
- **Brand Identity Guidelines:** 👉 **[`brand.md`](./brand.md)**
- **Design System Specification (`VoltAgent/awesome-design-md`):** 👉 **[`DESIGN.md`](./DESIGN.md)**

---

## 🎯 What the System Is & What It Must Do

The **Alumni Tracking System** connects university graduates (`isAlumni: true`) and current students (`isAlumni: false`) in a unified platform. It provides:
1. **Alumni & Student Directory (`users`):** Full CRUD management of member profiles (`name`, `email`, `department`, `graduationYear`, `isAlumni`, `company`, `jobTitle`) via both RESTful JSON APIs (`/api/users`) and Server-Side Rendered HTML views (`/users`).
2. **University & Career Bulletins (`announcements`):** Full CRUD management of institutional notices, career fairs, and homecoming events (`/api/announcements` and `/announcements`).
3. **Alumni Job Postings (`job_postings` — One-to-Many):** Graduates publish job and internship opportunities linked to their user profile (`users.id -> job_postings.user_id`), accessible via nested routes (`/api/users/:id/jobs`), included inside user lookups (`GET /api/users/:id` via `LEFT JOIN`), and managed via `/api/jobs` and `/jobs`. Enforces `JobPosting` rules defined in [`ddd.md`](./ddd.md) (`title` required & max 120 chars, `company` required, `city` and `description` optional).
4. **Candidate Job Applications (`applications` — Many-to-Many Join Table):** Users apply to job postings through the `applications` join table (`POST /api/jobs/:id/applications`), enforcing foreign key existence (`404 Not Found`) and composite uniqueness `UNIQUE (user_id, job_posting_id)` (`409 Conflict` on duplicate application).
5. **Middleware Pipeline & Error Guardians (Week 07):**
   - **Terminal Logger Middleware:** Logs every request with timestamp, method, route, status/response type, and duration (`12:20:30 POST /api/users 201 json 18ms`).
   - **404 Guardian Middleware:** Returns `404` JSON errors with a diagnostic `reason` for API requests, and redirects (`302`) invalid browser requests to the generic [`/404`](./public/404.html) page.
   - **5xx Guardian Middleware & Persistent Error Logs:** Catches unexpected server errors (`500–599`) and malformed JSON payloads (`400`), appends full error telemetry to [`logs/error.logs`](./logs/error.logs), and returns safe client responses with `reason`.
6. **Interactive API Documentation:** Live OpenAPI 3.0 Swagger UI served at [`/api/swagger`](http://localhost:3000/api/swagger).

---

## 💻 Language & Database Choice (Why & One Weakness of Each — Week 01)

In Week 01, we selected our back-end language/runtime and database management system for the fourteen-week term:

| Layer | Chosen Technology | Why We Chose It (Reason) | One Weakness (What It Is Bad At) |
| :--- | :--- | :--- | :--- |
| **Back-End Language & Framework** | **JavaScript (Node.js & Express.js 5)** | Event-driven, non-blocking I/O model handles thousands of concurrent HTTP requests and asynchronous database queries (`async/await`) with minimal overhead; native JSON support and clean routing/middleware syntax make REST API and MVC development fast and transparent. | **Single-threaded Event Loop & Dynamic Typing:** Heavy **CPU-bound** tasks (e.g., complex mathematical computation, image/video encoding) block the single main thread and delay all incoming requests; additionally, dynamic typing allows type errors to slip into runtime unless explicitly validated. |
| **Database (DBMS)** | **PostgreSQL 16** (`postgres:16-alpine`) | Enterprise-grade relational database with strict **ACID** transactions, native enforcement of `PRIMARY KEY`, `FOREIGN KEY` (`ON DELETE CASCADE`), `UNIQUE (user_id, job_posting_id)` composite constraints, and high-performance `LEFT JOIN` & JSON aggregation (`json_agg`). | **Horizontal Write Scaling & Connection Overhead:** Unlike distributed NoSQL stores, PostgreSQL is harder to scale horizontally (write sharding across multiple nodes is complex), and its process-per-connection architecture consumes significant RAM under high concurrency without a connection pooler (`pg.Pool`). |

---

## 📐 Core Repository Rules (Weeks 05–07)

1. **[`ddd.md`](./ddd.md) is the Source of Truth:** Every table, column, type, domain rule (`JobPosting` max 120-char `title`, optional `city` and `description`), key, relation, delete rule (`ON DELETE CASCADE`), and volume is designed first in [`ddd.md`](./ddd.md) before any code or SQL is written.
2. **Tables Change Only Through Migrations:** Never alter database tables manually. Every schema addition travels as a numbered SQL file inside [`migrations/`](./migrations) and is applied via `npm run migrate`. Never edit an old migration that has already run; add a new migration file instead.
3. **`.env` Never Goes to GitHub:** Local secrets and passwords live in `.env` (which is ignored by [`.gitignore`](./.gitignore) and [`.dockerignore`](./.dockerignore)). Only [`.env.example`](./.env.example) (with the exact same keys and placeholder values) is committed to the repository.
4. **One Command Target:** The entire system (Node.js app + PostgreSQL 16 + persistent `pgdata` volume + migrations + seed data) comes up with a single command: `docker compose up`.

---

## 🏛️ Architecture (MVC + Guardian Middleware Pipeline)

To prevent spaghetti code, the codebase strictly follows the **Model–View–Controller (MVC)** pattern wrapped by a **Middleware & Guardian Pipeline**:

```mermaid
flowchart LR
    Client["Browser / Postman"] --> Logger["middleware/loggerMiddleware.js"]
    Logger --> Routes["routes/ (Method + Path)"]
    Routes --> ApiCtrl["controllers/Api*Controller.js (JSON)"]
    Routes --> WebCtrl["controllers/*Controller.js (HTML)"]
    Routes -->|"No route match"| G404["middleware/notFoundGuardian.js (404 + reason / redirect /404)"]
    ApiCtrl -->|"async / await"| Models["models/*.js (Data, Rules & SQL)"]
    WebCtrl -->|"async / await"| Models
    ApiCtrl -->|"next(err)"| G5XX["middleware/serverErrorGuardian.js (5xx Guardian)"]
    WebCtrl -->|"next(err)"| G5XX
    G404 --> ErrorLog[("logs/error.logs")]
    G5XX --> ErrorLog
    Models -->|"pg.Pool (SQL)"| DB[("PostgreSQL 16 (pgdata volume)")]
    WebCtrl --> Views["views/*View.js (HTML Templates)"]
```

### Folders and Files (One Sentence Each — Week 04 & Week 07 Requirement)

- **[`index.js`](./index.js):** Application entry point that mounts `loggerMiddleware`, body parsers, static assets, the HTML view engine, Swagger UI (`/api/swagger`), `/404`, Week 02 utility routes, all MVC routers, `notFoundGuardian`, and `serverErrorGuardian`.
- **[`ddd.md`](./ddd.md):** The Database Design Document serving as the single source of truth for all tables, fields, domain validation rules (`JobPosting`), foreign keys, unique constraints, delete rules (`CASCADE`), and Guardian middleware rules.
- **[`brand.md`](./brand.md):** Institutional brand identity guidelines defining the mission, personas, wordmark, palette psychology, and copywriting voice for IU MIS Alumni Network.
- **[`DESIGN.md`](./DESIGN.md):** Visual design system specification adapted from [`github.com/VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md), documenting color tokens, typography scale, spacing rhythm, and page-by-page redesign architecture.
- **[`swagger.json`](./swagger.json):** OpenAPI 3.0 specification describing every REST endpoint, path parameter, request body schema, and HTTP status code served at `/api/swagger`.
- **[`docker-compose.yml`](./docker-compose.yml):** Multi-container Docker orchestration defining the `web` (Node.js) and `db` (PostgreSQL 16) services along with the persistent `pgdata` named volume.
- **[`Dockerfile`](./Dockerfile):** Container build recipe for the Node.js application that installs dependencies and runs migrations, seeding, and the Express server on startup.
- **[`.env.example`](./.env.example):** Committed environment variable template listing all required configuration keys without exposing real passwords.
- **`middleware/` & `logs/` (Week 07 Request Telemetry & Error Guardians):**
  - **[`middleware/loggerMiddleware.js`](./middleware/loggerMiddleware.js):** Logs every incoming HTTP request on completion to the terminal (`12:20:30 POST /api/users 201 json 18ms`) and records `4xx`/`5xx` events to `logs/error.logs`.
  - **[`middleware/notFoundGuardian.js`](./middleware/notFoundGuardian.js):** 404 Guardian Middleware that returns `404` JSON responses with a diagnostic `reason` for API clients and redirects (`302`) invalid browser requests to `/404`.
  - **[`middleware/serverErrorGuardian.js`](./middleware/serverErrorGuardian.js):** 5xx Guardian Middleware (`(err, req, res, next)`) that catches malformed JSON bodies (`400`) and unexpected `5xx` server errors, logs stack traces to `logs/error.logs`, and returns safe error responses with `reason`.
  - **[`middleware/fileLogger.js`](./middleware/fileLogger.js):** File-logging utility that automatically creates the `logs/` directory and appends timestamped error records to `logs/error.logs`.
  - **[`middleware/index.js`](./middleware/index.js):** Central export module aggregating `loggerMiddleware`, `notFoundGuardian`, `serverErrorGuardian`, and file-logging helpers.
  - **[`logs/error.logs`](./logs/error.logs):** Persistent error log file storing timestamped `4xx` and `5xx` Guardian diagnostics and stack traces.
- **`models/` (Data, Validation Rules & Database Queries):**
  - **[`models/db.js`](./models/db.js):** Centralized PostgreSQL connection pool (`pg.Pool`) that reads environment variables and manages database connections.
  - **[`models/User.js`](./models/User.js):** Holds user data, enforces the mandatory/unique email rule, maintains the monotonically increasing ID counter, and executes SQL queries including the `LEFT JOIN` for a user's job postings.
  - **[`models/Announcement.js`](./models/Announcement.js):** Manages institutional announcement records, validates required fields, and executes CRUD queries against the `announcements` table.
  - **[`models/JobPosting.js`](./models/JobPosting.js):** Manages job posting records (`job_postings`), enforces `ddd.md` rules (`title` required & max 120 chars, `company` required, `city` and `description` optional), verifies foreign key ownership (`user_id -> users.id`), and supports cascade cleanup.
  - **[`models/Application.js`](./models/Application.js):** Manages the `applications` many-to-many join table, verifying user and job existence (`404`) and enforcing the `UNIQUE (user_id, job_posting_id)` rule (`409 Conflict`).
  - **[`models/index.js`](./models/index.js):** Aggregates and exports all domain models and the database connection pool from a single module.
- **`controllers/` (Request Handling & HTTP Status Decisions):**
  - **[`controllers/ApiUserController.js`](./controllers/ApiUserController.js):** Handles JSON API requests for `/api/users`, translating model results and validation/conflict errors into semantic HTTP status codes (`200`, `201`, `204`, `400`, `404`, `409`) with diagnostic `reason` fields.
  - **[`controllers/UserController.js`](./controllers/UserController.js):** Handles browser requests for `/users`, rendering HTML directory tables, edit forms, and individual user profile pages with their job postings.
  - **[`controllers/ApiAnnouncementController.js`](./controllers/ApiAnnouncementController.js):** Handles JSON CRUD requests for `/api/announcements` with proper status codes and `reason` diagnostics.
  - **[`controllers/AnnouncementController.js`](./controllers/AnnouncementController.js):** Handles browser requests for `/announcements`, rendering the HTML management interface and forms.
  - **[`controllers/ApiJobPostingController.js`](./controllers/ApiJobPostingController.js):** Handles JSON requests for both direct (`/api/jobs`) and nested (`/api/users/:id/jobs`) job posting routes.
  - **[`controllers/JobPostingController.js`](./controllers/JobPostingController.js):** Handles browser requests for `/jobs` and `/users/:id/jobs`, rendering the career board and job detail pages.
  - **[`controllers/ApiApplicationController.js`](./controllers/ApiApplicationController.js):** Handles JSON requests for `/api/jobs/:id/applications`, `/api/users/:id/applications`, and `/api/applications`, returning `201`, `404`, or `409` with `reason`.
  - **[`controllers/ApplicationController.js`](./controllers/ApplicationController.js):** Handles browser requests for `/applications`, rendering candidate submission lists and status update forms.
- **`routes/` (The Table of Contents — Method + Path Mapping Only):**
  - **[`routes/apiUser.js`](./routes/apiUser.js):** Maps `/api/users` endpoints to `ApiUserController` and mounts nested `/:userId/jobs` and `/:userId/applications` routers.
  - **[`routes/user.js`](./routes/user.js):** Maps `/users` web endpoints to `UserController` and nested user job/application views.
  - **[`routes/apiAnnouncement.js`](./routes/apiAnnouncement.js):** Maps `/api/announcements` CRUD endpoints to `ApiAnnouncementController`.
  - **[`routes/announcement.js`](./routes/announcement.js):** Maps `/announcements` web endpoints to `AnnouncementController`.
  - **[`routes/apiJobPosting.js`](./routes/apiJobPosting.js):** Maps `/api/jobs` and `/api/users/:userId/jobs` endpoints to `ApiJobPostingController` and mounts nested `/:jobId/applications`.
  - **[`routes/jobPosting.js`](./routes/jobPosting.js):** Maps `/jobs` web endpoints to `JobPostingController`.
  - **[`routes/apiApplication.js`](./routes/apiApplication.js):** Maps `/api/applications` and nested application endpoints to `ApiApplicationController`.
  - **[`routes/application.js`](./routes/application.js):** Maps `/applications` web endpoints to `ApplicationController`.
  - **[`routes/index.js`](./routes/index.js):** Central export module for all route files.
- **`views/` & `public/` (Presentation Layer — Week 08 Unified Editorial Redesign):**
  - **[`public/css/design-system.css`](./public/css/design-system.css):** Global stylesheet implementing all color, typography, button, table, card, and responsive tokens defined in [`DESIGN.md`](./DESIGN.md).
  - **[`views/LayoutView.js`](./views/LayoutView.js):** Shared editorial layout shell providing consistent header navigation, institutional branding, and footer across every web page.
  - **[`views/UserView.js`](./views/UserView.js):** Turns user arrays and single user objects (with their job postings) into redesigned HTML pages (`users.html`, `userDetail.html`, `userEdit.html`).
  - **[`views/AnnouncementView.js`](./views/AnnouncementView.js):** Turns announcement data into HTML pages (`announcements.html`, `announcementDetail.html`, `announcementEdit.html`).
  - **[`views/JobPostingView.js`](./views/JobPostingView.js):** Turns job posting data and applicant lists into HTML pages (`jobs.html`, `jobDetail.html`, `jobEdit.html`).
  - **[`views/ApplicationView.js`](./views/ApplicationView.js):** Turns application records into HTML pages (`applications.html`, `applicationDetail.html`).
  - **[`views/NotFoundView.js`](./views/NotFoundView.js):** Renders the generic 404 Guardian page (`views/404.html`) showing the requested route and diagnostic `reason`.
  - **[`public/index.html`](./public/index.html):** Static home page dashboard served at `GET /`.
  - **[`public/about.html`](./public/about.html):** Static sub-page describing the project and architecture served at `GET /about`.
  - **[`public/404.html`](./public/404.html):** Generic 404 page target served when invalid web routes are redirected to `/404`.
- **`migrations/`, `factories/`, `scripts/` & `test/`:**
  - **[`migrations/001_create_users_and_announcements.sql`](./migrations/001_create_users_and_announcements.sql):** First SQL migration creating the `users` and `announcements` tables, indexes, and `updated_at` triggers.
  - **[`migrations/002_create_job_postings_and_applications.sql`](./migrations/002_create_job_postings_and_applications.sql):** Second SQL migration creating the `job_postings` and `applications` tables with foreign keys (`ON DELETE CASCADE`) and `UNIQUE (user_id, job_posting_id)`.
  - **[`migrations/003_update_job_postings_rules.sql`](./migrations/003_update_job_postings_rules.sql):** Third SQL migration adding optional `city` and `description` rules and enforcing `VARCHAR(120)` (`1..120` chars) on `job_postings.title`.
  - **[`factories/UserFactory.js`](./factories/UserFactory.js):** Generates realistic alumni and student records for seeding and testing.
  - **[`factories/AnnouncementFactory.js`](./factories/AnnouncementFactory.js):** Generates realistic announcement records across valid categories.
  - **[`factories/JobPostingFactory.js`](./factories/JobPostingFactory.js):** Generates realistic job postings linked to existing users.
  - **[`factories/ApplicationFactory.js`](./factories/ApplicationFactory.js):** Generates realistic job applications linking users and job postings.
  - **[`scripts/migrate.js`](./scripts/migrate.js):** Migration runner (`npm run migrate`) that applies pending SQL migrations in alphabetical order.
  - **[`scripts/seed.js`](./scripts/seed.js):** Idempotent database seeder (`npm run seed`) that truncates tables in child-to-parent order, resets ID sequences (`RESTART IDENTITY`), and populates fresh rows.
  - **[`test/`](./test):** Automated test suite using Node's native test runner (`npm test`) verifying every Week 02–07 requirement.

---

## ☁️ Week 11: Live Production Deployment (Render.com · Coolify · Docker · CI/CD)

### 🌐 Verified Live Production Endpoints (Render.com)
- **Portal Home:** [https://iu-mis-alumni-xxx5.onrender.com/](https://iu-mis-alumni-xxx5.onrender.com/)
- **Sign In / Admin Panel:** [https://iu-mis-alumni-xxx5.onrender.com/login](https://iu-mis-alumni-xxx5.onrender.com/login) · [https://iu-mis-alumni-xxx5.onrender.com/admin](https://iu-mis-alumni-xxx5.onrender.com/admin)
- **Swagger UI (OpenAPI 3.0):** [https://iu-mis-alumni-xxx5.onrender.com/api/swagger](https://iu-mis-alumni-xxx5.onrender.com/api/swagger)
- **Health & Database Probe:** [https://iu-mis-alumni-xxx5.onrender.com/api/health](https://iu-mis-alumni-xxx5.onrender.com/api/health) (`database: "connected"`)
- **Outbound Services Status (`Mailtrap SMTP` + `Open-Meteo`):** [https://iu-mis-alumni-xxx5.onrender.com/api/services/status](https://iu-mis-alumni-xxx5.onrender.com/api/services/status)

The application is hardened for zero-cost cloud production deployment with `trust proxy`, HTTPS-aware cookies, automatic SSL database negotiation (`models/db.js`), a non-destructive bootstrapper (`npm run bootstrap`), liveness/health probes (`/api/live`, `/api/health`), and GitHub Actions CI ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)).

### Option 1: One-Click Deploy on Render.com (`docker-compose.yml` ➔ [`render.yaml`](./render.yaml))
Our multi-container [`docker-compose.yml`](./docker-compose.yml) has been translated directly into a Render Infrastructure-as-Code Blueprint at **[`render.yaml`](./render.yaml)** (free Node.js web service + free managed PostgreSQL database `iu-mis-alumni-db` wired via `DATABASE_URL`):

1. Click **Deploy to Render**: 👉 **[https://render.com/deploy?repo=https://github.com/egegurata/alumni](https://render.com/deploy?repo=https://github.com/egegurata/alumni)** (or open Render Dashboard ➔ **New +** ➔ **Blueprint** ➔ connect `egegurata/alumni`).
2. Render automatically reads [`render.yaml`](./render.yaml), provisions the PostgreSQL database, generates `JWT_SECRET`, runs `npm run bootstrap && npm start`, and verifies `/api/health`.
3. Optionally paste your Mailtrap (`MAIL_USER`, `MAIL_PASS`) and Cloudinary keys in the Render Environment tab.

### Option 2: Self-Hosted PaaS Deploy on Coolify (`Project -> GitHub -> Repo -> Deploy`)
1. Open Coolify Dashboard ➔ **Projects** ➔ **+ Add Project** (`IU-MIS-Alumni`) ➔ **+ New Resource** ➔ **Public Repository / GitHub App** (`https://github.com/egegurata/alumni`, branch `main`).
2. Select **Docker Compose** (uses [`docker-compose.yml`](./docker-compose.yml) with `web` + `db` PostgreSQL 16 + `pgdata` volume) or **Dockerfile** (uses [`Dockerfile`](./Dockerfile) with built-in `HEALTHCHECK` on `/api/live`).
3. Configure `JWT_SECRET`, `MAIL_USER`, and `MAIL_PASS` in Coolify Environment Variables and click **Deploy**.

### Cloud Database Compatibility Note
- Because our DBMS is **PostgreSQL 16** (chosen in Week 01), [`models/db.js`](./models/db.js) automatically enables TLS/SSL when connecting to **Render PostgreSQL**, **Neon**, **Supabase**, or any cloud `DATABASE_URL` with `DB_SSL=true`. *(Projects built on MySQL use **TiDB Cloud** as the free managed equivalent.)*

---

## 🔌 Week 10: Layered Architecture (`Controller -> Service -> Provider`) & Outbound Services

To keep vendor-specific SDKs and HTTP/SMTP calls isolated from Express controllers, all external integrations strictly follow the **3-tier layer flow**:

```mermaid
flowchart LR
    Controller["Controller Layer (AuthController, AdminController, MemberController, ApiServiceController)"] --> Service["Service Layer (services/MailService.js, MediaService.js, WeatherService.js)"]
    Service --> Provider["Provider Layer (providers/MailtrapProvider.js, CloudinaryProvider.js, OpenMeteoProvider.js)"]
    Provider --> Mailtrap[("Mailtrap SMTP / API (mailtrap.io)")]
    Provider --> Cloudinary[("Cloudinary Media API (cloudinary.com)")]
    Provider --> OpenMeteo[("Open-Meteo Public API (api.open-meteo.com)")]
```

### Architectural Layers
1. **Controller Layer (`controllers/`):** Parses HTTP requests, validates authentication/RBAC, calls the Service layer, and formats JSON/HTML responses. Never imports `nodemailer` or external API endpoints directly.
2. **Service Layer (`services/`):** Encapsulates business orchestration and domain templates (`MailService`, `MediaService`, `WeatherService`).
3. **Provider Layer (`providers/`):** Thin vendor adapters (`MailtrapProvider`, `CloudinaryProvider`, `OpenMeteoProvider`) that speak SMTP/REST to external platforms and handle graceful fallbacks when optional credentials are not yet set.

### Outbound Services Integrated
1. **Mailing (`MailService -> MailtrapProvider` — `mailtrap.io`):**
   - Configured via `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM` (or `MAILTRAP_API_TOKEN`) in `.env`.
   - **Admin Mail Test Console:** Admins can test live email delivery directly inside `/admin` (`POST /admin/mail-test` & `POST /api/admin/mail-test`) and view recent delivery telemetry (`logs/mail.logs`).
   - **Registration Welcome & Verification Email:** Automatically dispatched on `POST /register` and `POST /api/auth/register` with a verification link (`/verify-email?token=...`).
   - **Password Reset Email:** Triggered via `/forgot-password` (`POST /forgot-password`, `POST /api/auth/forgot-password`) with a 1-hour secure hex token and reset form (`/reset-password?token=...`).
2. **Cloud Media & Avatar Storage (`MediaService -> CloudinaryProvider` — `cloudinary.com`):**
   - Powers user profile avatars on `/profile` (`GET /api/services/media-status`) with Cloudinary signed upload support and automatic DiceBear SVG initials fallback.
3. **Live Campus Weather (`WeatherService -> OpenMeteoProvider` — `api.open-meteo.com`):**
   - Free, keyless external REST API delivering real-time Istanbul University Beyazıt Campus weather on `/dashboard`, `/admin`, and `GET /api/services/campus-weather` (with 10-minute in-memory cache and offline fallback).

---

## 🔐 Week 09: Authentication, Authorization (RBAC) & Admin Panel

The platform implements stateless **JWT authentication** (`jsonwebtoken`) paired with **bcryptjs** password hashing, **HttpOnly** session cookies (`alumni_token`), and `Authorization: Bearer <token>` headers for API clients.

### Roles & Permissions (Defined in [`ddd.md`](./ddd.md#9-users-roles--role-based-access-control-rbac--week-09))
- **`guest`**: Public access to `/`, `/about`, `/jobs`, `/announcements`, `/login`, `/register`.
- **`student` / `alumni`**: Full access to user-specific pages (`/dashboard`, `/profile`, `/my-jobs`, `/my-applications`, `/api/auth/me`).
- **`admin`**: Full access to the **Admin Panel** (`/admin` and `/api/admin/*`) to manage user roles, moderate job postings, inspect `logs/error.logs`, and run outbound service tests.
  - Seeded Admin Account: **`egegurkanatalay@ogr.iu.edu.tr`** (`role: 'admin'`, default password: `Admin123!`).
  - Seeded Alumni Account: **`elif.kaya@alumni.iu.edu.tr`** (`role: 'alumni'`, default password: `Alumni123!`).

### Auth Middleware ([`middleware/authMiddleware.js`](./middleware/authMiddleware.js))
- `attachUser`: Decodes JWT from `alumni_token` cookie or `Authorization: Bearer` header on every request to power **dynamic role-based navigation** (`views/LayoutView.js`).
- `requireAuth`: Blocks unauthenticated access (`401 Unauthorized` JSON for `/api/*`, `302 Redirect` to `/login?next=...` for browser requests).
- `requireRole(...roles)` / `requireAdmin`: Enforces RBAC (`403 Forbidden` JSON for API, `403 Access Denied` HTML view for browser requests).

### Auth, Member & Admin Routes
| Method & Path | Access | Description |
| :--- | :---: | :--- |
| `GET` / `POST /register` & `POST /api/auth/register` | Public | Register a new `student` or `alumni` account with hashed password |
| `GET` / `POST /login` & `POST /api/auth/login` | Public | Authenticate credentials and issue JWT cookie + Bearer token |
| `POST /logout` & `POST /api/auth/logout` | Public | Clear session cookie |
| `GET /api/auth/me` | Authenticated | Return current authenticated user profile |
| `GET /dashboard` | Authenticated | Personal member dashboard (own jobs, own applications, announcements) |
| `GET` / `POST /profile` | Authenticated | View and update personal profile & avatar |
| `GET` / `POST /my-jobs` | Authenticated | View and publish job postings owned by the signed-in user |
| `GET /my-applications` | Authenticated | Track personal job applications |
| `GET /admin` | **Admin Only** | Admin Panel (KPIs, role assignment, job moderation, `logs/error.logs`) |
| `GET /api/admin/overview` & `PATCH /api/admin/users/:id/role` | **Admin Only** | Programmatic admin governance endpoints |

---

## 🎨 Week 08: Brand Identity & Editorial Design System

- **Temporary Branch Workflow:** Created temporary branch `design-my-homepage` to prototype homepage layout direction, then returned cleanly to `main` to build the canonical design system.
- **Brand Strategy:** Full institutional brand guidelines documented in 👉 **[`brand.md`](./brand.md)**.
- **Design System Reference:** Adapted from [`github.com/VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md) (warm editorial parchment canvas + precision navy data typography) and specified in 👉 **[`DESIGN.md`](./DESIGN.md)**.
- **Page-by-Page Redesign:** Every page (`/`, `/about`, `/users`, `/users/:id`, `/users/:id/edit`, `/announcements`, `/announcements/:id`, `/announcements/:id/edit`, `/jobs`, `/jobs/:id`, `/jobs/:id/edit`, `/applications`, `/applications/:id`, `/404`) was rebuilt on [`public/css/design-system.css`](./public/css/design-system.css) and [`views/LayoutView.js`](./views/LayoutView.js).

---

## 🛡️ Week 07: Logger Middleware, Error Guardians & Invalid Postman Requests

### 1. Terminal Logger Middleware (`middleware/loggerMiddleware.js`)
Every HTTP request is logged to the terminal on response completion in the format:
```text
time     method route                          status res.type duration
12:20:30 POST   /api/users                     201    json     18ms
12:20:31 POST   /api/users/1/jobs              400    json     4ms
12:20:32 GET    /api/unknown-route             404    json     2ms
12:20:35 GET    /invalid-page                  302    redirect 1ms
12:20:35 GET    /404?path=%2Finvalid-page...   404    html     3ms
```

### 2. Invalid Requests Tested on Postman (Task 1 & Task 2)
| Postman Test Case | Request | Expected Status & Guardian Response |
| :--- | :--- | :--- |
| **Missing `JobPosting.title`** | `POST /api/users/1/jobs` with `{ "company": "Acme" }` | `400 Bad Request` (`reason`: `title is required`) |
| **`JobPosting.title` > 120 chars** | `POST /api/users/1/jobs` with 121-char `title` | `400 Bad Request` (`reason`: `title exceeds the maximum allowed length of 120 characters`) |
| **Missing `JobPosting.company`** | `POST /api/users/1/jobs` with `{ "title": "Backend Dev" }` | `400 Bad Request` (`reason`: `company is required`) |
| **Optional `city` & `description`** | `POST /api/users/1/jobs` with `{ "title": "SWE", "company": "Acme" }` | `201 Created` (`city: null`, `description: null`) |
| **Malformed JSON Syntax** | `POST /api/users` with `{"name": "Broken"` | `400 Bad Request` caught by `serverErrorGuardian` (`400_BAD_JSON`) |
| **Unknown API Route** | `GET /api/nonexistent` | `404 Not Found` JSON with `reason` from `notFoundGuardian` |
| **Missing `:id` on DELETE** | `DELETE /api/users` | `404 Not Found` JSON with `reason` explaining `:id` is required |
| **Singular Noun Typo** | `GET /api/user` | `404 Not Found` JSON with `reason` suggesting `/api/users` |
| **Invalid Browser URL** | `GET /this-page-does-not-exist` | `302 Redirect` ➔ `/404?path=...&reason=...` (renders `404.html` with status `404`) |
| **Simulated 5xx Crash** | `GET /api/error-test` | `500 Internal Server Error` with `reason`, logged to `logs/error.logs` |

---

## 🚀 How to Run the Project from Zero

A stranger can run the entire project from this README alone using either **Docker Compose (One Command)** or **Step-by-Step Local Setup**:

### Option A: One Command with Docker Compose (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/egegurata/alumni.git
cd alumni

# 2. Create your local .env from the template
cp .env.example .env

# 3. Start the entire system (PostgreSQL + Migrations + Seed + Web Server)
docker compose up --build
```

- **Volume Persistence Check (Week 05):**
  - `docker compose down`: Stops containers, but all database rows **survive** inside the `pgdata` named volume.
  - `docker compose down -v`: Stops containers **and deletes** the `pgdata` volume and tables until `migrate` and `seed` run again.

---

### Option B: Step-by-Step Setup (Before the Midterm Checklist — Week 06)

```bash
# 1. Clone the repository
git clone https://github.com/egegurata/alumni.git
cd alumni

# 2. Install Node.js dependencies
npm install

# 3. Copy the environment variable template
cp .env.example .env

# 4. Start the PostgreSQL database container in the background
docker compose up -d db

# 5. Run SQL migrations to build the tables from ddd.md
npm run migrate

# 6. Run the seeder (empties tables in the right order, resets ID counters, and seeds rows; safe to run twice!)
npm run seed

# 7. Start the Express application server
npm start
```

The server will be live at **`http://localhost:3000`**:
- **Home Page:** [http://localhost:3000/](http://localhost:3000/)
- **About Page:** [http://localhost:3000/about](http://localhost:3000/about)
- **Generic 404 Page:** [http://localhost:3000/404](http://localhost:3000/404)
- **Users & Alumni Web UI:** [http://localhost:3000/users](http://localhost:3000/users)
- **Announcements Web UI:** [http://localhost:3000/announcements](http://localhost:3000/announcements)
- **Job Postings Web UI:** [http://localhost:3000/jobs](http://localhost:3000/jobs)
- **Applications Web UI:** [http://localhost:3000/applications](http://localhost:3000/applications)
- **Interactive Swagger UI:** [http://localhost:3000/api/swagger](http://localhost:3000/api/swagger)

---

## 🔌 Complete Route & API Reference (Weeks 02–07)

| Week | Method & Path | Description | Status Codes |
| :---: | :--- | :--- | :--- |
| **W02** | `GET /` | Landing home page (`public/index.html`) | `200 OK` |
| **W02** | `GET /about` | Static About sub-page (`public/about.html`) | `200 OK` |
| **W02** | `GET /hello` | Answers `Hello, World!` | `200 OK` |
| **W02** | `GET /hello/:name` | `/hello/Emre` answers `Hello, Emre!` | `200 OK` |
| **W02** | `GET /sum/:a/:b` | `/sum/3/4` answers `7`; `/sum/3/banana` answers `400` | `200 OK`, `400 Bad Request` |
| **W03** | `GET /api/health` | Answers `{ "status": "ok", "uptime": ... }` | `200 OK` |
| **W03** | `GET /api/swagger` | Interactive OpenAPI 3.0 Swagger UI | `200 OK` |
| **W03–06**| `GET /api/users` | Lists all users (`isAlumni`, `graduationYear`) | `200 OK` |
| **W03–05**| `POST /api/users` | Creates a user (`400` if no email, `409` if duplicate email) | `201 Created`, `400`, `409 Conflict` |
| **W06** | `GET /api/users/:id` | Returns user with `"jobs": [...]` inside (`LEFT JOIN`) | `200 OK`, `404 Not Found` |
| **W03–05**| `PATCH /api/users/:id` | Updates only sent fields; converts `:id` to number | `200 OK`, `400`, `404`, `409` |
| **W04–05**| `PUT /api/users/:id` | Replaces full user record | `200 OK`, `400`, `404`, `409` |
| **W03 & 06**| `DELETE /api/users/:id`| Deletes user (cascades to jobs & applications), **no body** | `204 No Content`, `404 Not Found` |
| **W04** | `GET /users` & `POST /users` | HTML table & form for managing users | `200 OK`, `302 Redirect` |
| **W06** | `GET /users/:id` | HTML profile page for one user with their job postings | `200 OK`, `404 Not Found` |
| **W04–05**| `GET / POST / PATCH / DELETE /api/announcements` | Full REST CRUD for announcements | `200`, `201`, `204`, `400`, `404` |
| **W04** | `GET / POST /announcements` | HTML interface for managing announcements | `200 OK`, `302 Redirect` |
| **W06–07**| `GET /api/users/:id/jobs` | Nested route: lists job postings of user `:id` | `200 OK`, `404 Not Found` |
| **W06–07**| `POST /api/users/:id/jobs` | Nested route: creates job posting (`title` <= 120 chars, `company` req, `city`/`description` op) | `201 Created`, `400`, `404 Not Found` |
| **W06–07**| `GET / POST / PATCH / DELETE /api/jobs` | Direct REST CRUD for job postings | `200`, `201`, `204`, `400`, `404` |
| **W06** | `POST /api/jobs/:id/applications` | Apply to job (`201`, `409` second time, `404` no job/user) | `201 Created`, `400`, `404`, `409 Conflict` |
| **W06** | `GET /api/jobs/:id/applications` | Lists all applicants/applications for job `:id` | `200 OK`, `404 Not Found` |
| **W06** | `GET /api/users/:id/applications` | Lists all applications submitted by user `:id` | `200 OK`, `404 Not Found` |
| **W07** | `GET /404` | Generic 404 Guardian page (redirect target for invalid web routes) | `404 Not Found` |
| **W07** | `GET /api/error-test` | Diagnostic endpoint triggering `serverErrorGuardian` (`5xx`) | `500 Internal Server Error` |

---

## 🧪 Running Automated Tests

```bash
npm test
```

---

*Built with care by **Ege Gürkan Atalay** — Istanbul University, MIS (Fall 2026).*
