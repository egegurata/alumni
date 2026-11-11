/**
 * Middleware Aggregator — middleware/index.js
 * Week 07: Logger Middleware, 404 Guardian, 5xx Guardian, and Persistent Error Logger
 */

const loggerMiddleware = require('./loggerMiddleware');
const notFoundGuardian = require('./notFoundGuardian');
const serverErrorGuardian = require('./serverErrorGuardian');
const fileLogger = require('./fileLogger');

module.exports = {
  loggerMiddleware,
  notFoundGuardian,
  serverErrorGuardian,
  ...fileLogger
};
