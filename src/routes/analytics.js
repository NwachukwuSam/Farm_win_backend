import express from 'express';
import { 
    getAnalytics, 
    getTotalSales, 
    getTopProducts, 
    getCashierSales, 
    getSalesTrends,
    getPosTotals,
    getPaymentMethodAnalysis,
    getCombinedCashAnalytics,
    getCombinedPosAnalytics,
    getCashierDailyAnalytics
} from '../controllers/analyticsController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// All analytics routes require admin access
router.use(authenticate, requireAdmin);

// Get comprehensive analytics for a period
router.get('/:period', getAnalytics);

// Get specific analytics data
router.get('/:period/total-sales', getTotalSales);
router.get('/:period/top-products', getTopProducts);
router.get('/:period/cashier-sales', getCashierSales);
router.get('/:period/trends', getSalesTrends);

// POS Service Analytics
router.get('/:period/pos-totals', getPosTotals);
router.get('/:period/payment-method-analysis', getPaymentMethodAnalysis);
router.get('/:period/combined-cash', getCombinedCashAnalytics);
router.get('/:period/combined-pos', getCombinedPosAnalytics);

// Cashier Daily Analytics
router.get('/cashier-daily', authenticate, getCashierDailyAnalytics);

export default router;