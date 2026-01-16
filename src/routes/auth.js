import express from 'express';
import { login, registerCashier, getMe, getAllCashiers, getCashierById, updateCashier, deleteCashier } from '../controllers/authController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);

router.get('/me', authenticate, getMe);
router.post('/register-cashier', authenticate, requireAdmin, registerCashier);
router.post('/register', registerCashier);
router.get('/', getAllCashiers,requireAdmin, authenticate);
router.get('/:id', getCashierById, requireAdmin, authenticate);
router.put('/:id', updateCashier, requireAdmin, authenticate);
router.delete('/:id', deleteCashier, requireAdmin, authenticate);

export default router;