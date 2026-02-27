import mongoose from 'mongoose';
import User from '../models/User.js';
import 'dotenv/config';

const updateAdminPicture = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const user = await User.findOne({ username: 'bengreat' });

        if (!user) {
            console.log('❌ User not found');
            return;
        }

        user.picture = 'https://res.cloudinary.com/dwqxxunes/image/upload/v1772102554/Ben_erterm.jpg';
        await user.save();

        console.log('✅ Admin picture updated successfully!');
        console.log('Username:', user.username);
        console.log('Picture:', user.picture);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
    }
};

updateAdminPicture();
