const mongoose = require('mongoose');

const User = require('../models/user');
const Technician = require('../models/technician');
const Booking = require('../models/booking');

// Get the logged-in technician's profile with job summary (Technician Only)
const getTechnicianProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [user, technician, statusCounts] = await Promise.all([
            User.findById(userId)
                .select('username email pendingEmail image isVerified role createdAt')
                .lean(),

            Technician.findOne({ user: userId })
                .populate('skills', 'name')
                .lean(),

            Booking.aggregate([
                { $match: { technician: new mongoose.Types.ObjectId(userId) } },
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ])
        ]);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Technician account not found'
            });
        }

        const counts = statusCounts.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        const stats = {
            total: statusCounts.reduce((sum, item) => sum + item.count, 0),
            assigned: counts['assigned'] || 0,
            inProgress: counts['in-progress'] || 0,
            completed: counts['completed'] || 0,
            cancelled: counts['cancelled'] || 0
        };

        return res.status(200).json({
            success: true,
            user,
            technician: technician || null,
            stats
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getTechnicianProfile
};
