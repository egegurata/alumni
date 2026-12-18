/**
 * AuthView — views/AuthView.js
 * Week 09 (Register, Login) & Week 10 (Email Verification, Forgot & Reset Password)
 */

const { escapeHtml, renderLayout } = require('./LayoutView');

class AuthView {
  static renderLogin(options = {}) {
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');
    const nextUrl = options.next || '';

    return renderLayout(
      'Sign In',
      `
      <div class="auth-shell">
        <section class="panel">
          <span class="eyebrow">Member Authentication</span>
          <h1>Sign In to Your Account</h1>
          <p class="lead" style="margin-bottom: 1.25rem;">Access your personal dashboard, job applications, or the Admin Panel.</p>

          ${flash}

          <form action="/login" method="POST">
            <input type="hidden" name="next" value="${escapeHtml(nextUrl)}" />
            <div class="form-field" style="margin-bottom: 1rem;">
              <label>Email Address *</label>
              <input type="email" name="email" required autocomplete="email" placeholder="egegurkanatalay@ogr.iu.edu.tr" />
            </div>
            <div class="form-field" style="margin-bottom: 1.25rem;">
              <label>Password *</label>
              <input type="password" name="password" required autocomplete="current-password" placeholder="Enter your password" />
            </div>
            <button type="submit" class="btn" style="width: 100%;">Sign In</button>
          </form>

          <div class="actions" style="justify-content: space-between; margin-top: 1.15rem; font-size: 0.88rem;">
            <a href="/forgot-password">Forgot password?</a>
            <span>New here? <a href="/register"><strong>Create an account</strong></a></span>
          </div>
        </section>

        <section class="panel" style="background: var(--bg-subtle);">
          <h3>Demo Accounts (Seeded)</h3>
          <p class="field-hint" style="margin-bottom: 0.5rem;">Use these seeded credentials to test Role-Based Access Control:</p>
          <ul style="padding-left: 1.15rem; font-size: 0.86rem; color: var(--ink-secondary); line-height: 1.7;">
            <li><strong>Admin:</strong> <code>egegurkanatalay@ogr.iu.edu.tr</code> / <code>Admin123!</code></li>
            <li><strong>Alumni:</strong> <code>elif.kaya@alumni.iu.edu.tr</code> / <code>Alumni123!</code></li>
          </ul>
        </section>
      </div>
      `,
      { ...options, activePath: '/login' }
    );
  }

  static renderRegister(options = {}) {
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    return renderLayout(
      'Create Account',
      `
      <div class="auth-shell" style="max-width: 640px;">
        <section class="panel">
          <span class="eyebrow">Member Onboarding</span>
          <h1>Create Your IU MIS Account</h1>
          <p class="lead" style="margin-bottom: 1.25rem;">Register as a current student or graduated alumnus to connect with the department network.</p>

          ${flash}

          <form action="/register" method="POST">
            <div class="form-grid">
              <div class="form-field">
                <label>Full Name *</label>
                <input type="text" name="name" required placeholder="e.g. Deniz Yılmaz" />
              </div>
              <div class="form-field">
                <label>Email Address *</label>
                <input type="email" name="email" required placeholder="e.g. deniz@ogr.iu.edu.tr" />
              </div>
              <div class="form-field">
                <label>Password * (min 6 chars)</label>
                <input type="password" name="password" minlength="6" required placeholder="At least 6 characters" />
              </div>
              <div class="form-field">
                <label>Confirm Password *</label>
                <input type="password" name="confirmPassword" minlength="6" required placeholder="Re-enter password" />
              </div>
              <div class="form-field">
                <label>Department</label>
                <input type="text" name="department" value="Management Information Systems" />
              </div>
              <div class="form-field">
                <label>Graduation Year</label>
                <input type="number" name="graduationYear" value="2027" min="1950" max="2100" />
              </div>
              <div class="form-field">
                <label>Account Status / Role</label>
                <select name="isAlumni">
                  <option value="false">Current Student (role: student)</option>
                  <option value="true">Graduated Alumnus (role: alumni)</option>
                </select>
              </div>
              <div class="form-field">
                <label>Company (optional)</label>
                <input type="text" name="company" placeholder="e.g. TechNova Cloud" />
              </div>
            </div>
            <div class="form-field" style="margin-top: 1rem;">
              <label>Job Title (optional)</label>
              <input type="text" name="jobTitle" placeholder="e.g. Software Engineer" />
            </div>
            <div style="margin-top: 1.25rem;">
              <button type="submit" class="btn" style="width: 100%;">Create Account</button>
            </div>
          </form>

          <p style="text-align: center; margin-top: 1.15rem; font-size: 0.88rem; color: var(--ink-secondary);">
            Already have an account? <a href="/login"><strong>Sign In</strong></a>
          </p>
        </section>
      </div>
      `,
      { ...options, activePath: '/register' }
    );
  }

  static renderForgotPassword(options = {}) {
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    return renderLayout(
      'Forgot Password',
      `
      <div class="auth-shell">
        <section class="panel">
          <span class="eyebrow">Account Recovery · Mailtrap</span>
          <h1>Reset Your Password</h1>
          <p class="lead" style="margin-bottom: 1.25rem;">
            Enter your registered email address and our Mail Service (<code>MailService -&gt; MailtrapProvider</code>) will send you a password reset link.
          </p>

          ${flash}

          <form action="/forgot-password" method="POST">
            <div class="form-field" style="margin-bottom: 1.15rem;">
              <label>Registered Email Address *</label>
              <input type="email" name="email" required placeholder="name@ogr.iu.edu.tr" />
            </div>
            <button type="submit" class="btn" style="width: 100%;">Send Password Reset Link</button>
          </form>

          <p style="text-align: center; margin-top: 1.15rem; font-size: 0.88rem;">
            <a href="/login">&larr; Back to Sign In</a>
          </p>
        </section>
      </div>
      `,
      { ...options, activePath: '/login' }
    );
  }

  static renderResetPassword(options = {}) {
    const token = options.token || '';
    const flash = options.error
      ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
      : (options.success ? `<div class="alert alert-success">${escapeHtml(options.success)}</div>` : '');

    return renderLayout(
      'Set New Password',
      `
      <div class="auth-shell">
        <section class="panel">
          <span class="eyebrow">Password Recovery</span>
          <h1>Choose a New Password</h1>
          <p class="lead" style="margin-bottom: 1.25rem;">Enter your reset token and choose a new password (minimum 6 characters).</p>

          ${flash}

          <form action="/reset-password" method="POST">
            <div class="form-field" style="margin-bottom: 1rem;">
              <label>Reset Token *</label>
              <input type="text" name="token" value="${escapeHtml(token)}" required placeholder="Paste reset token" />
            </div>
            <div class="form-field" style="margin-bottom: 1rem;">
              <label>New Password * (min 6 chars)</label>
              <input type="password" name="password" minlength="6" required placeholder="New password" />
            </div>
            <div class="form-field" style="margin-bottom: 1.25rem;">
              <label>Confirm New Password *</label>
              <input type="password" name="confirmPassword" minlength="6" required placeholder="Confirm new password" />
            </div>
            <button type="submit" class="btn" style="width: 100%;">Update Password</button>
          </form>
        </section>
      </div>
      `,
      { ...options, activePath: '/login' }
    );
  }
}

module.exports = AuthView;
