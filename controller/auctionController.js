const mongoose = require('mongoose');
const Auction = require('../models/auction');
const Bid = require('../models/bid');
const Inspection = require('../models/inspection');
const Product = require('../models/product');
const Order = require('../models/order');
const Address = require('../models/address');

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const parseMoney = (value) => {
    if (value === undefined || value === null || value === '') return NaN;
    const num = Number(value);
    if (!Number.isFinite(num)) return NaN;
    return Number(num.toFixed(2));
};

const formatAddressString = (address) => {
    const parts = [
        address.line1,
        address.line2,
        address.city,
        address.state,
        address.postalCode
    ].filter(Boolean);
    return `${address.fullName} (${address.phone}) — ${parts.join(', ')}`;
};

const populateAuction = (query) =>
    query
        .populate({
            path: 'product',
            select: 'name description price image stock category isActive',
            populate: { path: 'category', select: 'name' }
        })
        .populate('highestBidder', 'username')
        .populate('winner', 'username');

const getCustomerId = (req) => {
    if (req.user && req.user.role === 'user' && isValidId(req.user.userId)) {
        return req.user.userId;
    }
    return null;
};

const hasInspectionAccess = async (userId) => {
    if (!userId) return false;
    const exists = await Inspection.exists({ user: userId });
    return Boolean(exists);
};

// Marks expired live auctions as ended and preserves the winner/highest bid status.
const finalizeExpiredAuctions = async () => {
    const now = new Date();
    const expired = await Auction.find({
        status: 'live',
        endsAt: { $lte: now }
    }).select('_id highestBidder');

    for (const item of expired) {
        const winner = item.highestBidder || null;
        const updated = await Auction.findOneAndUpdate(
            { _id: item._id, status: 'live', endsAt: { $lte: now } },
            { $set: { status: 'ended', winner } },
            { returnDocument: 'after' }
        );

        if (updated) {
            await Bid.updateMany(
                { auction: updated._id, status: 'active' },
                { $set: { status: winner ? 'won' : 'lost' } }
            );
        }
    }
};

