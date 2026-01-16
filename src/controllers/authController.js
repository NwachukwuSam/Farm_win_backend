import * as authService from '../services/authService.js';

export const login = async (req, res) => {
    try {
        const { emailOrUsername, password } = req.body;

        if (!emailOrUsername || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email/username and password'
            });
        }

        const result = await authService.loginUser({ emailOrUsername, password });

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
        const { firstName, lastName, username, email, password, phoneNumber } = req.body;

        if (!firstName || !lastName || !username || !email || !password || !phoneNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: firstName, lastName, username, email, password, phoneNumber'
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

        if (error.status === 400 || error.message === 'User with this email already exists' || error.message === 'Username already taken') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            // Handle duplicate key error
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field === 'email' ? 'Email' : 'Username'} already exists`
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

// cashierController.js

/**
 * @desc Get all cashiers
 * @route GET /api/cashiers
 * @access Private/Admin
 */
export const getAllCashiers = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            search = '', 
            sortBy = 'createdAt', 
            sortOrder = 'desc' 
        } = req.query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        
        const query = { role: 'cashier' }; 

    
        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { username: { $regex: search, $options: 'i' } },
                { phoneNumber: { $regex: search, $options: 'i' } }
            ];
        }

       
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

       
        const totalCashiers = await authService.getCashiersCount(query);

       
        const cashiers = await authService.getAllCashiers(query, sort, skip, limitNum);

        const totalPages = Math.ceil(totalCashiers / limitNum);
        const hasNextPage = pageNum < totalPages;
        const hasPrevPage = pageNum > 1;

        res.status(200).json({
            success: true,
            message: 'Cashiers retrieved successfully',
            data: {
                cashiers,
                pagination: {
                    currentPage: pageNum,
                    totalPages,
                    totalItems: totalCashiers,
                    itemsPerPage: limitNum,
                    hasNextPage,
                    hasPrevPage
                }
            }
        });

    } catch (error) {
        console.error('Get all cashiers error:', error);

        res.status(500).json({
            success: false,
            message: 'Server error while fetching cashiers'
        });
    }
};

/**
 * @desc Get cashier by ID
 * @route GET /api/cashiers/:id
 * @access Private/Admin
 */
export const getCashierById = async (req, res) => {
    try {
        const { id } = req.params;

        const cashier = await authService.getCashierById(id);

        if (!cashier) {
            return res.status(404).json({
                success: false,
                message: 'Cashier not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Cashier retrieved successfully',
            data: cashier
        });

    } catch (error) {
        console.error('Get cashier by ID error:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid cashier ID format'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error while fetching cashier'
        });
    }
};

/**
 * @desc Update cashier
 * @route PUT /api/cashiers/:id
 * @access Private/Admin
 */
export const updateCashier = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        delete updateData.password;
        delete updateData.role;
        delete updateData._id;

        const updatedCashier = await authService.updateCashier(id, updateData);

        if (!updatedCashier) {
            return res.status(404).json({
                success: false,
                message: 'Cashier not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Cashier updated successfully',
            data: updatedCashier
        });

    } catch (error) {
        console.error('Update cashier error:', error);

        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field} already exists`
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error while updating cashier'
        });
    }
};

/**
 * @desc Delete cashier
 * @route DELETE /api/cashiers/:id
 * @access Private/Admin
 */
export const deleteCashier = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedCashier = await authService.deleteCashier(id);

        if (!deletedCashier) {
            return res.status(404).json({
                success: false,
                message: 'Cashier not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Cashier deleted successfully',
            data: deletedCashier
        });

    } catch (error) {
        console.error('Delete cashier error:', error);

        res.status(500).json({
            success: false,
            message: 'Server error while deleting cashier'
        });
    }
};
