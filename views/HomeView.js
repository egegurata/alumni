/**
 * Home & About Dynamic Views — views/HomeView.js
 * Week 08 (DESIGN.md) & Week 09 (Dynamic Role-Based Navigation on / and /about)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class HomeView {
  static renderHome(options = {}) {
    const currentUser = options.currentUser || null;
    const stats = options.stats || {};
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    const ctaButtons = currentUser
      ? `
        <a href="/dashboard" class="btn">Open My Dashboard</a>
        ${currentUser.role === 'admin' ? '<a href="/admin" class="btn btn-gold">Open Admin Panel</a>' : '<a href="/jobs" class="btn btn-gold">Browse Job Postings</a>'}
        <a href="/profile" class="btn btn-secondary">My Profile</a>
      `
      : `
        <a href="/register" class="btn">Join the Network</a>
        <a href="/login" class="btn btn-gold">Sign In</a>
        <a href="/jobs" class="btn btn-secondary">Browse Job Postings</a>
      `;

    return renderLayout(
      'Home',
      `
      ${flash}
      <section class="hero-section">
        <span class="eyebrow">Istanbul University · Management Information Systems</span>
        <h1 class="hero-title">Connecting MIS Graduates, Students &amp; Career Opportunities.</h1>
        <p class="hero-subtitle">
          An institutional Alumni Tracking &amp; Career Network built with Express.js, PostgreSQL relational persistence,
          role-based access control (RBAC), outbound service providers, and OpenAPI 3.0 documentation.
        </p>
        <div class="hero-actions">
          ${ctaButtons}
        </div>
      </section>

      <section class="kpi-grid" aria-label="Live Portal Metrics">
        <div class="kpi-card">
          <div class="kpi-label">Registered Members</div>
          <div class="kpi-value">${stats.userCount ?? 3}</div>
          <div class="kpi-meta">Alumni, Students &amp; Admins</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Active Job Postings</div>
          <div class="kpi-value">${stats.jobCount ?? 3}</div>
          <div class="kpi-meta">Published by MIS Network</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Bulletins</div>
          <div class="kpi-value">${stats.announcementCount ?? 3}</div>
          <div class="kpi-meta">Events, Career &amp; Academic</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Applications</div>
          <div class="kpi-value">${stats.applicationCount ?? 2}</div>
          <div class="kpi-meta">Many-to-Many Join Table</div>
        </div>
      </section>

      <section class="card-grid">
        <article class="feature-card">
          <div>
            <span class="badge badge-alumni" style="margin-bottom: 0.65rem;">Directory</span>
            <h3>Alumni &amp; Students</h3>
            <p>Explore graduate and undergraduate profiles, graduation cohorts, career paths, and linked job postings.</p>
          </div>
          <a href="/users" class="btn btn-secondary">Open Directory &rarr;</a>
        </article>

        <article class="feature-card">
          <div>
            <span class="badge badge-warning" style="margin-bottom: 0.65rem;">One-to-Many</span>
            <h3>Alumni Job Postings</h3>
            <p>Browse roles and internships shared by MIS graduates with strict <code>ddd.md</code> validation (<code>title &lt;= 120 chars</code>).</p>
          </div>
          <a href="/jobs" class="btn btn-secondary">Browse Job Board &rarr;</a>
        </article>

        <article class="feature-card">
          <div>
            <span class="badge badge-info" style="margin-bottom: 0.65rem;">Bulletins</span>
            <h3>Department Announcements</h3>
            <p>Read university notices, MIS alumni homecoming summits, tech career fairs, and research grants.</p>
          </div>
          <a href="/announcements" class="btn btn-secondary">Read Announcements &rarr;</a>
        </article>

        <article class="feature-card">
          <div>
            <span class="badge badge-alumni" style="margin-bottom: 0.65rem;">RBAC &amp; Auth</span>
            <h3>Member Dashboard &amp; Profile</h3>
            <p>Sign in with JWT-secured authentication to manage your personal profile, track your applications, and post roles.</p>
          </div>
          <a href="${currentUser ? '/dashboard' : '/login'}" class="btn btn-secondary">${currentUser ? 'Open Dashboard' : 'Sign In / Register'} &rarr;</a>
        </article>

        <article class="feature-card">
          <div>
            <span class="badge badge-admin" style="margin-bottom: 0.65rem;">Governance</span>
            <h3>Admin Control Panel</h3>
            <p>Role-protected administration console for user role management, content moderation, error logs, and outbound service testing.</p>
          </div>
          <a href="/admin" class="btn btn-secondary">Admin Panel &rarr;</a>
        </article>

        <article class="feature-card">
          <div>
            <span class="badge" style="margin-bottom: 0.65rem;">OpenAPI 3.0</span>
            <h3>Interactive Swagger API</h3>
            <p>Test RESTful endpoints, Bearer JWT authentication, and Guardian error diagnostics directly in the browser.</p>
          </div>
          <a href="/api/swagger" class="btn btn-secondary">Launch Swagger UI &rarr;</a>
        </article>
      </section>
      `,
      { ...options, activePath: '/' }
    );
  }

  static renderAbout(options = {}) {
    return renderLayout(
      'About',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Institutional Overview</span>
          <h1>About the Alumni Tracking System</h1>
          <p class="lead">
            Architected and developed by <strong>Ege Gürkan Atalay</strong> (<code>egegurkanatalay@ogr.iu.edu.tr</code>)
            for <strong>Web Programming (YBSB3001)</strong> at Istanbul University, Department of Management Information Systems.
          </p>
        </div>
      </div>

      <section class="panel">
        <h2>Engineering Roadmap (Weeks 01–11)</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Week</th>
                <th>Focus</th>
                <th>Implemented Capabilities</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><span class="badge">Week 01–03</span></td><td><strong>Stack, Routing &amp; CRUD</strong></td><td>Node.js + Express 5 + PostgreSQL 16, <code>/hello</code>, <code>/sum/:a/:b</code>, <code>/api/health</code>, <code>/api/users</code> CRUD, Swagger UI.</td></tr>
              <tr><td><span class="badge">Week 04–06</span></td><td><strong>MVC, DB &amp; Relations</strong></td><td><code>ddd.md</code>, Docker Compose <code>pgdata</code>, SQL migrations, factories, idempotent seed, <code>1:N</code> jobs &amp; <code>M:N</code> applications.</td></tr>
              <tr><td><span class="badge">Week 07</span></td><td><strong>Middleware &amp; Guardians</strong></td><td>Terminal request logger, 404 Guardian with <code>reason</code> &amp; <code>/404</code> redirect, 5xx Guardian, <code>logs/error.logs</code>.</td></tr>
              <tr><td><span class="badge">Week 08</span></td><td><strong>Brand &amp; Design System</strong></td><td><code>design-my-homepage</code> branch, <code>brand.md</code>, <code>DESIGN.md</code> (<code>awesome-design-md</code>), unified editorial UI.</td></tr>
              <tr><td><span class="badge badge-info">Week 09</span></td><td><strong>Auth &amp; Authorization</strong></td><td>Register, Login/Logout, JWT &amp; RBAC middleware, Admin Panel (<code>/admin</code>), dynamic role-based nav, personal pages.</td></tr>
              <tr><td><span class="badge badge-alumni">Week 10</span></td><td><strong>Service &amp; Provider Layers</strong></td><td><code>Controller -&gt; Service -&gt; Provider</code> architecture, Mailtrap SMTP/API mailing, Cloudinary media &amp; Open-Meteo campus weather.</td></tr>
              <tr><td><span class="badge badge-warning">Week 11</span></td><td><strong>Cloud Production Deploy</strong></td><td><code>render.yaml</code> blueprint, production <code>Dockerfile</code>, SSL PostgreSQL, safe bootstrapper, and CI/CD workflow.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <div class="actions">
        <a href="/" class="btn">&larr; Back to Home</a>
        <a href="/api/swagger" class="btn btn-secondary">Swagger API</a>
        <a href="/api/health" class="btn btn-secondary">Health Probe</a>
      </div>
      `,
      { ...options, activePath: '/about', narrow: true }
    );
  }
}

module.exports = HomeView;
