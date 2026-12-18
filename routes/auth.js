/**
 * Web Auth Routes — routes/auth.js
 * Week 09: /register, /login, /logout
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

module.exports = router;
