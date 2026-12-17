const mongoose = require('mongoose');
const Order = require('../models/order');
const Product = require('../models/product');

const restoreStock = async (items = []) => {
    await Promise.all(
        items.map(({ product, quantity }) =>
            Product.updateOne(
                { _id: product },
                { $inc: { stock: quantity } }
            )
        )
    );
};

const safeRestoreStock = async (items = []) => {
    try {
        await restoreStock(items);
    } catch (error) {
        console.error('Stock restore failed:', error);
    }
};

// Create Order
const createOrder = async (req, res) => {
    const decremented = [];
    try {
        const { items, shippingAddress, contactPhone, paymentMethod } = req.body;

        if (!Array.isArray(items) || items.length === 0 || !shippingAddress) {
            return res.status(400).json({
                success: false,
                message: 'Items and shipping address are required'
            });
        }

        const method = paymentMethod === 'card' ? 'card' : 'cod';

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const { product, quantity } = item;

            if (!Number.isInteger(quantity) || quantity < 1) {
                await safeRestoreStock(decremented);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product quantity'
                });
            }

            if (!mongoose.Types.ObjectId.isValid(product)) {
                await safeRestoreStock(decremented);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product id'
                });
            }

            // Atomically reserve stock so two orders cannot oversell the last unit.
            const productData = await Product.findOneAndUpdate(
                {
                    _id: product,
                    isActive: true,
                    stock: { $gte: quantity }
                },
                { $inc: { stock: -quantity } },
                { returnDocument: 'after' }
            );

            if (!productData) {
                await safeRestoreStock(decremented);

                const existingProduct = await Product.findById(product)
                    .select('name stock isActive');

                if (!existingProduct || !existingProduct.isActive) {
                    return res.status(404).json({
                        success: false,
                        message: 'Product not found'
                    });
                }

                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${existingProduct.name}`
                });
            }

            decremented.push({ product: productData._id, quantity });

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
            shippingAddress,
            contactPhone: contactPhone ? String(contactPhone).trim() : '',
            paymentMethod: method,
            paymentStatus: 'pending'
        });

        return res.status(201).json({
            success: true,
            message: 'Order created successfully',
            order
        });

    } catch (error) {
        await safeRestoreStock(decremented);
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
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order id'
            });
        }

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

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order id'
            });
        }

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

        const existingOrder = await Order.findById(req.params.id);

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Cancelled orders are final because their stock has already been restored.
        if (existingOrder.status === 'cancelled' && status !== 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cancelled orders cannot be reopened'
            });
        }

        let order;

        if (status === 'cancelled' && existingOrder.status !== 'cancelled') {
            // Conditional transition prevents restoring stock twice on concurrent calls.
            order = await Order.findOneAndUpdate(
                { _id: req.params.id, status: existingOrder.status },
                { $set: { status: 'cancelled' } },
                { returnDocument: 'after', runValidators: true }
            );

            if (!order) {
                return res.status(409).json({
                    success: false,
                    message: 'Order status changed, please refresh and try again'
                });
            }

            await safeRestoreStock(order.items);
        } else {
            order = await Order.findByIdAndUpdate(
                req.params.id,
                {
                    $set: {
                        status,
                        // Delivered orders are paid on delivery (cash or card).
                        ...(status === 'delivered' ? { paymentStatus: 'paid' } : {})
                    }
                },
                { returnDocument: 'after', runValidators: true }
            );
        }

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
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order id'
            });
        }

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

        // Conditional update prevents restoring stock twice on concurrent cancels.
        const cancelledOrder = await Order.findOneAndUpdate(
            { _id: order._id, status: 'pending' },
            { $set: { status: 'cancelled' } },
            { returnDocument: 'after', runValidators: true }
        );

        if (!cancelledOrder) {
            return res.status(400).json({
                success: false,
                message: 'Only pending orders can be cancelled'
            });
        }

        await safeRestoreStock(cancelledOrder.items);

        res.status(200).json({
            success: true,
            message: 'Order cancelled successfully',
            order: cancelledOrder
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
