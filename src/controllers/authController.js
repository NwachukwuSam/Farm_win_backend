import { changePassword as changePasswordService } from '../services/authService.js';
// Change password controller

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

export const register = async (req, res) => {
    try {
        const { firstName, lastName, username, email, password, phoneNumber, role } = req.body;

        // Public registration only allows sales_staff role
        // Privileged roles (admin, accountant, manager) must be created by admin
        const allowedRole = role && ['admin', 'accountant', 'manager'].includes(role) 
            ? 'sales_staff' 
            : (role || 'sales_staff');

        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        const user = new User({
            firstName,
            lastName,
            username,
            email,
            password,
            phoneNumber,
            role: allowedRole
        });

        await user.save();
        const token = generateToken(user._id);
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: { user: userResponse, token }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

// Admin-only user creation with role assignment
export const createUser = async (req, res) => {
    try {
        const { firstName, lastName, username, email, password, phoneNumber, role, picture } = req.body;

        // Validate required fields
        if (!firstName || !lastName || !username || !email || !password || !phoneNumber || !picture) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Validate role
        const validRoles = ['admin', 'sales_staff', 'accountant', 'manager'];
        if (role && !validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
            });
        }

        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        const user = new User({
            firstName,
            lastName,
            username,
            email,
            password,
            phoneNumber,
            picture: picture || '',
            role: role || 'sales_staff'
        });

        await user.save();
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: { user: userResponse }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'User creation failed',
            error: error.message
        });
    }
};

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
    try {
        // Deleting a user only deactivates them (their sales still point at the
        // record), so hide them unless the caller asks for everyone.
        const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
        const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

        res.json({
            success: true,
            data: { users, count: users.length }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users',
            error: error.message
        });
    }
};

// Update user (admin only)
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, lastName, email, phoneNumber, role, isActive } = req.body;

        if (isActive === false && String(req.user.userId) === id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot deactivate your own account'
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update allowed fields
        if (firstName) user.firstName = firstName;
        if (lastName) user.lastName = lastName;
        if (email) user.email = email;
        if (phoneNumber) user.phoneNumber = phoneNumber;
        if (role) user.role = role;
        if (typeof isActive === 'boolean') user.isActive = isActive;

        await user.save();
        const userResponse = user.toObject();
        delete userResponse.password;

        res.json({
            success: true,
            message: 'User updated successfully',
            data: { user: userResponse }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update user',
            error: error.message
        });
    }
};

// Delete user (admin only)
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent deleting yourself (userId is an ObjectId, id is a string)
        if (String(req.user.userId) === id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Soft delete by setting isActive to false
        user.isActive = false;
        await user.save();

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete user',
            error: error.message
        });
    }
};

export const login = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const loginIdentifier = username || email;

        if (!loginIdentifier || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email/username and password'
            });
        }

        const user = await User.findOne({
            $or: [
                { username: loginIdentifier.toLowerCase() },
                { email: loginIdentifier.toLowerCase() }
            ],
            isActive: true
        });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        await user.updateLastLogin();
        const token = generateToken(user._id);
        const userResponse = user.toObject();
        delete userResponse.password;

        res.json({
            success: true,
            message: 'Login successful',
            data: { user: userResponse, token }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

export const changePassword = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current and new password are required'
            });
        }
        await changePasswordService(userId, currentPassword, newPassword);
        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};