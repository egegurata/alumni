/**
 * MailService — services/MailService.js
 * Week 10: Layer 2 (Service) in `Controller -> Service -> Provider`
 *
 * Orchestrates transactional emails (Registration Welcome/Verification,
 * Password Reset, and Admin Panel Mail Test) and delegates transport
 * delivery to `providers/MailtrapProvider.js`.
 */

const MailtrapProvider = require('../providers/MailtrapProvider');

class MailService {
  static getStatus() {
    return MailtrapProvider.getStatus();
  }

  static getRecentDeliveries() {
    return MailtrapProvider.getRecentDeliveries();
  }

  static async sendRegistrationEmail(user, verificationToken, baseUrl = 'http://localhost:3000') {
    const verifyLink = verificationToken
      ? `${baseUrl}/verify-email?token=${encodeURIComponent(verificationToken)}`
      : `${baseUrl}/login`;

    const subject = 'Welcome to the IU MIS Alumni Network — Verify Your Email';
    const text = [
      `Hello ${user.name || 'Member'},`,
      '',
      'Welcome to the Istanbul University MIS Alumni Tracking System!',
      `Your account (${user.email}) has been registered with role '${user.role || 'student'}'.`,
      '',
      `Verify your email address here: ${verifyLink}`,
      '',
      'Best regards,',
      'IU MIS Alumni Network'
    ].join('\n');

    const html = `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #faf9f5; padding: 24px; border: 1px solid #e6e0d6; border-radius: 10px;">
        <h2 style="color: #0f2342; font-family: Georgia, serif;">Welcome to IU MIS Alumni Network</h2>
        <p style="color: #475569;">Hello <strong>${user.name || 'Member'}</strong>,</p>
        <p style="color: #475569;">Your account (<code>${user.email}</code>) has been created successfully.</p>
        <p style="margin: 20px 0;">
          <a href="${verifyLink}" style="background: #0f2342; color: #ffffff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: 600;">
            Verify My Email Address
          </a>
        </p>
        <p style="color: #64748b; font-size: 13px;">Or open: ${verifyLink}</p>
      </div>
    `;

    return MailtrapProvider.send({ to: user.email, subject, text, html });
  }

  static async sendPasswordResetEmail(user, resetToken, baseUrl = 'http://localhost:3000') {
    const resetLink = `${baseUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
    const subject = 'IU MIS Alumni Network — Password Reset Request';

    const text = [
      `Hello ${user.name || 'Member'},`,
      '',
      'We received a request to reset the password for your IU MIS Alumni account.',
      `Reset Token: ${resetToken}`,
      `Reset Link (valid for 1 hour): ${resetLink}`,
      '',
      'If you did not request this change, you may safely ignore this message.'
    ].join('\n');

    const html = `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #faf9f5; padding: 24px; border: 1px solid #e6e0d6; border-radius: 10px;">
        <h2 style="color: #0f2342; font-family: Georgia, serif;">Reset Your Password</h2>
        <p style="color: #475569;">Hello <strong>${user.name || 'Member'}</strong>,</p>
        <p style="color: #475569;">Click the button below to choose a new password (valid for 1 hour):</p>
        <p style="margin: 20px 0;">
          <a href="${resetLink}" style="background: #b45309; color: #ffffff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p style="color: #64748b; font-size: 13px;">Reset Token: <code>${resetToken}</code></p>
      </div>
    `;

    return MailtrapProvider.send({ to: user.email, subject, text, html });
  }

  static async sendAdminTestEmail({ to, subject, message, triggeredBy }) {
    if (!to || !String(to).includes('@')) {
      const err = new Error('VALIDATION_ERROR: Valid recipient email is required');
      err.statusCode = 400;
      err.reason = 'Recipient email address is required for Mailtrap test.';
      throw err;
    }

    const finalSubject = (subject && String(subject).trim()) || 'IU MIS Alumni · Mailtrap Admin Test';
    const finalMessage = (message && String(message).trim()) || 'Mailtrap integration test message.';

    const html = `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #faf9f5; padding: 24px; border: 1px solid #e6e0d6; border-radius: 10px;">
        <h2 style="color: #0f2342; font-family: Georgia, serif;">Mailtrap Admin Diagnostic Test</h2>
        <p style="color: #475569;">${finalMessage}</p>
        <p style="color: #64748b; font-size: 12px; margin-top: 16px;">
          Triggered by Admin: <strong>${triggeredBy || 'System Admin'}</strong> via <code>AdminController -&gt; MailService -&gt; MailtrapProvider</code>
        </p>
      </div>
    `;

    return MailtrapProvider.send({
      to: String(to).trim(),
      subject: finalSubject,
      text: finalMessage,
      html
    });
  }
}

module.exports = MailService;
