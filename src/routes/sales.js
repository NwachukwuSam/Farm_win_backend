import express from 'express';
import {
    recordBulkSale,
    getSalesHistory,
    getSaleById,
    getSalesSummary,
    generateReceipt
} from '../controllers/saleController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/sales', authenticate, recordBulkSale);
router.get('/sales-history', authenticate, getSalesHistory);
router.get('/sales/:saleId', authenticate, getSaleById);
router.get('/sales-summary', authenticate, getSalesSummary);
router.get('/sales/receipt/:transactionId', authenticate, generateReceipt);

export default router;