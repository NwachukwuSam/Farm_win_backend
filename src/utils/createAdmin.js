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
            firstName: 'Benjamin',
            lastName: 'Osheho',
            username: 'BenGreat',
            email: 'farmwin@gmail.com',
            password: 'Ben12345',
            phoneNumber: '+2348087901037',
            role: 'admin',
            picture: 'https://res.cloudinary.com/dwqxxunes/image/upload/v1772102554/Ben_erterm.jpg'
        });

        await admin.save();
        console.log('✅ Admin user created successfully!');
        console.log('� EName: Benjamin Osheho');
        console.log('🔑 Username: BenGreat');
        console.log('📧 Email: farmwin@gmail.com');
        console.log('🔐 Password: Ben12345');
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