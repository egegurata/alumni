/**
 * Mailtrap Outbound Provider — providers/MailtrapProvider.js
 * Week 10: Layer 3 (Provider) in `Controller -> Service -> Provider`
 *
 * Supports:
 * 1. Mailtrap Sandbox / Production SMTP via `nodemailer` (MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASS)
 * 2. Mailtrap Email Sending REST API (MAILTRAP_API_TOKEN)
 * 3. Graceful Local Sandbox fallback when credentials are not yet configured (so CI/tests & offline demos work cleanly)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const MAIL_LOG_PATH = path.join(__dirname, '..', 'logs', 'mail.logs');

class MailtrapProvider {
  constructor() {
    this.recentDeliveries = [];
  }

  getConfig() {
    const host = process.env.MAIL_HOST || 'sandbox.smtp.mailtrap.io';
    const port = Number(process.env.MAIL_PORT || 2525);
    const user = (process.env.MAIL_USER || '').trim();
    const pass = (process.env.MAIL_PASS || '').trim();
    const apiToken = (process.env.MAILTRAP_API_TOKEN || '').trim();
    const from = process.env.MAIL_FROM || 'IU MIS Alumni <no-reply@alumni.iu.edu.tr>';

    const smtpConfigured = Boolean(user && pass && !user.startsWith('your_') && !pass.startsWith('your_'));
    const apiConfigured = Boolean(apiToken && !apiToken.startsWith('your_'));

    return {
      host,
      port,
      user,
      pass,
      apiToken,
      from,
      smtpConfigured,
      apiConfigured,
      configured: smtpConfigured || apiConfigured,
      mode: smtpConfigured ? 'mailtrap-smtp' : (apiConfigured ? 'mailtrap-api' : 'local-sandbox')
    };
  }

  getStatus() {
    const cfg = this.getConfig();
    return {
      provider: 'MailtrapProvider (mailtrap.io)',
      host: cfg.host,
      port: cfg.port,
      from: cfg.from,
      configured: cfg.configured,
      mode: cfg.mode
    };
  }

  recordDelivery(record) {
    this.recentDeliveries.unshift(record);
    if (this.recentDeliveries.length > 25) {
      this.recentDeliveries.pop();
    }

    try {
      const dir = path.dirname(MAIL_LOG_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const line = `[${record.timestamp}] [${record.mode.toUpperCase()}] TO: ${record.to} | SUBJECT: ${record.subject} | ID: ${record.messageId}\n`;
      fs.appendFileSync(MAIL_LOG_PATH, line, 'utf8');
    } catch {
      // Ignore file log issues
    }
  }

  getRecentDeliveries() {
    return [...this.recentDeliveries];
  }

  async send({ to, subject, text, html }) {
    const cfg = this.getConfig();
    const timestamp = new Date().toISOString();

    // 1. Live Mailtrap SMTP via nodemailer
    if (cfg.smtpConfigured) {
      const transporter = nodemailer.createTransport({
        host: cfg.host,
        port: cfg.port,
        auth: {
          user: cfg.user,
          pass: cfg.pass
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000
      });

      const info = await transporter.sendMail({
        from: cfg.from,
        to,
        subject,
        text,
        html
      });

      const result = {
        success: true,
        provider: 'MailtrapProvider',
        mode: 'mailtrap-smtp',
        to,
        subject,
        messageId: info.messageId || `smtp-${crypto.randomBytes(6).toString('hex')}`,
        timestamp
      };
      this.recordDelivery(result);
      return result;
    }

    // 2. Live Mailtrap Sending API via fetch
    if (cfg.apiConfigured && typeof fetch === 'function') {
      const endpoint = process.env.MAILTRAP_API_URL || 'https://send.api.mailtrap.io/api/send';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.apiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: { email: 'no-reply@alumni.iu.edu.tr', name: 'IU MIS Alumni Network' },
          to: [{ email: to }],
          subject,
          text,
          html
        })
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Mailtrap API error (${response.status}): ${errBody}`);
      }

      const data = await response.json().catch(() => ({}));
      const result = {
        success: true,
        provider: 'MailtrapProvider',
        mode: 'mailtrap-api',
        to,
        subject,
        messageId: (Array.isArray(data.message_ids) && data.message_ids[0]) || `api-${crypto.randomBytes(6).toString('hex')}`,
        timestamp
      };
      this.recordDelivery(result);
      return result;
    }

    // 3. Local Sandbox capture (when MAIL_USER/MAIL_PASS not set in .env yet)
    const result = {
      success: true,
      provider: 'MailtrapProvider',
      mode: 'local-sandbox',
      to,
      subject,
      messageId: `sandbox-${crypto.randomBytes(6).toString('hex')}`,
      timestamp,
      previewText: text
    };
    this.recordDelivery(result);
    return result;
  }
}

module.exports = new MailtrapProvider();
