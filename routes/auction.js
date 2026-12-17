const express = require('express');
const router = express.Router();

const {
    getBiddingRooms,
    getAuctions,
    getSingleAuction,
    placeBid,
    buyNow
} = require('../controller/auctionController');

const authMiddleware = require('../utils/authMiddleware');
const optionalAuthMiddleware = require('../utils/optionalAuthMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Public / optional-auth browsing
router.get('/rooms', optionalAuthMiddleware, getBiddingRooms);
router.get('/', optionalAuthMiddleware, getAuctions);
router.get('/:id', optionalAuthMiddleware, getSingleAuction);

// Logged-in customer actions
router.post('/:id/bid', authMiddleware, roleMiddleware('user'), placeBid);
router.post('/:id/buy-now', authMiddleware, roleMiddleware('user'), buyNow);

module.exports = router;
