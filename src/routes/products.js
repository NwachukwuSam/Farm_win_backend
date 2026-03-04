import express from 'express';
import {
    createProduct,
    getAllProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    restockProduct,
    getLowStockProducts,
    getProductCategories,
    // getProductExpenses,
    //addProductExpense,
    // getProductProfitAnalysis,
    // updateProductExpense
} from '../controllers/productController.js';
import { canManageInventory, authenticate } from '../middleware/auth.js';

const router = express.Router();

// Routes that require inventory management permission
router.post('/', canManageInventory, createProduct);
router.put('/:id', canManageInventory, updateProduct);
router.delete('/:id', canManageInventory, deleteProduct);
router.post('/:id/restock', canManageInventory, restockProduct);

// router.get('/:id/expenses', getProductExpenses);
// router.post('/:id/expenses', addProductExpense);
// router.get('/:id/profit-analysis', getProductProfitAnalysis);
// router.put('/expenses/:expenseId', updateProductExpense);

// Routes that require authentication only
router.get('/', authenticate, getAllProducts);
router.get('/categories', authenticate, getProductCategories);
router.get('/low-stock', authenticate, getLowStockProducts);
router.get('/:id', authenticate, getProduct);

export default router;