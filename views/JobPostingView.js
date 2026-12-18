/**
 * JobPostingView — views/JobPostingView.js
 * Week 06, Week 07 (JobPosting rules), Week 08 (DESIGN.md Redesign)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class JobPostingView {
  static renderJobs(jobs = [], options = {}) {
    const users = options.users || [];
    const currentUser = options.currentUser || null;
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">Operation completed (${escapeHtml(options.success)}).</div>` : '');

    const userOptions = users.map(u => `<option value="${u.id}" ${currentUser && currentUser.id === u.id ? 'selected' : ''}>#${u.id} — ${escapeHtml(u.name)}</option>`).join('');

    const rows = jobs.map(j => `
      <tr>
        <td><code>#${j.id}</code></td>
        <td>
          <a href="/jobs/${j.id}" style="font-weight: 600; color: var(--bg-navy);">${escapeHtml(j.title)}</a>
          ${j.salary ? `<div class="field-hint">${escapeHtml(j.salary)}</div>` : ''}
        </td>
        <td>${escapeHtml(j.company)}</td>
        <td>${escapeHtml(j.city || j.location || 'Unspecified')}</td>
        <td><span class="badge badge-active">${escapeHtml(j.jobType)}</span></td>
        <td><a href="/users/${j.user_id}">User #${j.user_id}</a></td>
        <td class="actions">
          <a href="/jobs/${j.id}" class="btn btn-secondary btn-sm">Details &amp; Apply</a>
          <a href="/jobs/${j.id}/edit" class="btn btn-secondary btn-sm">Edit</a>
          <form action="/jobs/${j.id}/delete" method="POST" style="display:inline;">
            <button type="submit" class="btn btn-danger btn-sm">Delete</button>
          </form>
        </td>
      </tr>
    `).join('');

    return renderLayout(
      'Job Postings Board',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Career Board · One-to-Many</span>
          <h1>Alumni Job Postings Board</h1>
          <p class="lead">Career and internship opportunities published by MIS graduates (<code>job_postings.user_id -&gt; users.id</code>). Rules: <code>title</code> required (max 120 chars), <code>company</code> required, <code>city</code> &amp; <code>description</code> optional.</p>
        </div>
      </div>

      ${flash}

      <section class="panel">
        <h2>Publish New Job Posting</h2>
        <form action="/jobs" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Posted By User (FK: user_id) *</label>
              <select name="user_id" required>
                ${userOptions || '<option value="1">User #1</option>'}
              </select>
            </div>
            <div class="form-field">
              <label>Job Title * (max 120 chars)</label>
              <input type="text" name="title" maxlength="120" required placeholder="e.g. Junior Backend Developer" />
            </div>
            <div class="form-field">
              <label>Company *</label>
              <input type="text" name="company" required placeholder="e.g. TechNova Cloud" />
            </div>
            <div class="form-field">
              <label>City (optional)</label>
              <input type="text" name="city" placeholder="e.g. Istanbul (Hybrid)" />
            </div>
            <div class="form-field">
              <label>Job Type</label>
              <select name="jobType">
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div class="form-field">
              <label>Salary (optional)</label>
              <input type="text" name="salary" placeholder="e.g. $50,000" />
            </div>
          </div>
          <div class="form-field" style="margin-top: 1rem;">
            <label>Description (optional)</label>
            <textarea name="description" rows="2" placeholder="Optional role summary and responsibilities..."></textarea>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn">Publish Job Posting</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>Active Opportunities (${jobs.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Company</th>
                <th>City</th>
                <th>Type</th>
                <th>Owner</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="7">No job postings found.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/jobs' }
    );
  }

  static renderJobDetail(job = {}, options = {}) {
    const applications = options.applications || [];
    const users = options.users || [];
    const currentUser = options.currentUser || null;
    const userOptions = users.map(u => `<option value="${u.id}" ${currentUser && currentUser.id === u.id ? 'selected' : ''}>#${u.id} — ${escapeHtml(u.name)}</option>`).join('');

    const appRows = applications.map(a => `
      <tr>
        <td><code>#${a.id}</code></td>
        <td><a href="/users/${a.user_id}">User #${a.user_id} ${a.user ? `(${escapeHtml(a.user.name)})` : ''}</a></td>
        <td><span class="badge badge-info">${escapeHtml(a.status)}</span></td>
        <td>${escapeHtml(a.coverNote || '—')}</td>
      </tr>
    `).join('');

    return renderLayout(
      job.title || 'Job Detail',
      `
      <div style="margin-bottom: 1rem;">
        <a href="/jobs" class="btn btn-secondary btn-sm">&larr; Back to Job Board</a>
      </div>

      <section class="panel">
        <span class="badge badge-active" style="margin-bottom: 0.65rem;">${escapeHtml(job.jobType)}</span>
        <span class="badge" style="margin-left: 0.35rem;">${escapeHtml(job.status || 'Active')}</span>
        <h1>${escapeHtml(job.title)}</h1>
        <div class="meta-row">
          <span><strong>Company:</strong> ${escapeHtml(job.company)}</span>
          <span><strong>City:</strong> ${escapeHtml(job.city || job.location || 'Unspecified')}</span>
          <span><strong>Posted by:</strong> <a href="/users/${job.user_id}">User #${job.user_id}${job.user ? ` (${escapeHtml(job.user.name)})` : ''}</a></span>
          ${job.salary ? `<span><strong>Salary:</strong> ${escapeHtml(job.salary)}</span>` : ''}
        </div>
        <p style="font-size: 1rem; color: var(--ink-primary); margin-top: 0.75rem;">
          ${escapeHtml(job.description || 'No additional description provided.')}
        </p>
      </section>

      <section class="panel">
        <h2>Apply to This Job Posting</h2>
        <form action="/jobs/${job.id}/applications" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Applicant User *</label>
              <select name="user_id" required>
                ${userOptions || '<option value="1">User #1</option>'}
              </select>
            </div>
            <div class="form-field">
              <label>Cover Note</label>
              <input type="text" name="coverNote" placeholder="Why are you a great fit for this role?" />
            </div>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn btn-gold">Submit Application</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>Applicants for Job #${job.id} (${applications.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>App ID</th>
                <th>Applicant</th>
                <th>Status</th>
                <th>Cover Note</th>
              </tr>
            </thead>
            <tbody>
              ${appRows || '<tr><td colspan="4">No applications received yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/jobs' }
    );
  }

  static renderJobEdit(job = {}, options = {}) {
    return renderLayout(
      `Edit Job #${job.id}`,
      `
      <div style="margin-bottom: 1rem;">
        <a href="/jobs/${job.id}" class="btn btn-secondary btn-sm">&larr; Back to Job</a>
      </div>
      <section class="panel">
        <span class="eyebrow">Update Opportunity</span>
        <h1>Edit Job Posting #${job.id}</h1>
        <form action="/jobs/${job.id}/edit" method="POST" style="margin-top: 1.25rem;">
          <div class="form-grid">
            <div class="form-field">
              <label>Title * (max 120 chars)</label>
              <input type="text" name="title" maxlength="120" value="${escapeHtml(job.title)}" required />
            </div>
            <div class="form-field">
              <label>Company *</label>
              <input type="text" name="company" value="${escapeHtml(job.company)}" required />
            </div>
            <div class="form-field">
              <label>City (optional)</label>
              <input type="text" name="city" value="${escapeHtml(job.city || job.location || '')}" />
            </div>
            <div class="form-field">
              <label>Status</label>
              <select name="status">
                <option value="Active" ${job.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Closed" ${job.status === 'Closed' ? 'selected' : ''}>Closed</option>
                <option value="Draft" ${job.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>
          <div class="form-field" style="margin-top: 1rem;">
            <label>Description (optional)</label>
            <textarea name="description" rows="3">${escapeHtml(job.description || '')}</textarea>
          </div>
          <div class="actions" style="margin-top: 1.25rem;">
            <button type="submit" class="btn">Save Changes</button>
            <a href="/jobs/${job.id}" class="btn btn-secondary">Cancel</a>
          </div>
        </form>
      </section>
      `,
      { ...options, activePath: '/jobs', narrow: true }
    );
  }
}

module.exports = JobPostingView;
