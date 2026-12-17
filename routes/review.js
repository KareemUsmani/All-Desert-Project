const express = require('express');
const router = express.Router();

const { getReviews, createReview } = require('../controller/reviewController');
const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Public: approved reviews
router.get('/', getReviews);

// Customer: submit a review
router.post('/', authMiddleware, roleMiddleware('user'), createReview);

module.exports = router;
