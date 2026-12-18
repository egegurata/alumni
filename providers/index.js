/**
 * Providers Aggregator — providers/index.js
 * Week 10: External Service Adapters (Layer 3: Provider)
 */

const MailtrapProvider = require('./MailtrapProvider');
const CloudinaryProvider = require('./CloudinaryProvider');
const OpenMeteoProvider = require('./OpenMeteoProvider');

module.exports = {
  MailtrapProvider,
  CloudinaryProvider,
  OpenMeteoProvider
};
