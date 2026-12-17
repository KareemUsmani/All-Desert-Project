
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        default: null,
        index: true
    },

    // Snapshot of customer name/image at review time so listings stay fast.
    name: {
        type: String,
        required: true,
        trim: true
    },

    image: {
        type: String,
        default: ''
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },

    status: {
        type: String,
        enum: ['approved', 'rejected'],
        default: 'approved'
    }

}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
