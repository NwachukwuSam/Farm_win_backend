import express from 'express';
import { login, registerCashier, getMe, getAllCashiers, getCashierById, updateCashier, deleteCashier } from '../controllers/authController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);

router.get('/me', authenticate, getMe);
router.post('/register-cashier', authenticate, requireAdmin, registerCashier);
router.post('/register', registerCashier);
router.get('/get-all-cashiers', authenticate, requireAdmin, getAllCashiers);
router.get('/:id/get-cashier', authenticate, requireAdmin, getCashierById);
router.put('/:id/update-cashier', authenticate, requireAdmin, updateCashier);
router.delete('/:id/delete-cashier', authenticate, requireAdmin, deleteCashier);

export default router;
