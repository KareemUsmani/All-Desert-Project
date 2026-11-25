const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

router.get(
    '/dashboard',
    authMiddleware,
    roleMiddleware('user'),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome to User Dashboard',
            user: req.user
        });
    }
);

module.exports = router;