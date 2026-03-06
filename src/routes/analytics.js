// import express from 'express';
// import {
//     getDashboardSummary,
//     getProfitAnalysis,
//     getInventoryAnalytics,
//     getUserPerformance,
//     getFinancialSummary,
//     getProductSalesCount,
//     getDailyReports,
//     runDailyReport
// } from '../controllers/analyticsController.js';
// import { canViewReports, canViewProfits, authenticate } from '../middleware/auth.js';

// const router = express.Router();

// // Routes that require profit viewing permission
// router.get('/dashboard', canViewProfits, getDashboardSummary);
// router.get('/profit-analysis', canViewProfits, getProfitAnalysis);
// router.get('/financial-summary', canViewProfits, getFinancialSummary);

// // Routes that require reports viewing permission
// router.get('/inventory', canViewReports, getInventoryAnalytics);
// router.get('/user-performance', canViewReports, getUserPerformance);
// router.get('/product-sales-count', canViewReports, getProductSalesCount);
// // daily sales report endpoint for front-end report page
// router.get('/daily-reports', canViewReports, getDailyReports);

// // maintenance endpoint to force‑recompute a given day's report
// router.get('/daily-reports/run', canViewProfits, runDailyReport);

// export default router;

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
router.get('/inventory-costs',        canViewProfits,  getInventoryExtraCosts); // NEW
router.get('/inventory',              canViewReports,  getInventoryAnalytics);
router.get('/user-performance',       canViewReports,  getUserPerformance);
router.get('/product-sales-count',    canViewReports,  getProductSalesCount);
router.get('/daily-reports',          canViewReports,  getDailyReports);
router.get('/daily-reports/run',      canViewProfits,  runDailyReport);

export default router;