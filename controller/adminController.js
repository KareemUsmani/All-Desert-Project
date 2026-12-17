const mongoose = require('mongoose');
const User = require('../models/user');
const Technician = require('../models/technician');
const bcrypt = require('bcrypt');
const Product = require('../models/product');
const Category = require('../models/category');
const Booking = require('../models/booking');
const ActivityLog = require('../models/activityLog');
const Order = require('../models/order');

// Create Technician
const createTechnician = async (req, res) => {
    try {
        const {
            username,
            email,
            password,
            phone,
            address,
            experience,
            skills
        } = req.body;

        // Check required fields
        if (!username || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Please provide username, email, password and phone'
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User account
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword,
            role: 'technician',
            isVerified: true
        });

        // Create Technician profile
        const technician = await Technician.create({
            user: newUser._id,
            phone,
            address,
            experience: experience || 0,
            skills: skills || [],
            isApproved: true
        });

        return res.status(201).json({
            success: true,
            message: 'Technician created successfully',
            technician
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin Dashboard Overview
const getAdminDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            totalTechnicians,
            totalProducts,
            totalCategories,
            totalBookings,
            revenueSummary
        ] = await Promise.all([
            User.countDocuments({ role: 'user' }),
            Technician.countDocuments(),
            Product.countDocuments(),
            Category.countDocuments({ isActive: true }),
            Booking.countDocuments(),
            Order.aggregate([
                {
                    $group: {
                        _id: null,
                        deliveredRevenue: {
                            $sum: {
                                $cond: [{ $eq: ['$status', 'delivered'] }, '$totalAmount', 0]
                            }
                        },
                        pendingRevenue: {
                            $sum: {
                                $cond: [
                                    { $in: ['$status', ['pending', 'confirmed', 'processing', 'shipped']] },
                                    '$totalAmount',
                                    0
                                ]
                            }
                        }
                    }
                }
            ])
        ]);

        const revenue = revenueSummary[0] || {
            deliveredRevenue: 0,
            pendingRevenue: 0
        };

        return res.status(200).json({
            success: true,
            message: 'Admin dashboard data fetched successfully',
            stats: {
                totalUsers,
                totalTechnicians,
                totalProducts,
                totalCategories,
                totalBookings,
                totalRevenue: revenue.deliveredRevenue,
                pendingRevenue: revenue.pendingRevenue
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Users (Admin Only)
const getAllUsers = async (req, res) => {
    try {
        const { search = '', role } = req.query;

        const filter = {};
        const conditions = [];

        if (role && ['user', 'admin', 'technician'].includes(role)) {
            if (role === 'user') {
                // Purane documents me role field missing hai — unhe bhi user treat karo.
                conditions.push({
                    $or: [
                        { role: 'user' },
                        { role: { $exists: false } },
                        { role: null }
                    ]
                });
            } else {
                filter.role = role;
            }
        }

        if (search.trim()) {
            const pattern = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                'i'
            );

            conditions.push({
                $or: [
                    { username: pattern },
                    { email: pattern }
                ]
            });
        }

        if (conditions.length > 0) {
            filter.$and = conditions;
        }

        const users = await User.find(filter)
            .select('-password -resetPasswordOTP -resetPasswordOTPExpiry')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single User Details (Admin Only)
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user id'
            });
        }

        const user = await User.findById(id)
            .select('-password -resetPasswordOTP -resetPasswordOTPExpiry');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const [bookingCount, orderCount, technicianProfile] = await Promise.all([
            Booking.countDocuments({
                $or: [{ user: user._id }, { technician: user._id }]
            }),
            Order.countDocuments({ user: user._id }),
            Technician.findOne({ user: user._id })
                .select('phone address experience isApproved skills')
                .populate('skills', 'name')
        ]);

        return res.status(200).json({
            success: true,
            user,
            stats: {
                bookings: bookingCount,
                orders: orderCount,
                hasTechnicianProfile: Boolean(technicianProfile)
            },
            technicianProfile: technicianProfile || null
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete User (Admin Only)
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user id'
            });
        }

        if (String(req.user.userId) === String(id)) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own admin account'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const [bookingCount, orderCount] = await Promise.all([
            Booking.countDocuments({
                $or: [{ user: user._id }, { technician: user._id }]
            }),
            Order.countDocuments({ user: user._id })
        ]);

        // Data preservation: bookings/orders are financial/historical records,
        // so the account is not deleted while related data exists.
        if (bookingCount > 0 || orderCount > 0) {
            return res.status(409).json({
                success: false,
                message: `This user has ${bookingCount} booking(s) and ${orderCount} order(s). Remove or reassign that data before deleting the account.`
            });
        }

        // Technician profile has no meaning without the account.
        await Technician.deleteOne({ user: user._id });
        await User.findByIdAndDelete(user._id);

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Pending Technician Approvals
const getPendingApprovals = async (req, res) => {
    try {
        const technicians = await Technician.find({
            isApproved: false
        })
        .populate('user', 'username email')
        .populate('skills', 'name');

        return res.status(200).json({
            success: true,
            totalPending: technicians.length,
            technicians
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve Technician
const approveTechnician = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid technician id'
      });
    }

    const technician = await Technician.findById(id);

    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technician not found'
      });
    }

    technician.isApproved = true;
    await technician.save();

    return res.status(200).json({
      success: true,
      message: 'Technician approved successfully'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Recent Activities
const getRecentActivity = async (req, res) => {
    try {
        const activities = await ActivityLog.find()
            .populate('performedBy', 'username email')
            .sort({ createdAt: -1 })
            .limit(10);

        return res.status(200).json({
            success: true,
            totalActivities: activities.length,
            activities
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Technicians with Profiles (Admin Only)
const getAllTechnicians = async (req, res) => {
    try {
        const technicians = await Technician.find()
            .populate('user', 'username email image isVerified createdAt')
            .populate('skills', 'name')
            .sort({ createdAt: -1 })
            .lean();

        const jobCounts = await Booking.aggregate([
            { $match: { technician: { $ne: null } } },
            { $group: { _id: '$technician', count: { $sum: 1 } } }
        ]);

        const countMap = new Map(
            jobCounts.map((item) => [String(item._id), item.count])
        );

        const data = technicians.map((technician) => ({
            ...technician,
            jobs: countMap.get(String(technician.user?._id)) || 0
        }));

        return res.status(200).json({
            success: true,
            totalTechnicians: data.length,
            technicians: data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Revenue Report (Admin Only)
const getRevenueReport = async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        const [
            statusSummary,
            monthlySummary,
            topProducts,
            recentDelivered,
            thisMonthSummary,
            thisYearSummary
        ] = await Promise.all([
            Order.aggregate([
                {
                    $group: {
                        _id: '$status',
                        orders: { $sum: 1 },
                        amount: { $sum: '$totalAmount' }
                    }
                }
            ]),
            Order.aggregate([
                { $match: { status: 'delivered' } },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' }
                        },
                        revenue: { $sum: '$totalAmount' },
                        orders: { $sum: 1 }
                    }
                }
            ]),
            Order.aggregate([
                { $match: { status: 'delivered' } },
                { $unwind: '$items' },
                {
                    $group: {
                        _id: '$items.product',
                        units: { $sum: '$items.quantity' },
                        revenue: {
                            $sum: { $multiply: ['$items.price', '$items.quantity'] }
                        }
                    }
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'product'
                    }
                },
                { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        _id: 1,
                        name: { $ifNull: ['$product.name', 'Deleted product'] },
                        image: { $ifNull: ['$product.image', ''] },
                        units: 1,
                        revenue: 1
                    }
                },
                { $sort: { revenue: -1 } },
                { $limit: 5 }
            ]),
            Order.find({ status: 'delivered' })
                .populate('user', 'username email')
                .sort({ updatedAt: -1 })
                .limit(5)
                .lean(),
            Order.aggregate([
                { $match: { status: 'delivered', createdAt: { $gte: startOfMonth } } },
                {
                    $group: {
                        _id: null,
                        revenue: { $sum: '$totalAmount' },
                        orders: { $sum: 1 }
                    }
                }
            ]),
            Order.aggregate([
                { $match: { status: 'delivered', createdAt: { $gte: startOfYear } } },
                {
                    $group: {
                        _id: null,
                        revenue: { $sum: '$totalAmount' },
                        orders: { $sum: 1 }
                    }
                }
            ])
        ]);

        const statusMap = {};
        statusSummary.forEach((item) => {
            statusMap[item._id] = {
                orders: item.orders,
                amount: item.amount
            };
        });

        const totalRevenue = statusMap.delivered?.amount || 0;
        const deliveredOrders = statusMap.delivered?.orders || 0;

        const pendingStatuses = ['pending', 'confirmed', 'processing', 'shipped'];
        const pendingAmount = pendingStatuses.reduce(
            (sum, status) => sum + (statusMap[status]?.amount || 0),
            0
        );
        const pendingOrders = pendingStatuses.reduce(
            (sum, status) => sum + (statusMap[status]?.orders || 0),
            0
        );

        const cancelledAmount = statusMap.cancelled?.amount || 0;
        const cancelledOrders = statusMap.cancelled?.orders || 0;

        const statusBreakdown = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
            (status) => ({
                status,
                orders: statusMap[status]?.orders || 0,
                amount: statusMap[status]?.amount || 0
            })
        );

        // Build last 12 months (including current month) with zero filled gaps.
        const monthMap = new Map();
        monthlySummary.forEach((item) => {
            monthMap.set(`${item._id.year}-${item._id.month}`, item);
        });

        const monthly = [];
        for (let offset = 11; offset >= 0; offset -= 1) {
            const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const entry = monthMap.get(`${year}-${month}`);

            monthly.push({
                key: `${year}-${String(month).padStart(2, '0')}`,
                label: date.toLocaleDateString('en-US', { month: 'short' }),
                year,
                revenue: entry?.revenue || 0,
                orders: entry?.orders || 0
            });
        }

        return res.status(200).json({
            success: true,
            summary: {
                totalRevenue,
                deliveredOrders,
                averageOrderValue: deliveredOrders > 0 ? totalRevenue / deliveredOrders : 0,
                pendingRevenue: pendingAmount,
                pendingOrders,
                cancelledRevenue: cancelledAmount,
                cancelledOrders,
                totalOrders: statusSummary.reduce((sum, item) => sum + item.orders, 0),
                thisMonthRevenue: thisMonthSummary[0]?.revenue || 0,
                thisMonthOrders: thisMonthSummary[0]?.orders || 0,
                thisYearRevenue: thisYearSummary[0]?.revenue || 0,
                thisYearOrders: thisYearSummary[0]?.orders || 0
            },
            statusBreakdown,
            monthly,
            topProducts,
            recentDelivered: recentDelivered.map((order) => ({
                _id: order._id,
                user: order.user,
                totalAmount: order.totalAmount,
                itemCount: (order.items || []).reduce(
                    (sum, item) => sum + (Number(item.quantity) || 0),
                    0
                ),
                createdAt: order.createdAt,
                updatedAt: order.updatedAt
            }))
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createTechnician,
    getAdminDashboard,
    getAllUsers,
    getUserById,
    deleteUser,
    getAllTechnicians,
    getPendingApprovals,
    getRecentActivity,
    approveTechnician,
    getRevenueReport
};
