
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    image: {
        type: String,
        default: ''
    },


    isVerified: {
        type: Boolean,
        default: false
    },

    pendingEmail: {
        type: String,
        default: null
    },

    emailChangeOTP: {
        type: String,
        default: null
    },

    emailChangeOTPExpiry: {
        type: Date,
        default: null
    },

    emailChangeRequestedAt: {
        type: Date,
        default: null
    },

    emailChangeOTPAttempts: {
        type: Number,
        default: 0
    },

    resetPasswordOTP: {
        type: String,
        default: null
    },

    resetPasswordOTPExpiry: {
        type: Date,
        default: null
    },
    role: {
        type: String,
        enum: ['admin', 'user', 'technician'],
        default: 'user'
    },

    nickName: {
        type: String,
        default: '',
        trim: true,
        maxlength: 60
    },

    gender: {
        type: String,
        default: '',
        trim: true,
        maxlength: 30
    },

    country: {
        type: String,
        default: '',
        trim: true,
        maxlength: 60
    },

    language: {
        type: String,
        default: '',
        trim: true,
        maxlength: 40
    },

    contact: {
        type: String,
        default: '',
        trim: true,
        maxlength: 30
    },

    preferences: {
        offers: {
            type: Boolean,
            default: true
        }
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
