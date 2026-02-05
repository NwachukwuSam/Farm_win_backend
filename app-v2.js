import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';

// Import v2 routes
import authRoutes from './src/routes/v2/auth.js';
import productRoutes from './src/routes/v2/products.js';
import salesRoutes from './src/routes/v2/sales.js';
import expenseRoutes from './src/routes/v2/expenses.js';
import analyticsRoutes from './src/routes/v2/analytics.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API Routes v2
app.use('/api/v2/auth', authRoutes);
app.use('/api/v2/products', productRoutes);
app.use('/api/v2/sales', salesRoutes);
app.use('/api/v2/expenses', expenseRoutes);
app.use('/api/v2/analytics', analyticsRoutes);

// Health check
app.get('/api/v2/health', (req, res) => {
    res.json({
        success: true,
        message: 'Digital Sales & Inventory Book v2 API is running',
        version: '2.0.0',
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

function printV2Banner() {
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════════════════════════╗');
    console.log('║                                                                              ║');
    console.log('║   ██████╗ ██╗ ██████╗ ██╗████████╗ █████╗ ██╗         ██╗   ██╗██████╗      ║');
    console.log('║   ██╔══██╗██║██╔════╝ ██║╚══██╔══╝██╔══██╗██║         ██║   ██║╚════██╗     ║');
    console.log('║   ██║  ██║██║██║  ███╗██║   ██║   ███████║██║         ██║   ██║ █████╔╝     ║');
    console.log('║   ██║  ██║██║██║   ██║██║   ██║   ██╔══██║██║         ╚██╗ ██╔╝██╔═══╝      ║');
    console.log('║   ██████╔╝██║╚██████╔╝██║   ██║   ██║  ██║███████╗     ╚████╔╝ ███████╗     ║');
    console.log('║   ╚═════╝ ╚═╝ ╚═════╝ ╚═╝   ╚═╝   ╚═╝  ╚═╝╚══════╝      ╚═══╝  ╚══════╝     ║');
    console.log('║                                                                              ║');
    console.log('║              📊 DIGITAL SALES & INVENTORY BOOK SYSTEM v2 📊                 ║');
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
    .then(() => {
        printV2Banner();
        console.log('✅ MongoDB connected successfully');
        console.log('📊 Database models loaded:');
        console.log('   • User (with enhanced RBAC)');
        console.log('   • Product (with profit calculations)');
        console.log('   • Sale (with detailed item tracking)');
        console.log('   • Expense (with approval workflow)');
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 Digital Sales & Inventory Book v2 running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/v2/health`);
    console.log(`📚 API Base URL: http://localhost:${PORT}/api/v2`);
});

export default app;