/**
 * NotFoundView — views/NotFoundView.js
 * Week 07 Task 7 & Week 08 Redesign (DESIGN.md)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class NotFoundView {
  static render404(options = {}) {
    const requestedPath = options.requestedPath || options.path || '/404';
    const reason =
      options.reason ||
      'The requested page or resource could not be found on the Alumni Tracking System.';
    const method = (options.method || 'GET').toUpperCase();

    return renderLayout(
      '404 Not Found',
      `
      <section class="panel" style="margin-top: 1.5rem;">
        <span class="eyebrow">HTTP 404 · 404 Guardian Middleware</span>
        <h1>Page Not Found (404)</h1>
        <p class="lead" style="margin-bottom: 1.5rem;">
          You were redirected to the generic 404 Guardian page because the requested route could not be matched.
        </p>

        <div class="alert alert-error">
          <div style="margin-bottom: 0.45rem;">
            <strong>Requested Route:</strong>
            <code id="diag-path">${escapeHtml(method)} ${escapeHtml(requestedPath)}</code>
          </div>
          <div>
            <strong>Guardian Reason:</strong>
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
      `,
      { ...options, narrow: true }
    );
  }
}

module.exports = NotFoundView;
