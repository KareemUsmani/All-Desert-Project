const express = require('express');
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getAllOrders,
    getSingleOrder,
    updateOrderStatus,
    cancelOrder
} = require('../controller/orderController');

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Create Order (User Only)
router.post(
    '/',
    authMiddleware,
    roleMiddleware('user'),
    createOrder
);

// Get My Orders (User Only)
router.get(
    '/my-order',
    authMiddleware,
    roleMiddleware('user'),
    getMyOrders
);

// Get All Orders (Admin Only)
router.get(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    getAllOrders
);

// Get Single Orders
router.get(
    '/:id',
    authMiddleware,
    roleMiddleware('user', 'admin'),
    getSingleOrder
);

// Udate Orders  (Admin Only)
router.put(
    '/:id/status',
    authMiddleware,
    roleMiddleware('admin'),
    updateOrderStatus
);

// Cancel Order
router.put(
    '/:id/cancel',
    authMiddleware,
    roleMiddleware('user', 'admin'),
    cancelOrder
);

module.exports = router;
