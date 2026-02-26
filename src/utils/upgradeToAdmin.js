import mongoose from 'mongoose';
import User from '../models/User.js';
import 'dotenv/config';

const upgradeToAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const user = await User.findOne({ username: 'bengreat' });

        if (!user) {
            console.log('❌ User not found');
            return;
        }

        user.role = 'admin';
        await user.save();

        console.log('✅ User upgraded to admin successfully!');
        console.log('Username:', user.username);
        console.log('Email:', user.email);
        console.log('Role:', user.role);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
    }
};

upgradeToAdmin();
