// // import Sale from '../models/Sale.js';
// // import Product from '../models/Product.js';
// // import mongoose from 'mongoose';

// // export const createSale = async (req, res) => {
// //     const session = await mongoose.startSession();
// //     session.startTransaction();

// //     try {
// //         const { items, tax, discount, paymentMethod, amountPaid, expenseIncurred, notes, customer } = req.body;

// //         // Validate and prepare sale items
// //         const saleItems = [];
// //         for (const item of items) {
// //             const product = await Product.findById(item.itemId).session(session);
            
// //             if (!product) {
// //                 throw new Error(`Product with ID ${item.itemId} not found`);
// //             }

// //             if (product.quantityAvailable < item.quantitySold) {
// //                 throw new Error(`Insufficient stock for ${product.name}. Available: ${product.quantityAvailable}, Requested: ${item.quantitySold}`);
// //             }

// //             // Update product stock
// //             await product.recordSale(item.quantitySold);

// //             saleItems.push({
// //                 itemId: product._id,
// //                 itemName: product.name,
// //                 unitPrice: item.unitPrice || product.sellingPrice,
// //                 costPrice: product.costPrice,
// //                 quantitySold: item.quantitySold,
// //                 totalAmount: (item.unitPrice || product.sellingPrice) * item.quantitySold,
// //                 itemProfit: ((item.unitPrice || product.sellingPrice) - product.costPrice) * item.quantitySold
// //             });
// //         }

// //         // Create sale
// //         const sale = new Sale({
// //             items: saleItems,
// //             tax: tax || 0,
// //             discount: discount || 0,
// //             paymentMethod,
// //             amountPaid,
// //             expenseIncurred: expenseIncurred || 0,
// //             notes,
// //             customer,
// //             soldBy: req.user.userId
// //         });

// //         await sale.save({ session });
// //         await session.commitTransaction();

// //         // Populate the saved sale
// //         const populatedSale = await Sale.findById(sale._id)
// //             .populate('soldBy', 'firstName lastName')
// //             .populate('items.itemId', 'name productId');

// //         // asynchronously update/persist daily report for the sale date
// //         import('../services/analyticsService.js').then(module => {
// //             module.updateDailyReportForDate(sale.createdAt).catch(err => {
// //                 console.error('Daily report update failed:', err);
// //             });
// //         });

// //         res.status(201).json({
// //             success: true,
// //             message: 'Sale recorded successfully',
// //             data: { sale: populatedSale }
// //         });

// //     } catch (error) {
// //         await session.abortTransaction();
// //         console.error('Sale creation error:', error);
// //         res.status(400).json({
// //             success: false,
// //             message: error.message || 'Failed to create sale'
// //         });
// //     } finally {
// //         session.endSession();
// //     }
// // };

// // export const getAllSales = async (req, res) => {
// //     try {
// //         const { 
// //             page = 1, 
// //             limit = 20, 
// //             startDate, 
// //             endDate, 
// //             soldBy, 
// //             paymentMethod,
// //             status = 'completed'
// //         } = req.query;

// //         const filter = { status };
        
// //         if (startDate && endDate) {
// //             filter.createdAt = {
// //                 $gte: new Date(startDate),
// //                 $lte: new Date(endDate)
// //             };
// //         }
        
// //         if (soldBy) filter.soldBy = soldBy;
// //         if (paymentMethod) filter.paymentMethod = paymentMethod;

// //         const sales = await Sale.find(filter)
// //             .populate('soldBy', 'firstName lastName')
// //             .populate('items.itemId', 'name productId')
// //             .sort({ createdAt: -1 })
// //             .limit(limit * 1)
// //             .skip((page - 1) * limit);

// //         const total = await Sale.countDocuments(filter);

// //         res.json({
// //             success: true,
// //             data: {
// //                 sales,
// //                 pagination: {
// //                     current: page,
// //                     pages: Math.ceil(total / limit),
// //                     total
// //                 }
// //             }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch sales',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getSale = async (req, res) => {
// //     try {
// //         const sale = await Sale.findById(req.params.id)
// //             .populate('soldBy', 'firstName lastName')
// //             .populate('items.itemId', 'name productId category');

