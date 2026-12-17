
const mongoose = require('mongoose');
const Inquiry = require('../models/inquiry');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public: Contact Us form and Financing inquiry form
const createInquiry = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            subject,
            message,
            type,
            amount
        } = req.body;

        if (!name || !String(name).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Name is required'
            });
        }

        if (!email || !EMAIL_PATTERN.test(String(email).trim())) {
            return res.status(400).json({
                success: false,
                message: 'A valid email address is required'
            });
        }

        if (!message || !String(message).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        const inquiryType = type === 'financing' ? 'financing' : 'contact';
        let parsedAmount = null;

        if (inquiryType === 'financing' && amount !== undefined && amount !== '') {
            parsedAmount = Number(amount);
            if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid financing amount'
                });
            }
        }

        const inquiry = await Inquiry.create({
            name: String(name).trim(),
            email: String(email).trim().toLowerCase(),
            phone: phone ? String(phone).trim() : '',
            subject: subject ? String(subject).trim() : '',
            message: String(message).trim(),
            type: inquiryType,
            amount: parsedAmount
        });

        return res.status(201).json({
            success: true,
            message: 'Your message has been sent successfully',
            inquiry
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin: list contact/financing messages
const getInquiries = async (req, res) => {
    try {
        const { type } = req.query;
        const filter = {};

        if (type === 'contact' || type === 'financing') {
            filter.type = type;
        }

        const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: inquiries.length,
            unread: inquiries.filter((item) => item.status === 'unread').length,
            inquiries
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin: mark a message as read
const markInquiryRead = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid message id'
            });
        }

        const inquiry = await Inquiry.findByIdAndUpdate(
            req.params.id,
            { $set: { status: 'read' } },
            { returnDocument: 'after' }
        );

        if (!inquiry) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Message marked as read',
            inquiry
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin: delete a message
const deleteInquiry = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid message id'
            });
        }

        const inquiry = await Inquiry.findByIdAndDelete(req.params.id);

        if (!inquiry) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Message deleted successfully'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createInquiry,
    getInquiries,
    markInquiryRead,
    deleteInquiry
};
