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

// ─── Safe number helper ───────────────────────────────────────────────────────
const n = (v, fallback = 0) => {
    const num = Number(v);
    return isFinite(num) ? num : fallback;
};

// ─── Create Sale ──────────────────────────────────────────────────────────────

export const createSale = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const {
            items, tax, discount, paymentMethod, amountPaid,
            expenses, notes, customer, paymentBreakdown,
        } = req.body;

        if (!items || items.length === 0) throw new Error('No items in sale');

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
            soldBy:           req.user.userId,
            paymentBreakdown: paymentBreakdown || [],
        });

        await sale.save({ session });
        await session.commitTransaction();

        const populatedSale = await Sale.findById(sale._id)
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId category');

        import('../services/analyticsService.js')
            .then(m => m.updateDailyReportForDate(sale.createdAt).catch(console.error))
            .catch(() => {});

        res.status(201).json({
            success: true,
            message: 'Sale recorded successfully',
            data: {
                sale: populatedSale,
                summary: {
                    subtotal, tax: taxAmount, discount: discountAmount,
                    total: totalAmount, paid: n(amountPaid, totalAmount),
                    change: changeDue, expenses: totalExpenses, profit: totalProfit,
                },
            },
        });

    } catch (error) {
        await session.abortTransaction();
        console.error('Sale creation error:', error.message);
        res.status(400).json({ success: false, message: error.message || 'Failed to create sale' });
    } finally {
        session.endSession();
    }
};

// ─── Get All Sales ────────────────────────────────────────────────────────────

export const getAllSales = async (req, res) => {
    try {
        const { page = 1, limit = 20, startDate, endDate, soldBy, paymentMethod, status = 'completed', search } = req.query;
        const filter = { status };
        if (startDate && endDate) filter.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
        if (soldBy)        filter.soldBy       = soldBy;
        if (paymentMethod) filter.paymentMethod = paymentMethod;
        if (search) filter.$or = [
            { transactionId:    { $regex: search, $options: 'i' } },
            { 'customer.name':  { $regex: search, $options: 'i' } },
            { 'customer.phone': { $regex: search, $options: 'i' } },
        ];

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

export const updateSale = async (req, res) => {
    try {
        const { notes, customer, status, expenses } = req.body;
        const updateData = { notes, customer, status };
        if (expenses) {
            updateData.expenses        = expenses;
            updateData.expenseIncurred = expenses.reduce((s, e) => s + n(e.amount), 0);
        }
        const sale = await Sale.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
            .populate('soldBy', 'firstName lastName').populate('items.itemId', 'name productId');
        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
        res.json({ success: true, message: 'Sale updated successfully', data: { sale } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update sale', error: error.message });
    }
};

// ─── Add Expense to Existing Sale ─────────────────────────────────────────────

export const addSaleExpense = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);
        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
        sale.expenses = sale.expenses || [];
        sale.expenses.push({ ...req.body, date: req.body.date || new Date() });
        sale.expenseIncurred = sale.expenses.reduce((s, e) => s + n(e.amount), 0);
        const gross = sale.items.reduce((s, i) => s + i.itemProfit, 0);
        sale.totalProfit  = gross - sale.expenseIncurred;
        sale.profitMargin = sale.totalAmount > 0 ? (sale.totalProfit / sale.totalAmount) * 100 : 0;
        await sale.save();
        res.json({ success: true, message: 'Expense added', data: { sale } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to add expense', error: error.message });
    }
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export const getSalesAnalytics = async (req, res) => {
    try {
        const { startDate, endDate, soldBy } = req.query;
        if (!startDate || !endDate) return res.status(400).json({ success: false, message: 'Start date and end date are required' });
        const filters = {};
        if (soldBy) filters.soldBy = new mongoose.Types.ObjectId(soldBy);
        const [analytics, expenseBreakdown] = await Promise.all([
            Sale.getSalesAnalytics(startDate, endDate, filters),
            Sale.aggregate([
                { $match: { createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) }, status: 'completed', ...filters } },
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
        const topProducts = await Sale.getTopSellingProducts(startDate, endDate, parseInt(limit));
        res.json({ success: true, data: { topProducts } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch top products', error: error.message });
    }
};

export const getDailySales = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) return res.status(400).json({ success: false, message: 'Start date and end date are required' });
        const dailySales = await Sale.getDailySales(startDate, endDate);
        res.json({ success: true, data: { dailySales } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch daily sales', error: error.message });
    }
};