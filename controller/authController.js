const User = require('../models/user');
const OTP = require('../models/otp');
const ActivityLog = require('../models/activityLog');

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');


// Email Transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});


// 1. REGISTER  
const register = async (req, res) => {
    try {
        const { username, email, password, image } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All required fields are necessary'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            image: image || ''
        });

        // Generate OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        const hashedOTP = await bcrypt.hash(otp, 10);

        const otpExpiry = new Date(Date.now() + 1 * 60 * 1000);

        await OTP.create({
            userId: user._id,
            otp: hashedOTP,
            otpExpiry
        });

        // Send Email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Email Verification OTP',
            text: `Your OTP is ${otp}. It expires in 5 minutes.`
        });

        res.status(201).json({
            message: 'Registration successful. OTP sent to email.',
            userId: user._id
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Registration failed'
        });
    }
};


// 2. VERIFY OTP
const verifyOTP = async (req, res) => {
    try {
        const { userId, otp } = req.body;

        if (!userId || !otp) {
            return res.status(400).json({
                message: 'User ID and OTP are required'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: 'Email already verified'
            });
        }

        const otpRecord = await OTP.findOne({ userId });

        if (!otpRecord) {
            return res.status(404).json({
                message: 'OTP not found'
            });
        }

        if (otpRecord.otpExpiry <= new Date()) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(400).json({
                message: 'OTP expired'
            });
        }

        const isMatch = await bcrypt.compare(
            otp,
            otpRecord.otp
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        user.isVerified = true;
        await user.save();

        await OTP.deleteOne({ _id: otpRecord._id });

        await ActivityLog.create({
            action: 'USER_REGISTERED',
            description: `${user.username} registered a new account`,
            performedBy: user._id,
            targetId: user._id,
            targetType: 'User'
        });

        res.status(200).json({
            message: 'Email verified successfully'
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'OTP verification failed'
        });
    }
};


// 3. LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: 'Please verify your email first'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Incorrect password'
            });
        }



        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );



        res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Login failed'
        });
    }
};
//   { Resend OTP }

const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Check verification
        if (user.isVerified) {
            return res.status(400).json({
                message: 'Email already verified'
            });
        }

        // Generate new OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        const hashedOTP = await bcrypt.hash(otp, 10);

        const otpExpiryMinutes = 5;
        const otpExpiry = new Date(Date.now() + otpExpiryMinutes * 60 * 1000);

        // Update OTP collection
        await OTP.findOneAndUpdate(
            { userId: user._id },
            {
                $set: {
                    otp: hashedOTP,
                    otpExpiry
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        // Send email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Resend OTP Verification',
            text: `Your new OTP is ${otp}. It expires in ${otpExpiryMinutes} minutes.`
        });

        res.status(200).json({
            message: 'New OTP sent successfully'
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


// 4. GET PROFILE
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile fetched successfully',
            user
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Profile fetch failed'
        });
    }
};


// Update Profile (username / profile image)
const updateProfile = async (req, res) => {
    try {
        const { username, image } = req.body;

        const updateData = {};

        if (username !== undefined) {
            if (!String(username).trim()) {
                return res.status(400).json({
                    message: 'Username cannot be empty'
                });
            }
            updateData.username = String(username).trim();
        }

        if (image !== undefined) {
            updateData.image = String(image).trim();
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: 'Nothing to update'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            updateData,
            { new: true }
        ).select('-password -resetPasswordOTP -resetPasswordOTPExpiry');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Profile update failed'
        });
    }
};


// Change Password (logged-in user)
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'Current and new password are required'
            });
        }

        if (String(newPassword).length < 8) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters'
            });
        }

        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: 'Current password is incorrect'
            });
        }

        const isSame = await bcrypt.compare(newPassword, user.password);

        if (isSame) {
            return res.status(400).json({
                message: 'New password must be different from the current password'
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({
            message: 'Password updated successfully'
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: 'Password update failed'
        });
    }
};


// 5. LOGOUT
const logout = (req, res) => {
    res.status(200).json({
        message: 'Logout successful. Remove your token from client storage.'
    });
};

// Forgot Password
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Generate OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        user.resetPasswordOTP = await bcrypt.hash(otp, 10);

        user.resetPasswordOTPExpiry = new Date(
            Date.now() + 5 * 60 * 1000
        );

        await user.save();

        // Send Email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Password Reset OTP',
            text: `Your password reset OTP is ${otp}. It will expire in 5 minutes.`
        });

        res.status(200).json({
            message: 'Password reset OTP sent successfully'
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};
// Reset Password

const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const user = await User.findOne({ email });

        if (!user || !user.resetPasswordOTP) {
            return res.status(400).json({
                message: 'Invalid or expired OTP'
            });
        }

        // Check OTP expiry
        if (user.resetPasswordOTPExpiry <= new Date()) {
            return res.status(400).json({
                message: 'OTP expired'
            });
        }

        // Compare hashed OTP
        const isMatch = await bcrypt.compare(
            otp,
            user.resetPasswordOTP
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 10);

        // Clear OTP
        user.resetPasswordOTP = null;
        user.resetPasswordOTPExpiry = null;

        await user.save();

        res.status(200).json({
            message: 'Password reset successfully'
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};

const verifyResetOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        const user = await User.findOne({ email });

        if (!user || !user.resetPasswordOTP) {
            return res.status(400).json({
                message: 'Invalid or expired OTP'
            });
        }

        if (user.resetPasswordOTPExpiry <= new Date()) {
            return res.status(400).json({
                message: 'OTP expired'
            });
        }

        const isMatch = await bcrypt.compare(
            otp,
            user.resetPasswordOTP
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully'
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: error.message
        });
    }
};

// Export Controllers
module.exports = {
    register,
    verifyOTP,
    resendOTP,
    login,
    getProfile,
    updateProfile,
    changePassword,
    logout,
    forgotPassword,
    resetPassword,
    verifyResetOtp
};
