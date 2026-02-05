import express from 'express';
import {
    createSale,
    getAllSales,
    getSale,
    getSaleByTransactionId,
    updateSale,
    getSalesAnalytics,
    getTopSellingProducts,
    getDailySales
} from '../../controllers/v2/salesController.js';
import { canRecordSales, canViewReports, authenticate } from '../../middleware/v2/auth.js';

const router = express.Router();

// Routes that require sales recording permission
router.post('/', canRecordSales, createSale);

// Routes that require authentication
router.get('/', authenticate, getAllSales);
router.get('/:id', authenticate, getSale);
router.get('/transaction/:transactionId', authenticate, getSaleByTransactionId);
router.put('/:id', authenticate, updateSale);

// Routes that require reports viewing permission
router.get('/analytics/summary', canViewReports, getSalesAnalytics);
router.get('/analytics/top-products', canViewReports, getTopSellingProducts);
router.get('/analytics/daily', canViewReports, getDailySales);

export default router;