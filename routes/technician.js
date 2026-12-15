
const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');
const { getTechnicianProfile } = require('../controller/technicianController');

// Technician Dashboard
router.get(
    '/dashboard',
    authMiddleware,
    roleMiddleware('technician'),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome to Technician Dashboard',
            user: req.user
        });
    }
);

// Technician Profile + Job Summary
router.get(
    '/profile',
    authMiddleware,
    roleMiddleware('technician'),
    getTechnicianProfile
);

module.exports = router;
