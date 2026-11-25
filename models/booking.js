
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    technician: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    appliance: {
        type: String,
        required: true
    },

    problem: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    bookingDate: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['pending', 'assigned', 'in-progress', 'completed', 'cancelled'],
        default: 'pending'
    }

}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
