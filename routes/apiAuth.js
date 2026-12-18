/**
 * API Auth Routes — routes/apiAuth.js
 * Week 09: /api/auth/register, /api/auth/login, /api/auth/logout, /api/auth/me
 */

const express = require('express');
const router = express.Router();
const ApiAuthController = require('../controllers/ApiAuthController');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/register', ApiAuthController.register);
router.post('/login', ApiAuthController.login);
router.post('/logout', ApiAuthController.logout);
router.get('/me', requireAuth, ApiAuthController.me);

module.exports = router;
