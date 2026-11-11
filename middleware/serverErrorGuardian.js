/**
 * 5xx Guardian Middleware — middleware/serverErrorGuardian.js
 * Week 07 Task 5 & Task 6:
 *   - Central Express 4-argument error handler `(err, req, res, next)`.
 *   - Catches malformed JSON syntax errors (400), domain errors (4xx), and
 *     unexpected server failures (500–599).
 *   - Logs full error telemetry and stack traces to `logs/error.logs` and terminal.
 *   - Returns a structured response with a clear `reason` without leaking
 *     internal stack traces in production.
 */

const { appendErrorLog, formatClockTime } = require('./fileLogger');
const { isJsonOrApiRequest, sanitizePath } = require('./notFoundGuardian');

function serverErrorGuardian(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const now = new Date();
  const method = (req.method || 'GET').toUpperCase();
  const safePath = sanitizePath(req.originalUrl || req.url || '/');
  const durationMs = req._startTime
    ? Math.max(0, Math.round(Number(process.hrtime.bigint() - req._startTime) / 1e6))
    : undefined;

  // 1. Handle malformed JSON payload from express.json() (Task 1: invalid requests on Postman)
  const isJsonSyntaxError =
    err instanceof SyntaxError &&
    (err.status === 400 || err.statusCode === 400) &&
    'body' in err;

  if (isJsonSyntaxError) {
    const reason = 'Malformed JSON payload in request body. Please check quotes, commas, and braces.';
    res.locals.errorReason = reason;

    appendErrorLog({
      date: now,
      guardian: '400_BAD_JSON',
      method,
      route: safePath,
      statusCode: 400,
      durationMs,
      reason
    });
    res.locals.errorLoggedToFile = true;

    return res.status(400).json({
      status: 400,
      error: 'VALIDATION_ERROR: Malformed JSON body',
      reason,
      method,
      path: safePath,
      timestamp: now.toISOString()
    });
  }

  // 2. Determine status code (default 500 Internal Server Error)
  const rawStatus = Number(err.statusCode || err.status) || 500;
  const statusCode = rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 500;
  const isServerError = statusCode >= 500;

  const reason =
    err.reason ||
    err.publicMessage ||
    (err.message ? String(err.message) : 'An unexpected server error occurred while processing the request.');

  res.locals.errorReason = reason;

  // 3. Log to terminal & persist to logs/error.logs (Task 5 & Task 6)
  if (isServerError) {
    console.error(`[${formatClockTime(now)}] [5XX_GUARDIAN] ${method} ${safePath} -> ${statusCode} | Reason: ${reason}`);
  }

  appendErrorLog({
    date: now,
    guardian: isServerError ? '5XX_GUARDIAN' : `HTTP_${statusCode}`,
    method,
    route: safePath,
    statusCode,
    durationMs,
    reason,
    stack: isServerError ? (err.stack || String(err)) : undefined
  });
  res.locals.errorLoggedToFile = true;

  const errorLabel = isServerError
    ? (statusCode === 503 ? 'Service Unavailable' : statusCode === 502 ? 'Bad Gateway' : 'Internal Server Error')
    : (err.message || 'Client Error');

  if (isJsonOrApiRequest(req) || !isServerError) {
    return res.status(statusCode).json({
      status: statusCode,
      error: errorLabel,
      reason,
      method,
      path: safePath,
      timestamp: now.toISOString()
    });
  }

  // Browser HTML fallback for 5xx errors
  return res.status(statusCode).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${statusCode} ${errorLabel} · Alumni Tracking System</title>
  <style>
    body { font-family: 'Inter', -apple-system, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
    .card { max-width: 640px; width: 100%; background: #1e293b; border: 1px solid #ef4444; border-radius: 1rem; padding: 2rem; }
    .badge { display: inline-block; background: rgba(239, 68, 68, 0.2); color: #f87171; padding: 0.3rem 0.75rem; border-radius: 999px; font-weight: 700; font-size: 0.85rem; }
    h1 { margin: 1rem 0 0.5rem; font-size: 1.8rem; }
    p { color: #94a3b8; line-height: 1.6; }
    .reason { background: #0f172a; border-left: 4px solid #ef4444; padding: 0.85rem 1rem; border-radius: 0.4rem; margin: 1rem 0; font-family: monospace; color: #fca5a5; }
    a { display: inline-block; margin-top: 1rem; background: #10b981; color: #052e16; font-weight: 700; padding: 0.6rem 1.2rem; border-radius: 0.5rem; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">${statusCode} · 5xx Guardian Middleware</span>
    <h1>${errorLabel}</h1>
    <p>The server encountered an unexpected condition and has logged the diagnostic details to <code>logs/error.logs</code>.</p>
    <div class="reason">Reason: ${String(reason).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    <a href="/">Return to Home</a>
  </div>
</body>
</html>`);
}

module.exports = serverErrorGuardian;