// //         if (!sale) {
// //             return res.status(404).json({
// //                 success: false,
// //                 message: 'Sale not found'
// //             });
// //         }

// //         res.json({
// //             success: true,
// //             data: { sale }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch sale',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getSaleByTransactionId = async (req, res) => {
// //     try {
// //         const sale = await Sale.findOne({ transactionId: req.params.transactionId })
// //             .populate('soldBy', 'firstName lastName')
// //             .populate('items.itemId', 'name productId category');

// //         if (!sale) {
// //             return res.status(404).json({
// //                 success: false,
// //                 message: 'Sale not found'
// //             });
// //         }

// //         res.json({
// //             success: true,
// //             data: { sale }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch sale',
// //             error: error.message
// //         });
// //     }
// // };

// // export const updateSale = async (req, res) => {
// //     try {
// //         const { notes, customer, status } = req.body;
        
// //         const sale = await Sale.findByIdAndUpdate(
// //             req.params.id,
// //             { notes, customer, status },
// //             { new: true, runValidators: true }
// //         ).populate('soldBy', 'firstName lastName')
// //          .populate('items.itemId', 'name productId');

// //         if (!sale) {
// //             return res.status(404).json({
// //                 success: false,
// //                 message: 'Sale not found'
// //             });
// //         }

// //         res.json({
// //             success: true,
// //             message: 'Sale updated successfully',
// //             data: { sale }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to update sale',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getSalesAnalytics = async (req, res) => {
// //     try {
// //         const { startDate, endDate, soldBy } = req.query;
        
// //         if (!startDate || !endDate) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: 'Start date and end date are required'
// //             });
// //         }

// //         const filters = {};
// //         if (soldBy) filters.soldBy = new mongoose.Types.ObjectId(soldBy);

// //         const analytics = await Sale.getSalesAnalytics(startDate, endDate, filters);

// //         res.json({
// //             success: true,
// //             data: { analytics }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch sales analytics',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getTopSellingProducts = async (req, res) => {
// //     try {
// //         const { startDate, endDate, limit = 10 } = req.query;
        
// //         if (!startDate || !endDate) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: 'Start date and end date are required'
// //             });
// //         }

// //         const topProducts = await Sale.getTopSellingProducts(startDate, endDate, parseInt(limit));

// //         res.json({
// //             success: true,
// //             data: { topProducts }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch top selling products',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getDailySales = async (req, res) => {
// //     try {
// //         const { startDate, endDate } = req.query;
        
// //         if (!startDate || !endDate) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: 'Start date and end date are required'
// //             });
// //         }

// //         const dailySales = await Sale.getDailySales(startDate, endDate);

// //         res.json({
// //             success: true,
// //             data: { dailySales }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch daily sales',
// //             error: error.message
// //         });
// //     }
// // };

// import Sale from '../models/Sale.js';
// import Product from '../models/Product.js';
// import mongoose from 'mongoose';

// export const createSale = async (req, res) => {
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//         const { 
//             items, 
//             tax, 
//             discount, 
//             paymentMethod, 
//             amountPaid, 
//             expenses, // FIXED: Now accepts array of expenses
//             notes, 
//             customer,
//             paymentBreakdown 
//         } = req.body;

//         // Validate items array
//         if (!items || items.length === 0) {
//             throw new Error('No items in sale');
//         }

//         // Validate and prepare sale items
//         const saleItems = [];
//         for (const item of items) {
//             const product = await Product.findById(item.itemId).session(session);
            
//             if (!product) {
//                 throw new Error(`Product with ID ${item.itemId} not found`);
//             }

//             // FIXED: Proper quantity validation
//             const requestedQuantity = parseInt(item.quantitySold);
//             if (isNaN(requestedQuantity) || requestedQuantity <= 0) {
//                 throw new Error(`Invalid quantity for ${product.name}`);
//             }

//             if (product.quantityAvailable < requestedQuantity) {
//                 throw new Error(`Insufficient stock for ${product.name}. Available: ${product.quantityAvailable}, Requested: ${requestedQuantity}`);
//             }

//             // Use provided unit price or product's selling price
//             const unitPrice = item.unitPrice || product.sellingPrice;
            
