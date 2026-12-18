---
version: 1.0.0
name: IU-MIS-Alumni-Editorial-Design-System
reference_catalog: "https://github.com/VoltAgent/awesome-design-md"
reference_inspirations:
  - "claude/DESIGN.md (Warm parchment editorial canvas, humanist serif display headings, calm surface hierarchy)"
  - "stripe/DESIGN.md (Precision data layout, deep navy ink, structured hairline cards, tabular figures)"
---

# 🎨 Design System Specification (`DESIGN.md`)

> **Adapted from:** [`github.com/VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md) (`claude` warm editorial canvas + `stripe` structured precision)  
> **Brand Companion:** 👉 **[`brand.md`](./brand.md)**  
> **Stylesheet Implementation:** 👉 **[`public/css/design-system.css`](./public/css/design-system.css)**  
> **Shared Layout Renderer:** 👉 **[`views/LayoutView.js`](./views/LayoutView.js)**  
> **Return to Documentation:** 👉 **[`README.md`](./README.md)**

---

## 1. Visual Theme & Atmosphere

The **IU MIS Alumni Network** interface adopts an **Editorial Academic** light aesthetic:
- **Canvas Polarity:** Warm parchment ivory (`#FAF9F5`) background paired with pure white (`#FFFFFF`) elevated cards and subtle stone borders (`#E6E0D6`).
- **Typographic Voice:** Pairs an editorial serif display face (`Newsreader`, fallback `Georgia`, `serif`) for page titles and hero headlines with a clean humanist sans-serif (`Inter`, fallback `system-ui`, `sans-serif`) for UI controls, tables, and body copy, plus monospace (`JetBrains Mono`) for API paths, IDs, and logs.
- **Spatial Rhythm:** 8px base grid, generous panel padding (`24px–32px`), max content width `1160px`, sticky translucent top navigation bar, and clean horizontal scroll wrappers on all data tables for narrow viewports.

---

## 2. Color Palette & CSS Custom Properties

| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F5` | Primary warm parchment page background |
| `--bg-surface` | `#FFFFFF` | Cards, panels, tables, form containers |
| `--bg-subtle` | `#F3EFE7` | Secondary tinted surfaces, table headers, code chips |
| `--bg-navy` | `#0F2342` | Primary institutional navy (buttons, emblem seal, hero accent) |
| `--bg-navy-hover` | `#1A365D` | Hover state for primary navy actions |
| `--accent-gold` | `#B45309` | Academic heritage amber/gold for alumni highlights & badges |
| `--accent-gold-soft` | `#FEF3C7` | Soft tint background for gold/alumni pill badges |
| `--accent-teal` | `#0F766E` | Open status, success confirmation, healthy probes |
| `--accent-teal-soft` | `#CCFBF1` | Soft tint background for success/active badges |
| `--accent-blue` | `#1D4ED8` | Links, student badges, interactive highlights |
| `--accent-blue-soft` | `#DBEAFE` | Soft tint background for student/info badges |
| `--danger` | `#B91C1C` | Destructive actions (`Delete`, `Withdraw`) and `4xx`/`5xx` alerts |
| `--danger-soft` | `#FEE2E2` | Soft tint background for error alert banners |
| `--ink-primary` | `#141923` | High-contrast primary text (`>= 13:1` on white) |
| `--ink-secondary` | `#475569` | Body descriptions and metadata |
| `--ink-muted` | `#64748B` | Captions, table headers, timestamps |
| `--border-hairline` | `#E6E0D6` | Default 1px structural card and table borders |
| `--border-strong` | `#CBD5E1` | Input borders and elevated container edges |

---

## 3. Typography Scale

| Role | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Hero (`h1.hero-title`)** | `Newsreader, Georgia, serif` | `clamp(2.1rem, 4vw, 3.25rem)` | `600` | `1.1` | `-0.025em` |
| **Page Title (`h1`)** | `Newsreader, Georgia, serif` | `clamp(1.75rem, 2.5vw, 2.3rem)` | `600` | `1.15` | `-0.02em` |
| **Section Heading (`h2`)** | `Newsreader, Georgia, serif` | `1.35rem` | `600` | `1.25` | `-0.015em` |
| **Card Title (`h3`)** | `Inter, system-ui, sans-serif` | `1.05rem` | `700` | `1.35` | `-0.01em` |
| **Body Default** | `Inter, system-ui, sans-serif` | `0.95rem` | `400` | `1.6` | `0` |
| **Table Header / Label** | `Inter, system-ui, sans-serif` | `0.78rem` | `600` | `1.4` | `0.04em` (uppercase) |
| **Monospace / Code / IDs** | `JetBrains Mono, ui-monospace, monospace` | `0.85rem` | `500` | `1.5` | `0` |

---

## 4. Component Patterns

### 4.1 Sticky Navigation Bar
- Translucent ivory surface (`rgba(250, 249, 245, 0.92)`) with `backdrop-filter: blur(12px)` and `1px solid var(--border-hairline)` bottom border.
- Left: Rounded `IU` navy crest seal + serif/bold wordmark (`IU MIS Alumni`).
- Center/Right: Context-aware navigation links (dynamically filtered by user role in Week 09) + crisp pill CTA buttons.

### 4.2 Cards & Panels
- White surface (`#FFFFFF`), `1px solid var(--border-hairline)`, `12px` border-radius, subtle resting shadow (`0 1px 2px rgba(15, 35, 66, 0.04)`).
- Interactive feature cards elevate softly on hover (`translateY(-2px)` + refined shadow `0 10px 24px rgba(15, 35, 66, 0.08)`).

### 4.3 Buttons & Interactive Controls
- **Primary (`.btn-primary`):** Deep navy `#0F2342` background, white text, `8px` radius, `10px 18px` padding.
- **Secondary (`.btn-secondary`):** White background, hairline border, navy text, subtle stone hover.
- **Accent Gold (`.btn-gold`):** Heritage amber `#B45309` for high-priority CTA actions (e.g., Admin Panel, Register).
- **Danger (`.btn-danger`):** Soft red tint or crimson solid for destructive actions.
- **Focus Ring:** Accessible `0 0 0 3px rgba(15, 35, 66, 0.18)` on keyboard focus.

### 4.4 Data Tables & Badges
- Wrapped inside `.table-wrap` (`overflow-x: auto`) to prevent mobile overflow.
- Subtle `#F3EFE7` header strip with uppercase `0.75rem` tracked column labels, clean row separators, and hover row highlight (`#FAF9F5`).
- Tabular numeric alignment (`font-variant-numeric: tabular-nums`) on IDs, graduation years, and counters.

### 4.5 Forms & Alerts
- Responsive `.form-grid` (`repeat(auto-fit, minmax(220px, 1fr))`).
- Clean white inputs with crisp borders, explicit required asterisks, helper hints (e.g., `max 120 chars`), and accessible focus outlines.
- Semantic flash alert banners (`.alert-success`, `.alert-error`, `.alert-info`) with left accent border.

---

## 5. Page-by-Page Redesign Inventory (Week 08)

Every web page in the Alumni Tracking System implements this specification via [`public/css/design-system.css`](./public/css/design-system.css):

1. **Home Page (`/`)** — Editorial hero banner with institutional badge, live platform highlights, and 6 structured capability cards.
2. **About Page (`/about`)** — Institutional overview, developer dossier, and structured weekly architecture timeline.
3. **Users & Alumni Directory (`/users`, `/users/:id`, `/users/:id/edit`)** — Registration form panel, tabular member directory with Alumnus/Student/Admin badges, detailed single-user profile with published jobs & applications, and edit view.
4. **Announcements Board (`/announcements`, `/announcements/:id`, `/announcements/:id/edit`)** — Publishing form, categorized bulletin table, full article reading view, and edit form.
5. **Job Postings Board (`/jobs`, `/jobs/:id`, `/jobs/:id/edit`)** — Career publishing panel enforcing `title <= 120 chars` & optional `city`/`description`, career directory table, job detail + quick-apply form + applicants list.
6. **Applications Tracker (`/applications`, `/applications/:id`)** — Candidate submission panel, relational join table, and status review page.
7. **Generic 404 Guardian Page (`/404`)** — Diagnostic error card with requested route, Guardian reason, and recovery navigation.
