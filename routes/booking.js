const express = require('express');
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getAllBookings,
    assignTechnician,
    getTechnicianBookings,
    updateBookingStatus,
    cancelBooking
} = require('../controller/bookingController');

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Create Booking (User Only)
router.post(
    '/',
    authMiddleware,
    roleMiddleware('user'),
    createBooking
);

// Get My Bookings (User Only)
router.get(
    '/my-bookings',
    authMiddleware,
    roleMiddleware('user'),
    getMyBookings
);

// Get All Bookings (Admin Only)
router.get(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    getAllBookings
);

// Assign Technician (Admin Only)
router.put(
    '/:id/assign-technician',
    authMiddleware,
    roleMiddleware('admin'),
    assignTechnician
);

// Get Technician Assigned Bookings
router.get(
    '/my-assigned-bookings',
    authMiddleware,
    roleMiddleware('technician'),
    getTechnicianBookings
);

// Update Booking Status (Technician Only)
router.put(
    '/:id/status',
    authMiddleware,
    roleMiddleware('technician'),
    updateBookingStatus
);

// Cancel Booking (User Only)
router.put(
    '/:id/cancel',
    authMiddleware,
    roleMiddleware('user'),
    cancelBooking
);

module.exports = router;