//             // Calculate item total and profit
//             const itemTotal = unitPrice * requestedQuantity;
//             const itemProfit = (unitPrice - product.averageCost) * requestedQuantity;

//             // Update product stock using the recordSale method
//             await product.recordSale(requestedQuantity);

//             saleItems.push({
//                 itemId: product._id,
//                 itemName: product.name,
//                 unitPrice: unitPrice,
//                 costPrice: product.averageCost || product.costPrice,
//                 quantitySold: requestedQuantity,
//                 totalAmount: itemTotal,
//                 itemProfit: itemProfit
//             });
//         }

//         // Calculate subtotal
//         const subtotal = saleItems.reduce((sum, item) => sum + item.totalAmount, 0);
        
//         // Calculate total after tax and discount
//         const taxAmount = tax || 0;
//         const discountAmount = discount || 0;
//         const totalAmount = subtotal + taxAmount - discountAmount;

//         // Calculate total expenses from expenses array
//         let totalExpenses = 0;
//         if (expenses && expenses.length > 0) {
//             totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
//         }

//         // Calculate total cost (sum of cost prices * quantity)
//         const totalCost = saleItems.reduce((sum, item) => sum + (item.costPrice * item.quantitySold), 0);

//         // Calculate gross profit from items
//         const grossProfit = saleItems.reduce((sum, item) => sum + item.itemProfit, 0);
        
//         // Net profit after expenses
//         const totalProfit = grossProfit - totalExpenses;

//         // Calculate change due
//         const changeDue = Math.max(0, (amountPaid || 0) - totalAmount);

//         // Create sale
//         const sale = new Sale({
//             items: saleItems,
//             subtotal,
//             tax: taxAmount,
//             discount: discountAmount,
//             totalAmount,
//             totalCost,
//             totalProfit,
//             profitMargin: totalAmount > 0 ? (totalProfit / totalAmount * 100) : 0,
//             paymentMethod,
//             amountPaid: amountPaid || totalAmount,
//             changeDue,
//             expenses: expenses || [], // FIXED: Store expenses array
//             expenseIncurred: totalExpenses, // Legacy field
//             notes,
//             customer,
//             soldBy: req.user.userId,
//             paymentBreakdown: paymentBreakdown || []
//         });

//         await sale.save({ session });
//         await session.commitTransaction();

//         // Populate the saved sale
//         const populatedSale = await Sale.findById(sale._id)
//             .populate('soldBy', 'firstName lastName')
//             .populate('items.itemId', 'name productId category');

//         // Asynchronously update daily report
//         import('../services/analyticsService.js').then(module => {
//             module.updateDailyReportForDate(sale.createdAt).catch(err => {
//                 console.error('Daily report update failed:', err);
//             });
//         });

//         res.status(201).json({
//             success: true,
//             message: 'Sale recorded successfully',
//             data: { 
//                 sale: populatedSale,
//                 summary: {
//                     subtotal,
//                     tax: taxAmount,
//                     discount: discountAmount,
//                     total: totalAmount,
//                     paid: amountPaid || totalAmount,
//                     change: changeDue,
//                     expenses: totalExpenses,
//                     profit: totalProfit
//                 }
//             }
//         });

//     } catch (error) {
//         await session.abortTransaction();
//         console.error('Sale creation error:', error);
//         res.status(400).json({
//             success: false,
//             message: error.message || 'Failed to create sale'
//         });
//     } finally {
//         session.endSession();
//     }
// };

// export const getAllSales = async (req, res) => {
//     try {
//         const { 
//             page = 1, 
//             limit = 20, 
//             startDate, 
//             endDate, 
//             soldBy, 
//             paymentMethod,
//             status = 'completed',
//             search
//         } = req.query;

//         const filter = { status };
        
//         if (startDate && endDate) {
//             filter.createdAt = {
//                 $gte: new Date(startDate),
//                 $lte: new Date(endDate)
//             };
//         }
        
//         if (soldBy) filter.soldBy = soldBy;
//         if (paymentMethod) filter.paymentMethod = paymentMethod;
        
//         if (search) {
//             filter.$or = [
//                 { transactionId: { $regex: search, $options: 'i' } },
//                 { 'customer.name': { $regex: search, $options: 'i' } },
//                 { 'customer.phone': { $regex: search, $options: 'i' } }
//             ];
//         }

