/**
 * Middleware Aggregator — middleware/index.js
 * Week 07 & Week 09: Logger, Guardians, File Logger, and Auth/RBAC Middleware
 */

const loggerMiddleware = require('./loggerMiddleware');
const notFoundGuardian = require('./notFoundGuardian');
const serverErrorGuardian = require('./serverErrorGuardian');
const fileLogger = require('./fileLogger');
const authMiddleware = require('./authMiddleware');

module.exports = {
  loggerMiddleware,
  notFoundGuardian,
  serverErrorGuardian,
  ...fileLogger,
  ...authMiddleware
};
