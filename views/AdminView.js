/**
 * AdminView — views/AdminView.js
 * Week 09 (Admin Panel & Role Governance) & Week 10 (Mailtrap Test & External Services Console)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class AdminView {
  static renderDashboard(data = {}, options = {}) {
    const users = data.users || [];
    const jobs = data.jobs || [];
    const announcements = data.announcements || [];
    const applications = data.applications || [];
    const recentErrorLogs = data.recentErrorLogs || 'No error log entries recorded yet.';
    const mailStatus = data.mailStatus || null;
    const recentMails = data.recentMails || [];
    const weather = data.weather || null;
    const mediaStatus = data.mediaStatus || null;

    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    const adminCount = users.filter(u => u.role === 'admin').length;
    const alumniCount = users.filter(u => u.role === 'alumni' || u.isAlumni).length;

    const userRows = users.map(u => `
      <tr>
        <td><code>#${u.id}</code></td>
        <td>
          <strong>${escapeHtml(u.name)}</strong>
          <div class="field-hint">${escapeHtml(u.email)}</div>
        </td>
        <td>
          <span class="badge ${u.role === 'admin' ? 'badge-admin' : (u.role === 'alumni' ? 'badge-alumni' : 'badge-student')}">
            ${escapeHtml(u.role)}
          </span>
        </td>
        <td>
          <span class="badge ${u.emailVerified ? 'badge-success' : 'badge-warning'}">
            ${u.emailVerified ? 'Verified' : 'Pending'}
          </span>
        </td>
        <td>
          <form action="/admin/users/${u.id}/role" method="POST" class="actions">
            <select name="role" style="width: auto; padding: 0.32rem 0.55rem; font-size: 0.82rem;">
              <option value="student" ${u.role === 'student' ? 'selected' : ''}>student</option>
              <option value="alumni" ${u.role === 'alumni' ? 'selected' : ''}>alumni</option>
              <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>admin</option>
            </select>
            <button type="submit" class="btn btn-secondary btn-sm">Update Role</button>
          </form>
        </td>
        <td class="actions">
          <a href="/users/${u.id}" class="btn btn-secondary btn-sm">Inspect</a>
          ${options.currentUser && options.currentUser.id !== u.id ? `
            <form action="/admin/users/${u.id}/delete" method="POST" style="display:inline;">
              <button type="submit" class="btn btn-danger btn-sm">Delete</button>
            </form>
          ` : '<span class="field-hint">(You)</span>'}
        </td>
      </tr>
    `).join('');

    const jobRows = jobs.map(j => `
      <tr>
        <td><code>#${j.id}</code></td>
        <td><a href="/jobs/${j.id}" style="font-weight: 600;">${escapeHtml(j.title)}</a></td>
        <td>${escapeHtml(j.company)}</td>
        <td><span class="badge ${j.status === 'Active' ? 'badge-active' : 'badge-warning'}">${escapeHtml(j.status)}</span></td>
        <td class="actions">
          <form action="/admin/jobs/${j.id}/status" method="POST" style="display:inline;">
            <input type="hidden" name="status" value="${j.status === 'Active' ? 'Closed' : 'Active'}" />
            <button type="submit" class="btn btn-secondary btn-sm">${j.status === 'Active' ? 'Close' : 'Reopen'}</button>
          </form>
          <form action="/admin/jobs/${j.id}/delete" method="POST" style="display:inline;">
            <button type="submit" class="btn btn-danger btn-sm">Delete</button>
          </form>
        </td>
      </tr>
    `).join('');

    const mailTestSection = mailStatus ? `
      <section class="panel" id="mail-test">
        <span class="eyebrow">Week 10 · Outbound Mailing Service</span>
        <h2>Mailtrap Email Test Console (<code>Controller -&gt; Service -&gt; Provider</code>)</h2>
        <div class="meta-row">
          <span><strong>Active Provider:</strong> <code>${escapeHtml(mailStatus.provider)}</code></span>
          <span><strong>Transport Mode:</strong> <span class="badge ${mailStatus.configured ? 'badge-success' : 'badge-warning'}">${escapeHtml(mailStatus.mode)}</span></span>
          <span><strong>Sender:</strong> <code>${escapeHtml(mailStatus.from)}</code></span>
        </div>
        <form action="/admin/mail-test" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Recipient Email *</label>
              <input type="email" name="to" required value="${escapeHtml(options.currentUser ? options.currentUser.email : 'egegurkanatalay@ogr.iu.edu.tr')}" />
            </div>
            <div class="form-field">
              <label>Subject *</label>
              <input type="text" name="subject" required value="IU MIS Alumni · Mailtrap Integration Test" />
            </div>
          </div>
          <div class="form-field" style="margin-top: 0.85rem;">
            <label>Message Body *</label>
            <textarea name="message" rows="2" required>This diagnostic message was dispatched from the Admin Panel through AdminController -> MailService -> MailtrapProvider.</textarea>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn btn-gold">Send Test Email via Mailtrap</button>
          </div>
        </form>

        ${recentMails.length > 0 ? `
          <h3 style="margin-top: 1.5rem;">Recent Outbound Mail Telemetry (${recentMails.length})</h3>
          <div class="table-wrap" style="margin-top: 0.5rem;">
            <table>
              <thead>
                <tr><th>Time</th><th>To</th><th>Subject</th><th>Mode</th><th>Message ID</th></tr>
              </thead>
              <tbody>
                ${recentMails.slice(0, 5).map(m => `
                  <tr>
                    <td>${escapeHtml(m.timestamp)}</td>
                    <td>${escapeHtml(m.to)}</td>
                    <td>${escapeHtml(m.subject)}</td>
                    <td><span class="badge badge-info">${escapeHtml(m.mode)}</span></td>
                    <td><code>${escapeHtml(m.messageId)}</code></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </section>
    ` : '';

    const externalServicesSection = (weather || mediaStatus) ? `
      <section class="panel" id="external-services">
        <span class="eyebrow">Week 10 · Additional External Services</span>
        <h2>Integrated Cloud &amp; External Providers</h2>
        <div class="card-grid" style="margin-bottom: 0;">
          ${weather ? `
            <div class="feature-card" style="box-shadow: none;">
              <div>
                <span class="badge badge-info" style="margin-bottom: 0.5rem;">WeatherService -&gt; OpenMeteoProvider</span>
                <h3>Istanbul University Beyazıt Campus Weather</h3>
                <p><strong>Temperature:</strong> ${escapeHtml(weather.temperatureC)}°C · <strong>Wind:</strong> ${escapeHtml(weather.windKmh)} km/h · <strong>Condition:</strong> ${escapeHtml(weather.summary)}</p>
                <p class="field-hint" style="margin-top: 0.4rem;">Source: <code>${escapeHtml(weather.provider)}</code> (${escapeHtml(weather.source)})</p>
              </div>
              <a href="/api/services/campus-weather" class="btn btn-secondary btn-sm">Inspect JSON Endpoint &rarr;</a>
            </div>
          ` : ''}
          ${mediaStatus ? `
            <div class="feature-card" style="box-shadow: none;">
              <div>
                <span class="badge badge-alumni" style="margin-bottom: 0.5rem;">MediaService -&gt; CloudinaryProvider</span>
                <h3>Cloud Avatar &amp; Media Storage</h3>
                <p>Mode: <strong>${escapeHtml(mediaStatus.mode)}</strong> · Cloud Name: <code>${escapeHtml(mediaStatus.cloudName || 'fallback-avatar')}</code></p>
                <p class="field-hint" style="margin-top: 0.4rem;">Members can update their profile avatar from <code>/profile</code> using Cloudinary or deterministic fallback avatars.</p>
              </div>
              <a href="/profile" class="btn btn-secondary btn-sm">Open Profile Media &rarr;</a>
            </div>
          ` : ''}
        </div>
      </section>
    ` : '';

    return renderLayout(
      'Admin Panel',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Administrator Governance · Role: Admin</span>
          <h1>Admin Control Panel</h1>
          <p class="lead">Manage member roles, moderate job postings and announcements, inspect Guardian error logs, and run outbound service diagnostics.</p>
        </div>
        <div class="actions">
          <a href="/dashboard" class="btn btn-secondary">Member Dashboard</a>
          <a href="/api/swagger" class="btn btn-secondary">Swagger API</a>
        </div>
      </div>

      ${flash}

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Users</div>
          <div class="kpi-value">${users.length}</div>
          <div class="kpi-meta">${adminCount} admin · ${alumniCount} alumni</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Job Postings</div>
          <div class="kpi-value">${jobs.length}</div>
          <div class="kpi-meta">1:N owned opportunities</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Announcements</div>
          <div class="kpi-value">${announcements.length}</div>
          <div class="kpi-meta">Institutional bulletins</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Applications</div>
          <div class="kpi-value">${applications.length}</div>
          <div class="kpi-meta">M:N candidate submissions</div>
        </div>
      </section>

      <section class="panel">
        <h2>User &amp; Role Management</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Member</th>
                <th>Role</th>
                <th>Email</th>
                <th>Assign Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${userRows || '<tr><td colspan="6">No users found.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <h2>Job Posting Moderation (${jobs.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Company</th>
                <th>Status</th>
                <th>Moderation Actions</th>
              </tr>
            </thead>
            <tbody>
              ${jobRows || '<tr><td colspan="5">No job postings found.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>

      ${mailTestSection}
      ${externalServicesSection}

      <section class="panel">
        <h2>Guardian Error Logs (<code>logs/error.logs</code>)</h2>
        <p class="field-hint" style="margin-bottom: 0.75rem;">Showing the latest diagnostic entries recorded by 404 Guardian &amp; 5xx Guardian:</p>
        <pre class="log-viewer">${escapeHtml(recentErrorLogs)}</pre>
      </section>
      `,
      { ...options, activePath: '/admin' }
    );
  }
}

module.exports = AdminView;
