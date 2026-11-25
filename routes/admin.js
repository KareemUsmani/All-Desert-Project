
const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');
const { createCategory, updateCategory } = require('../controller/categoryController');

const {
    createTechnician
} = require('../controller/adminController');

// Admin Dashboard
router.get(
    '/dashboard',
    authMiddleware,
    roleMiddleware('admin'),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome to Admin Dashboard',
            user: req.user
        });
    }
);

// Create Technician
router.post(
    '/technicians',
    authMiddleware,
    roleMiddleware('admin'),
    createTechnician
);

// Create Category
router.post(
    '/categories',
    authMiddleware,
    roleMiddleware('admin'),
    createCategory
);

// Update Category (Admin Only)
router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    updateCategory
);

module.exports = router;
