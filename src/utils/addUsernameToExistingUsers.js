import mongoose from 'mongoose';
import User from '../models/User.js';
import 'dotenv/config';

const addUsernameToExistingUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Find users without username
        const usersWithoutUsername = await User.find({ username: { $exists: false } });
        
        if (usersWithoutUsername.length === 0) {
            console.log('ℹ️  All users already have usernames');
            return;
        }

        console.log(`📝 Found ${usersWithoutUsername.length} users without usernames`);

        for (const user of usersWithoutUsername) {
            // Generate username from email (before @ symbol)
            let baseUsername = user.email.split('@')[0].toLowerCase();
            
            // Remove dots and special characters
            baseUsername = baseUsername.replace(/[^a-z0-9]/g, '');
            
            // Ensure minimum length
            if (baseUsername.length < 3) {
                baseUsername = baseUsername + '123';
            }
            
            // Check if username exists, if so add numbers
            let username = baseUsername;
            let counter = 1;
            
            while (await User.findOne({ username })) {
                username = baseUsername + counter;
                counter++;
            }

            // Update user with username
            await User.findByIdAndUpdate(user._id, { username });
            
            console.log(`✅ Updated ${user.firstName} ${user.lastName} (${user.email}) with username: ${username}`);
        }

        console.log('🎉 All users now have usernames!');

    } catch (error) {
        console.error('❌ Error updating users:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('📡 MongoDB connection closed');
    }
};

addUsernameToExistingUsers();