//         const sales = await Sale.find(filter)
//             .populate('soldBy', 'firstName lastName')
//             .populate('items.itemId', 'name productId category')
//             .sort({ createdAt: -1 })
//             .limit(parseInt(limit))
//             .skip((parseInt(page) - 1) * parseInt(limit));

//         const total = await Sale.countDocuments(filter);

//         // Calculate summary statistics
//         const summary = await Sale.aggregate([
//             { $match: filter },
//             {
//                 $group: {
//                     _id: null,
//                     totalRevenue: { $sum: '$totalAmount' },
//                     totalProfit: { $sum: '$totalProfit' },
//                     totalExpenses: { $sum: '$expenseIncurred' },
//                     totalTransactions: { $sum: 1 }
//                 }
//             }
//         ]);

//         res.json({
//             success: true,
//             data: {
//                 sales,
//                 pagination: {
//                     current: parseInt(page),
//                     pages: Math.ceil(total / parseInt(limit)),
//                     total
//                 },
//                 summary: summary[0] || {
//                     totalRevenue: 0,
//                     totalProfit: 0,
//                     totalExpenses: 0,
//                     totalTransactions: 0
//                 }
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch sales',
//             error: error.message
//         });
//     }
// };

// export const getSale = async (req, res) => {
//     try {
//         const sale = await Sale.findById(req.params.id)
//             .populate('soldBy', 'firstName lastName')
//             .populate('items.itemId', 'name productId category costPrice');

//         if (!sale) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Sale not found'
//             });
//         }

//         // Calculate expense breakdown
//         const expenseBreakdown = sale.expenses?.reduce((acc, exp) => {
//             if (!acc[exp.type]) {
//                 acc[exp.type] = {
//                     total: 0,
//                     count: 0,
//                     items: []
//                 };
//             }
//             acc[exp.type].total += exp.amount;
//             acc[exp.type].count += 1;
//             acc[exp.type].items.push(exp);
//             return acc;
//         }, {}) || {};

//         res.json({
//             success: true,
//             data: { 
//                 sale,
//                 analytics: {
//                     expenseBreakdown,
//                     totalExpenses: sale.totalExpenses,
//                     netProfit: sale.totalProfit,
//                     grossProfit: sale.items.reduce((sum, item) => sum + item.itemProfit, 0)
//                 }
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch sale',
//             error: error.message
//         });
//     }
// };

// export const getSaleByTransactionId = async (req, res) => {
//     try {
//         const sale = await Sale.findOne({ transactionId: req.params.transactionId })
//             .populate('soldBy', 'firstName lastName')
//             .populate('items.itemId', 'name productId category');

//         if (!sale) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Sale not found'
//             });
//         }

//         res.json({
//             success: true,
//             data: { sale }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch sale',
//             error: error.message
//         });
//     }
// };

// export const updateSale = async (req, res) => {
//     try {
//         const { notes, customer, status, expenses } = req.body;
        
//         const updateData = { notes, customer, status };
        
//         // If expenses are being updated
//         if (expenses) {
//             updateData.expenses = expenses;
//             // Recalculate total expenses
//             updateData.expenseIncurred = expenses.reduce((sum, exp) => sum + exp.amount, 0);
//         }

//         const sale = await Sale.findByIdAndUpdate(
//             req.params.id,
//             updateData,
//             { new: true, runValidators: true }
//         ).populate('soldBy', 'firstName lastName')
//          .populate('items.itemId', 'name productId');

//         if (!sale) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Sale not found'
//             });
//         }

//         res.json({
//             success: true,
//             message: 'Sale updated successfully',
//             data: { sale }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to update sale',
//             error: error.message
//         });
//     }
// };

// export const getSalesAnalytics = async (req, res) => {
//     try {
//         const { startDate, endDate, soldBy } = req.query;
        
//         if (!startDate || !endDate) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Start date and end date are required'
//             });
//         }

//         const filters = {};
//         if (soldBy) filters.soldBy = new mongoose.Types.ObjectId(soldBy);

//         const analytics = await Sale.getSalesAnalytics(startDate, endDate, filters);

