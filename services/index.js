/**
 * Services Aggregator — services/index.js
 * Week 10: Business Logic & Outbound Service Layer (`Controller -> Service -> Provider`)
 */

const MailService = require('./MailService');
const MediaService = require('./MediaService');
const WeatherService = require('./WeatherService');

module.exports = {
  MailService,
  MediaService,
  WeatherService
};
