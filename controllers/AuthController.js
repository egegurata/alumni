/**
 * AuthController (Web / View Layer) — controllers/AuthController.js
 * Week 09: Register, Login & Logout (Web Flow)
 */

const User = require('../models/User');
const AuthView = require('../views/AuthView');
const { signAuthToken, setAuthCookie, clearAuthCookie } = require('../middleware/authMiddleware');

function getSafeRedirect(nextUrl, fallback) {
  if (typeof nextUrl === 'string' && nextUrl.startsWith('/') && !nextUrl.startsWith('//')) {
    return nextUrl;
  }
  return fallback;
}

class AuthController {
  static getLogin(req, res) {
    if (req.user) {
      return res.redirect(req.user.role === 'admin' ? '/admin' : '/dashboard');
    }
    return res.status(200).send(
      AuthView.renderLogin({
        currentUser: null,
        error: req.query.error,
        success: req.query.success,
        next: req.query.next || ''
      })
    );
  }

  static getRegister(req, res) {
    if (req.user) {
      return res.redirect('/dashboard');
    }
    return res.status(200).send(
      AuthView.renderRegister({
        currentUser: null,
        error: req.query.error,
        success: req.query.success
      })
    );
  }

  static async postRegister(req, res, next) {
    try {
      const { name, email, password, confirmPassword, department, graduationYear, isAlumni, company, jobTitle } = req.body || {};

      if (!password || password.length < 6) {
        return res.status(400).send(
          AuthView.renderRegister({
            currentUser: null,
            error: 'Password is required and must be at least 6 characters long.'
          })
        );
      }

      if (confirmPassword !== undefined && password !== confirmPassword) {
        return res.status(400).send(
          AuthView.renderRegister({
            currentUser: null,
            error: 'Passwords do not match. Please try again.'
          })
        );
      }

      const alumniFlag = isAlumni === true || isAlumni === 'true';
      const created = await User.create(
        {
          name,
          email,
          password,
          department,
          graduationYear,
          isAlumni: alumniFlag,
          role: alumniFlag ? 'alumni' : 'student',
          company,
          jobTitle
        },
        { requirePassword: true, allowAdminRole: false, includeSensitive: true }
      );

      // Dispatch welcome/verification email if MailService is available (Week 10 hook)
      try {
        const MailService = require('../services/MailService');
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        await MailService.sendRegistrationEmail(created, created.verificationToken, baseUrl);
      } catch {
        // MailService optional before Week 10 or offline
      }

      const token = signAuthToken(created);
      setAuthCookie(res, token, req);

      return res.redirect('/dashboard?success=' + encodeURIComponent('Welcome to the IU MIS Alumni Network! Your account has been created.'));
    } catch (error) {
      if (error.statusCode === 400 || error.statusCode === 409) {
        res.locals.errorReason = error.reason || error.message;
        return res.status(error.statusCode).send(
          AuthView.renderRegister({
            currentUser: null,
            error: error.reason || error.message
          })
        );
      }
      return next(error);
    }
  }

  static async postLogin(req, res, next) {
    try {
      const { email, password, next: nextUrl } = req.body || {};
      const user = await User.authenticate(email, password);

      if (!user) {
        res.locals.errorReason = 'Invalid email or password.';
        return res.status(401).send(
          AuthView.renderLogin({
            currentUser: null,
            error: 'Invalid email or password. Please check your credentials.',
            next: nextUrl || ''
          })
        );
      }

      const token = signAuthToken(user);
      setAuthCookie(res, token, req);

      const defaultTarget = user.role === 'admin' ? '/admin' : '/dashboard';
      return res.redirect(getSafeRedirect(nextUrl, defaultTarget));
    } catch (error) {
      return next(error);
    }
  }

  static logout(req, res) {
    clearAuthCookie(res);
    return res.redirect('/?success=' + encodeURIComponent('You have been signed out safely.'));
  }
}

module.exports = AuthController;
