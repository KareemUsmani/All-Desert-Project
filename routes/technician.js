
const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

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

module.exports = router;
