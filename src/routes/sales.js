// import express from 'express';
// import { recordSale } from '../controllers/saleController.js';
// import { authenticate } from '../middleware/auth.js';

// const router = express.Router();

// router.post('/', authenticate, recordSale);

// export default router;


// routes/saleRoutes.js
import express from 'express';
import {
    recordSale,
    getSalesHistory,
    getSaleDetails,
    getSalesSummary,
    generateReceipt
} from '../controllers/saleController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/record-sales', authenticate, recordSale);
router.get('/get-sales-history', authenticate, getSalesHistory);
router.get('/sales-summary', authenticate, getSalesSummary);
router.get('/:transactionId', authenticate, getSaleDetails);
router.get('/:transactionId/receipt', authenticate, generateReceipt);

export default router;