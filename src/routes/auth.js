import express from 'express';
import { login, registerCashier, getMe, getAllCashiers, getCashierById, updateCashier, deleteCashier } from '../controllers/authController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);

router.get('/me', authenticate, getMe);
router.post('/register-cashier', authenticate, requireAdmin, registerCashier);
router.post('/register', registerCashier);
router.get('/get-all-cashiers', getAllCashiers,requireAdmin, authenticate);
router.get('/:id/get-cashier', getCashierById, requireAdmin, authenticate);
router.put('/:id/update-cashier', updateCashier, requireAdmin, authenticate);
router.delete('/:id/delete-cashier', deleteCashier, requireAdmin, authenticate);

export default router;
