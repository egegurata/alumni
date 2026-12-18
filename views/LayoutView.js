/**
 * Shared Editorial Layout Renderer — views/LayoutView.js
 * Week 08 (DESIGN.md) & Week 09 (Dynamic Navigation by User Role)
 *
 * Dynamic menu items by role:
 * - Guest:   Home, Job Postings, Announcements, About, Swagger API, Sign In, Register
 * - Student: Home, Dashboard, Directory, Jobs, Announcements, My Applications, Profile, Sign Out
 * - Alumni:  Home, Dashboard, Directory, Jobs, My Jobs, Announcements, My Applications, Profile, Sign Out
 * - Admin:   Home, Dashboard, Directory, Jobs, Announcements, Profile, [Admin Panel], Sign Out
 */

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildNavItems(currentUser, activePath = '') {
  const isActive = prefix =>
    (prefix === '/' ? activePath === '/' : activePath.startsWith(prefix)) ? 'active' : '';

  if (!currentUser) {
    return `
      <a href="/" class="${isActive('/')}">Home</a>
      <a href="/jobs" class="${isActive('/jobs')}">Job Postings</a>
      <a href="/announcements" class="${isActive('/announcements')}">Announcements</a>
      <a href="/about" class="${isActive('/about')}">About</a>
      <a href="/api/swagger">Swagger API</a>
      <a href="/login" class="${isActive('/login')}">Sign In</a>
      <a href="/register" class="nav-cta ${isActive('/register')}">Register</a>
    `;
  }

  const role = String(currentUser.role || (currentUser.isAlumni ? 'alumni' : 'student')).toLowerCase();
  const isAdmin = role === 'admin';
  const isAlumni = role === 'alumni';

  return `
    <a href="/" class="${isActive('/')}">Home</a>
    <a href="/dashboard" class="${isActive('/dashboard')}">Dashboard</a>
    <a href="/users" class="${isActive('/users')}">Directory</a>
    <a href="/jobs" class="${isActive('/jobs')}">Jobs</a>
    ${(isAlumni || isAdmin) ? `<a href="/my-jobs" class="${isActive('/my-jobs')}">My Jobs</a>` : ''}
    <a href="/announcements" class="${isActive('/announcements')}">Announcements</a>
    <a href="/my-applications" class="${isActive('/my-applications')}">My Applications</a>
    <a href="/profile" class="${isActive('/profile')}">Profile</a>
    ${isAdmin ? `<a href="/admin" class="nav-admin ${isActive('/admin')}">Admin Panel</a>` : ''}
    <span class="nav-user-pill" title="Signed in as ${escapeHtml(currentUser.email)}">
      ${escapeHtml(currentUser.name || currentUser.email)}
      <span class="nav-user-role role-${escapeHtml(role)}">${escapeHtml(role)}</span>
    </span>
    <form action="/logout" method="POST" style="display:inline;">
      <button type="submit" class="nav-btn-link">Sign Out</button>
    </form>
  `;
}

function renderLayout(title, bodyContent, options = {}) {
  const currentUser = options.currentUser || null;
  const activePath = options.activePath || '';
  const narrowClass = options.narrow ? ' container-narrow' : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} · IU MIS Alumni Network</title>
  <link rel="stylesheet" href="/css/design-system.css" />
</head>
<body>
  <header class="site-nav">
    <nav class="nav-inner" aria-label="Primary Navigation">
      <a href="/" class="brand-link">
        <span class="brand-seal" aria-hidden="true">IU</span>
        <span class="brand-text">
          <span class="brand-title">IU MIS Alumni</span>
          <span class="brand-sub">Istanbul University</span>
        </span>
      </a>
      <div class="nav-links">
        ${buildNavItems(currentUser, activePath)}
      </div>
    </nav>
  </header>

  <main class="container${narrowClass}">
    ${bodyContent}
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <strong>IU MIS Alumni Network</strong> · Istanbul University, Department of Management Information Systems · Built by Ege Gürkan Atalay
      </div>
      <div class="footer-links">
        <a href="/about">About</a>
        <a href="/api/swagger">OpenAPI / Swagger</a>
        <a href="/api/health">Health Probe</a>
        <a href="https://github.com/egegurata/alumni" target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

module.exports = {
  escapeHtml,
  renderLayout,
  buildNavItems
};
