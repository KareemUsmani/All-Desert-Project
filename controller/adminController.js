const User = require('../models/user');
const Technician = require('../models/technician');
const bcrypt = require('bcrypt');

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

module.exports = { createTechnician };
