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
} from '../controllers/expenseController.js';
import { canManageExpenses, canViewReports } from '../middleware/auth.js';

const router = express.Router();

// Routes that require expense management permission
router.post('/', canManageExpenses, createExpense);
router.put('/:id', canManageExpenses, updateExpense);
router.delete('/:id', canManageExpenses, deleteExpense);
router.post('/:id/approve', canManageExpenses, approveExpense);
router.post('/:id/pay', canManageExpenses, markExpenseAsPaid);
router.post('/:id/reject', canManageExpenses, rejectExpense);

// Reading expenses exposes business costs, so it needs the reports permission
router.get('/', canViewReports, getAllExpenses);
router.get('/:id', canViewReports, getExpense);

// Routes that require reports viewing permission
router.get('/analytics/summary', canViewReports, getExpenseAnalytics);
router.get('/analytics/by-category', canViewReports, getExpensesByCategory);
router.get('/analytics/monthly', canViewReports, getMonthlyExpenses);

export default router;