import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Sale from '../models/Sale.js';

dotenv.config();

const checkSalesData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // Total sales count
        const totalSales = await Sale.countDocuments();
        console.log(`📊 Total Sales Records: ${totalSales}`);

        if (totalSales === 0) {
            console.log('\n⚠️  No sales data found in database');
            await mongoose.connection.close();
            return;
        }

        // Sales by status
        const byStatus = await Sale.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        console.log('\n📋 Sales by Status:');
        byStatus.forEach(s => console.log(`   ${s._id || 'null'}: ${s.count}`));

        // Date range of sales
        const dateRange = await Sale.aggregate([
            {
                $group: {
                    _id: null,
                    earliest: { $min: '$createdAt' },
                    latest: { $max: '$createdAt' }
                }
            }
        ]);

        if (dateRange.length > 0) {
            console.log('\n📅 Date Range:');
            console.log(`   Earliest: ${dateRange[0].earliest?.toISOString().split('T')[0] || 'N/A'}`);
            console.log(`   Latest: ${dateRange[0].latest?.toISOString().split('T')[0] || 'N/A'}`);
        }

        // Recent sales dates
        const recentDates = await Sale.aggregate([
            { $match: { status: 'completed' } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$totalAmount' }
                }
            },
            { $sort: { _id: -1 } },
            { $limit: 10 }
        ]);

        if (recentDates.length > 0) {
            console.log('\n📆 Recent Dates with Completed Sales:');
            recentDates.forEach(d => {
                console.log(`   ${d._id}: ${d.count} sales, ₦${d.totalAmount.toLocaleString()}`);
            });

            console.log('\n💡 To generate reports for these dates, run:');
            const firstDate = recentDates[recentDates.length - 1]._id;
            const lastDate = recentDates[0]._id;
            console.log(`   node src/utils/generateDailyReports.js ${firstDate} ${lastDate}`);
        } else {
            console.log('\n⚠️  No completed sales found');
        }

        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed');

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

checkSalesData();
