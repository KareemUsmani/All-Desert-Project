
const mongoose = require('mongoose');
const Review = require('../models/review');
const Product = require('../models/product');

const parseRating = (value) => {
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 5) return null;
    return num;
};

const summarize = (reviews) => {
    if (!reviews.length) return { average: 0, count: 0 };
    const total = reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0);
    return {
        average: Number((total / reviews.length).toFixed(1)),
        count: reviews.length
    };
};

// GET /api/reviews - public list of approved reviews
const getReviews = async (req, res) => {
    try {
        const { product, limit } = req.query;

        if (product && !mongoose.Types.ObjectId.isValid(product)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id'
            });
        }

        const query = { status: 'approved' };
        if (product) query.product = product;

        const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100);

        const reviews = await Review.find(query)
            .populate('product', 'name')
            .sort({ createdAt: -1 })
            .limit(parsedLimit);

        const { average, count } = summarize(reviews);

        return res.status(200).json({
            success: true,
            total: count,
            average,
            reviews
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Reviews could not be loaded'
        });
    }
};

// POST /api/reviews - logged-in customer submits a review
const createReview = async (req, res) => {
    try {
        const { product, rating, message } = req.body;
        const parsedRating = parseRating(rating);
        const text = String(message || '').trim();

        if (!parsedRating) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be a whole number between 1 and 5'
            });
        }

        if (text.length < 5) {
            return res.status(400).json({
                success: false,
                message: 'Review message must be at least 5 characters'
            });
        }

        if (text.length > 1000) {
            return res.status(400).json({
                success: false,
                message: 'Review message cannot exceed 1000 characters'
            });
        }

        let productId = null;
        if (product) {
            if (!mongoose.Types.ObjectId.isValid(product)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product id'
                });
            }

            const existingProduct = await Product.findById(product).select('_id');
            if (!existingProduct) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }
            productId = existingProduct._id;

            const duplicate = await Review.findOne({ user: req.user.userId, product: productId });
            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: 'You have already reviewed this product'
                });
            }
        }

        const User = require('../models/user');
        const user = await User.findById(req.user.userId).select('username image');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const review = await Review.create({
            user: user._id,
            product: productId,
            name: user.username || 'Customer',
            image: user.image || '',
            rating: parsedRating,
            message: text,
            status: 'approved'
        });

        const populated = await Review.findById(review._id).populate('product', 'name');

        return res.status(201).json({
            success: true,
            message: 'Thank you! Your review has been posted.',
            review: populated
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Review could not be submitted'
        });
    }
};

// GET /api/admin/reviews - admin list of all reviews
const getAllReviews = async (req, res) => {
    try {
        const { status } = req.query;
        const query = {};

        if (status === 'approved' || status === 'rejected') {
            query.status = status;
        }

        const reviews = await Review.find(query)
            .populate('user', 'username email')
            .populate('product', 'name')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: reviews.length,
            reviews
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Reviews could not be loaded'
        });
    }
};

// PUT /api/admin/reviews/:id/status - approve or reject a review
const updateReviewStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review id'
            });
        }

        const review = await Review.findByIdAndUpdate(
            req.params.id,
            { status },
            { returnDocument: 'after' }
        )
            .populate('user', 'username email')
            .populate('product', 'name');

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: status === 'approved' ? 'Review approved' : 'Review rejected',
            review
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Review status could not be updated'
        });
    }
};

// DELETE /api/admin/reviews/:id - delete a review
const deleteReview = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review id'
            });
        }

        const review = await Review.findByIdAndDelete(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Review deleted successfully'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Review could not be deleted'
        });
    }
};

module.exports = {
    getReviews,
    createReview,
    getAllReviews,
    updateReviewStatus,
    deleteReview
};
