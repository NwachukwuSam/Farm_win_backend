import express from 'express';
import {
  createExpense,
  getExpense,
  getAllExpenses,
  updateExpense,
  deleteExpense,
  approveExpense,
  markAsPaid,
  rejectExpense,
  getExpenseStatistics,
  getRecurringExpenses,
  createRecurringExpense,
  exportExpenses
} from '../controllers/expenseController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Public routes (authenticated users)
router.get('/', getAllExpenses);
router.get('/statistics', getExpenseStatistics);
router.get('/export', exportExpenses);
router.get('/recurring', getRecurringExpenses);

// Create routes
router.post('/', createExpense);
router.post('/recurring', createRecurringExpense);

// Specific expense routes
router.get('/:expenseId', getExpense);
router.put('/:expenseId', updateExpense);
router.delete('/:expenseId', deleteExpense);

// Approval routes (admin/manager only)
router.post('/:expenseId/approve', authorize(['admin', 'manager']), approveExpense);
router.post('/:expenseId/pay', authorize(['admin', 'manager', 'cashier']), markAsPaid);
router.post('/:expenseId/reject', authorize(['admin', 'manager']), rejectExpense);

export default router;