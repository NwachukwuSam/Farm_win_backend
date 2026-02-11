import express from 'express';
import {
    getDashboardSummary,
    getProfitAnalysis,
    getInventoryAnalytics,
    getUserPerformance,
    getFinancialSummary,
    getProductSalesCount
} from '../controllers/analyticsController.js';
import { canViewReports, canViewProfits, authenticate } from '../middleware/auth.js';

const router = express.Router();

// Routes that require profit viewing permission
router.get('/dashboard', canViewProfits, getDashboardSummary);
router.get('/profit-analysis', canViewProfits, getProfitAnalysis);
router.get('/financial-summary', canViewProfits, getFinancialSummary);

// Routes that require reports viewing permission
router.get('/inventory', canViewReports, getInventoryAnalytics);
router.get('/user-performance', canViewReports, getUserPerformance);
router.get('/product-sales-count', canViewReports, getProductSalesCount);

export default router;