//         // Get expense breakdown by type
//         const expenseBreakdown = await Sale.aggregate([
//             {
//                 $match: {
//                     createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
//                     status: 'completed',
//                     ...filters
//                 }
//             },
//             { $unwind: '$expenses' },
//             {
//                 $group: {
//                     _id: '$expenses.type',
//                     totalAmount: { $sum: '$expenses.amount' },
//                     count: { $sum: 1 }
//                 }
//             }
//         ]);

//         res.json({
//             success: true,
//             data: { 
//                 analytics,
//                 expenseBreakdown
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch sales analytics',
//             error: error.message
//         });
//     }
// };

// export const getTopSellingProducts = async (req, res) => {
//     try {
//         const { startDate, endDate, limit = 10 } = req.query;
        
//         if (!startDate || !endDate) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Start date and end date are required'
//             });
//         }

//         const topProducts = await Sale.getTopSellingProducts(startDate, endDate, parseInt(limit));

//         res.json({
//             success: true,
//             data: { topProducts }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch top selling products',
//             error: error.message
//         });
//     }
// };

// export const getDailySales = async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;
        
//         if (!startDate || !endDate) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Start date and end date are required'
//             });
//         }

//         const dailySales = await Sale.getDailySales(startDate, endDate);

//         res.json({
//             success: true,
//             data: { dailySales }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch daily sales',
//             error: error.message
//         });
//     }
// };

// export const addSaleExpense = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const expenseData = req.body;

//         const sale = await Sale.findById(id);
        
//         if (!sale) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Sale not found'
//             });
//         }

//         // Add expense to array
//         if (!sale.expenses) {
//             sale.expenses = [];
//         }
        
//         sale.expenses.push({
//             ...expenseData,
//             date: expenseData.date || new Date()
//         });

//         // Recalculate total expenses
//         sale.expenseIncurred = sale.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        
//         // Recalculate profit
//         const grossProfit = sale.items.reduce((sum, item) => sum + item.itemProfit, 0);
//         sale.totalProfit = grossProfit - sale.expenseIncurred;
//         sale.profitMargin = sale.totalAmount > 0 ? (sale.totalProfit / sale.totalAmount * 100) : 0;

//         await sale.save();

//         res.json({
//             success: true,
//             message: 'Expense added to sale',
//             data: { sale }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to add expense',
//             error: error.message
//         });
//     }
// };

import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';
import { updateDailyReportForDate } from '../services/analyticsService.js';
import { startOfBusinessDay, endOfBusinessDay, escapeRegex } from '../utils/dateRange.js';

// ─── Safe number helper ───────────────────────────────────────────────────────
const n = (v, fallback = 0) => {
    const num = Number(v);
    return isFinite(num) ? num : fallback;
};

// Fire-and-forget: a report failure must never fail the sale itself
const refreshDailyReport = (date) => {
    updateDailyReportForDate(date).catch(err =>
        console.error('Daily report update failed:', err.message)
    );
};

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

// ─── Create Sale ──────────────────────────────────────────────────────────────

const MAX_SALE_ATTEMPTS = 8;

// Colliding sales that retry at the same instant just collide again, so each
// one waits a little longer, and a random amount, before its next attempt.
const retryDelay = (attempt) =>
    new Promise(resolve => setTimeout(resolve, 40 * attempt + Math.random() * 120));

// Two sales landing at the same moment can draw the same transaction ID or
// touch the same product. The transaction rolls everything back, so both cases
// are safe to run again from scratch.
const isRetryableSaleError = (error) =>
    (error?.code === 11000 && Boolean(error?.keyPattern?.transactionId)) ||
    Boolean(error?.hasErrorLabel?.('TransientTransactionError'));

