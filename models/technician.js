const mongoose = require('mongoose');

const technicianSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },

    skills: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    }],

    experience: {
        type: Number,
        default: 0
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String
    },

    isApproved: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model('Technician', technicianSchema);
