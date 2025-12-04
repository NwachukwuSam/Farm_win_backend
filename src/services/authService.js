import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email });
    if (!user) {
        throw new Error('Invalid credentials');
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
        throw new Error('Invalid credentials');
    }

    const token = generateToken(user._id);

    return {
        token,
        user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            phoneNumber: user.phoneNumber,
            picture: user.picture
        }
    };
};

export const registerCashier = async (userData) => {
    const { firstName, lastName, email, password, phoneNumber, picture } = userData;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        const error = new Error('User with this email already exists');
        error.status = 400;
        throw error;
    }

    const cashier = new User({
        firstName,
        lastName,
        email,
        password,
        phoneNumber,
        picture: picture || '',
        role: 'cashier'
    });

    await cashier.save();

    return {
        id: cashier._id,
        firstName: cashier.firstName,
        lastName: cashier.lastName,
        email: cashier.email,
        role: cashier.role,
        phoneNumber: cashier.phoneNumber,
        picture: cashier.picture
    };
};

export const getUserProfile = async (userId) => {
    const user = await User.findById(userId).select('-password');
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};
