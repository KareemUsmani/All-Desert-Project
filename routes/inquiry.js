const express = require('express');
const router = express.Router();

const {
    createInquiry,
    getInquiries,
    markInquiryRead,
    deleteInquiry
} = require('../controller/inquiryController');

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Public: submit contact / financing inquiry
router.post('/', createInquiry);

// Admin: view, mark read and delete messages
router.get('/', authMiddleware, roleMiddleware('admin'), getInquiries);

router.put(
    '/:id/read',
    authMiddleware,
    roleMiddleware('admin'),
    markInquiryRead
);

router.delete(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    deleteInquiry
);

module.exports = router;
