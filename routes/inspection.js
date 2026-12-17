const express = require('express');
const router = express.Router();

const { getMyInspection, submitInspection } = require('../controller/auctionController');
const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

router.get('/me', authMiddleware, roleMiddleware('user'), getMyInspection);
router.post('/', authMiddleware, roleMiddleware('user'), submitInspection);

module.exports = router;
