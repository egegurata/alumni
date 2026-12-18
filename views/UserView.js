/**
 * UserView — views/UserView.js
 * Week 04 (MVC), Week 06 (Profile with Job Postings), Week 08 (DESIGN.md Redesign)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class UserView {
  static renderUsers(users = [], options = {}) {
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">Operation completed (${escapeHtml(options.success)}).</div>` : '');

    const alumniCount = users.filter(u => u.isAlumni).length;
    const studentCount = users.length - alumniCount;

    const rows = users.map(u => {
      const roleLabel = u.role || (u.isAlumni ? 'alumni' : 'student');
      return `
      <tr>
        <td><code>#${u.id}</code></td>
        <td>
          <a href="/users/${u.id}" style="font-weight: 600; color: var(--bg-navy);">${escapeHtml(u.name)}</a>
          ${u.jobTitle ? `<div class="field-hint">${escapeHtml(u.jobTitle)}${u.company ? ` · ${escapeHtml(u.company)}` : ''}</div>` : ''}
        </td>
        <td>${escapeHtml(u.email)}</td>
        <td>${escapeHtml(u.department)}</td>
        <td>${escapeHtml(u.graduationYear)}</td>
        <td>
          <span class="badge ${u.isAlumni ? 'badge-alumni' : 'badge-student'}">
            ${u.isAlumni ? 'Alumnus' : 'Student'}
          </span>
          ${roleLabel === 'admin' ? '<span class="badge badge-admin" style="margin-left: 0.25rem;">Admin</span>' : ''}
        </td>
        <td class="actions">
          <a href="/users/${u.id}" class="btn btn-secondary btn-sm">Profile &amp; Jobs</a>
          <a href="/users/${u.id}/edit" class="btn btn-secondary btn-sm">Edit</a>
          <form action="/users/${u.id}/delete" method="POST" style="display:inline;">
            <button type="submit" class="btn btn-danger btn-sm">Delete</button>
          </form>
        </td>
      </tr>
    `;
    }).join('');

    return renderLayout(
      'Alumni & Users Directory',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Member Directory</span>
          <h1>Alumni &amp; Users Directory</h1>
          <p class="lead">Manage graduate and student records. Select any member to inspect their profile, published job postings, and applications.</p>
        </div>
      </div>

      ${flash}

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Members</div>
          <div class="kpi-value">${users.length}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Graduated Alumni</div>
          <div class="kpi-value">${alumniCount}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Current Students</div>
          <div class="kpi-value">${studentCount}</div>
        </div>
      </section>

      <section class="panel">
        <h2>Register New User / Alumnus</h2>
        <form action="/users" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Full Name *</label>
              <input type="text" name="name" required placeholder="e.g. Ege Gürkan Atalay" />
            </div>
            <div class="form-field">
              <label>Email Address * (Unique)</label>
              <input type="email" name="email" required placeholder="e.g. ege@ogr.iu.edu.tr" />
            </div>
            <div class="form-field">
              <label>Department</label>
              <input type="text" name="department" value="Management Information Systems" />
            </div>
            <div class="form-field">
              <label>Graduation Year</label>
              <input type="number" name="graduationYear" value="2026" min="1950" max="2100" />
            </div>
            <div class="form-field">
              <label>Alumni Status</label>
              <select name="isAlumni">
                <option value="true">Alumnus (Graduated)</option>
                <option value="false">Current Student</option>
              </select>
            </div>
            <div class="form-field">
              <label>Company</label>
              <input type="text" name="company" placeholder="e.g. TechNova Cloud" />
            </div>
            <div class="form-field">
              <label>Job Title</label>
              <input type="text" name="jobTitle" placeholder="e.g. Systems Analyst" />
            </div>
          </div>
          <div style="margin-top: 1.15rem;">
            <button type="submit" class="btn">Create Member Profile</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>Registered Members (${users.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Class</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="7">No members registered yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/users' }
    );
  }

  static renderUserDetail(user = {}, options = {}) {
    const jobs = user.jobs || user.jobPostings || [];
    const applications = user.applications || [];
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">Operation completed (${escapeHtml(options.success)}).</div>` : '');

    const jobRows = jobs.map(j => `
      <tr>
        <td><code>#${j.id}</code></td>
        <td><a href="/jobs/${j.id}" style="font-weight: 600; color: var(--bg-navy);">${escapeHtml(j.title)}</a></td>
        <td>${escapeHtml(j.company)}</td>
        <td>${escapeHtml(j.city || j.location || '—')}</td>
        <td><span class="badge badge-active">${escapeHtml(j.jobType || 'Full-time')}</span></td>
      </tr>
    `).join('');

    const appRows = applications.map(a => `
      <tr>
        <td><code>#${a.id}</code></td>
        <td><a href="/jobs/${a.job_posting_id}" style="font-weight: 600; color: var(--bg-navy);">Job #${a.job_posting_id} ${a.jobPosting ? `— ${escapeHtml(a.jobPosting.title)}` : ''}</a></td>
        <td><span class="badge badge-info">${escapeHtml(a.status)}</span></td>
        <td>${escapeHtml(a.coverNote || '—')}</td>
      </tr>
    `).join('');

    return renderLayout(
      `${user.name || 'User'} · Member Profile`,
      `
      <div style="margin-bottom: 1rem;">
        <a href="/users" class="btn btn-secondary btn-sm">&larr; Back to Directory</a>
      </div>

      ${flash}

      <section class="panel">
        <div class="page-header" style="border-bottom: none; padding-bottom: 0; margin-bottom: 1rem;">
          <div>
            <span class="badge ${user.isAlumni ? 'badge-alumni' : 'badge-student'}" style="margin-bottom: 0.5rem;">
              ${user.isAlumni ? 'Alumnus' : 'Current Student'}
            </span>
            ${user.role === 'admin' ? '<span class="badge badge-admin" style="margin-left: 0.35rem;">Administrator</span>' : ''}
            <h1>${escapeHtml(user.name)}</h1>
            <div class="meta-row">
              <span><strong>Email:</strong> ${escapeHtml(user.email)}</span>
              <span><strong>Department:</strong> ${escapeHtml(user.department)}</span>
              <span><strong>Class of:</strong> ${escapeHtml(user.graduationYear)}</span>
              ${user.company ? `<span><strong>Company:</strong> ${escapeHtml(user.company)}</span>` : ''}
              ${user.jobTitle ? `<span><strong>Role:</strong> ${escapeHtml(user.jobTitle)}</span>` : ''}
            </div>
            ${user.bio ? `<p class="lead">${escapeHtml(user.bio)}</p>` : ''}
          </div>
          <div class="actions">
            <a href="/users/${user.id}/edit" class="btn btn-secondary">Edit Profile</a>
          </div>
        </div>
      </section>

      <section class="panel">
        <h2>Published Job Postings (${jobs.length})</h2>
        <div class="table-wrap" style="margin-bottom: 1.5rem;">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Company</th>
                <th>City</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              ${jobRows || '<tr><td colspan="5">This member has not published any job postings yet.</td></tr>'}
            </tbody>
          </table>
        </div>

        <h3 style="margin-bottom: 0.85rem;">Publish a Job Posting for ${escapeHtml(user.name)}</h3>
        <form action="/users/${user.id}/jobs" method="POST">
          <div class="form-grid">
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
              <label>Description (optional)</label>
              <input type="text" name="description" placeholder="Brief role overview" />
            </div>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn">Publish Job Posting</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>Submitted Applications (${applications.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>App ID</th>
                <th>Target Job Posting</th>
                <th>Status</th>
                <th>Cover Note</th>
              </tr>
            </thead>
            <tbody>
              ${appRows || '<tr><td colspan="4">No job applications submitted yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/users' }
    );
  }

  static renderUserEdit(user = {}, options = {}) {
    return renderLayout(
      `Edit ${user.name || 'User'}`,
      `
      <div style="margin-bottom: 1rem;">
        <a href="/users/${user.id}" class="btn btn-secondary btn-sm">&larr; Back to Profile</a>
      </div>

      <section class="panel">
        <span class="eyebrow">Update Member Record</span>
        <h1>Edit Member #${user.id}</h1>
        <form action="/users/${user.id}/edit" method="POST" style="margin-top: 1.25rem;">
          <div class="form-grid">
            <div class="form-field">
              <label>Full Name *</label>
              <input type="text" name="name" value="${escapeHtml(user.name)}" required />
            </div>
            <div class="form-field">
              <label>Email Address *</label>
              <input type="email" name="email" value="${escapeHtml(user.email)}" required />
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
              <label>Alumni Status</label>
              <select name="isAlumni">
                <option value="true" ${user.isAlumni ? 'selected' : ''}>Alumnus (Graduated)</option>
                <option value="false" ${!user.isAlumni ? 'selected' : ''}>Current Student</option>
              </select>
            </div>
            <div class="form-field">
              <label>Company</label>
              <input type="text" name="company" value="${escapeHtml(user.company || '')}" />
            </div>
            <div class="form-field">
              <label>Job Title</label>
              <input type="text" name="jobTitle" value="${escapeHtml(user.jobTitle || '')}" />
            </div>
          </div>
          <div class="actions" style="margin-top: 1.25rem;">
            <button type="submit" class="btn">Save Changes</button>
            <a href="/users/${user.id}" class="btn btn-secondary">Cancel</a>
          </div>
        </form>
      </section>
      `,
      { ...options, activePath: '/users', narrow: true }
    );
  }
}

module.exports = UserView;
