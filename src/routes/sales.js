import express from 'express';
import {
  
    getSalesHistory,
    getSalesSummary,
    generateReceipt,
    getSaleDetails,
    recordSale
} from '../controllers/saleController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/record-sales', authenticate, recordSale);
router.get('/sales-history', authenticate, getSalesHistory);
router.get('/sales/:saleId', authenticate, getSaleDetails);
router.get('/sales-summary', authenticate, getSalesSummary);
router.get('/sales/receipt/:transactionId', authenticate, generateReceipt);

export default router;