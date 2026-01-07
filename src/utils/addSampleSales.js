import mongoose from 'mongoose';
import Sale from '../models/Sale.js';
import Inventory from '../models/Inventory.js';
import User from '../models/User.js';
import 'dotenv/config';

const addSampleSales = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Get existing inventory items and users
        const items = await Inventory.find();
        const users = await User.find();
        
        if (items.length === 0) {
            console.log('❌ No inventory items found. Please add some inventory first.');
            return;
        }

        if (users.length === 0) {
            console.log('❌ No users found. Please create users first.');
            return;
        }

        console.log(`📦 Found ${items.length} inventory items`);
        console.log(`👥 Found ${users.length} users`);

        // Payment methods available
        const paymentMethods = ['Cash', 'Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'];

        // Generate sales for the last 30 days
        const salesData = [];
        const today = new Date();
        
        for (let i = 0; i < 30; i++) {
            const saleDate = new Date(today);
            saleDate.setDate(today.getDate() - i);
            
            // Generate 2-8 sales per day
            const salesPerDay = Math.floor(Math.random() * 7) + 2;
            
            for (let j = 0; j < salesPerDay; j++) {
                const randomItem = items[Math.floor(Math.random() * items.length)];
                const randomUser = users[Math.floor(Math.random() * users.length)];
                const randomPayment = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
                
                // Random quantity between 1-5
                const quantity = Math.floor(Math.random() * 5) + 1;
                
                // Random time during the day
                const randomHour = Math.floor(Math.random() * 12) + 8; // 8 AM to 8 PM
                const randomMinute = Math.floor(Math.random() * 60);
                saleDate.setHours(randomHour, randomMinute, 0, 0);

                const saleRecord = {
                    item: randomItem._id,
                    unitPrice: randomItem.sellingPrice,
                    quantity: quantity,
                    totalAmount: randomItem.sellingPrice * quantity,
                    paymentMethod: randomPayment,
                    soldBy: randomUser._id,
                    createdAt: new Date(saleDate)
                };

                salesData.push(saleRecord);
            }
        }

        // Insert all sales records
        console.log(`📊 Creating ${salesData.length} sample sales records...`);
        await Sale.insertMany(salesData);

        console.log('✅ Sample sales data created successfully!');
        console.log(`📈 Generated ${salesData.length} sales records over the last 30 days`);
        
        // Show summary
        const totalRevenue = salesData.reduce((sum, sale) => sum + sale.totalAmount, 0);
        const totalItems = salesData.reduce((sum, sale) => sum + sale.quantity, 0);
        
        console.log(`💰 Total Revenue: ₦${totalRevenue.toLocaleString()}`);
        console.log(`📦 Total Items Sold: ${totalItems}`);
        console.log(`🛒 Total Transactions: ${salesData.length}`);
        
        // Show breakdown by payment method
        const paymentBreakdown = {};
        salesData.forEach(sale => {
            paymentBreakdown[sale.paymentMethod] = (paymentBreakdown[sale.paymentMethod] || 0) + 1;
        });
        
        console.log('\n💳 Payment Method Breakdown:');
        Object.entries(paymentBreakdown).forEach(([method, count]) => {
            console.log(`   ${method}: ${count} transactions`);
        });

    } catch (error) {
        console.error('❌ Error creating sample sales:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('📡 MongoDB connection closed');
    }
};

addSampleSales();