const express = require('express');
const router = express.Router();

const upload = require('../config/multer');

const {
    createProduct,
    getAllProducts,
    searchProducts,
    filterProductsByCategory,
    filterProductsByPrice,
    sortProductsByPrice,
    getSingleProduct,
    updateProduct,
    deleteProduct,
    updateProductStock,
    getLowStockProducts,
    getOutOfStockProducts
} = require('../controller/productController');


const authMiddleware = require('../utils/authMiddleware');
const roleMiddleware = require('../utils/roleMiddleware');

// Create Product (Admin Only)
router.post(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    upload.single('image'),
    createProduct
);

// Get All Products (Public)
router.get('/', getAllProducts);

// SEARCH PRODUCTS BY NAME
router.get('/search', searchProducts);

// FILTER PRODUCTS BY CATEGORY
router.get('/filter', filterProductsByCategory);

// FILTER PRODUCTS BY PRICE
router.get('/filter-price', filterProductsByPrice);

// SORT PRODUCTS BY PRICE
router.get('/sort-price', sortProductsByPrice);

// GET LOW STOCK PRODUCTS
router.get(
    '/low-stock',
    authMiddleware,
    roleMiddleware('admin'),
    getLowStockProducts
);

// GET OUT OF STOCK PRODUCTS
router.get(
    '/out-of-stock',
    authMiddleware,
    roleMiddleware('admin'),
    getOutOfStockProducts
);

// Get Single Product
router.get('/:id', getSingleProduct);

// Update Product (Admin Only)
router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    upload.single('image'),
    updateProduct
);

// Delete Product (Admin Only)
router.delete(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    deleteProduct
);  

// UPDATE PRODUCT STOCK
router.put(
    '/:id/stock',
    authMiddleware,
    roleMiddleware('admin'),
    updateProductStock
);




module.exports = router;
