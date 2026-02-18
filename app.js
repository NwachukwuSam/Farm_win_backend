import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';

// Import routes
import authRoutes from './src/routes/auth.js';
import productRoutes from './src/routes/products.js';
import salesRoutes from './src/routes/sales.js';
import expenseRoutes from './src/routes/expenses.js';
import analyticsRoutes from './src/routes/analytics.js';

// Import scheduler
import { startDailyReportScheduler } from './src/services/dailyReportScheduler.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Digital Sales & Inventory Book API is running',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        features: [
            'Enhanced inventory management',
            'Detailed sales tracking with profit calculations',
            'Comprehensive expense management',
            'Advanced analytics and reporting',
            'Role-based access control',
            'Per-sale expense tracking'
        ]
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

function printBanner() {
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════════════════════════╗');
    console.log('║                                                                              ║');
    console.log('║   ██████╗ ██╗ ██████╗ ██╗████████╗ █████╗ ██╗                              ║');
    console.log('║   ██╔══██╗██║██╔════╝ ██║╚══██╔══╝██╔══██╗██║                              ║');
    console.log('║   ██║  ██║██║██║  ███╗██║   ██║   ███████║██║                              ║');
    console.log('║   ██║  ██║██║██║   ██║██║   ██║   ██╔══██║██║                              ║');
    console.log('║   ██████╔╝██║╚██████╔╝██║   ██║   ██║  ██║███████╗                         ║');
    console.log('║   ╚═════╝ ╚═╝ ╚═════╝ ╚═╝   ╚═╝   ╚═╝  ╚═╝╚══════╝                         ║');
    console.log('║                                                                              ║');
    console.log('║              📊 DIGITAL SALES & INVENTORY BOOK SYSTEM 📊                    ║');
    console.log('║                                                                              ║');
    console.log('║  🚀 Enhanced Features:                                                       ║');
    console.log('║     • Advanced profit tracking & margin analysis                            ║');
    console.log('║     • Per-sale expense management                                           ║');
    console.log('║     • Role-based access control (Admin/Sales/Accountant)                   ║');
    console.log('║     • Comprehensive financial analytics                                     ║');
    console.log('║     • Real-time inventory management                                        ║');
    console.log('║     • Detailed reporting & insights                                         ║');
    console.log('║                                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════════════════════╝');
    console.log('\n');
}

// Database connection
mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        printBanner();
        console.log('✅ MongoDB connected successfully');
        console.log('📊 Database models loaded:');
        console.log('   • User (with enhanced RBAC)');
        console.log('   • Product (with profit calculations)');
        console.log('   • Sale (with detailed item tracking)');
        console.log('   • Expense (with approval workflow)');

        // ensure the previous day's report exists in case the app was
        // restarted early in the morning or there were no sales exactly at
        // midnight. This runs once on startup and will upsert the document.
        try {
            const { updateDailyReportForDate } = await import(
                './src/services/analyticsService.js'
            );
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            await updateDailyReportForDate(yesterday);
            console.log('🗓️  Generated/verified yesterday\'s daily report');
        } catch (err) {
            console.error('Error creating yesterday report on startup', err);
        }

        // Start the daily report scheduler
        startDailyReportScheduler();
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 Digital Sales & Inventory Book running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📚 API Base URL: http://localhost:${PORT}/api`);
});

export default app;