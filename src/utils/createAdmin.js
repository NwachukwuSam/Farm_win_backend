import mongoose from 'mongoose';
import User from '../models/User.js';
import 'dotenv/config';

const createDefaultAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000  
        });
        console.log('✅ Connected to MongoDB');

        const adminExists = await User.findOne({ role: 'admin' });

        if (adminExists) {
            console.log('Admin user already exists');
            return;
        }

        const admin = new User({
            firstName: 'Ibrahim',
            lastName: 'Suleiman',
            username: 'Soggy',
            email: 'ibrahim@pos.com',
            password: 'Ibra@1675',
            phoneNumber: '+1234567890',
            role: 'admin',
            picture: ''
        });

        await admin.save();
        console.log('✅ Admin user created successfully!');
        console.log('� EName: Ibrahim Suleiman');
        console.log('🔑 Username: Soggy');
        console.log('📧 Email: ibrahim@pos.com');
        console.log('🔐 Password: Ibra@1675');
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