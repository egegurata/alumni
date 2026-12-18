/**
 * Authentication & Role-Based Authorization Middleware — middleware/authMiddleware.js
 * Week 09: Authentication, Authorization (RBAC), JWT Cookies & Bearer Tokens
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isJsonOrApiRequest } = require('./notFoundGuardian');
const { renderLayout, escapeHtml } = require('../views/LayoutView');

const AUTH_COOKIE_NAME = 'alumni_token';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'iu-mis-alumni-dev-jwt-secret-change-in-production';
}

function signAuthToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || (user.isAlumni ? 'alumni' : 'student')
    },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function verifyAuthToken(token) {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

function extractTokenFromRequest(req) {
  const authHeader = req.headers && req.headers.authorization;
  if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    return String(req.cookies[AUTH_COOKIE_NAME]).trim();
  }
  return null;
}

function setAuthCookie(res, token, req = null) {
  const isHttps =
    process.env.NODE_ENV === 'production' ||
    Boolean(req && (req.secure || (req.headers && req.headers['x-forwarded-proto'] === 'https')));

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
}

/**
 * Attaches authenticated user (if a valid JWT cookie or Bearer header is present)
 * to `req.user` and `res.locals.currentUser` for dynamic navigation on every page.
 */
async function attachUser(req, res, next) {
  req.user = null;
  res.locals.currentUser = null;

  const token = extractTokenFromRequest(req);
  if (!token) return next();

  const decoded = verifyAuthToken(token);
  if (!decoded || !decoded.id) {
    return next();
  }

  try {
    const user = await User.findById(decoded.id, { includeJobs: false });
    if (user) {
      req.user = user;
      res.locals.currentUser = user;
    }
  } catch {
    // Keep req.user = null if lookup fails
  }

  return next();
}

/**
 * Requires an authenticated user (401 JSON for API, 302 redirect to /login for web).
 */
function requireAuth(req, res, next) {
  if (req.user) {
    return next();
  }

  const reason = 'Authentication required. Please sign in or provide a valid Bearer token.';
  res.locals.errorReason = reason;

  if (isJsonOrApiRequest(req)) {
    return res.status(401).json({
      status: 401,
      error: 'Unauthorized',
      reason,
      path: req.originalUrl
    });
  }

  const nextPath = encodeURIComponent(req.originalUrl || '/dashboard');
  return res.redirect(302, `/login?next=${nextPath}&error=${encodeURIComponent('Please sign in to access that page.')}`);
}

/**
 * Requires authenticated user with one of the specified roles (403 Forbidden otherwise).
 */
function requireRole(...allowedRoles) {
  const normalized = allowedRoles.map(r => String(r).toLowerCase());

  return (req, res, next) => {
    if (!req.user) {
      return requireAuth(req, res, next);
    }

    const userRole = String(req.user.role || '').toLowerCase();
    if (normalized.includes(userRole)) {
      return next();
    }

    const reason = `Access denied: role '${userRole}' does not have permission (required: ${normalized.join(' or ')}).`;
    res.locals.errorReason = reason;

    if (isJsonOrApiRequest(req)) {
      return res.status(403).json({
        status: 403,
        error: 'Forbidden',
        reason,
        requiredRoles: normalized,
        currentRole: userRole
      });
    }

    return res.status(403).send(
      renderLayout(
        '403 Access Denied',
        `
        <section class="panel" style="margin-top: 1.5rem;">
          <span class="eyebrow">HTTP 403 · Role Authorization Guard</span>
          <h1>Access Denied (403)</h1>
          <div class="alert alert-error" style="margin-top: 1rem;">
            <strong>Reason:</strong> ${escapeHtml(reason)}
          </div>
          <div class="actions">
            <a href="/dashboard" class="btn">Go to My Dashboard</a>
            <a href="/" class="btn btn-secondary">Return to Home</a>
          </div>
        </section>
        `,
        { currentUser: req.user, narrow: true }
      )
    );
  };
}

const requireAdmin = requireRole('admin');

module.exports = {
  AUTH_COOKIE_NAME,
  signAuthToken,
  verifyAuthToken,
  extractTokenFromRequest,
  setAuthCookie,
  clearAuthCookie,
  attachUser,
  requireAuth,
  requireRole,
  requireAdmin
};
