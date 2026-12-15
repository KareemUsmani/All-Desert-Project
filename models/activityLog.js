const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
    action: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    targetId: {
        type: mongoose.Schema.Types.ObjectId
    },

    targetType: {
        type: String,
        enum: ['User', 'Technician', 'Booking', 'Product']
    }

}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);