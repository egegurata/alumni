/**
 * ApplicationView — views/ApplicationView.js
 * Week 06 (Many-to-Many Join Table) & Week 08 (DESIGN.md Redesign)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class ApplicationView {
  static renderApplications(applications = [], options = {}) {
    const users = options.users || [];
    const jobs = options.jobs || [];

    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">Operation completed (${escapeHtml(options.success)}).</div>` : '');

    const userOptions = users.map(u => `<option value="${u.id}">#${u.id} — ${escapeHtml(u.name)}</option>`).join('');
    const jobOptions = jobs.map(j => `<option value="${j.id}">#${j.id} — ${escapeHtml(j.title)} (${escapeHtml(j.company)})</option>`).join('');

    const rows = applications.map(a => `
      <tr>
        <td><code>#${a.id}</code></td>
        <td><a href="/users/${a.user_id}" style="font-weight: 600;">User #${a.user_id} ${a.user ? `— ${escapeHtml(a.user.name)}` : ''}</a></td>
        <td><a href="/jobs/${a.job_posting_id}" style="font-weight: 600; color: var(--bg-navy);">Job #${a.job_posting_id} ${a.jobPosting ? `— ${escapeHtml(a.jobPosting.title)}` : ''}</a></td>
        <td><span class="badge badge-info">${escapeHtml(a.status)}</span></td>
        <td>${escapeHtml(a.coverNote || '—')}</td>
        <td class="actions">
          <a href="/applications/${a.id}" class="btn btn-secondary btn-sm">Review</a>
          <form action="/applications/${a.id}/delete" method="POST" style="display:inline;">
            <button type="submit" class="btn btn-danger btn-sm">Withdraw</button>
          </form>
        </td>
      </tr>
    `).join('');

    return renderLayout(
      'Job Applications',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Many-to-Many Join Table</span>
          <h1>Candidate Applications</h1>
          <p class="lead">
            Connects <code>users</code> and <code>job_postings</code> with <code>UNIQUE(user_id, job_posting_id)</code> enforcement (duplicate submissions return <code>409 Conflict</code>).
          </p>
        </div>
      </div>

      ${flash}

      <section class="panel">
        <h2>Submit New Application</h2>
        <form action="/applications" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Candidate User (user_id) *</label>
              <select name="user_id" required>
                ${userOptions || '<option value="1">User #1</option>'}
              </select>
            </div>
            <div class="form-field">
              <label>Target Job Posting (job_posting_id) *</label>
              <select name="job_posting_id" required>
                ${jobOptions || '<option value="1">Job #1</option>'}
              </select>
            </div>
            <div class="form-field">
              <label>Status</label>
              <select name="status">
                <option value="applied">applied</option>
                <option value="interview">interview</option>
                <option value="accepted">accepted</option>
                <option value="rejected">rejected</option>
              </select>
            </div>
            <div class="form-field">
              <label>Cover Note</label>
              <input type="text" name="coverNote" placeholder="Brief introduction..." />
            </div>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn">Submit Application</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>Applications (${applications.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Applicant</th>
                <th>Job Posting</th>
                <th>Status</th>
                <th>Cover Note</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="6">No applications found.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/applications' }
    );
  }

  static renderApplicationDetail(application = {}, options = {}) {
    return renderLayout(
      `Application #${application.id}`,
      `
      <div style="margin-bottom: 1rem;">
        <a href="/applications" class="btn btn-secondary btn-sm">&larr; Back to Applications</a>
      </div>
      <section class="panel">
        <span class="eyebrow">Application Review</span>
        <h1>Application #${application.id}</h1>
        <div class="meta-row">
          <span><strong>Applicant:</strong> <a href="/users/${application.user_id}">User #${application.user_id}${application.user ? ` (${escapeHtml(application.user.name)})` : ''}</a></span>
          <span><strong>Job Posting:</strong> <a href="/jobs/${application.job_posting_id}">Job #${application.job_posting_id}${application.jobPosting ? ` (${escapeHtml(application.jobPosting.title)})` : ''}</a></span>
          <span><strong>Status:</strong> <span class="badge badge-info">${escapeHtml(application.status)}</span></span>
        </div>
        <p style="margin-top: 0.75rem;"><strong>Cover Note:</strong> ${escapeHtml(application.coverNote || 'None')}</p>

        <form action="/applications/${application.id}/edit" method="POST" style="margin-top: 1.5rem;">
          <div class="form-grid">
            <div class="form-field">
              <label>Update Application Status</label>
              <select name="status">
                <option value="applied" ${application.status === 'applied' ? 'selected' : ''}>applied</option>
                <option value="interview" ${application.status === 'interview' ? 'selected' : ''}>interview</option>
                <option value="accepted" ${application.status === 'accepted' ? 'selected' : ''}>accepted</option>
                <option value="rejected" ${application.status === 'rejected' ? 'selected' : ''}>rejected</option>
                <option value="withdrawn" ${application.status === 'withdrawn' ? 'selected' : ''}>withdrawn</option>
              </select>
            </div>
          </div>
          <div class="actions" style="margin-top: 1.15rem;">
            <button type="submit" class="btn">Update Status</button>
            <a href="/applications" class="btn btn-secondary">Cancel</a>
          </div>
        </form>
      </section>
      `,
      { ...options, activePath: '/applications', narrow: true }
    );
  }
}

module.exports = ApplicationView;
