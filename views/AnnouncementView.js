/**
 * AnnouncementView — views/AnnouncementView.js
 * Week 04 Homework & Week 08 DESIGN.md Redesign
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class AnnouncementView {
  static renderAnnouncements(announcements = [], options = {}) {
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">Operation completed (${escapeHtml(options.success)}).</div>` : '');

    const rows = announcements.map(a => `
      <tr>
        <td><code>#${a.id}</code></td>
        <td><a href="/announcements/${a.id}" style="font-weight: 600; color: var(--bg-navy);">${escapeHtml(a.title)}</a></td>
        <td><span class="badge badge-info">${escapeHtml(a.category)}</span></td>
        <td>${escapeHtml(a.author)}</td>
        <td>${escapeHtml(a.date)}</td>
        <td class="actions">
          <a href="/announcements/${a.id}" class="btn btn-secondary btn-sm">Read</a>
          <a href="/announcements/${a.id}/edit" class="btn btn-secondary btn-sm">Edit</a>
          <form action="/announcements/${a.id}/delete" method="POST" style="display:inline;">
            <button type="submit" class="btn btn-danger btn-sm">Delete</button>
          </form>
        </td>
      </tr>
    `).join('');

    return renderLayout(
      'Announcements Management',
      `
      <div class="page-header">
        <div>
          <span class="eyebrow">Institutional Bulletins</span>
          <h1>Announcements &amp; Bulletins</h1>
          <p class="lead">Official notices, career fairs, academic grants, and Istanbul University MIS alumni events.</p>
        </div>
      </div>

      ${flash}

      <section class="panel">
        <h2>Publish New Announcement</h2>
        <form action="/announcements" method="POST">
          <div class="form-grid">
            <div class="form-field">
              <label>Title *</label>
              <input type="text" name="title" required placeholder="Announcement headline" />
            </div>
            <div class="form-field">
              <label>Category</label>
              <select name="category">
                <option value="General">General</option>
                <option value="Event">Event</option>
                <option value="Career">Career</option>
                <option value="Academic">Academic</option>
              </select>
            </div>
            <div class="form-field">
              <label>Author</label>
              <input type="text" name="author" value="MIS Alumni Office" />
            </div>
            <div class="form-field">
              <label>Publication Date</label>
              <input type="date" name="date" value="2026-11-18" />
            </div>
          </div>
          <div class="form-field" style="margin-top: 1rem;">
            <label>Content</label>
            <textarea name="content" rows="3" placeholder="Detailed bulletin content..."></textarea>
          </div>
          <div style="margin-top: 1rem;">
            <button type="submit" class="btn">Publish Announcement</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h2>All Announcements (${announcements.length})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="6">No announcements available.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
      `,
      { ...options, activePath: '/announcements' }
    );
  }

  static renderAnnouncementDetail(announcement = {}, options = {}) {
    return renderLayout(
      announcement.title || 'Announcement Detail',
      `
      <div style="margin-bottom: 1rem;">
        <a href="/announcements" class="btn btn-secondary btn-sm">&larr; Back to Announcements</a>
      </div>
      <section class="panel">
        <span class="badge badge-info" style="margin-bottom: 0.75rem;">${escapeHtml(announcement.category)}</span>
        <h1>${escapeHtml(announcement.title)}</h1>
        <div class="meta-row">
          <span><strong>Published by:</strong> ${escapeHtml(announcement.author)}</span>
          <span><strong>Date:</strong> ${escapeHtml(announcement.date)}</span>
        </div>
        <p style="font-size: 1.02rem; color: var(--ink-primary); line-height: 1.75; margin-top: 1rem;">
          ${escapeHtml(announcement.content)}
        </p>
        <div class="actions" style="margin-top: 1.75rem;">
          <a href="/announcements/${announcement.id}/edit" class="btn">Edit Announcement</a>
          <a href="/announcements" class="btn btn-secondary">All Bulletins</a>
        </div>
      </section>
      `,
      { ...options, activePath: '/announcements', narrow: true }
    );
  }

  static renderAnnouncementEdit(announcement = {}, options = {}) {
    return renderLayout(
      `Edit Announcement #${announcement.id}`,
      `
      <div style="margin-bottom: 1rem;">
        <a href="/announcements/${announcement.id}" class="btn btn-secondary btn-sm">&larr; Back</a>
      </div>
      <section class="panel">
        <span class="eyebrow">Edit Bulletin</span>
        <h1>Edit Announcement #${announcement.id}</h1>
        <form action="/announcements/${announcement.id}/edit" method="POST" style="margin-top: 1.25rem;">
          <div class="form-grid">
            <div class="form-field">
              <label>Title *</label>
              <input type="text" name="title" value="${escapeHtml(announcement.title)}" required />
            </div>
            <div class="form-field">
              <label>Category</label>
              <select name="category">
                <option value="General" ${announcement.category === 'General' ? 'selected' : ''}>General</option>
                <option value="Event" ${announcement.category === 'Event' ? 'selected' : ''}>Event</option>
                <option value="Career" ${announcement.category === 'Career' ? 'selected' : ''}>Career</option>
                <option value="Academic" ${announcement.category === 'Academic' ? 'selected' : ''}>Academic</option>
              </select>
            </div>
            <div class="form-field">
              <label>Author</label>
              <input type="text" name="author" value="${escapeHtml(announcement.author)}" />
            </div>
            <div class="form-field">
              <label>Date</label>
              <input type="date" name="date" value="${escapeHtml(announcement.date)}" />
            </div>
          </div>
          <div class="form-field" style="margin-top: 1rem;">
            <label>Content</label>
            <textarea name="content" rows="4">${escapeHtml(announcement.content)}</textarea>
          </div>
          <div class="actions" style="margin-top: 1.25rem;">
            <button type="submit" class="btn">Save Changes</button>
            <a href="/announcements/${announcement.id}" class="btn btn-secondary">Cancel</a>
          </div>
        </form>
      </section>
      `,
      { ...options, activePath: '/announcements', narrow: true }
    );
  }
}

module.exports = AnnouncementView;
