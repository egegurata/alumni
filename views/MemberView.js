/**
 * MemberView — views/MemberView.js
 * Week 09 Task 7: User-Specific Pages (/dashboard, /profile, /my-jobs, /my-applications)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class MemberView {
  static renderDashboard(data = {}, options = {}) {
    const user = data.user || options.currentUser || {};
    const myJobs = data.myJobs || [];
    const myApplications = data.myApplications || [];
    const announcements = data.announcements || [];
    const weather = data.weather || null;

    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    return renderLayout(
      'My Dashboard',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Personal Workspace · Role: ${escapeHtml(user.role || 'student')}</span>
          <h1>Welcome back, ${escapeHtml(user.name)}</h1>
          <p class="lead">${escapeHtml(user.department)} · Class of ${escapeHtml(user.graduationYear)}${user.company ? ` · ${escapeHtml(user.company)}` : ''}</p>
        </div>
        <div class="actions">
          <a href="/profile" class="btn btn-secondary">Edit My Profile</a>
          ${user.role === 'admin' ? '<a href="/admin" class="btn btn-gold">Admin Panel</a>' : ''}
        </div>
      </div>

      ${flash}

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">My Job Postings</div>
          <div class="kpi-value">${myJobs.length}</div>
          <div class="kpi-meta"><a href="/my-jobs">Manage my jobs &rarr;</a></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">My Applications</div>
          <div class="kpi-value">${myApplications.length}</div>
          <div class="kpi-meta"><a href="/my-applications">Track statuses &rarr;</a></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Email Status</div>
          <div class="kpi-value" style="font-size: 1.35rem;">${user.emailVerified ? 'Verified' : 'Unverified'}</div>
          <div class="kpi-meta">${escapeHtml(user.email)}</div>
        </div>
        ${weather ? `
          <div class="kpi-card">
            <div class="kpi-label">Beyazıt Campus</div>
            <div class="kpi-value">${escapeHtml(weather.temperatureC)}°C</div>
            <div class="kpi-meta">${escapeHtml(weather.summary)} (Open-Meteo)</div>
          </div>
        ` : ''}
      </section>

      <div class="card-grid">
        <section class="panel" style="margin-bottom: 0;">
          <h2>My Published Job Postings (${myJobs.length})</h2>
          ${myJobs.length ? `
            <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.7rem;">
              ${myJobs.map(j => `
                <li style="padding-bottom: 0.65rem; border-bottom: 1px solid var(--border-hairline);">
                  <a href="/jobs/${j.id}" style="font-weight: 600; color: var(--bg-navy);">${escapeHtml(j.title)}</a>
                  <div class="field-hint">${escapeHtml(j.company)} · ${escapeHtml(j.city || j.location || 'Unspecified')} · <span class="badge badge-active">${escapeHtml(j.status)}</span></div>
                </li>
              `).join('')}
            </ul>
          ` : '<p class="lead" style="font-size: 0.92rem;">You have not posted any job openings yet.</p>'}
          <div style="margin-top: 1rem;">
            <a href="/my-jobs" class="btn btn-secondary btn-sm">Manage My Jobs &rarr;</a>
          </div>
        </section>

        <section class="panel" style="margin-bottom: 0;">
          <h2>My Submitted Applications (${myApplications.length})</h2>
          ${myApplications.length ? `
            <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.7rem;">
              ${myApplications.map(a => `
                <li style="padding-bottom: 0.65rem; border-bottom: 1px solid var(--border-hairline);">
                  <a href="/jobs/${a.job_posting_id}" style="font-weight: 600; color: var(--bg-navy);">Job #${a.job_posting_id}${a.jobPosting ? ` — ${escapeHtml(a.jobPosting.title)}` : ''}</a>
                  <div class="field-hint">Status: <span class="badge badge-info">${escapeHtml(a.status)}</span></div>
                </li>
              `).join('')}
            </ul>
          ` : '<p class="lead" style="font-size: 0.92rem;">You have not applied to any job postings yet.</p>'}
          <div style="margin-top: 1rem;">
            <a href="/jobs" class="btn btn-secondary btn-sm">Browse Open Roles &rarr;</a>
          </div>
        </section>
      </div>

      <section class="panel" style="margin-top: 1.5rem;">
        <h2>Latest Department Announcements</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Category</th><th>Date</th></tr></thead>
            <tbody>
              ${announcements.slice(0, 4).map(a => `
                <tr>
                  <td><a href="/announcements/${a.id}" style="font-weight: 600; color: var(--bg-navy);">${escapeHtml(a.title)}</a></td>
                  <td><span class="badge badge-info">${escapeHtml(a.category)}</span></td>
                  <td>${escapeHtml(a.date)}</td>
                </tr>
              `).join('') || '<tr><td colspan="3">No announcements yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/dashboard' }
    );
  }

  static renderProfile(data = {}, options = {}) {
    const user = data.user || options.currentUser || {};
    const avatarSrc = data.resolvedAvatarUrl || user.avatarUrl || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name || user.email || 'IU')}`;

    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    return renderLayout(
      'My Profile',
      `
      <div class="page-header">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(user.name)} Avatar" class="avatar-circle" />
          <div>
            <span class="eyebrow">Personal Profile · Role: ${escapeHtml(user.role)}</span>
            <h1>${escapeHtml(user.name)}</h1>
            <p class="lead">${escapeHtml(user.email)}</p>
          </div>
        </div>
      </div>

      ${flash}

      <section class="panel">
        <h2>Update Profile Information</h2>
        <form action="/profile" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Full Name *</label>
              <input type="text" name="name" value="${escapeHtml(user.name)}" required />
            </div>
            <div class="form-field">
              <label>Department</label>
              <input type="text" name="department" value="${escapeHtml(user.department)}" />
            </div>
            <div class="form-field">
              <label>Graduation Year</label>
              <input type="number" name="graduationYear" value="${escapeHtml(user.graduationYear)}" min="1950" max="2100" />
            </div>
            <div class="form-field">
              <label>Company</label>
              <input type="text" name="company" value="${escapeHtml(user.company || '')}" placeholder="Current employer" />
            </div>
            <div class="form-field">
              <label>Job Title</label>
              <input type="text" name="jobTitle" value="${escapeHtml(user.jobTitle || '')}" placeholder="Current title" />
            </div>
            <div class="form-field">
              <label>Profile Avatar URL (Cloudinary / Image URL)</label>
              <input type="url" name="avatarUrl" value="${escapeHtml(user.avatarUrl || '')}" placeholder="https://res.cloudinary.com/..." />
            </div>
          </div>
          <div class="form-field" style="margin-top: 1rem;">
            <label>Bio</label>
            <textarea name="bio" rows="3" placeholder="Tell fellow MIS alumni and students about your career focus...">${escapeHtml(user.bio || '')}</textarea>
          </div>
          <div class="actions" style="margin-top: 1.25rem;">
            <button type="submit" class="btn">Save Profile</button>
            <a href="/dashboard" class="btn btn-secondary">Back to Dashboard</a>
          </div>
        </form>
      </section>
      `,
      { ...options, activePath: '/profile', narrow: true }
    );
  }

  static renderMyJobs(data = {}, options = {}) {
    const user = data.user || options.currentUser || {};
    const jobs = data.jobs || [];
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    return renderLayout(
      'My Job Postings',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">User-Specific Page</span>
          <h1>My Published Job Postings</h1>
          <p class="lead">Opportunities created under your account (<code>user_id = ${user.id}</code>).</p>
        </div>
      </div>

      ${flash}

      <section class="panel">
        <h2>Publish a New Opening</h2>
        <form action="/my-jobs" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Job Title * (max 120 chars)</label>
              <input type="text" name="title" maxlength="120" required placeholder="e.g. Junior Cloud Engineer" />
            </div>
            <div class="form-field">
              <label>Company *</label>
              <input type="text" name="company" required value="${escapeHtml(user.company || '')}" placeholder="e.g. TechNova Cloud" />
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
          </div>
          <div class="form-field" style="margin-top: 1rem;">
            <label>Description (optional)</label>
            <textarea name="description" rows="2" placeholder="Role summary..."></textarea>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn">Publish Job Posting</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>My Listings (${jobs.length})</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Title</th><th>Company</th><th>City</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${jobs.map(j => `
                <tr>
                  <td><code>#${j.id}</code></td>
                  <td><a href="/jobs/${j.id}" style="font-weight: 600;">${escapeHtml(j.title)}</a></td>
                  <td>${escapeHtml(j.company)}</td>
                  <td>${escapeHtml(j.city || j.location || '—')}</td>
                  <td><span class="badge badge-active">${escapeHtml(j.status)}</span></td>
                  <td class="actions">
                    <a href="/jobs/${j.id}" class="btn btn-secondary btn-sm">Applicants</a>
                    <a href="/jobs/${j.id}/edit" class="btn btn-secondary btn-sm">Edit</a>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6">You have not published any jobs yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/my-jobs' }
    );
  }

  static renderMyApplications(data = {}, options = {}) {
    const applications = data.applications || [];

    return renderLayout(
      'My Applications',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">User-Specific Page</span>
          <h1>My Job Applications (${applications.length})</h1>
          <p class="lead">Track every position you have applied to across the IU MIS Alumni Career Board.</p>
        </div>
        <a href="/jobs" class="btn">Browse Open Jobs</a>
      </div>

      <section class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th>App ID</th><th>Job Posting</th><th>Company</th><th>Status</th><th>Cover Note</th><th>Action</th></tr></thead>
            <tbody>
              ${applications.map(a => `
                <tr>
                  <td><code>#${a.id}</code></td>
                  <td><a href="/jobs/${a.job_posting_id}" style="font-weight: 600;">${a.jobPosting ? escapeHtml(a.jobPosting.title) : `Job #${a.job_posting_id}`}</a></td>
                  <td>${a.jobPosting ? escapeHtml(a.jobPosting.company) : '—'}</td>
                  <td><span class="badge badge-info">${escapeHtml(a.status)}</span></td>
                  <td>${escapeHtml(a.coverNote || '—')}</td>
                  <td>
                    <form action="/applications/${a.id}/delete" method="POST" style="display:inline;">
                      <button type="submit" class="btn btn-danger btn-sm">Withdraw</button>
                    </form>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6">You have not submitted any applications yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/my-applications' }
    );
  }
}

module.exports = MemberView;
