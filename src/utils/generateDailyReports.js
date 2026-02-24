import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { updateDailyReportForDate } from '../services/analyticsService.js';

dotenv.config();

/**
 * Generate and save daily reports for a date range
 * This script mimics the midnight (00:00) scheduler behavior
 */

const generateDailyReports = async (startDate, endDate) => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const start = new Date(startDate);
        const end = new Date(endDate);
        
        // Validate dates
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            throw new Error('Invalid date format. Use YYYY-MM-DD');
        }

        if (start > end) {
            throw new Error('Start date must be before or equal to end date');
        }

        console.log(`\n📊 Generating daily reports from ${start.toISOString().split('T')[0]} to ${end.toISOString().split('T')[0]}...\n`);

        const reports = [];
        const currentDate = new Date(start);

        // Loop through each day in the range
        while (currentDate <= end) {
            const dateStr = currentDate.toISOString().split('T')[0];
            
            try {
                console.log(`🕐 Processing report for ${dateStr}...`);
                
                const report = await updateDailyReportForDate(currentDate);
                
                if (report) {
                    console.log(`✅ Report saved for ${dateStr}`);
                    console.log(`   - Total Sales: ₦${report.totalSales?.toLocaleString() || 0}`);
                    console.log(`   - Total Profit: ₦${report.totalProfit?.toLocaleString() || 0}`);
                    console.log(`   - Transactions: ${report.totalTransactions || 0}`);
                    console.log(`   - Items Sold: ${report.totalItems || 0}\n`);
                    
                    reports.push({
                        date: dateStr,
                        success: true,
                        data: report
                    });
                } else {
                    console.log(`ℹ️  No sales data found for ${dateStr}\n`);
                    reports.push({
                        date: dateStr,
                        success: false,
                        message: 'No sales data'
                    });
                }
            } catch (error) {
                console.error(`❌ Error processing ${dateStr}:`, error.message, '\n');
                reports.push({
                    date: dateStr,
                    success: false,
                    error: error.message
                });
            }

            // Move to next day
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Summary
        console.log('\n' + '='.repeat(50));
        console.log('📈 GENERATION SUMMARY');
        console.log('='.repeat(50));
        
        const successful = reports.filter(r => r.success).length;
        const failed = reports.filter(r => !r.success).length;
        
        console.log(`Total Days Processed: ${reports.length}`);
        console.log(`✅ Successful: ${successful}`);
        console.log(`❌ Failed/No Data: ${failed}`);
        
        if (successful > 0) {
            const totalSales = reports
                .filter(r => r.success && r.data)
                .reduce((sum, r) => sum + (r.data.totalSales || 0), 0);
            
            const totalProfit = reports
                .filter(r => r.success && r.data)
                .reduce((sum, r) => sum + (r.data.totalProfit || 0), 0);
            
            console.log(`\nTotal Sales (All Days): ₦${totalSales.toLocaleString()}`);
            console.log(`Total Profit (All Days): ₦${totalProfit.toLocaleString()}`);
        }
        
        console.log('='.repeat(50) + '\n');

        return reports;

    } catch (error) {
        console.error('❌ Fatal error:', error.message);
        throw error;
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
};

// CLI usage
const args = process.argv.slice(2);

if (args.length === 0) {
    console.log(`
📊 Daily Report Generator
=========================

Usage:
  node src/utils/generateDailyReports.js <startDate> [endDate]

Examples:
  # Generate report for a single day
  node src/utils/generateDailyReports.js 2024-01-15

  # Generate reports for a date range
  node src/utils/generateDailyReports.js 2024-01-01 2024-01-31

  # Generate report for yesterday
  node src/utils/generateDailyReports.js yesterday

  # Generate reports for last 7 days
  node src/utils/generateDailyReports.js last7days

Date format: YYYY-MM-DD
    `);
    process.exit(0);
}

// Parse date arguments
let startDate, endDate;

if (args[0] === 'yesterday') {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    startDate = yesterday.toISOString().split('T')[0];
    endDate = startDate;
} else if (args[0] === 'last7days') {
    const today = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    startDate = weekAgo.toISOString().split('T')[0];
    endDate = today.toISOString().split('T')[0];
} else {
    startDate = args[0];
    endDate = args[1] || args[0]; // If no end date, use start date
}

// Run the generator
generateDailyReports(startDate, endDate)
    .then(() => {
        console.log('✅ Script completed successfully');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Script failed:', error);
        process.exit(1);
    });
