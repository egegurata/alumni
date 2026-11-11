/**
 * Logger Middleware — middleware/loggerMiddleware.js
 * Week 07 Task 3 & Task 6:
 *   - Write request log on the terminal for every incoming request:
 *     ex. row: time method route res.type duration
 *     `12:20:30 POST /api/users 201 json 18ms`
 *   - Persist 4xx and 5xx error responses into `logs/error.logs`.
 */

const { formatClockTime, appendErrorLog } = require('./fileLogger');

function resolveResponseType(res) {
  const rawHeader = res.getHeader('content-type');
  if (!rawHeader) {
    if (res.statusCode === 204) return 'no-content';
    if (res.statusCode >= 300 && res.statusCode < 400) return 'redirect';
    return 'empty';
  }

  const headerStr = Array.isArray(rawHeader) ? rawHeader[0] : String(rawHeader);
  const mime = headerStr.split(';')[0].trim().toLowerCase();

  if (mime.includes('json')) return 'json';
  if (mime.includes('html')) return 'html';
  if (mime.includes('plain')) return 'text';
  if (mime.includes('css')) return 'css';
  if (mime.includes('javascript')) return 'js';
  return mime || 'unknown';
}

function formatTerminalLogRow({ time, method, route, statusCode, resType, durationMs }) {
  return `${time} ${method} ${route} ${statusCode} ${resType} ${durationMs}ms`;
}

function loggerMiddleware(req, res, next) {
  const startHrTime = process.hrtime.bigint();
  const requestDate = new Date();
  req._startTime = startHrTime;

  res.on('finish', () => {
    const elapsedNs = process.hrtime.bigint() - startHrTime;
    const durationMs = Math.max(0, Math.round(Number(elapsedNs) / 1e6));
    const time = formatClockTime(requestDate);
    const method = (req.method || 'GET').toUpperCase();
    const route = req.originalUrl || req.url || '/';
    const statusCode = res.statusCode;
    const resType = resolveResponseType(res);

    const logRow = formatTerminalLogRow({
      time,
      method,
      route,
      statusCode,
      resType,
      durationMs
    });

    res.locals.lastAccessLog = logRow;
    console.log(logRow);

    // Task 6: Persist 4xx and 5xx responses to logs/error.logs if not already logged by a Guardian
    if (statusCode >= 400 && !res.locals.errorLoggedToFile) {
      const defaultReason = statusCode === 400
        ? 'Client sent an invalid request payload or parameter (400 Bad Request).'
        : statusCode === 404
          ? `Requested resource or route '${method} ${route}' was not found (404 Not Found).`
          : statusCode === 409
            ? 'Request conflicted with an existing unique constraint or state (409 Conflict).'
            : `Request failed with HTTP status ${statusCode}.`;

      appendErrorLog({
        date: requestDate,
        guardian: statusCode >= 500 ? '5XX_GUARDIAN' : `HTTP_${statusCode}`,
        method,
        route,
        statusCode,
        durationMs,
        reason: res.locals.errorReason || defaultReason
      });
      res.locals.errorLoggedToFile = true;
    }
  });

  next();
}

module.exports = loggerMiddleware;
module.exports.formatTerminalLogRow = formatTerminalLogRow;
module.exports.resolveResponseType = resolveResponseType;
