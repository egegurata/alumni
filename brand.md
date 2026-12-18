# 🏛️ Brand Identity Guidelines (`brand.md`)

> **Platform Name:** **IU MIS Alumni Network** (`alumni`)  
> **Institution:** Istanbul University · Faculty of Economics · Department of Management Information Systems  
> **Owner:** Ege Gürkan Atalay (`egegurkanatalay@ogr.iu.edu.tr`)  
> **Related Specification:** 👉 **[`DESIGN.md`](./DESIGN.md)** (Visual Tokens, Typography, Layout & Component Architecture)  
> **Return to Documentation:** 👉 **[`README.md`](./README.md)**

---

## 1. Brand Essence & Mission

**IU MIS Alumni Network** bridges generations of Istanbul University Management Information Systems graduates and current students within a single trusted institutional portal.

- **Mission:** Connect MIS graduates, current students, and department coordinators to share verified career opportunities, academic bulletins, mentorship, and lasting professional relationships.
- **Vision:** Become the authoritative, calm, high-trust digital commons for Istanbul University's technology and management community.
- **Brand Promise:** *Clarity over clutter. Institutional trust over social-media noise.*

---

## 2. Brand Archetype & Personality

| Trait | What We Are | What We Are Not |
| :--- | :--- | :--- |
| **Institutional & Trustworthy** | Grounded in Istanbul University's 1453 academic heritage with structured typography and restrained navy/ivory surfaces. | Flashy startup neon gradients, gimmicky pop-ups, or chaotic visual noise. |
| **Editorial & Clear** | Information-dense tables, career cards, and profiles organized with generous whitespace and clear hierarchy. | Cramped admin dashboards with unreadable contrast or cluttered widgets. |
| **Welcoming & Career-Focused** | Encouraging to 1st-year MIS students and respectful of senior alumni leaders' time. | Overly bureaucratic jargon or informal slang. |

---

## 3. Target Personas

1. **Current MIS Student (`role: student`)**
   - *Goals:* Discover alumni career paths, read department announcements, apply to internships and entry-level roles, and track application statuses.
   - *Needs:* Clear onboarding, fast job browsing, transparent application feedback.
2. **Graduated Alumnus (`role: alumni`)**
   - *Goals:* Stay connected with the department, publish job and internship openings for fellow MIS graduates, and review incoming candidates.
   - *Needs:* Effortless job posting creation (`title <= 120 chars`), clean applicant tables, profile customization.
3. **Department / Portal Administrator (`role: admin`)**
   - *Goals:* Govern user roles, moderate announcements and job postings, verify system health, inspect error logs, and test outbound email/service integrations.
   - *Needs:* Secure role-gated Admin Panel (`/admin`), live KPI overview, instant diagnostic tools.
4. **Public Visitor (`guest`)**
   - *Goals:* Learn about the MIS Alumni community, inspect open public notices/roles, and register for an account.

---

## 4. Wordmark & Institutional Signature

- **Primary Wordmark:** `IU MIS · Alumni Network`
- **Compact Mark (Navbar / Emblem):** A geometric monogram crest **`IU`** set inside a rounded deep-navy seal (`#0F2342`) accented with warm heritage gold (`#B45309`).
- **Tagline:** *"Connecting Istanbul University MIS Graduates & Future Leaders."*
- **Footer Attribution:** `Istanbul University · Department of Management Information Systems · Alumni Tracking System`

---

## 5. Brand Palette Psychology

Our palette intentionally departs from generic dark-slate developer templates in favor of an **Academic Editorial** light palette inspired by classic university press publications and modern high-craft software:

- **Heritage Navy (`#0F2342`):** Authority, academic credibility, deep focus. Used for primary actions, wordmark, and key headings.
- **Warm Parchment Canvas (`#FAF9F5`):** Calm, readable, paper-like background that reduces glare during prolonged reading of directories and job descriptions.
- **Pure Ivory Surface (`#FFFFFF`):** Crisp elevated cards, tables, and form panels separated by hairline warm-stone borders (`#E6E0D6`).
- **Academic Gold / Ochre (`#B45309`):** Celebrates Istanbul University's institutional seal and highlights alumni badges, calls to attention, and active markers.
- **Emerald Status (`#0F766E`):** Signals open job postings, accepted applications, verified accounts, and healthy system status.

---

## 6. Voice, Tone & Copywriting Rules

1. **Direct & Action-Oriented Labels:** Use clear verbs (`Publish Job Posting`, `Submit Application`, `Sign In`, `Verify Account`) instead of vague phrases (`Click Here`, `Submit Form`).
2. **Helpful Error Communication:** Never leave users with a dead end. Every `400`, `401`, `403`, `404`, and `500` state explains *what happened* (`reason`) and *what to do next*.
3. **Consistent Terminology:**
   - Use **Alumnus / Alumni** for graduated members (`isAlumni: true`).
   - Use **Student** for enrolled undergraduates (`isAlumni: false`).
   - Use **Job Posting** (not "ad" or "gig") for career listings.
   - Use **Announcement** for institutional notices.
4. **Language Standard:** English for global technical clarity across code, documentation, and portal copy, with proper Turkish spelling for personal and institutional names (e.g., *Ege Gürkan Atalay*, *İstanbul*).
