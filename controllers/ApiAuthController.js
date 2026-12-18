/**
 * ApiAuthController — controllers/ApiAuthController.js
 * Week 09: REST API Authentication (/api/auth/register, /login, /logout, /me)
 */

const User = require('../models/User');
const { signAuthToken, setAuthCookie, clearAuthCookie } = require('../middleware/authMiddleware');

class ApiAuthController {
  static async register(req, res, next) {
    try {
      const payload = req.body || {};
      const alumniFlag = payload.isAlumni === true || payload.isAlumni === 'true';

      const created = await User.create(
        {
          ...payload,
          isAlumni: alumniFlag,
          role: alumniFlag ? 'alumni' : 'student'
        },
        { requirePassword: true, allowAdminRole: false, includeSensitive: true }
      );

      let mailResult = null;
      try {
        const MailService = require('../services/MailService');
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        mailResult = await MailService.sendRegistrationEmail(created, created.verificationToken, baseUrl);
      } catch {
        // Optional before Week 10
      }

      // Strip sensitive fields before returning
      const safeUser = await User.findById(created.id, { includeJobs: false });
      const token = signAuthToken(safeUser);
      setAuthCookie(res, token, req);

      const responseBody = {
        message: 'Registration successful',
        token,
        user: safeUser
      };
      if (mailResult) responseBody.emailDelivery = mailResult;

      return res.status(201).json(responseBody);
    } catch (error) {
      if (error.statusCode === 400 || error.statusCode === 409) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(error.statusCode).json({ error: error.message, reason });
      }
      return next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        const reason = 'Both email and password are required to log in.';
        res.locals.errorReason = reason;
        return res.status(400).json({ error: 'VALIDATION_ERROR: Missing credentials', reason });
      }

      const user = await User.authenticate(email, password);
      if (!user) {
        const reason = 'Invalid email or password.';
        res.locals.errorReason = reason;
        return res.status(401).json({ error: 'Unauthorized', reason });
      }

      const token = signAuthToken(user);
      setAuthCookie(res, token, req);

      return res.status(200).json({
        message: 'Login successful',
        token,
        user
      });
    } catch (error) {
      return next(error);
    }
  }

  static logout(req, res) {
    clearAuthCookie(res);
    return res.status(200).json({ message: 'Logged out successfully' });
  }

  static async me(req, res) {
    return res.status(200).json({ user: req.user });
  }

  static async verifyEmail(req, res, next) {
    try {
      const token = (req.query && req.query.token) || (req.body && req.body.token);
      const user = await User.verifyByToken(token);
      if (!user) {
        const reason = 'Verification token is invalid or has already been used.';
        res.locals.errorReason = reason;
        return res.status(400).json({ error: 'Invalid verification token', reason });
      }
      return res.status(200).json({ message: 'Email verified successfully', user });
    } catch (error) {
      return next(error);
    }
  }

  static async forgotPassword(req, res, next) {
    try {
      const email = req.body && req.body.email ? String(req.body.email).trim() : '';
      if (!email || !email.includes('@')) {
        const reason = 'A valid email address is required to request a password reset.';
        res.locals.errorReason = reason;
        return res.status(400).json({ error: 'VALIDATION_ERROR: Valid email is required', reason });
      }

      const resetData = await User.createPasswordResetToken(email);
      let emailDelivery = null;

      if (resetData) {
        const MailService = require('../services/MailService');
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        emailDelivery = await MailService.sendPasswordResetEmail(resetData.user, resetData.token, baseUrl);
      }

      const responsePayload = {
        message: 'If the email exists in our records, a password reset link has been sent via Mailtrap.',
        emailDelivery
      };
      if (resetData && process.env.NODE_ENV !== 'production') {
        responsePayload.resetToken = resetData.token;
      }

      return res.status(200).json(responsePayload);
    } catch (error) {
      return next(error);
    }
  }

  static async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body || {};
      const updated = await User.resetPasswordByToken(token, password);
      if (!updated) {
        const reason = 'Password reset token is invalid or has expired.';
        res.locals.errorReason = reason;
        return res.status(400).json({ error: 'Invalid reset token', reason });
      }
      return res.status(200).json({ message: 'Password updated successfully', user: updated });
    } catch (error) {
      if (error.statusCode === 400) {
        const reason = error.reason || error.message;
        res.locals.errorReason = reason;
        return res.status(400).json({ error: error.message, reason });
      }
      return next(error);
    }
  }
}

module.exports = ApiAuthController;
