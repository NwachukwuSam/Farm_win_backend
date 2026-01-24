// import express from 'express';
// import {
//   createExpense,
//   getExpense,
//   getAllExpenses,
//   updateExpense,
//   deleteExpense,
//   approveExpense,
//   markAsPaid,
//   rejectExpense,
//   getExpenseStatistics,
//   getRecurringExpenses,
//   createRecurringExpense,
//   exportExpenses
// } from '../controllers/expenseController.js';
// import { authenticate, requireAdmin } from '../middleware/auth.js';

// const router = express.Router();

// // Apply authentication middleware to all routes
// router.use(authenticate);

// // Public routes (authenticated users)
// router.get('/', getAllExpenses);
// router.get('/statistics', getExpenseStatistics);
// router.get('/export', exportExpenses);
// router.get('/recurring', getRecurringExpenses);

// // Create routes
// router.post('/', createExpense);
// router.post('/recurring', createRecurringExpense);

// // Specific expense routes
// router.get('/:expenseId', getExpense);
// router.put('/:expenseId', updateExpense);
// router.delete('/:expenseId', deleteExpense);

// // Approval routes (admin/manager only)
// router.post('/:expenseId/approve', requireAdmin(['admin', 'manager']), approveExpense);
// router.post('/:expenseId/pay', requireAdmin(['admin', 'manager', 'cashier']), markAsPaid);
// router.post('/:expenseId/reject', requireAdmin(['admin', 'manager']), rejectExpense);

// export default router;

// routes/expense.js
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

// Apply authentication to ALL routes
router.use(authenticate);

// ======== PUBLIC ROUTES (authenticated users only) ========
router.get('/', getAllExpenses);
router.get('/statistics', getExpenseStatistics);
router.get('/export', exportExpenses);
router.get('/recurring', getRecurringExpenses);

// ======== CREATE ROUTES ========
router.post('/', createExpense);
router.post('/recurring', createRecurringExpense);

// ======== SPECIFIC EXPENSE ROUTES ========
router.get('/:expenseId', getExpense);
router.put('/:expenseId', updateExpense);
router.delete('/:expenseId', deleteExpense);

// ======== ADMIN/MANAGER ROUTES ========
// IMPORTANT: These routes need both authenticate AND requireAdmin
router.post('/:expenseId/approve', requireAdmin, approveExpense);
router.post('/:expenseId/pay', requireAdmin, markAsPaid);
router.post('/:expenseId/reject', requireAdmin, rejectExpense);

export default router;