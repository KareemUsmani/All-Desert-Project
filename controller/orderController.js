const Order = require('../models/order');
const Product = require('../models/product');

// Create Order
const createOrder = async (req, res) => {
    try {
        const { items, shippingAddress } = req.body;

        if (!Array.isArray(items) || items.length === 0 || !shippingAddress) {
            return res.status(400).json({
                success: false,
                message: 'Items and shipping address are required'
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const { product, quantity } = item;

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product quantity'
                });
            }

            const productData = await Product.findOne({
                _id: product,
                isActive: true
            });

            if (!productData) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }

            if (productData.stock < quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${productData.name}`
                });
            }

            const itemTotal = productData.price * quantity;
            totalAmount += itemTotal;

            orderItems.push({
                product: productData._id,
                quantity,
                price: productData.price
            });
        }

        const order = await Order.create({
            user: req.user.userId,
            items: orderItems,
            totalAmount,
            shippingAddress
        });

        return res.status(201).json({
            success: true,
            message: 'Order created successfully',
            order
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user.userId
        })
        .populate('items.product', 'name price image')
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'username email')
            .populate('items.product', 'name price image')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE ORDER
const getSingleOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'username email')
            .populate('items.product', 'name price image');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Customer sirf apna order dekh sakta hai
        if (
            req.user.role === 'user' &&
            order.user._id.toString() !== req.user.userId
        ) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to view this order'
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatus = [
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'delivered',
            'cancelled'
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { $set: { status } },
            { returnDocument: 'after', runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CANCEL ORDER
const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Customer sirf apna order cancel kar sakta hai
        if (
            req.user.role === 'user' &&
            order.user.toString() !== req.user.userId
        ) {
            return res.status(403).json({
                success: false,
                message: 'You cannot cancel this order'
            });
        }

        // Sirf pending order cancel hoga
        if (order.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending orders can be cancelled'
            });
        }

        order.status = 'cancelled';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Order cancelled successfully',
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createOrder,
    getMyOrders,
    getAllOrders,
    getSingleOrder,
    updateOrderStatus,
    cancelOrder
};
