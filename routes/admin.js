
const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');
const { createCategory, updateCategory } = require('../controller/categoryController');
const { adminUpdateBookingStatus } = require('../controller/bookingController');
const {
    getAllReviews,
    updateReviewStatus,
    deleteReview
} = require('../controller/reviewController');
const {
    adminGetAuctions,
    adminGetAuction,
    adminCreateAuction,
    adminUpdateAuction,
    adminDeleteAuction,
    adminGetInspections
} = require('../controller/auctionController');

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

// Reviews moderation (Admin Only)
router.get(
    '/reviews',
    authMiddleware,
    roleMiddleware('admin'),
    getAllReviews
);

router.put(
    '/reviews/:id/status',
    authMiddleware,
    roleMiddleware('admin'),
    updateReviewStatus
);

router.delete(
    '/reviews/:id',
    authMiddleware,
    roleMiddleware('admin'),
    deleteReview
);

// Bidding auctions + inspection forms (Admin Only)
router.get(
    '/auctions',
    authMiddleware,
    roleMiddleware('admin'),
    adminGetAuctions
);

router.post(
    '/auctions',
    authMiddleware,
    roleMiddleware('admin'),
    adminCreateAuction
);

router.get(
    '/auctions/:id',
    authMiddleware,
    roleMiddleware('admin'),
    adminGetAuction
);

router.put(
    '/auctions/:id',
    authMiddleware,
    roleMiddleware('admin'),
    adminUpdateAuction
);

router.delete(
    '/auctions/:id',
    authMiddleware,
    roleMiddleware('admin'),
    adminDeleteAuction
);

router.get(
    '/inspections',
    authMiddleware,
    roleMiddleware('admin'),
    adminGetInspections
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
