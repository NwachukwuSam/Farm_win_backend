import express from 'express';
import { recordSale } from '../controllers/saleController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, recordSale);

export default router;
