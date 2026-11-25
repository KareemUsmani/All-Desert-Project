const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const adminRoutes = require('./admin');
const userRoutes = require('./user');
const technicianRoutes = require('./technician');
const categoryRoutes = require('./category');
const productRoutes = require('./product');
const bookingRoutes = require('./booking');
const orderRoutes = require('./order');

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/user', userRoutes);
router.use('/technician', technicianRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/bookings', bookingRoutes);
router.use('/orders', orderRoutes);

module.exports = router;