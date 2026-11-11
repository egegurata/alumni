/**
 * Persistent Error File Logger — middleware/fileLogger.js
 * Week 07 Task 6: Logs -> logs/error.logs
 *
 * Appends structured diagnostic entries for 4xx/5xx Guardian events and
 * invalid requests to `logs/error.logs`. Automatically creates the `logs/`
 * directory if it does not exist.
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_LOG_FILE_PATH = path.join(__dirname, '..', 'logs', 'error.logs');

function formatClockTime(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function ensureLogDirectory(filePath = DEFAULT_LOG_FILE_PATH) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function appendErrorLog(entry = {}, customFilePath = DEFAULT_LOG_FILE_PATH) {
  try {
    ensureLogDirectory(customFilePath);

    const now = entry.date instanceof Date ? entry.date : new Date();
    const isoTimestamp = now.toISOString();
    const clockTime = formatClockTime(now);
    const guardianTag = entry.guardian || (Number(entry.statusCode) >= 500 ? '5XX_GUARDIAN' : '4XX_GUARDIAN');
    const method = (entry.method || 'UNKNOWN').toUpperCase();
    const route = entry.route || entry.path || '/';
    const statusCode = Number(entry.statusCode) || 500;
    const durationPart = entry.durationMs !== undefined ? ` (${entry.durationMs}ms)` : '';
    const reason = String(entry.reason || entry.message || 'Unspecified error').replace(/\r?\n/g, ' ').trim();

    let logLine = `[${isoTimestamp}] [${clockTime}] [${guardianTag}] ${method} ${route} -> ${statusCode}${durationPart} | Reason: ${reason}`;

    if (entry.stack) {
      const compactStack = String(entry.stack)
        .split(/\r?\n/)
        .slice(0, 4)
        .map(line => line.trim())
        .join(' <= ');
      logLine += ` | Stack: ${compactStack}`;
    }

    fs.appendFileSync(customFilePath, `${logLine}\n`, 'utf8');
    return logLine;
  } catch {
    return null;
  }
}

function readErrorLogs(customFilePath = DEFAULT_LOG_FILE_PATH) {
  try {
    if (!fs.existsSync(customFilePath)) {
      return '';
    }
    return fs.readFileSync(customFilePath, 'utf8');
  } catch {
    return '';
  }
}

module.exports = {
  DEFAULT_LOG_FILE_PATH,
  formatClockTime,
  ensureLogDirectory,
  appendErrorLog,
  readErrorLogs
};
