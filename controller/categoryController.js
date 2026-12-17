
const mongoose = require('mongoose');
const Category = require('../models/category');

// Create Category
const createCategory = async (req, res) => {
    try {
        const { name, description, image } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required'
            });
        }

        const existingCategory = await Category.findOne({ name });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: 'Category already exists'
            });
        }

        const category = await Category.create({
            name,
            description,
            image
        });

        return res.status(201).json({
            success: true,
            message: 'Category created successfully',
            category
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find({ isActive: true });

        return res.status(200).json({
            success: true,
            message: 'Categories fetched successfully',
            total: categories.length,
            categories
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getSingleCategory = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category id'
            });
        }

        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Category fetched successfully',
            category
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const updateCategory = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category id'
            });
        }

        const { name, description, image, isActive } = req.body;

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                image,
                isActive
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Category updated successfully',
            category
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




module.exports = { 
    createCategory,
    getAllCategories,
    getSingleCategory,
    updateCategory
};
