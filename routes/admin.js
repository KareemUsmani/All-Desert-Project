
const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');
const { createCategory, updateCategory } = require('../controller/categoryController');
const { adminUpdateBookingStatus } = require('../controller/bookingController');

const {
    createTechnician,
    getAdminDashboard,
    getPendingApprovals,    
    getRecentActivity,
    approveTechnician,
    getAllUsers,
    getUserById,
    deleteUser,
    getAllTechnicians,
    getRevenueReport
} = require('../controller/adminController');

// Admin Dashboard Overview
router.get(
    '/dashboard',
    authMiddleware,
    roleMiddleware('admin'),
    getAdminDashboard
);

// Users (Admin Only)
router.get(
    '/users',
    authMiddleware,
    roleMiddleware('admin'),
    getAllUsers
);

router.get(
    '/users/:id',
    authMiddleware,
    roleMiddleware('admin'),
    getUserById
);

router.delete(
    '/users/:id',
    authMiddleware,
    roleMiddleware('admin'),
    deleteUser
);

// Revenue Report (Admin Only)
router.get(
    '/revenue',
    authMiddleware,
    roleMiddleware('admin'),
    getRevenueReport
);

// All Technicians (Admin Only)
router.get(
    '/technicians',
    authMiddleware,
    roleMiddleware('admin'),
    getAllTechnicians
);

router.put(
  '/approve-technician/:id',
  authMiddleware,
  roleMiddleware('admin'),
  approveTechnician
);

// Pending Technician Approvals
router.get(
    '/pending-approvals',
    authMiddleware,
    roleMiddleware('admin'),
    getPendingApprovals
);

// Recent Activity
router.get(
    '/recent-activity',
    authMiddleware,
    roleMiddleware('admin'),
    getRecentActivity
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

// Admin: update booking status
router.put(
    '/bookings/:id/status',
    authMiddleware,
    roleMiddleware('admin'),
    adminUpdateBookingStatus
);

// Update Category (Admin Only)
router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    updateCategory
);

module.exports = router;
