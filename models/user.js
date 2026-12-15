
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
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