const recordSale = async (body, userId) => {
    const {
        items, tax, discount, paymentMethod, amountPaid,
        expenses, notes, customer, paymentBreakdown,
    } = body;

    if (!Array.isArray(items) || items.length === 0) throw new Error('No items in sale');

    const session = await mongoose.startSession();
    try {
        session.startTransaction();

        // ── Process items ─────────────────────────────────────────────────────
        const saleItems = [];
        for (const item of items) {
            const product = await Product.findById(item.itemId).session(session);
            if (!product) throw new Error(`Product not found: ${item.itemId}`);

            const requestedQty = parseInt(item.quantitySold);
            if (isNaN(requestedQty) || requestedQty <= 0)
                throw new Error(`Invalid quantity for ${product.name}`);

            if (product.quantityAvailable < requestedQty)
                throw new Error(
                    `Insufficient stock for "${product.name}". ` +
                    `Available: ${product.quantityAvailable}, Requested: ${requestedQty}`
                );

            const unitPrice = n(item.unitPrice || product.sellingPrice);

            // ROOT CAUSE FIX:
            // Old code: costPrice = product.averageCost  → undefined → NaN cascade
            // New code: costPrice = product.costPrice    → always a valid number
            const costPrice  = n(product.costPrice);
            const itemTotal  = n(unitPrice * requestedQty);
            const itemProfit = n((unitPrice - costPrice) * requestedQty);

            // Deduct stock
            product.quantityAvailable -= requestedQty;
            product.unitsSold = n(product.unitsSold) + requestedQty;
            product._recalcFinancials();
            await product.save({ session });

            saleItems.push({
                itemId:       product._id,
                itemName:     product.name,
                unitPrice:    n(unitPrice),
                costPrice:    n(costPrice),
                quantitySold: requestedQty,
                totalAmount:  n(itemTotal),
                itemProfit:   n(itemProfit),
            });
        }

        // ── Totals ────────────────────────────────────────────────────────────
        const subtotal       = n(saleItems.reduce((s, i) => s + i.totalAmount, 0));
        const taxAmount      = n(tax);
        const discountAmount = n(discount);
        const totalAmount    = n(subtotal + taxAmount - discountAmount);
        const totalCost      = n(saleItems.reduce((s, i) => s + i.costPrice * i.quantitySold, 0));
        const grossProfit    = n(saleItems.reduce((s, i) => s + i.itemProfit, 0));

        // ── Expenses ──────────────────────────────────────────────────────────
        const cleanExpenses = (expenses || []).map(e => ({
            type:          e.type          || 'other',
            description:   e.description   || '',
            amount:        n(e.amount),
            paidBy:        e.paidBy        || 'cashier',
            paymentMethod: e.paymentMethod || 'cash',
            reference:     e.reference     || '',
            date:          e.date ? new Date(e.date) : new Date(),
        }));

        const totalExpenses = n(cleanExpenses.reduce((s, e) => s + e.amount, 0));
        const totalProfit   = n(grossProfit - totalExpenses);
        const profitMargin  = totalAmount > 0 ? n((totalProfit / totalAmount) * 100) : 0;
        const changeDue     = n(Math.max(0, n(amountPaid) - totalAmount));

        // ── Persist ───────────────────────────────────────────────────────────
        const sale = new Sale({
            items:            saleItems,
            subtotal,
            tax:              taxAmount,
            discount:         discountAmount,
            totalAmount,
            totalCost,
            totalProfit,
            profitMargin,
            paymentMethod,
            amountPaid:       n(amountPaid, totalAmount),
            changeDue,
            expenses:         cleanExpenses,
            expenseIncurred:  totalExpenses,
            notes:            notes || '',
            customer:         customer || {},
            soldBy:           userId,
            paymentBreakdown: paymentBreakdown || [],
        });

        await sale.save({ session });
        await session.commitTransaction();

        return {
            sale,
            summary: {
                subtotal, tax: taxAmount, discount: discountAmount,
                total: totalAmount, paid: n(amountPaid, totalAmount),
                change: changeDue, expenses: totalExpenses, profit: totalProfit,
            },
        };
    } catch (error) {
        if (session.inTransaction()) await session.abortTransaction().catch(() => {});
        throw error;
    } finally {
        session.endSession();
    }
};

