const mongoose = require('mongoose');
const Booking = require('../models/booking');
const User = require('../models/user');


const createBooking = async (req, res) => {
    try {
        const {
            appliance,
            problem,
            address,
            bookingDate
        } = req.body;

        const booking = await Booking.create({
            user: req.user.userId,
            appliance,
            problem,
            address,
            bookingDate
        });

        return res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            user: req.user.userId
        })
        .populate('technician', 'username email')
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalBookings: bookings.length,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user', 'username email')
            .populate('technician', 'username email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalBookings: bookings.length,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const assignTechnician = async (req, res) => {
    try {
        const { technicianId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking id'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(technicianId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid technician id'
            });
        }

        // Check Technician
        const technician = await User.findOne({
            _id: technicianId,
            role: 'technician'
        });

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: 'Technician not found'
            });
        }

        // Assign Technician
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            {
                technician: technicianId,
                status: 'assigned'
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Technician assigned successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getTechnicianBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            technician: req.user.userId
        })
        .populate('user', 'username email')
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalBookings: bookings.length,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const updateBookingStatus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking id'
            });
        }

        const { status } = req.body;

        const allowedStatuses = ['in-progress', 'completed'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking status'
            });
        }

        const booking = await Booking.findOneAndUpdate(
            {
                _id: req.params.id,
                technician: req.user.userId
            },
            { $set: { status } },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Assigned booking not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const cancelBooking = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking id'
            });
        }

        const booking = await Booking.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.userId,
                status: 'pending'
            },
            {
                $set: { status: 'cancelled' }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(400).json({
                success: false,
                message: 'Booking not found or cannot be cancelled'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: update any booking status
const adminUpdateBookingStatus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking id'
            });
        }

        const { status } = req.body;

        const allowedStatuses = [
            'pending',
            'assigned',
            'in-progress',
            'completed',
            'cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking status'
            });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { $set: { status } },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    assignTechnician,
    getTechnicianBookings,
    updateBookingStatus,
    cancelBooking,
    adminUpdateBookingStatus
};
