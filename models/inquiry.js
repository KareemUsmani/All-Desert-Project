
const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    phone: {
        type: String,
        default: '',
        trim: true
    },

    subject: {
        type: String,
        default: '',
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },

    // contact = Contact Us form, financing = financing inquiry form
    type: {
        type: String,
        enum: ['contact', 'financing'],
        default: 'contact'
    },

    amount: {
        type: Number,
        default: null
    },

    status: {
        type: String,
        enum: ['unread', 'read'],
        default: 'unread'
    }

}, { timestamps: true });

module.exports = mongoose.model('Inquiry', inquirySchema);
