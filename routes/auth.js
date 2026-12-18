/**
 * Web Auth Routes — routes/auth.js
 * Week 09 (/register, /login, /logout) & Week 10 (/verify-email, /forgot-password, /reset-password)
 */

const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');

router.get('/login', AuthController.getLogin);
router.post('/login', AuthController.postLogin);
router.get('/register', AuthController.getRegister);
router.post('/register', AuthController.postRegister);
router.post('/logout', AuthController.logout);
router.get('/logout', AuthController.logout);

// Week 10: Email Verification & Password Reset Flows
router.get('/verify-email', AuthController.verifyEmail);
router.get('/forgot-password', AuthController.getForgotPassword);
router.post('/forgot-password', AuthController.postForgotPassword);
router.get('/reset-password', AuthController.getResetPassword);
router.post('/reset-password', AuthController.postResetPassword);

module.exports = router;
