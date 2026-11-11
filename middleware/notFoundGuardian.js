/**
 * 404 Guardian Middleware — middleware/notFoundGuardian.js
 * Week 07 Task 4 & Task 7:
 *   - Return 404 errors with a clear diagnostic `reason`.
 *   - Redirect invalid browser/web requests to the generic `/404` page, while
 *     returning structured 404 JSON (with `reason`) for API requests.
 *   - Record 404 Guardian events in `logs/error.logs`.
 */

const { appendErrorLog } = require('./fileLogger');

const SINGULAR_TO_PLURAL_HINTS = {
  '/api/user': '/api/users',
  '/api/job': '/api/jobs',
  '/api/job_posting': '/api/jobs',
  '/api/job_postings': '/api/jobs',
  '/api/announcement': '/api/announcements',
  '/api/application': '/api/applications',
  '/user': '/users',
  '/job': '/jobs',
  '/announcement': '/announcements',
  '/application': '/applications'
};

const COLLECTION_PATHS = [
  '/api/users',
  '/api/jobs',
  '/api/announcements',
  '/api/applications'
];

function sanitizePath(rawUrl = '/') {
  const str = String(rawUrl || '/').trim();
  if (!str.startsWith('/') || str.startsWith('//')) {
    return '/';
  }
  return str.replace(/[\r\n]/g, '');
}

function buildNotFoundReason(req) {
  const method = (req.method || 'GET').toUpperCase();
  const fullUrl = sanitizePath(req.originalUrl || req.url || '/');
  const cleanPath = (req.path || fullUrl.split('?')[0] || '/').replace(/\/+$/, '') || '/';
  const lowerPath = cleanPath.toLowerCase();

  // 1. Missing :id parameter on PUT / PATCH / DELETE to a collection route
  if (['PUT', 'PATCH', 'DELETE'].includes(method) && COLLECTION_PATHS.includes(lowerPath)) {
    return `HTTP ${method} on '${cleanPath}' requires a target resource ID in the URL path (e.g., '${cleanPath}/1').`;
  }

  // 2. Singular resource typo (e.g., /api/user instead of /api/users)
  for (const [singularPrefix, pluralTarget] of Object.entries(SINGULAR_TO_PLURAL_HINTS)) {
    if (lowerPath === singularPrefix || lowerPath.startsWith(`${singularPrefix}/`)) {
      const suffix = cleanPath.slice(singularPrefix.length);
      return `Resource path '${cleanPath}' is not registered (singular noun used). Did you mean '${pluralTarget}${suffix}'?`;
    }
  }

  // 3. Wrong HTTP method on known GET-only utility routes
  if (method !== 'GET' && ['/hello', '/about', '/api/health', '/health', '/api/swagger'].includes(lowerPath)) {
    return `HTTP method '${method}' is not allowed on '${cleanPath}'. Use 'GET ${cleanPath}' instead.`;
  }

  // 4. Unmatched API endpoint
  if (lowerPath.startsWith('/api')) {
    return `API route '${method} ${cleanPath}' does not exist. Refer to /api/swagger for the list of valid endpoints.`;
  }

  // 5. Unmatched Web page route
  return `The requested page '${cleanPath}' does not exist in the Alumni Tracking System.`;
}

function isJsonOrApiRequest(req) {
  const fullUrl = String(req.originalUrl || req.url || '');
  if (fullUrl.startsWith('/api/') || fullUrl === '/api' || fullUrl.startsWith('/api?')) {
    return true;
  }
  if (req.query && req.query.format === 'json') {
    return true;
  }
  if (req.xhr) {
    return true;
  }
  const accept = String((req.headers && req.headers.accept) || '').toLowerCase();
  if (accept.includes('application/json') && !accept.includes('text/html')) {
    return true;
  }
  const contentType = String((req.headers && req.headers['content-type']) || '').toLowerCase();
  if (contentType.includes('application/json')) {
    return true;
  }
  return false;
}

function notFoundGuardian(req, res) {
  const safePath = sanitizePath(req.originalUrl || req.url || '/');
  const reason = res.locals.errorReason || buildNotFoundReason(req);
  const method = (req.method || 'GET').toUpperCase();

  res.locals.errorReason = reason;

  const durationMs = req._startTime
    ? Math.max(0, Math.round(Number(process.hrtime.bigint() - req._startTime) / 1e6))
    : undefined;

  appendErrorLog({
    guardian: '404_GUARDIAN',
    method,
    route: safePath,
    statusCode: 404,
    durationMs,
    reason
  });
  res.locals.errorLoggedToFile = true;

  // Task 4: Return 404 JSON with a reason for API / JSON requests
  if (isJsonOrApiRequest(req)) {
    return res.status(404).json({
      status: 404,
      error: 'Not Found',
      reason,
      method,
      path: safePath,
      timestamp: new Date().toISOString()
    });
  }

  // Task 7: Redirect invalid browser/web requests to the generic /404 page
  if (req.path !== '/404' && req.path !== '/404.html') {
    const query = `path=${encodeURIComponent(safePath)}&reason=${encodeURIComponent(reason)}`;
    return res.redirect(302, `/404?${query}`);
  }

  return res.status(404).render('404.html', {
    requestedPath: safePath,
    reason,
    method
  });
}

module.exports = notFoundGuardian;
module.exports.buildNotFoundReason = buildNotFoundReason;
module.exports.sanitizePath = sanitizePath;
module.exports.isJsonOrApiRequest = isJsonOrApiRequest;
