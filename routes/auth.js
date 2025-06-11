const express = require('express');
const router = express.Router();
const authController = require('../controllers/authcontroller.js')
// Add registration and login routes here soon
/// POST /api/auth/register
router.post('/register', authController.register);

// POST /api/auth/login
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);

// Reset password (with token)
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;