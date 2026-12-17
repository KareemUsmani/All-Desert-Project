const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({

    auction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Auction',
        required: true,
        index: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: ['active', 'outbid', 'won', 'lost'],
        default: 'active'
    }

}, { timestamps: true });

module.exports = mongoose.model('Bid', bidSchema);