export const createSale = async (req, res) => {
    let result;
    try {
        for (let attempt = 1; ; attempt++) {
            try {
                result = await recordSale(req.body, req.user.userId);
                break;
            } catch (error) {
                if (attempt >= MAX_SALE_ATTEMPTS || !isRetryableSaleError(error)) throw error;
                await retryDelay(attempt);
            }
        }
    } catch (error) {
        console.error('Sale creation error:', error.message);
        return res.status(400).json({ success: false, message: error.message || 'Failed to create sale' });
    }

    // The sale is committed from here on, so nothing below may report a failure
    const { sale, summary } = result;
    refreshDailyReport(sale.createdAt);

    const populatedSale = await Sale.findById(sale._id)
        .populate('soldBy', 'firstName lastName')
        .populate('items.itemId', 'name productId category')
        .catch(() => null);

    res.status(201).json({
        success: true,
        message: 'Sale recorded successfully',
        data: { sale: populatedSale || sale, summary },
    });
};

// ─── Get All Sales ────────────────────────────────────────────────────────────

export const getAllSales = async (req, res) => {
    try {
        const { page = 1, limit = 20, startDate, endDate, soldBy, paymentMethod, status = 'completed', search } = req.query;
        const filter = { status };
        if (startDate && endDate) filter.createdAt = { $gte: startOfBusinessDay(startDate), $lte: endOfBusinessDay(endDate) };
        if (soldBy) {
            if (!mongoose.isValidObjectId(soldBy)) return res.status(400).json({ success: false, message: 'Invalid soldBy id' });
            // Cast by hand: the summary aggregate below does not cast strings
            filter.soldBy = new mongoose.Types.ObjectId(soldBy);
        }
        if (paymentMethod) filter.paymentMethod = paymentMethod;
        if (search) {
            const term = escapeRegex(search);
            filter.$or = [
                { transactionId:    { $regex: term, $options: 'i' } },
                { 'customer.name':  { $regex: term, $options: 'i' } },
                { 'customer.phone': { $regex: term, $options: 'i' } },
            ];
        }

        const [sales, total, summary] = await Promise.all([
            Sale.find(filter)
                .populate('soldBy', 'firstName lastName')
                .populate('items.itemId', 'name productId category')
                .sort({ createdAt: -1 })
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit)),
            Sale.countDocuments(filter),
            Sale.aggregate([
                { $match: filter },
                { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, totalProfit: { $sum: '$totalProfit' }, totalExpenses: { $sum: '$expenseIncurred' }, totalTransactions: { $sum: 1 } } },
            ]),
        ]);

        res.json({ success: true, data: { sales, pagination: { current: parseInt(page), pages: Math.ceil(total / parseInt(limit)), total }, summary: summary[0] || { totalRevenue: 0, totalProfit: 0, totalExpenses: 0, totalTransactions: 0 } } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch sales', error: error.message });
    }
};

// ─── Get Single Sale ──────────────────────────────────────────────────────────

export const getSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id)
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId category costPrice');
        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });

        const expenseBreakdown = (sale.expenses || []).reduce((acc, exp) => {
            if (!acc[exp.type]) acc[exp.type] = { total: 0, count: 0, items: [] };
            acc[exp.type].total += exp.amount;
            acc[exp.type].count++;
            acc[exp.type].items.push(exp);
            return acc;
        }, {});

        res.json({ success: true, data: { sale, analytics: { expenseBreakdown, totalExpenses: sale.totalExpenses, netProfit: sale.totalProfit, grossProfit: sale.items.reduce((s, i) => s + i.itemProfit, 0) } } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch sale', error: error.message });
    }
};

// ─── Get Sale by Transaction ID ───────────────────────────────────────────────

