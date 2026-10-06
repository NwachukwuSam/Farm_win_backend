import express from 'express';
import { register, login, createUser, getAllUsers, updateUser, deleteUser, changePassword } from '../controllers/authController.js';
// Change password (authenticated users)

import { authenticate, canManageUsers } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/login', login);

// Accounts are created by an admin. Self-registration stays off unless it is
// switched on deliberately with ALLOW_PUBLIC_REGISTRATION=true.
if (process.env.ALLOW_PUBLIC_REGISTRATION === 'true') {
    router.post('/register', register);
} else {
    router.post('/register', canManageUsers, register);
}

router.post('/change-password', authenticate, changePassword);

// Protected routes
router.get('/profile', authenticate, async (req, res) => {
    try {
        const User = (await import('../models/User.js')).default;
        const user = await User.findById(req.user.userId).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: { user }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to get profile',
            error: error.message
        });
    }
});

// Admin-only user management routes
router.post('/users', canManageUsers, createUser);
router.get('/users', canManageUsers, getAllUsers);
router.put('/users/:id', canManageUsers, updateUser);
router.delete('/users/:id', canManageUsers, deleteUser);
// Same action under the path the admin Users screen calls
router.delete('/:id/delete-cashier', canManageUsers, deleteUser);

export default router;