import mongoose from 'mongoose';
import User from '../models/User.js';
import 'dotenv/config';

const createDefaultAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of 30s
        });
        console.log('✅ Connected to MongoDB');

        const adminExists = await User.findOne({ role: 'admin' });

        if (adminExists) {
            console.log('ℹ️  Admin user already exists');
            return;
        }

        const admin = new User({
            firstName: 'System',
            lastName: 'Admin',
            email: 'admin@pos.com',
            password: 'admin123',
            phoneNumber: '+1234567890',
            role: 'admin'
        });

        await admin.save();
        console.log('✅ Default admin created successfully!');
        console.log('📧 Email: admin@pos.com');
        console.log('🔑 Password: admin123');
        console.log('⚠️  Please change the password after first login!');

    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        if (error.name === 'MongooseServerSelectionError') {
            console.error('💡 Hint: Check your MongoDB Atlas IP Access List. Your current IP might not be whitelisted.');
        }
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log('📡 MongoDB connection closed');
        }
    }
};

createDefaultAdmin();