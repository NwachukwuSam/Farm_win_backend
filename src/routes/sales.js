import express from 'express';
import {
    createSale,
    getAllSales,
    getSale,
    getSaleByTransactionId,
    updateSale,
    addSaleExpense,
    getSalesAnalytics,
    getTopSellingProducts,
    getDailySales
} from '../controllers/salesController.js';
import { canRecordSales, canViewReports, canViewProfits, canManageExpenses, authenticate } from '../middleware/auth.js';

const router = express.Router();

// Routes that require sales recording permission
router.post('/', canRecordSales, createSale);

// Routes that require authentication
router.get('/', authenticate, getAllSales);
router.get('/:id', authenticate, getSale);
router.get('/transaction/:transactionId', authenticate, getSaleByTransactionId);

// Editing a sale changes stock and profit, so it is not open to every cashier
router.put('/:id', canViewProfits, updateSale);
router.post('/:id/expenses', canManageExpenses, addSaleExpense);

// Routes that require reports viewing permission
router.get('/analytics/summary', canViewReports, getSalesAnalytics);
router.get('/analytics/top-products', canViewReports, getTopSellingProducts);
router.get('/analytics/daily', canViewReports, getDailySales);

export default router;