export const getSaleByTransactionId = async (req, res) => {
    try {
        const sale = await Sale.findOne({ transactionId: req.params.transactionId })
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId category');
        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
        res.json({ success: true, data: { sale } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch sale', error: error.message });
    }
};

// ─── Update Sale ──────────────────────────────────────────────────────────────

// A sale in one of these states no longer holds the stock it sold
const STOCK_RELEASED = ['cancelled', 'refunded'];

// direction +1 puts the sold quantities back on the shelf, -1 takes them off again
const adjustStockForSale = async (sale, direction, session) => {
    for (const item of sale.items) {
        const product = await Product.findById(item.itemId).session(session);
        if (!product) continue; // product was deleted after the sale

        if (direction < 0 && product.quantityAvailable < item.quantitySold)
            throw badRequest(
                `Insufficient stock for "${product.name}" to reinstate this sale. ` +
                `Available: ${product.quantityAvailable}, Needed: ${item.quantitySold}`
            );

        product.quantityAvailable += direction * item.quantitySold;
        product.unitsSold = Math.max(0, n(product.unitsSold) - direction * item.quantitySold);
        product._recalcFinancials();
        await product.save({ session });
    }
};

export const updateSale = async (req, res) => {
    const session = await mongoose.startSession();
    try {
        const { notes, customer, status, expenses } = req.body;
        let sale = null;

        await session.withTransaction(async () => {
            sale = await Sale.findById(req.params.id).session(session);
            if (!sale) return;

            if (notes !== undefined)    sale.notes    = notes;
            if (customer !== undefined) sale.customer = customer;
            if (Array.isArray(expenses))
                sale.expenses = expenses.map(e => ({ ...e, amount: n(e.amount) }));

            if (status && status !== sale.status) {
                const wasReleased = STOCK_RELEASED.includes(sale.status);
                const willRelease = STOCK_RELEASED.includes(status);
                if (wasReleased !== willRelease)
                    await adjustStockForSale(sale, willRelease ? 1 : -1, session);
                sale.status = status;
            }

            // Saving (rather than findByIdAndUpdate) reruns the totals hook, so
            // profit and margin follow any change to the expenses.
            await sale.save({ session });
        });

        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });

        refreshDailyReport(sale.createdAt);

        const populatedSale = await Sale.findById(sale._id)
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId');
        res.json({ success: true, message: 'Sale updated successfully', data: { sale: populatedSale } });
    } catch (error) {
        const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
        res.status(status).json({ success: false, message: status === 500 ? 'Failed to update sale' : error.message, error: error.message });
    } finally {
        session.endSession();
    }
};

// ─── Add Expense to Existing Sale ─────────────────────────────────────────────

export const addSaleExpense = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);
        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
        // Totals, profit and margin are recalculated by the model's save hook
        sale.expenses.push({ ...req.body, amount: n(req.body.amount), date: req.body.date || new Date() });
        await sale.save();
        refreshDailyReport(sale.createdAt);
        res.json({ success: true, message: 'Expense added', data: { sale } });
    } catch (error) {
        const status = error.name === 'ValidationError' ? 400 : 500;
        res.status(status).json({ success: false, message: 'Failed to add expense', error: error.message });
    }
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export const getSalesAnalytics = async (req, res) => {
    try {
        const { startDate, endDate, soldBy } = req.query;
        if (!startDate || !endDate) return res.status(400).json({ success: false, message: 'Start date and end date are required' });
        const start = startOfBusinessDay(startDate);
        const end = endOfBusinessDay(endDate);
        const filters = {};
        if (soldBy) filters.soldBy = new mongoose.Types.ObjectId(soldBy);
        const [analytics, expenseBreakdown] = await Promise.all([
            Sale.getSalesAnalytics(start, end, filters),
            Sale.aggregate([
                { $match: { createdAt: { $gte: start, $lte: end }, status: 'completed', ...filters } },
                { $unwind: { path: '$expenses', preserveNullAndEmptyArrays: false } },
                { $group: { _id: '$expenses.type', totalAmount: { $sum: '$expenses.amount' }, count: { $sum: 1 } } },
            ]),
        ]);
        res.json({ success: true, data: { analytics, expenseBreakdown } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch analytics', error: error.message });
    }
};

export const getTopSellingProducts = async (req, res) => {
    try {
        const { startDate, endDate, limit = 10 } = req.query;
        if (!startDate || !endDate) return res.status(400).json({ success: false, message: 'Start date and end date are required' });
        const topProducts = await Sale.getTopSellingProducts(startOfBusinessDay(startDate), endOfBusinessDay(endDate), parseInt(limit));
        res.json({ success: true, data: { topProducts } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch top products', error: error.message });
    }
};

export const getDailySales = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) return res.status(400).json({ success: false, message: 'Start date and end date are required' });
        const dailySales = await Sale.getDailySales(startOfBusinessDay(startDate), endOfBusinessDay(endDate));
        res.json({ success: true, data: { dailySales } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch daily sales', error: error.message });
    }
};
