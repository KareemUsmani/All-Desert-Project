
const mongoose = require('mongoose');
const Product = require('../models/product');

// Create Product
const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            image,
            category,
            stock
        } = req.body;

        const imagePath = req.file
            ? `/uploads/${req.file.filename}`
            : image;

        const product = await Product.create({
            name,
            description,
            price,
            image: imagePath,
            category,
            stock
        });

        return res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get All Products
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({ isActive: true })
            .populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// SEARCH PRODUCTS BY NAME
const searchProducts = async (req, res) => {
    try {
        const { name } = req.query;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please enter product name'
            });
        }

        const products = await Product.find({
            name: { $regex: name.trim(), $options: 'i' },
            isActive: true
        }).populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// FILTER PRODUCTS BY CATEGORY
const filterProductsByCategory = async (req, res) => {
    try {
        const { category } = req.query;

        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Category ID is required'
            });
        }

        const products = await Product.find({
            category,
            isActive: true
        }).populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// FILTER PRODUCTS BY PRICE
const filterProductsByPrice = async (req, res) => {
    try {
        const { minPrice, maxPrice } = req.query;

        if (minPrice === undefined || maxPrice === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Minimum and maximum price are required'
            });
        }

        const min = Number(minPrice);
        const max = Number(maxPrice);

        if (
            !Number.isFinite(min) ||
            !Number.isFinite(max) ||
            min < 0 ||
            max < min
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid price range'
            });
        }

        const products = await Product.find({
            price: { $gte: min, $lte: max },
            isActive: true
        }).populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// SORT PRODUCTS BY PRICE
const sortProductsByPrice = async (req, res) => {
    try {
        const { order } = req.query;

        if (!['low', 'high'].includes(order)) {
            return res.status(400).json({
                success: false,
                message: 'Order must be low or high'
            });
        }

        const sortOrder = order === 'low' ? 1 : -1;

        const products = await Product.find({
            isActive: true
        })
            .sort({ price: sortOrder })
            .populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

 // Get Single Product
const getSingleProduct = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            });
        }

        const product = await Product.findById(req.params.id)
            .populate('category', 'name');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


 // Update Product
const updateProduct = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            });
        }

        const {
            name,
            description,
            price,
            image,
            category,
            stock,
            isActive
        } = req.body;

        const updateData = {};

        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = price;
        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        } else if (image !== undefined) {
            updateData.image = image;
        }
        if (category !== undefined) updateData.category = category;
        if (stock !== undefined) updateData.stock = stock;
        if (isActive !== undefined) updateData.isActive = isActive;

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


 // Delete Product
const deleteProduct = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            });
        }

        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE PRODUCT STOCK
const updateProductStock = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            });
        }

        const { quantity, action } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive number'
            });
        }

        if (!['increase', 'decrease'].includes(action)) {
            return res.status(400).json({
                success: false,
                message: 'Action must be increase or decrease'
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (action === 'increase') {
            product.stock += quantity;
        } else {
            if (product.stock < quantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock'
                });
            }

            product.stock -= quantity;
        }

        await product.save();

        return res.status(200).json({
            success: true,
            message: 'Product stock updated successfully',
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET LOW STOCK PRODUCTS
const getLowStockProducts = async (req, res) => {
    try {
        const products = await Product.find({
            stock: { $lte: 5 },
            isActive: true
        }).populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalLowStockProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET OUT OF STOCK PRODUCTS
const getOutOfStockProducts = async (req, res) => {
    try {
        const products = await Product.find({
            stock: 0,
            isActive: true
        }).populate('category', 'name');

        return res.status(200).json({
            success: true,
            totalOutOfStockProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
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
};
