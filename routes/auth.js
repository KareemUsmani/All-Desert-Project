const express = require('express');
const router = express.Router();

const {
    register,
    verifyOTP,
    resendOTP,
    login,
    getProfile,
    updateProfile,
    changePassword,
    logout,
    forgotPassword,
    resetPassword,
    verifyResetOtp
} = require('../controller/authController');

const authMiddleware = require('../utils/authMiddleware');

// Authentication Routes
router.post('/register', register);

router.post('/verify-otp', verifyOTP);

router.post('/resend-otp', resendOTP);

router.post('/login', login);

router.get('/profile', authMiddleware, getProfile);

router.put('/profile', authMiddleware, updateProfile);

router.put('/change-password', authMiddleware, changePassword);

router.post('/logout', logout);

router.post('/forgot-password', forgotPassword);

router.post('/reset-password', resetPassword);

router.post('/verify-reset-otp', verifyResetOtp);

module.exports = router;
