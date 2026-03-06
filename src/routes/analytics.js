import express from 'express';
import {
    getDashboardSummary,
    getProfitAnalysis,
    getInventoryAnalytics,
    getInventoryExtraCosts,
    getUserPerformance,
    getFinancialSummary,
    getProductSalesCount,
    getDailyReports,
    runDailyReport
} from '../controllers/analyticsController.js';
import { canViewReports, canViewProfits } from '../middleware/auth.js';

const router = express.Router();

router.get('/dashboard',              canViewProfits,  getDashboardSummary);
router.get('/profit-analysis',        canViewProfits,  getProfitAnalysis);
router.get('/financial-summary',      canViewProfits,  getFinancialSummary);
router.get('/inventory-costs',        canViewProfits,  getInventoryExtraCosts); 
router.get('/inventory',              canViewReports,  getInventoryAnalytics);
router.get('/user-performance',       canViewReports,  getUserPerformance);
router.get('/product-sales-count',    canViewReports,  getProductSalesCount);
router.get('/daily-reports',          canViewReports,  getDailyReports);
router.get('/daily-reports/run',      canViewProfits,  runDailyReport);

export default router;