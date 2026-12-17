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
const inquiryRoutes = require('./inquiry');
const addressRoutes = require('./address');
const reviewRoutes = require('./review');
const auctionRoutes = require('./auction');
const inspectionRoutes = require('./inspection');

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/user', userRoutes);
router.use('/technician', technicianRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/bookings', bookingRoutes);
router.use('/orders', orderRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/addresses', addressRoutes);
router.use('/reviews', reviewRoutes);
router.use('/auctions', auctionRoutes);
router.use('/inspections', inspectionRoutes);

module.exports = router;