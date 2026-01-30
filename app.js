import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', (await import('./src/routes/auth.js')).default);
app.use('/api/inventory', (await import('./src/routes/inventory.js')).default);
app.use('/api/sales', (await import('./src/routes/sales.js')).default);
app.use('/api/pos-service', (await import('./src/routes/posService.js')).default);
app.use('/api/analytics', (await import('./src/routes/analytics.js')).default);
app.use('/api/expenses', (await import('./src/routes/expense.js')).default);


function printBanner() {
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════════════════════════╗');
    console.log('║                                                                              ║');
    console.log('║   ███████╗ █████╗ ██╗     ███████╗███████╗    ██████╗  ██████╗ ███████╗      ║');
    console.log('║   ██╔════╝██╔══██╗██║     ██╔════╝██╔════╝    ██╔══██╗██╔═══██╗██╔════╝      ║');
    console.log('║   ███████╗███████║██║     █████╗  ███████╗    ██████╔╝██║   ██║███████╗      ║');
    console.log('║   ╚════██║██╔══██║██║     ██╔══╝  ╚════██║    ██╔═══╝ ██║   ██║╚════██║      ║');
    console.log('║   ███████║██║  ██║███████╗███████╗███████║    ██║     ╚██████╔╝███████║      ║');
    console.log('║   ╚══════╝╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝    ╚═╝      ╚═════╝ ╚══════╝      ║');
    console.log('║                                                                              ║');
    console.log('║                    🏪 POINT OF SALE MANAGEMENT SYSTEM 🏪                     ║');
    console.log('║                                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════════════════════╝');
    console.log('\n');
}
printBanner();

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Sales POS System API is running',
        timestamp: new Date().toISOString()
    });
});

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});