// GET /api/auctions/rooms - public room counts + inspection access for the viewer
const getBiddingRooms = async (req, res) => {
    try {
        await finalizeExpiredAuctions();

        const userId = getCustomerId(req);
        const [publicCount, inspectionCount, inspection] = await Promise.all([
            Auction.countDocuments({ room: 'public', status: 'live' }),
            Auction.countDocuments({ room: 'inspection', status: 'live' }),
            userId ? Inspection.findOne({ user: userId }) : Promise.resolve(null)
        ]);

        const inspectionSubmitted = Boolean(inspection);

        return res.status(200).json({
            success: true,
            rooms: [
                {
                    key: 'public',
                    title: 'Bidding Room 1 - Public',
                    items: publicCount,
                    accessible: true
                },
                {
                    key: 'inspection',
                    title: 'Bidding Room 2 - Inspection Required',
                    items: inspectionCount,
                    accessible: inspectionSubmitted
                }
            ],
            inspectionSubmitted,
            inspection: inspection || null
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/auctions - live auctions accessible to the viewer
const getAuctions = async (req, res) => {
    try {
        await finalizeExpiredAuctions();

        const { room, search, status } = req.query;
        const userId = getCustomerId(req);
        const inspectionOk = await hasInspectionAccess(userId);
        const allowedRooms = inspectionOk ? ['public', 'inspection'] : ['public'];

        const query = {};

        if (room) {
            if (!['public', 'inspection'].includes(room)) {
                return res.status(400).json({
                    success: false,
                    message: 'Room must be public or inspection'
                });
            }

            if (!allowedRooms.includes(room)) {
                return res.status(403).json({
                    success: false,
                    requiresInspection: true,
                    message: 'Complete the inspection form to access this gated bidding room.'
                });
            }

            query.room = room;
        } else {
            query.room = { $in: allowedRooms };
        }

        if (status && ['live', 'ended', 'sold'].includes(status)) {
            query.status = status;
        } else {
            query.status = 'live';
        }

        if (search && String(search).trim()) {
            const matchingProducts = await Product.find({
                name: { $regex: escapeRegex(String(search).trim()), $options: 'i' }
            }).distinct('_id');

            query.product = { $in: matchingProducts };
        }

        const auctions = await populateAuction(Auction.find(query)).sort({ endsAt: 1 });

        return res.status(200).json({
            success: true,
            total: auctions.length,
            auctions
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/auctions/:id - auction detail + recent bids + similar live auctions
const getSingleAuction = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid auction id'
            });
        }

        await finalizeExpiredAuctions();

        const auction = await populateAuction(Auction.findById(req.params.id));

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: 'Auction not found'
            });
        }

        const userId = getCustomerId(req);
        const inspectionOk = await hasInspectionAccess(userId);

        if (auction.room === 'inspection' && !inspectionOk) {
            return res.status(403).json({
                success: false,
                requiresInspection: true,
                message: 'Complete the inspection form to access this gated bidding room.'
            });
        }

        const allowedRooms = inspectionOk ? ['public', 'inspection'] : ['public'];

        const [bids, similarRaw] = await Promise.all([
            Bid.find({ auction: auction._id })
                .populate('user', 'username')
                .sort({ createdAt: -1 })
                .limit(30),
            populateAuction(
                Auction.find({
                    _id: { $ne: auction._id },
                    status: 'live',
                    endsAt: { $gt: new Date() },
                    room: { $in: allowedRooms }
                })
            )
                .sort({ endsAt: 1 })
                .limit(12)
        ]);

        const currentCategoryId = String(auction.product?.category?._id || '');
        const similar = [...similarRaw]
            .sort((a, b) => {
                const aMatch = String(a.product?.category?._id || '') === currentCategoryId ? 0 : 1;
                const bMatch = String(b.product?.category?._id || '') === currentCategoryId ? 0 : 1;
                return aMatch - bMatch;
            })
            .slice(0, 8);

        return res.status(200).json({
            success: true,
            auction,
            bids,
            similar,
            inspectionSubmitted: inspectionOk,
            viewerId: userId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST /api/auctions/:id/bid - logged-in customer places a bid
const placeBid = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid auction id'
            });
        }

        const amount = parseMoney(req.body.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid bid amount'
            });
        }

        await finalizeExpiredAuctions();

        const userId = req.user.userId;
        let auction = await Auction.findById(req.params.id);

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: 'Auction not found'
            });
        }

        if (auction.status === 'sold') {
            return res.status(400).json({
                success: false,
                message: 'This auction item has already been sold'
            });
        }

        if (auction.status !== 'live' || new Date(auction.endsAt) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'This auction has ended'
            });
        }

        if (auction.room === 'inspection' && !(await hasInspectionAccess(userId))) {
            return res.status(403).json({
                success: false,
                requiresInspection: true,
                message: 'Complete the inspection form before bidding in this gated room.'
            });
        }

        const product = await Product.findById(auction.product).select('name stock isActive');

        if (!product || !product.isActive) {
            return res.status(400).json({
                success: false,
                message: 'This product is no longer available'
            });
        }

        for (let attempt = 0; attempt < 4; attempt += 1) {
            if (auction.highestBidder && String(auction.highestBidder) === String(userId)) {
                return res.status(400).json({
                    success: false,
                    message: 'You are already the highest bidder'
                });
            }

            const minRequired = auction.bidCount === 0
                ? auction.startingBid
                : auction.currentBid + auction.minIncrement;

            if (amount < minRequired) {
                if (attempt > 0) {
                    return res.status(409).json({
                        success: false,
                        message: `New bids have been placed. Minimum bid is now $${minRequired.toFixed(2)}`
                    });
                }

                return res.status(400).json({
                    success: false,
                    message: `Bid must be at least $${minRequired.toFixed(2)}`
                });
            }

            const updated = await Auction.findOneAndUpdate(
                {
                    _id: auction._id,
                    status: 'live',
                    endsAt: { $gt: new Date() },
                    currentBid: auction.currentBid,
                    bidCount: auction.bidCount
                },
                {
                    $set: {
                        currentBid: amount,
                        highestBidder: userId,
                        highestBidAt: new Date()
                    },
                    $inc: { bidCount: 1 }
                },
                { returnDocument: 'after' }
            );

            if (updated) {
                await Bid.updateMany(
                    { auction: updated._id, status: 'active' },
                    { $set: { status: 'outbid' } }
                );

                const bid = await Bid.create({
                    auction: updated._id,
                    user: userId,
                    amount,
                    status: 'active'
                });

                const [populatedAuction, populatedBid] = await Promise.all([
                    populateAuction(Auction.findById(updated._id)),
                    Bid.findById(bid._id).populate('user', 'username')
                ]);

                return res.status(201).json({
                    success: true,
                    message: 'Bid placed successfully! You are now the highest bidder.',
                    auction: populatedAuction,
                    bid: populatedBid
                });
            }

            const fresh = await Auction.findById(auction._id);

            if (!fresh) {
                return res.status(404).json({
                    success: false,
                    message: 'Auction not found'
                });
            }

            if (fresh.status !== 'live' || new Date(fresh.endsAt) <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: 'This auction has ended'
                });
            }

            auction = fresh;
        }

        return res.status(409).json({
            success: false,
            message: 'Bidding is busy right now. Please try again.'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST /api/auctions/:id/buy-now - buy at Buy Now price or complete a won auction
const buyNow = async (req, res) => {
    let reservedProductId = null;
    let soldAuctionId = null;
    let wasWinnerClaim = false;

    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid auction id'
            });
        }

        await finalizeExpiredAuctions();

        const userId = req.user.userId;
        const auction = await Auction.findById(req.params.id);

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: 'Auction not found'
            });
        }

        const product = await Product.findById(auction.product);

        if (!product || !product.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        let price;
        let winnerClaim = false;

        if (auction.status === 'sold') {
            if (auction.winner && String(auction.winner) === String(userId)) {
                return res.status(409).json({
                    success: false,
                    message: 'You have already purchased this item',
                    orderId: auction.order
                });
            }

            return res.status(400).json({
                success: false,
                message: 'This item has already been sold'
            });
        }

        if (auction.status === 'live' && new Date(auction.endsAt) > new Date()) {
            if (auction.room === 'inspection' && !(await hasInspectionAccess(userId))) {
                return res.status(403).json({
                    success: false,
                    requiresInspection: true,
                    message: 'Complete the inspection form before purchasing from this gated room.'
                });
            }
            price = auction.buyNowPrice;
        } else if (auction.status === 'ended') {
            if (!auction.winner || String(auction.winner) !== String(userId)) {
                return res.status(403).json({
                    success: false,
                    message: 'This auction has ended and is not available to purchase.'
                });
            }
            price = auction.currentBid;
            winnerClaim = true;
        } else {
            return res.status(400).json({
                success: false,
                message: 'This auction is not available for purchase'
            });
        }

        if (!Number.isFinite(price) || price < 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid purchase price'
            });
        }

        let shippingAddress = typeof req.body.shippingAddress === 'string'
            ? req.body.shippingAddress.trim()
            : '';
        let contactPhone = typeof req.body.contactPhone === 'string'
            ? req.body.contactPhone.trim()
            : '';

        if (!shippingAddress) {
            const defaultAddress = await Address.findOne({ user: userId })
                .sort({ isDefault: -1, createdAt: -1 });

            if (defaultAddress) {
                shippingAddress = formatAddressString(defaultAddress);
                if (!contactPhone) contactPhone = defaultAddress.phone || '';
            }
        }

        if (!shippingAddress) {
            return res.status(400).json({
                success: false,
                message: 'A shipping address is required to complete this purchase'
            });
        }

        const method = req.body.paymentMethod === 'card' ? 'card' : 'cod';
        const now = new Date();

        const auctionFilter = winnerClaim
            ? { _id: auction._id, status: 'ended', winner: userId, soldAt: null }
            : { _id: auction._id, status: 'live', endsAt: { $gt: now }, soldAt: null };

        const auctionUpdate = winnerClaim
            ? { $set: { status: 'sold', soldPrice: price, soldAt: now } }
            : { $set: { status: 'sold', winner: userId, soldPrice: price, soldAt: now } };

        const soldAuction = await Auction.findOneAndUpdate(auctionFilter, auctionUpdate, { returnDocument: 'after' });

        if (!soldAuction) {
            return res.status(409).json({
                success: false,
                message: 'This item is no longer available for purchase'
            });
        }

        soldAuctionId = soldAuction._id;
        wasWinnerClaim = winnerClaim;

        const reservedProduct = await Product.findOneAndUpdate(
            { _id: product._id, isActive: true, stock: { $gte: 1 } },
            { $inc: { stock: -1 } },
            { returnDocument: 'after' }
        );

        if (!reservedProduct) {
            const revert = winnerClaim
                ? { $set: { status: 'ended', soldPrice: null, soldAt: null } }
                : { $set: { status: 'live', winner: null, soldPrice: null, soldAt: null } };
            await Auction.updateOne({ _id: soldAuction._id }, revert);
            soldAuctionId = null;

            return res.status(400).json({
                success: false,
                message: `Insufficient stock for ${product.name}`
            });
        }

        reservedProductId = product._id;

        let order;

        try {
            order = await Order.create({
                user: userId,
                items: [{
                    product: product._id,
                    quantity: 1,
                    price
                }],
                totalAmount: price,
                shippingAddress,
                contactPhone,
                paymentMethod: method,
                paymentStatus: 'pending'
            });
        } catch (orderError) {
            console.error('Auction order creation error:', orderError);
            await Product.updateOne({ _id: product._id }, { $inc: { stock: 1 } });
            reservedProductId = null;

            const revert = winnerClaim
                ? { $set: { status: 'ended', soldPrice: null, soldAt: null } }
                : { $set: { status: 'live', winner: null, soldPrice: null, soldAt: null } };
            await Auction.updateOne({ _id: soldAuction._id }, revert);
            soldAuctionId = null;

            return res.status(500).json({
                success: false,
                message: 'Order could not be created. Please try again.'
            });
        }

        soldAuction.order = order._id;
        await soldAuction.save();

        await Bid.updateMany(
            { auction: soldAuction._id, status: 'active' },
            { $set: { status: winnerClaim ? 'won' : 'outbid' } }
        );

        const populatedAuction = await populateAuction(Auction.findById(soldAuction._id));

        return res.status(201).json({
            success: true,
            message: 'Purchase completed! Your order has been placed.',
            order,
            auction: populatedAuction
        });

    } catch (error) {
        console.error(error);

        // Best-effort rollback if something fails after stock reservation.
        try {
            if (reservedProductId) {
                await Product.updateOne({ _id: reservedProductId }, { $inc: { stock: 1 } });
            }
            if (soldAuctionId) {
                const revert = wasWinnerClaim
                    ? { $set: { status: 'ended', soldPrice: null, soldAt: null } }
                    : { $set: { status: 'live', winner: null, soldPrice: null, soldAt: null } };
                await Auction.updateOne({ _id: soldAuctionId }, revert);
            }
        } catch (rollbackError) {
            console.error('Buy now rollback error:', rollbackError);
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/inspections/me - check own inspection form status
const getMyInspection = async (req, res) => {
    try {
        const inspection = await Inspection.findOne({ user: req.user.userId });

        return res.status(200).json({
            success: true,
            submitted: Boolean(inspection),
            inspection: inspection || null
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST /api/inspections - submit (or update) the gated room inspection form
const submitInspection = async (req, res) => {
    try {
        const fullName = String(req.body.fullName || '').trim();
        const contactNumber = String(req.body.contactNumber || '').trim();
        const identification = String(req.body.identification || '').trim();
        const notes = String(req.body.notes || '').trim();

        if (!fullName) {
            return res.status(400).json({
                success: false,
                message: 'Full name is required'
            });
        }

        if (!contactNumber) {
            return res.status(400).json({
                success: false,
                message: 'Contact number is required'
            });
        }

        if (!identification) {
            return res.status(400).json({
                success: false,
                message: 'Identification is required'
            });
        }

        if (fullName.length > 120 || contactNumber.length > 40 || identification.length > 120) {
            return res.status(400).json({
                success: false,
                message: 'One or more fields are too long'
            });
        }

        if (notes.length > 1000) {
            return res.status(400).json({
                success: false,
                message: 'Notes cannot exceed 1000 characters'
            });
        }

        const existing = await Inspection.findOne({ user: req.user.userId });
        let inspection;
        let created = false;

        if (existing) {
            existing.fullName = fullName;
            existing.contactNumber = contactNumber;
            existing.identification = identification;
            existing.notes = notes;
            inspection = await existing.save();
        } else {
            inspection = await Inspection.create({
                user: req.user.userId,
                fullName,
                contactNumber,
                identification,
                notes
            });
            created = true;
        }

        return res.status(created ? 201 : 200).json({
            success: true,
            message: created
                ? 'Inspection form submitted successfully'
                : 'Inspection form updated successfully',
            inspection
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ---------------- Admin: auctions + inspections ----------------

// GET /api/admin/auctions
const adminGetAuctions = async (req, res) => {
    try {
        await finalizeExpiredAuctions();

        const auctions = await populateAuction(Auction.find({})).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: auctions.length,
            auctions
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/admin/auctions/:id - auction + its bids for admin
const adminGetAuction = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid auction id'
            });
        }

        await finalizeExpiredAuctions();

        const auction = await populateAuction(Auction.findById(req.params.id));

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: 'Auction not found'
            });
        }

        const bids = await Bid.find({ auction: auction._id })
            .populate('user', 'username email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            auction,
            bids
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST /api/admin/auctions
const adminCreateAuction = async (req, res) => {
    try {
        const {
            product: productId,
            room,
            startingBid,
            buyNowPrice,
            minIncrement,
            endsAt
        } = req.body;

        if (!isValidId(productId)) {
            return res.status(400).json({
                success: false,
                message: 'A valid product is required'
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (!product.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Inactive products cannot be auctioned'
            });
        }

        const existing = await Auction.findOne({ product: product._id });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'An auction already exists for this product'
            });
        }

        const parsedStarting = parseMoney(startingBid);
        const parsedBuyNow = parseMoney(buyNowPrice);
        const parsedIncrement = parseMoney(minIncrement);
        const endsDate = new Date(endsAt);

        if (!Number.isFinite(parsedStarting) || parsedStarting <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Starting bid must be greater than 0'
            });
        }

        if (!Number.isFinite(parsedBuyNow) || parsedBuyNow < parsedStarting) {
            return res.status(400).json({
                success: false,
                message: 'Buy Now price must be greater than or equal to the starting bid'
            });
        }

        if (!Number.isFinite(parsedIncrement) || parsedIncrement < 1) {
            return res.status(400).json({
                success: false,
                message: 'Minimum increment must be at least 1'
            });
        }

        if (Number.isNaN(endsDate.getTime()) || endsDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'End date must be a valid future date and time'
            });
        }

        const auction = await Auction.create({
            product: product._id,
            room: room === 'inspection' ? 'inspection' : 'public',
            startingBid: parsedStarting,
            currentBid: parsedStarting,
            buyNowPrice: parsedBuyNow,
            minIncrement: parsedIncrement,
            endsAt: endsDate
        });

        const populated = await populateAuction(Auction.findById(auction._id));

        return res.status(201).json({
            success: true,
            message: 'Auction created successfully',
            auction: populated
        });

    } catch (error) {
        console.error(error);
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An auction already exists for this product'
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PUT /api/admin/auctions/:id
const adminUpdateAuction = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid auction id'
            });
        }

        await finalizeExpiredAuctions();

        const auction = await Auction.findById(req.params.id);

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: 'Auction not found'
            });
        }

        if (auction.status !== 'live') {
            return res.status(400).json({
                success: false,
                message: 'Only live auctions can be edited'
            });
        }

        const {
            room,
            startingBid,
            currentBid,
            buyNowPrice,
            minIncrement,
            endsAt
        } = req.body;

        if (room !== undefined) {
            if (!['public', 'inspection'].includes(room)) {
                return res.status(400).json({
                    success: false,
                    message: 'Room must be public or inspection'
                });
            }
            auction.room = room;
        }

        if (startingBid !== undefined) {
            if (auction.bidCount > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Starting bid cannot be changed after bids are placed'
                });
            }
            const parsed = parseMoney(startingBid);
            if (!Number.isFinite(parsed) || parsed <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Starting bid must be greater than 0'
                });
            }
            auction.startingBid = parsed;
            auction.currentBid = parsed;
        }

        if (currentBid !== undefined) {
            if (auction.bidCount > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Current bid cannot be changed after bids are placed'
                });
            }
            const parsed = parseMoney(currentBid);
            if (!Number.isFinite(parsed) || parsed < auction.startingBid) {
                return res.status(400).json({
                    success: false,
                    message: 'Current bid cannot be lower than the starting bid'
                });
            }
            auction.currentBid = parsed;
        }

        if (buyNowPrice !== undefined) {
            const parsed = parseMoney(buyNowPrice);
            if (!Number.isFinite(parsed) || parsed < Math.max(auction.currentBid, auction.startingBid)) {
                return res.status(400).json({
                    success: false,
                    message: 'Buy Now price must be at least the current bid'
                });
            }
            auction.buyNowPrice = parsed;
        }

        if (minIncrement !== undefined) {
            const parsed = parseMoney(minIncrement);
            if (!Number.isFinite(parsed) || parsed < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Minimum increment must be at least 1'
                });
            }
            auction.minIncrement = parsed;
        }

        if (endsAt !== undefined) {
            const endsDate = new Date(endsAt);
            if (Number.isNaN(endsDate.getTime()) || endsDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: 'End date must be a valid future date and time'
                });
            }
            auction.endsAt = endsDate;
        }

        await auction.save();

        const populated = await populateAuction(Auction.findById(auction._id));

        return res.status(200).json({
            success: true,
            message: 'Auction updated successfully',
            auction: populated
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE /api/admin/auctions/:id
const adminDeleteAuction = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid auction id'
            });
        }

        const auction = await Auction.findByIdAndDelete(req.params.id);

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: 'Auction not found'
            });
        }

        await Bid.deleteMany({ auction: auction._id });

        return res.status(200).json({
            success: true,
            message: 'Auction deleted successfully'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/admin/inspections
const adminGetInspections = async (req, res) => {
    try {
        const inspections = await Inspection.find({})
            .populate('user', 'username email contact')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: inspections.length,
            inspections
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
    getBiddingRooms,
    getAuctions,
    getSingleAuction,
    placeBid,
    buyNow,
    getMyInspection,
    submitInspection,
    adminGetAuctions,
    adminGetAuction,
    adminCreateAuction,
    adminUpdateAuction,
    adminDeleteAuction,
    adminGetInspections
};
