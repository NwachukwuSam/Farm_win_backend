import express from 'express';
import {
    createExpense,
    getAllExpenses,
    getExpense,
    updateExpense,
    deleteExpense,
    approveExpense,
    markExpenseAsPaid,
    rejectExpense,
    getExpenseAnalytics,
    getExpensesByCategory,
    getMonthlyExpenses
} from '../../controllers/v2/expenseController.js';
import { canManageExpenses, canViewReports, authenticate } from '../../middleware/v2/auth.js';

const router = express.Router();

// Routes that require expense management permission
router.post('/', canManageExpenses, createExpense);
router.put('/:id', canManageExpenses, updateExpense);
router.delete('/:id', canManageExpenses, deleteExpense);
router.post('/:id/approve', canManageExpenses, approveExpense);
router.post('/:id/pay', canManageExpenses, markExpenseAsPaid);
router.post('/:id/reject', canManageExpenses, rejectExpense);

// Routes that require authentication
router.get('/', authenticate, getAllExpenses);
router.get('/:id', authenticate, getExpense);

// Routes that require reports viewing permission
router.get('/analytics/summary', canViewReports, getExpenseAnalytics);
router.get('/analytics/by-category', canViewReports, getExpensesByCategory);
router.get('/analytics/monthly', canViewReports, getMonthlyExpenses);

export default router;