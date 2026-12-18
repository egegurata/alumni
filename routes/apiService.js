/**
 * External Services API Routes — routes/apiService.js
 * Week 10: `Controller -> Service -> Provider` endpoints
 */

const express = require('express');
const router = express.Router();
const ApiServiceController = require('../controllers/ApiServiceController');

router.get('/status', ApiServiceController.getServicesStatus);
router.get('/campus-weather', ApiServiceController.getCampusWeather);
router.get('/media-status', ApiServiceController.getMediaStatus);

module.exports = router;
