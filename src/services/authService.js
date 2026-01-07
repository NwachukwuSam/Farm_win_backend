import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const loginUser = async ({ emailOrUsername, password }) => {
    // Try to find user by email or username
    const user = await User.findOne({
        $or: [
            { email: emailOrUsername.toLowerCase() },
            { username: emailOrUsername.toLowerCase() }
        ]
    });
    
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
            username: user.username,
            email: user.email,
            role: user.role,
            phoneNumber: user.phoneNumber,
            picture: user.picture
        }
    };
};

export const registerCashier = async (userData) => {
    const { firstName, lastName, username, email, password, phoneNumber, picture } = userData;

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
        const error = new Error('User with this email already exists');
        error.status = 400;
        throw error;
    }

    // Check if username already exists
    const existingUsername = await User.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
        const error = new Error('Username already taken');
        error.status = 400;
        throw error;
    }

    const cashier = new User({
        firstName,
        lastName,
        username: username.toLowerCase(),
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
        username: cashier.username,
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
