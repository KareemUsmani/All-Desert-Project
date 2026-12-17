const express = require('express');
const router = express.Router();

const {
    getAddresses,
    createAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress
} = require('../controller/addressController');

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Saved addresses for customers only
router.use(authMiddleware, roleMiddleware('user'));

router.get('/', getAddresses);
router.post('/', createAddress);
router.put('/:id', updateAddress);
router.put('/:id/default', setDefaultAddress);
router.delete('/:id', deleteAddress);

module.exports = router;
