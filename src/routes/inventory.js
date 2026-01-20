import express from 'express';
import { addItem, updateQuantity, getItems, updateItem } from '../controllers/inventoryController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, requireAdmin, addItem);
router.patch('/:id/refill', authenticate, requireAdmin, updateQuantity);
router.put('/:id/update-selling-price', authenticate, requireAdmin, updateItem);
router.get('/', authenticate, getItems);

export default router;

