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
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();


router.use(authenticate);

router.get('/', getAllExpenses);
router.get('/statistics', getExpenseStatistics);
router.get('/export', exportExpenses);
router.get('/recurring', getRecurringExpenses);

router.post('/', createExpense);
router.post('/recurring', createRecurringExpense);

router.get('/:expenseId', getExpense);
router.put('/:expenseId', updateExpense);
router.delete('/:expenseId', deleteExpense);

router.post('/:expenseId/approve', requireAdmin, approveExpense);
router.post('/:expenseId/pay', requireAdmin, markAsPaid);
router.post('/:expenseId/reject', requireAdmin, rejectExpense);

export default router;