const mongoose = require('mongoose');

const inspectionSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true
    },

    fullName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },

    contactNumber: {
        type: String,
        required: true,
        trim: true,
        maxlength: 40
    },

    identification: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },

    notes: {
        type: String,
        default: '',
        trim: true,
        maxlength: 1000
    }

}, { timestamps: true });

module.exports = mongoose.model('Inspection', inspectionSchema);
