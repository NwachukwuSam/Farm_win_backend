import express from 'express';
import { register, login } from '../../controllers/v2/authController.js';
import { authenticate } from '../../middleware/v2/auth.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/profile', authenticate, async (req, res) => {
    try {
        const User = (await import('../../models/v2/User.js')).default;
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

export default router;