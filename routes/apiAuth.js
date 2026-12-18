/**
 * API Auth Routes — routes/apiAuth.js
 * Week 09 (/register, /login, /logout, /me) & Week 10 (/verify-email, /forgot-password, /reset-password)
 */

const express = require('express');
const router = express.Router();
const ApiAuthController = require('../controllers/ApiAuthController');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/register', ApiAuthController.register);
router.post('/login', ApiAuthController.login);
router.post('/logout', ApiAuthController.logout);
router.get('/me', requireAuth, ApiAuthController.me);

// Week 10: Mailtrap-powered Verification & Password Reset Endpoints
router.get('/verify-email', ApiAuthController.verifyEmail);
router.post('/forgot-password', ApiAuthController.forgotPassword);
router.post('/reset-password', ApiAuthController.resetPassword);

module.exports = router;
