const express = require('express');
const router = express.Router();

const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

const {
    createCategory,
    getAllCategories,
    getSingleCategory,
    updateCategory
} = require('../controller/categoryController');


// Create Category (Admin Only)
router.post(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    createCategory
);

// Get All Categories
router.get('/', getAllCategories);

// Get Single Category
router.get('/:id', getSingleCategory);

// Update Category (Admin Only)
router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    updateCategory
);


module.exports = router;
