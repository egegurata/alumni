/**
 * NotFoundView — views/NotFoundView.js
 * Week 07 Task 7: Define generic 404 page and redirect invalid request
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

class NotFoundView {
  static render404(options = {}) {
    const requestedPath = options.requestedPath || options.path || '/404';
    const reason =
      options.reason ||
      'The requested page or resource could not be found on the Alumni Tracking System.';
    const method = (options.method || 'GET').toUpperCase();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>404 Not Found · Alumni Tracking System</title>
  <style>
    :root {
      --bg: #0f172a;
      --surface: #1e293b;
      --card: #334155;
      --primary: #10b981;
      --accent: #38bdf8;
      --warning: #f59e0b;
      --text: #f8fafc;
      --muted: #94a3b8;
      --border: #475569;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; min-height: 100vh; display: flex; flex-direction: column; }
    nav { background: var(--surface); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-weight: 800; font-size: 1.2rem; color: var(--primary); text-decoration: none; }
    .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; }
    .nav-links a { color: var(--text); text-decoration: none; font-size: 0.95rem; padding: 0.35rem 0.65rem; border-radius: 0.4rem; }
    .container { max-width: 780px; margin: 3.5rem auto; padding: 0 1.5rem; width: 100%; }
    .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 1rem; padding: 2.25rem; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35); }
    .badge { display: inline-block; padding: 0.3rem 0.8rem; border-radius: 999px; font-size: 0.8rem; font-weight: 700; background: rgba(245, 158, 11, 0.2); color: #fbbf24; margin-bottom: 1rem; }
    h1 { font-size: 2.2rem; margin-bottom: 0.5rem; }
    .subtitle { color: var(--muted); margin-bottom: 1.5rem; }
    .diag-box { background: #0f172a; border: 1px solid var(--border); border-left: 4px solid var(--warning); border-radius: 0.6rem; padding: 1rem 1.25rem; margin-bottom: 1.75rem; }
    .diag-row { margin-bottom: 0.5rem; font-size: 0.95rem; }
    .diag-row:last-child { margin-bottom: 0; }
    .diag-label { color: var(--muted); font-weight: 600; margin-right: 0.4rem; }
    code { font-family: 'Fira Code', monospace; color: var(--accent); }
    .actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .btn { display: inline-block; background: var(--primary); color: #052e16; font-weight: 700; padding: 0.65rem 1.2rem; border-radius: 0.5rem; text-decoration: none; font-size: 0.95rem; }
    .btn-secondary { background: var(--card); color: var(--text); }
  </style>
</head>
<body>
  <nav>
    <a href="/" class="brand">🎓 IU MIS · Alumni Tracking System</a>
    <div class="nav-links">
      <a href="/">Home</a>
      <a href="/users">Users</a>
      <a href="/announcements">Announcements</a>
      <a href="/jobs">Job Postings</a>
      <a href="/applications">Applications</a>
      <a href="/api/swagger">Swagger API</a>
    </div>
  </nav>
  <main class="container">
    <section class="panel">
      <span class="badge">HTTP 404 · 404 Guardian Middleware</span>
      <h1>Page Not Found (404)</h1>
      <p class="subtitle">
        You were redirected to the generic 404 Guardian page because the requested route could not be matched.
      </p>
      <div class="diag-box">
        <div class="diag-row">
          <span class="diag-label">Requested Route:</span>
          <code id="diag-path">${escapeHtml(method)} ${escapeHtml(requestedPath)}</code>
        </div>
        <div class="diag-row">
          <span class="diag-label">Guardian Reason:</span>
          <span id="diag-reason">${escapeHtml(reason)}</span>
        </div>
      </div>
      <div class="actions">
        <a href="/" class="btn">&larr; Return to Home</a>
        <a href="/users" class="btn btn-secondary">Users Directory</a>
        <a href="/jobs" class="btn btn-secondary">Job Postings</a>
        <a href="/announcements" class="btn btn-secondary">Announcements</a>
        <a href="/api/swagger" class="btn btn-secondary">Swagger Docs</a>
      </div>
    </section>
  </main>
</body>
</html>`;
  }
}

module.exports = NotFoundView;
