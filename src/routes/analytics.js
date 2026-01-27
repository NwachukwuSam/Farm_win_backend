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

router.use(authenticate, requireAdmin);


router.get('/:period', getAnalytics);

router.get('/:period/total-sales', getTotalSales);
router.get('/:period/top-products', getTopProducts);
router.get('/:period/cashier-sales', getCashierSales);
router.get('/:period/trends', getSalesTrends);

router.get('/:period/pos-totals', getPosTotals);
router.get('/:period/payment-method-analysis', getPaymentMethodAnalysis);
router.get('/:period/combined-cash', getCombinedCashAnalytics);
router.get('/:period/combined-pos', getCombinedPosAnalytics);


router.get('/cashier-daily', authenticate, getCashierDailyAnalytics);

export default router;