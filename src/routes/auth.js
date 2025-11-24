import express from 'express';
import { login, registerCashier, getMe } from '../controllers/authController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);

router.get('/me', authenticate, getMe);
router.post('/register-cashier', authenticate, requireAdmin, registerCashier);

export default router;