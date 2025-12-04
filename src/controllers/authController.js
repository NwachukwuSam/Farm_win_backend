import * as authService from '../services/authService.js';

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        const result = await authService.loginUser({ email, password });

        res.json({
            success: true,
            message: 'Login successful',
            ...result
        });

    } catch (error) {
        console.error('Login error:', error);
        if (error.message === 'Invalid credentials') {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};


export const registerCashier = async (req, res) => {
    try {
        const { firstName, lastName, email, password, phoneNumber } = req.body;

        if (!firstName || !lastName || !email || !password || !phoneNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const result = await authService.registerCashier(req.body);

        res.status(201).json({
            success: true,
            message: 'Cashier registered successfully',
            user: result
        });

    } catch (error) {
        console.error('Register cashier error:', error);

        if (error.status === 400 || error.message === 'User with this email already exists') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error during cashier registration'
        });
    }
};


export const getMe = async (req, res) => {
    try {
        const user = await authService.getUserProfile(req.user.id);

        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Get user error:', error);
        if (error.message === 'User not found') {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
