const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema({

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        unique: true,
        index: true
    },

    // public = open room, inspection = gated room (inspection form required)
    room: {
        type: String,
        enum: ['public', 'inspection'],
        default: 'public'
    },

    startingBid: {
        type: Number,
        required: true,
        min: 0
    },

    currentBid: {
        type: Number,
        required: true,
        min: 0
    },

    buyNowPrice: {
        type: Number,
        required: true,
        min: 0
    },

    minIncrement: {
        type: Number,
        default: 5,
        min: 1
    },

    endsAt: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['live', 'sold', 'ended', 'cancelled'],
        default: 'live',
        index: true
    },

    bidCount: {
        type: Number,
        default: 0
    },

    highestBidder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    highestBidAt: {
        type: Date,
        default: null
    },

    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    soldPrice: {
        type: Number,
        default: null
    },

    soldAt: {
        type: Date,
        default: null
    },

    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model('Auction', auctionSchema);
