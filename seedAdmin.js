
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('./models/user');
const connectDB = require('./config/db');

const createAdmin = async () => {
    try {
        await connectDB();

        const adminEmail = 'admin@gmail.com';
        const adminPassword = 'Admin@123456';

        // Check if admin alr  eady exists
        const existingAdmin = await User.findOne({
            email: adminEmail
        });

        if (existingAdmin) {
            console.log('Admin already exists!');
            process.exit(0);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(
            adminPassword,
            10
        );

        // Create Admin
        const admin = await User.create({
            username: 'Admin',
            email: adminEmail,
            password: hashedPassword,
            isVerified: true,
            role: 'admin'
        });

        console.log('Admin created successfully!');
        console.log('Email:', admin.email);
        console.log('Role:', admin.role);

        process.exit(0);

    } catch (error) {
        console.log('Admin creation error:', error.message);
        process.exit(1);
    }
};

createAdmin();
