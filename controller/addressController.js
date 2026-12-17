
const mongoose = require('mongoose');
const Address = require('../models/address');

const ADDRESS_FIELDS = [
    'label',
    'fullName',
    'phone',
    'line1',
    'line2',
    'city',
    'state',
    'postalCode',
    'isDefault'
];

const pickAddressFields = (body = {}) => {
    const data = {};

    ADDRESS_FIELDS.forEach((field) => {
        if (body[field] !== undefined) {
            data[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
        }
    });

    return data;
};

const validateAddress = (data) => {
    if (!data.fullName) return 'Full name is required';
    if (!data.phone) return 'Phone number is required';
    if (!data.line1) return 'Street address is required';
    if (!data.city) return 'City is required';
    return '';
};

const clearOtherDefaults = async (userId, keepId = null) => {
    const filter = { user: userId, isDefault: true };
    if (keepId) {
        filter._id = { $ne: keepId };
    }
    await Address.updateMany(filter, { $set: { isDefault: false } });
};

// GET /api/addresses - logged in user's saved addresses
const getAddresses = async (req, res) => {
    try {
        const addresses = await Address.find({ user: req.user.userId })
            .sort({ isDefault: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: addresses.length,
            addresses
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST /api/addresses - add an address
const createAddress = async (req, res) => {
    try {
        const data = pickAddressFields(req.body);
        const validationError = validateAddress(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const existingCount = await Address.countDocuments({ user: req.user.userId });
        const isDefault = existingCount === 0 ? true : Boolean(data.isDefault);

        if (isDefault) {
            await clearOtherDefaults(req.user.userId);
        }

        const address = await Address.create({
            user: req.user.userId,
            label: data.label || 'Home',
            fullName: data.fullName,
            phone: data.phone,
            line1: data.line1,
            line2: data.line2 || '',
            city: data.city,
            state: data.state || '',
            postalCode: data.postalCode || '',
            isDefault
        });

        return res.status(201).json({
            success: true,
            message: 'Address saved successfully',
            address
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PUT /api/addresses/:id - update an address
const updateAddress = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid address id'
            });
        }

        const address = await Address.findOne({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found'
            });
        }

        const data = pickAddressFields(req.body);
        const merged = {
            fullName: data.fullName !== undefined ? data.fullName : address.fullName,
            phone: data.phone !== undefined ? data.phone : address.phone,
            line1: data.line1 !== undefined ? data.line1 : address.line1,
            city: data.city !== undefined ? data.city : address.city
        };

        const validationError = validateAddress(merged);
        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (data.isDefault === true) {
            await clearOtherDefaults(req.user.userId, address._id);
        }

        Object.assign(address, data);

        // At least one address must stay default; never leave the user without one.
        if (data.isDefault === false && address.isDefault) {
            address.isDefault = true;
        }

        await address.save();

        return res.status(200).json({
            success: true,
            message: 'Address updated successfully',
            address
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PUT /api/addresses/:id/default - make an address the default
const setDefaultAddress = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid address id'
            });
        }

        const address = await Address.findOne({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found'
            });
        }

        await clearOtherDefaults(req.user.userId, address._id);
        address.isDefault = true;
        await address.save();

        return res.status(200).json({
            success: true,
            message: 'Default address updated',
            address
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE /api/addresses/:id - delete an address
const deleteAddress = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid address id'
            });
        }

        const address = await Address.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found'
            });
        }

        // Promote the newest remaining address when the default one was removed.
        if (address.isDefault) {
            const replacement = await Address.findOne({ user: req.user.userId })
                .sort({ createdAt: -1 });
            if (replacement) {
                replacement.isDefault = true;
                await replacement.save();
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Address deleted successfully'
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
    getAddresses,
    createAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress
};
