import cron from 'node-cron';
import { updateDailyReportForDate } from './analyticsService.js';
import { isDateOnly, toBusinessDateStr } from '../utils/dateRange.js';

let schedulerTask = null;

/**
 * Start the daily report scheduler
 * Runs every day at midnight (00:00) to save the previous day's report
 */
export const startDailyReportScheduler = () => {
    if (schedulerTask) {
        console.log('⚠️  Daily report scheduler is already running');
        return;
    }

    // Schedule task to run at midnight every day (00:00)
    schedulerTask = cron.schedule('0 0 * * *', async () => {
        try {
            // Fires at 00:00 Lagos time, so 24 hours back is the business day that just ended
            const dateStr = toBusinessDateStr(Date.now() - 24 * 60 * 60 * 1000);
            
            console.log(`\n🕐 Running scheduled daily report for ${dateStr}...`);
            
            const report = await updateDailyReportForDate(dateStr);
            
            if (report) {
                console.log(`✅ Daily report saved successfully for ${dateStr}`);
                console.log(`   - Total Sales: ₦${report.totalSales?.toLocaleString() || 0}`);
                console.log(`   - Total Profit: ₦${report.totalProfit?.toLocaleString() || 0}`);
                console.log(`   - Transactions: ${report.totalTransactions || 0}`);
            } else {
                console.log(`ℹ️  No sales data found for ${dateStr}`);
            }
        } catch (error) {
            console.error('❌ Error running daily report scheduler:', error.message);
        }
    }, {
        scheduled: true,
        timezone: "Africa/Lagos" // Nigerian timezone
    });

    console.log('✅ Daily report scheduler started - will run at midnight (00:00) every day');
};

/**
 * Stop the daily report scheduler
 */
export const stopDailyReportScheduler = () => {
    if (schedulerTask) {
        schedulerTask.stop();
        schedulerTask = null;
        console.log('🛑 Daily report scheduler stopped');
    }
};

/**
 * Manually trigger a daily report for a specific date (for testing or backfilling)
 */
export const triggerManualReport = async (date) => {
    try {
        const dateStr = isDateOnly(date) ? date : toBusinessDateStr(date);
        console.log(`📊 Manually generating report for ${dateStr}...`);
        
        const report = await updateDailyReportForDate(date);
        
        if (report) {
            console.log(`✅ Report generated successfully for ${dateStr}`);
            return report;
        } else {
            console.log(`ℹ️  No sales data found for ${dateStr}`);
            return null;
        }
    } catch (error) {
        console.error('❌ Error generating manual report:', error.message);
        throw error;
    }
};
