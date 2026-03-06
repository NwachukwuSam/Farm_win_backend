// // import Sale from '../models/Sale.js';
// // import Expense from '../models/Expense.js';
// // import Product from '../models/Product.js';
// // import User from '../models/User.js';
// // import * as analyticsService from '../services/analyticsService.js';

// // export const getDashboardSummary = async (req, res) => {
// //     try {
// //         const { startDate, endDate } = req.query;
// //         const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1)); // First day of current month
// //         const end = endDate ? new Date(endDate) : new Date(); // Today

// //         // Get sales analytics
// //         const salesAnalytics = await Sale.getSalesAnalytics(start, end);
        
// //         // Get expense analytics
// //         const expenseAnalytics = await Expense.getExpenseAnalytics(start, end);
        
// //         // Calculate net profit
// //         const netProfit = salesAnalytics.totalProfit - expenseAnalytics.totalAmount;
        
// //         // Get product counts
// //         const totalProducts = await Product.countDocuments({ isActive: true });
// //         const lowStockProducts = await Product.countDocuments({
// //             $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
// //             isActive: true
// //         });
        
// //         // Get user counts
// //         const totalUsers = await User.countDocuments({ isActive: true });
        
// //         // Get recent sales
// //         const recentSales = await Sale.find({ status: 'completed' })
// //             .populate('soldBy', 'firstName lastName')
// //             .sort({ createdAt: -1 })
// //             .limit(5);

// //         res.json({
// //             success: true,
// //             data: {
// //                 summary: {
// //                     sales: {
// //                         totalSales: salesAnalytics.totalSales,
// //                         totalRevenue: salesAnalytics.totalRevenue,
// //                         totalProfit: salesAnalytics.totalProfit,
// //                         averageSaleValue: salesAnalytics.averageSaleValue
// //                     },
// //                     expenses: {
// //                         totalExpenses: expenseAnalytics.totalExpenses,
// //                         totalAmount: expenseAnalytics.totalAmount,
// //                         pendingAmount: expenseAnalytics.pendingAmount
// //                     },
// //                     profit: {
// //                         netProfit,
// //                         profitMargin: salesAnalytics.totalRevenue > 0 ? 
// //                             (netProfit / salesAnalytics.totalRevenue * 100).toFixed(2) : 0
// //                     },
// //                     inventory: {
// //                         totalProducts,
// //                         lowStockProducts
// //                     },
// //                     users: {
// //                         totalUsers
// //                     }
// //                 },
// //                 recentSales,
// //                 dateRange: { start, end }
// //             }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch dashboard summary',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getProfitAnalysis = async (req, res) => {
// //     try {
// //         const { startDate, endDate, groupBy = 'day' } = req.query;
        
// //         if (!startDate || !endDate) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: 'Start date and end date are required'
// //             });
// //         }

// //         const start = new Date(startDate);
// //         const end = new Date(endDate);

// //         // Get sales data
// //         const salesData = await Sale.aggregate([
// //             {
// //                 $match: {
// //                     createdAt: { $gte: start, $lte: end },
// //                     status: 'completed'
// //                 }
// //             },
// //             {
// //                 $group: {
// //                     _id: groupBy === 'month' ? {
// //                         year: { $year: '$createdAt' },
// //                         month: { $month: '$createdAt' }
// //                     } : {
// //                         year: { $year: '$createdAt' },
// //                         month: { $month: '$createdAt' },
// //                         day: { $dayOfMonth: '$createdAt' }
// //                     },
// //                     revenue: { $sum: '$totalAmount' },
// //                     cost: { $sum: '$totalCost' },
// //                     profit: { $sum: '$totalProfit' },
// //                     salesCount: { $sum: 1 }
// //                 }
// //             },
// //             { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
// //         ]);

// //         // Get expense data
// //         const expenseData = await Expense.aggregate([
// //             {
// //                 $match: {
// //                     expenseDate: { $gte: start, $lte: end }
// //                 }
// //             },
// //             {
// //                 $group: {
// //                     _id: groupBy === 'month' ? {
// //                         year: { $year: '$expenseDate' },
// //                         month: { $month: '$expenseDate' }
// //                     } : {
// //                         year: { $year: '$expenseDate' },
// //                         month: { $month: '$expenseDate' },
// //                         day: { $dayOfMonth: '$expenseDate' }
// //                     },
// //                     expenses: { $sum: '$amount' },
// //                     expenseCount: { $sum: 1 }
// //                 }
// //             },
// //             { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
// //         ]);

// //         // Combine data
// //         const profitAnalysis = [];
// //         const expenseMap = new Map();
        
// //         expenseData.forEach(expense => {
// //             const key = JSON.stringify(expense._id);
// //             expenseMap.set(key, expense);
// //         });

// //         salesData.forEach(sale => {
// //             const key = JSON.stringify(sale._id);
// //             const expense = expenseMap.get(key) || { expenses: 0, expenseCount: 0 };
            
// //             profitAnalysis.push({
// //                 period: sale._id,
// //                 revenue: sale.revenue,
// //                 cost: sale.cost,
// //                 grossProfit: sale.profit,
// //                 expenses: expense.expenses,
// //                 netProfit: sale.profit - expense.expenses,
// //                 salesCount: sale.salesCount,
// //                 expenseCount: expense.expenseCount
// //             });
// //         });

// //         res.json({
// //             success: true,
// //             data: { profitAnalysis }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch profit analysis',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getInventoryAnalytics = async (req, res) => {
// //     try {
// //         // Total inventory value
// //         const inventoryValue = await Product.aggregate([
// //             { $match: { isActive: true } },
// //             {
// //                 $group: {
// //                     _id: null,
// //                     totalValue: { $sum: { $multiply: ['$quantityAvailable', '$costPrice'] } },
// //                     totalProducts: { $sum: 1 },
// //                     totalQuantity: { $sum: '$quantityAvailable' }
// //                 }
// //             }
// //         ]);

// //         // Low stock products
// //         const lowStockProducts = await Product.find({
// //             $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
// //             isActive: true
// //         }).select('name quantityAvailable reorderLevel costPrice sellingPrice');

// //         // Products by category
// //         const productsByCategory = await Product.aggregate([
// //             { $match: { isActive: true } },
// //             {
// //                 $group: {
// //                     _id: '$category',
// //                     count: { $sum: 1 },
// //                     totalValue: { $sum: { $multiply: ['$quantityAvailable', '$costPrice'] } },
// //                     totalQuantity: { $sum: '$quantityAvailable' }
// //                 }
// //             },
// //             { $sort: { count: -1 } }
// //         ]);

// //         // Top products by value
// //         const topProductsByValue = await Product.find({ isActive: true })
// //             .select('name quantityAvailable costPrice sellingPrice')
// //             .sort({ stockValue: -1 })
// //             .limit(10);

// //         res.json({
// //             success: true,
// //             data: {
// //                 inventoryValue: inventoryValue[0] || { totalValue: 0, totalProducts: 0, totalQuantity: 0 },
// //                 lowStockProducts,
// //                 productsByCategory,
// //                 topProductsByValue
// //             }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch inventory analytics',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getUserPerformance = async (req, res) => {
// //     try {
// //         const { startDate, endDate } = req.query;
        
// //         if (!startDate || !endDate) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: 'Start date and end date are required'
// //             });
// //         }

// //         const performance = await Sale.aggregate([
// //             {
// //                 $match: {
// //                     createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
// //                     status: 'completed'
// //                 }
// //             },
// //             {
// //                 $group: {
// //                     _id: '$soldBy',
// //                     totalSales: { $sum: 1 },
// //                     totalRevenue: { $sum: '$totalAmount' },
// //                     totalProfit: { $sum: '$totalProfit' },
// //                     averageSaleValue: { $avg: '$totalAmount' }
// //                 }
// //             },
// //             {
// //                 $lookup: {
// //                     from: 'users',
// //                     localField: '_id',
// //                     foreignField: '_id',
// //                     as: 'user'
// //                 }
// //             },
// //             {
// //                 $unwind: '$user'
// //             },
// //             {
// //                 $project: {
// //                     _id: 1,
// //                     userName: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
// //                     totalSales: 1,
// //                     totalRevenue: 1,
// //                     totalProfit: 1,
// //                     averageSaleValue: 1
// //                 }
// //             },
// //             { $sort: { totalRevenue: -1 } }
// //         ]);

// //         res.json({
// //             success: true,
// //             data: { performance }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch user performance',
// //             error: error.message
// //         });
// //     }
// // };

// // export const getFinancialSummary = async (req, res) => {
// //     try {
// //         const { year } = req.query;
// //         const targetYear = year ? parseInt(year) : new Date().getFullYear();

// //         // Monthly sales
// //         const monthlySales = await Sale.aggregate([
// //             {
// //                 $match: {
// //                     createdAt: {
// //                         $gte: new Date(`${targetYear}-01-01`),
// //                         $lte: new Date(`${targetYear}-12-31`)
// //                     },
// //                     status: 'completed'
// //                 }
// //             },
// //             {
// //                 $group: {
// //                     _id: { month: { $month: '$createdAt' } },
// //                     revenue: { $sum: '$totalAmount' },
// //                     profit: { $sum: '$totalProfit' },
// //                     salesCount: { $sum: 1 }
// //                 }
// //             },
// //             { $sort: { '_id.month': 1 } }
// //         ]);

// //         // Monthly expenses
// //         const monthlyExpenses = await Expense.getMonthlyExpenses(targetYear);

// //         // Combine data
// //         const financialSummary = [];
// //         for (let month = 1; month <= 12; month++) {
// //             const salesData = monthlySales.find(s => s._id.month === month) || 
// //                 { revenue: 0, profit: 0, salesCount: 0 };
// //             const expenseData = monthlyExpenses.find(e => e._id.month === month) || 
// //                 { totalAmount: 0, count: 0 };

// //             financialSummary.push({
// //                 month,
// //                 revenue: salesData.revenue,
// //                 grossProfit: salesData.profit,
// //                 expenses: expenseData.totalAmount,
// //                 netProfit: salesData.profit - expenseData.totalAmount,
// //                 salesCount: salesData.salesCount,
// //                 expenseCount: expenseData.count
// //             });
// //         }

// //         res.json({
// //             success: true,
// //             data: { 
// //                 year: targetYear,
// //                 financialSummary 
// //             }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch financial summary',
// //             error: error.message
// //         });
// //     }
// // };

// // // Get daily reports with date range
// // export const getDailyReports = async (req, res) => {
// //     try {
// //         let { startDate, endDate } = req.query;

// //         // Default to last 30 days if no dates provided
// //         if (!startDate || !endDate) {
// //             const today = new Date();
// //             const past = new Date();
// //             past.setDate(past.getDate() - 30);
// //             startDate = startDate || past.toISOString().split('T')[0];
// //             endDate = endDate || today.toISOString().split('T')[0];
// //         }

// //         // Try to get saved reports first
// //         let reports = await analyticsService.getSavedDailyReports(startDate, endDate);

// //         // If no saved reports found, generate them on-the-fly
// //         if (!reports || reports.length === 0) {
// //             console.log(`No saved reports found for ${startDate} to ${endDate}, generating...`);
// //             reports = await analyticsService.getDailyReports(startDate, endDate);
// //         } else {
// //             // Convert saved reports to the expected format
// //             reports = reports.map(r => ({
// //                 date: r.date,
// //                 displayDate: r.displayDate,
// //                 totalSales: r.totalSales,
// //                 totalProfit: r.totalProfit,
// //                 totalTransactions: r.totalTransactions,
// //                 totalItems: r.totalItems,
// //                 profitMargin: r.profitMargin,
// //                 paymentBreakdown: r.paymentBreakdown,
// //                 topItems: r.topItems,
// //                 cashiers: r.cashiers
// //             }));
// //         }

// //         res.json({
// //             success: true,
// //             data: { 
// //                 reports,
// //                 dateRange: { startDate, endDate },
// //                 count: reports.length
// //             }
// //         });
// //     } catch (error) {
// //         console.error('Daily reports error:', error);
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch daily reports',
// //             error: error.message
// //         });
// //     }
// // };

// // // for debugging/maintenance: force recompute and store report for a specific date
// // export const runDailyReport = async (req, res) => {
// //     try {
// //         const { date } = req.query;
// //         if (!date) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: 'Query parameter `date` (YYYY-MM-DD) is required'
// //             });
// //         }
// //         const doc = await analyticsService.updateDailyReportForDate(date);
// //         if (!doc) {
// //             return res.status(404).json({ success: false, message: 'No sales found for that date' });
// //         }
// //         res.json({ success: true, data: { report: doc } });
// //     } catch (error) {
// //         console.error('runDailyReport error', error);
// //         res.status(500).json({ success: false, message: 'Failed to run daily report', error: error.message });
// //     }
// // };

// // export const getProductSalesCount = async (req, res) => {
// //     try {
// //         const { period = 'monthly' } = req.query;
        
// //         // Define date ranges based on period
// //         const now = new Date();
// //         let startDate, endDate;
        
// //         switch (period) {
// //             case 'daily':
// //                 startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
// //                 endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
// //                 break;
// //             case 'weekly':
// //                 const weekStart = now.getDate() - now.getDay();
// //                 startDate = new Date(now.getFullYear(), now.getMonth(), weekStart);
// //                 endDate = new Date(now.getFullYear(), now.getMonth(), weekStart + 7);
// //                 break;
// //             case 'monthly':
// //                 startDate = new Date(now.getFullYear(), now.getMonth(), 1);
// //                 endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
// //                 break;
// //             case 'yearly':
// //                 startDate = new Date(now.getFullYear(), 0, 1);
// //                 endDate = new Date(now.getFullYear() + 1, 0, 1);
// //                 break;
// //             default:
// //                 return res.status(400).json({
// //                     success: false,
// //                     message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
// //                 });
// //         }

// //         // Get all active products
// //         const allProducts = await Product.find({ isActive: true })
// //             .select('productId name category sellingPrice costPrice quantityAvailable')
// //             .lean();

// //         // Get sales data for the period
// //         const salesData = await Sale.aggregate([
// //             {
// //                 $match: {
// //                     createdAt: { $gte: startDate, $lt: endDate },
// //                     status: 'completed'
// //                 }
// //             },
// //             { $unwind: '$items' },
// //             {
// //                 $group: {
// //                     _id: '$items.itemId',
// //                     quantitySold: { $sum: '$items.quantitySold' },
// //                     totalRevenue: { $sum: '$items.totalAmount' },
// //                     totalProfit: { $sum: '$items.itemProfit' },
// //                     transactionCount: { $sum: 1 }
// //                 }
// //             }
// //         ]);

// //         // Create a map for quick lookup
// //         const salesMap = new Map();
// //         salesData.forEach(sale => {
// //             salesMap.set(sale._id.toString(), sale);
// //         });

// //         // Combine all products with their sales data
// //         const productSalesCount = allProducts.map(product => {
// //             const sales = salesMap.get(product._id.toString()) || {
// //                 quantitySold: 0,
// //                 totalRevenue: 0,
// //                 totalProfit: 0,
// //                 transactionCount: 0
// //             };

// //             return {
// //                 productId: product.productId,
// //                 productName: product.name,
// //                 category: product.category,
// //                 sellingPrice: product.sellingPrice,
// //                 costPrice: product.costPrice,
// //                 currentStock: product.quantityAvailable,
// //                 quantitySold: sales.quantitySold,
// //                 totalRevenue: sales.totalRevenue,
// //                 totalProfit: sales.totalProfit,
// //                 transactionCount: sales.transactionCount,
// //                 profitMargin: sales.totalRevenue > 0 
// //                     ? ((sales.totalProfit / sales.totalRevenue) * 100).toFixed(2) 
// //                     : 0
// //             };
// //         });

// //         // Sort by quantity sold (descending)
// //         productSalesCount.sort((a, b) => b.quantitySold - a.quantitySold);

// //         res.json({
// //             success: true,
// //             data: {
// //                 period,
// //                 dateRange: {
// //                     startDate: startDate.toISOString(),
// //                     endDate: endDate.toISOString()
// //                 },
// //                 totalProducts: productSalesCount.length,
// //                 productsWithSales: productSalesCount.filter(p => p.quantitySold > 0).length,
// //                 productsWithoutSales: productSalesCount.filter(p => p.quantitySold === 0).length,
// //                 products: productSalesCount
// //             }
// //         });
// //     } catch (error) {
// //         res.status(500).json({
// //             success: false,
// //             message: 'Failed to fetch product sales count',
// //             error: error.message
// //         });
// //     }
// // };

// import Sale from '../models/Sale.js';
// import Expense from '../models/Expense.js';
// import Product from '../models/Product.js';
// import User from '../models/User.js';
// import * as analyticsService from '../services/analyticsService.js';

// // ─── Date helpers ─────────────────────────────────────────────────────────────
// // When the frontend sends a bare date string like "2025-06-06", new Date() 
// // parses it as UTC midnight: 2025-06-06T00:00:00.000Z.
// // For startDate that's fine (we want from the beginning of the day).
// // For endDate it's WRONG — it excludes every sale made during that day because
// // they all have timestamps AFTER midnight. We must set end to 23:59:59.999.

// const toStartOfDay = (dateStr) => {
//     const d = new Date(dateStr);
//     d.setUTCHours(0, 0, 0, 0);
//     return d;
// };

// const toEndOfDay = (dateStr) => {
//     const d = new Date(dateStr);
//     d.setUTCHours(23, 59, 59, 999);
//     return d;
// };

// export const getDashboardSummary = async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;

//         // FIX: use start-of-day for start, end-of-day for end
//         const start = startDate
//             ? toStartOfDay(startDate)
//             : (() => { const d = new Date(); d.setUTCDate(1); d.setUTCHours(0,0,0,0); return d; })();
//         const end = endDate
//             ? toEndOfDay(endDate)
//             : toEndOfDay(new Date().toISOString().split('T')[0]);

//         // Get sales analytics
//         const salesAnalytics = await Sale.getSalesAnalytics(start, end);
        
//         // Get expense analytics
//         const expenseAnalytics = await Expense.getExpenseAnalytics(start, end);
        
//         // Calculate net profit
//         const netProfit = salesAnalytics.totalProfit - expenseAnalytics.totalAmount;
        
//         // Get product counts
//         const totalProducts = await Product.countDocuments({ isActive: true });
//         const lowStockProducts = await Product.countDocuments({
//             $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
//             isActive: true
//         });
        
//         // Get user counts
//         const totalUsers = await User.countDocuments({ isActive: true });
        
//         // Get recent sales within date range (not all-time)
//         const recentSales = await Sale.find({
//             status: 'completed',
//             createdAt: { $gte: start, $lte: end }
//         })
//             .populate('soldBy', 'firstName lastName')
//             .sort({ createdAt: -1 })
//             .limit(10);

//         res.json({
//             success: true,
//             data: {
//                 summary: {
//                     sales: {
//                         totalSales: salesAnalytics.totalSales,
//                         totalRevenue: salesAnalytics.totalRevenue,
//                         totalProfit: salesAnalytics.totalProfit,
//                         averageSaleValue: salesAnalytics.averageSaleValue
//                     },
//                     expenses: {
//                         totalExpenses: expenseAnalytics.totalExpenses,
//                         totalAmount: expenseAnalytics.totalAmount,
//                         pendingAmount: expenseAnalytics.pendingAmount
//                     },
//                     profit: {
//                         netProfit,
//                         profitMargin: salesAnalytics.totalRevenue > 0 ? 
//                             (netProfit / salesAnalytics.totalRevenue * 100).toFixed(2) : 0
//                     },
//                     inventory: {
//                         totalProducts,
//                         lowStockProducts
//                     },
//                     users: {
//                         totalUsers
//                     }
//                 },
//                 recentSales,
//                 dateRange: { start, end }
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch dashboard summary',
//             error: error.message
//         });
//     }
// };

// export const getProfitAnalysis = async (req, res) => {
//     try {
//         const { startDate, endDate, groupBy = 'day' } = req.query;
        
//         if (!startDate || !endDate) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Start date and end date are required'
//             });
//         }

//         // FIX: end must be end-of-day, not midnight
//         const start = toStartOfDay(startDate);
//         const end = toEndOfDay(endDate);

//         // Get sales data
//         const salesData = await Sale.aggregate([
//             {
//                 $match: {
//                     createdAt: { $gte: start, $lte: end },
//                     status: 'completed'
//                 }
//             },
//             {
//                 $group: {
//                     _id: groupBy === 'month' ? {
//                         year: { $year: '$createdAt' },
//                         month: { $month: '$createdAt' }
//                     } : groupBy === 'year' ? {
//                         year: { $year: '$createdAt' }
//                     } : {
//                         year: { $year: '$createdAt' },
//                         month: { $month: '$createdAt' },
//                         day: { $dayOfMonth: '$createdAt' }
//                     },
//                     revenue: { $sum: '$totalAmount' },
//                     cost: { $sum: '$totalCost' },
//                     profit: { $sum: '$totalProfit' },
//                     salesCount: { $sum: 1 }
//                 }
//             },
//             { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
//         ]);

//         // Get expense data
//         const expenseData = await Expense.aggregate([
//             {
//                 $match: {
//                     expenseDate: { $gte: start, $lte: end }
//                 }
//             },
//             {
//                 $group: {
//                     _id: groupBy === 'month' ? {
//                         year: { $year: '$expenseDate' },
//                         month: { $month: '$expenseDate' }
//                     } : groupBy === 'year' ? {
//                         year: { $year: '$expenseDate' }
//                     } : {
//                         year: { $year: '$expenseDate' },
//                         month: { $month: '$expenseDate' },
//                         day: { $dayOfMonth: '$expenseDate' }
//                     },
//                     expenses: { $sum: '$amount' },
//                     expenseCount: { $sum: 1 }
//                 }
//             },
//             { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
//         ]);

//         // Combine data
//         const profitAnalysis = [];
//         const expenseMap = new Map();
        
//         expenseData.forEach(expense => {
//             const key = JSON.stringify(expense._id);
//             expenseMap.set(key, expense);
//         });

//         salesData.forEach(sale => {
//             const key = JSON.stringify(sale._id);
//             const expense = expenseMap.get(key) || { expenses: 0, expenseCount: 0 };
            
//             profitAnalysis.push({
//                 period: sale._id,
//                 revenue: sale.revenue,
//                 cost: sale.cost,
//                 grossProfit: sale.profit,
//                 expenses: expense.expenses,
//                 netProfit: sale.profit - expense.expenses,
//                 salesCount: sale.salesCount,
//                 expenseCount: expense.expenseCount
//             });
//         });

//         res.json({
//             success: true,
//             data: { profitAnalysis }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch profit analysis',
//             error: error.message
//         });
//     }
// };

// export const getInventoryAnalytics = async (req, res) => {
//     try {
//         const inventoryValue = await Product.aggregate([
//             { $match: { isActive: true } },
//             {
//                 $group: {
//                     _id: null,
//                     totalValue: { $sum: { $multiply: ['$quantityAvailable', '$costPrice'] } },
//                     totalProducts: { $sum: 1 },
//                     totalQuantity: { $sum: '$quantityAvailable' }
//                 }
//             }
//         ]);

//         const lowStockProducts = await Product.find({
//             $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
//             isActive: true
//         }).select('name quantityAvailable reorderLevel costPrice sellingPrice');

//         const productsByCategory = await Product.aggregate([
//             { $match: { isActive: true } },
//             {
//                 $group: {
//                     _id: '$category',
//                     count: { $sum: 1 },
//                     totalValue: { $sum: { $multiply: ['$quantityAvailable', '$costPrice'] } },
//                     totalQuantity: { $sum: '$quantityAvailable' }
//                 }
//             },
//             { $sort: { count: -1 } }
//         ]);

//         const topProductsByValue = await Product.find({ isActive: true })
//             .select('name quantityAvailable costPrice sellingPrice')
//             .sort({ stockValue: -1 })
//             .limit(10);

//         res.json({
//             success: true,
//             data: {
//                 inventoryValue: inventoryValue[0] || { totalValue: 0, totalProducts: 0, totalQuantity: 0 },
//                 lowStockProducts,
//                 productsByCategory,
//                 topProductsByValue
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch inventory analytics',
//             error: error.message
//         });
//     }
// };

// export const getUserPerformance = async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;
        
//         if (!startDate || !endDate) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Start date and end date are required'
//             });
//         }

//         // FIX: end-of-day boundary
//         const start = toStartOfDay(startDate);
//         const end = toEndOfDay(endDate);

//         const performance = await Sale.aggregate([
//             {
//                 $match: {
//                     createdAt: { $gte: start, $lte: end },
//                     status: 'completed'
//                 }
//             },
//             {
//                 $group: {
//                     _id: '$soldBy',
//                     totalSales: { $sum: 1 },
//                     totalRevenue: { $sum: '$totalAmount' },
//                     totalProfit: { $sum: '$totalProfit' },
//                     averageSaleValue: { $avg: '$totalAmount' }
//                 }
//             },
//             {
//                 $lookup: {
//                     from: 'users',
//                     localField: '_id',
//                     foreignField: '_id',
//                     as: 'user'
//                 }
//             },
//             { $unwind: '$user' },
//             {
//                 $project: {
//                     _id: 1,
//                     userName: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
//                     totalSales: 1,
//                     totalRevenue: 1,
//                     totalProfit: 1,
//                     averageSaleValue: 1
//                 }
//             },
//             { $sort: { totalRevenue: -1 } }
//         ]);

//         res.json({
//             success: true,
//             data: { performance }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch user performance',
//             error: error.message
//         });
//     }
// };

// export const getFinancialSummary = async (req, res) => {
//     try {
//         const { year } = req.query;
//         const targetYear = year ? parseInt(year) : new Date().getFullYear();

//         const monthlySales = await Sale.aggregate([
//             {
//                 $match: {
//                     createdAt: {
//                         $gte: new Date(`${targetYear}-01-01T00:00:00.000Z`),
//                         $lte: new Date(`${targetYear}-12-31T23:59:59.999Z`)
//                     },
//                     status: 'completed'
//                 }
//             },
//             {
//                 $group: {
//                     _id: { month: { $month: '$createdAt' } },
//                     revenue: { $sum: '$totalAmount' },
//                     profit: { $sum: '$totalProfit' },
//                     salesCount: { $sum: 1 }
//                 }
//             },
//             { $sort: { '_id.month': 1 } }
//         ]);

//         const monthlyExpenses = await Expense.getMonthlyExpenses(targetYear);

//         const financialSummary = [];
//         for (let month = 1; month <= 12; month++) {
//             const salesData = monthlySales.find(s => s._id.month === month) || 
//                 { revenue: 0, profit: 0, salesCount: 0 };
//             const expenseData = monthlyExpenses.find(e => e._id.month === month) || 
//                 { totalAmount: 0, count: 0 };

//             financialSummary.push({
//                 month,
//                 revenue: salesData.revenue,
//                 grossProfit: salesData.profit,
//                 expenses: expenseData.totalAmount,
//                 netProfit: salesData.profit - expenseData.totalAmount,
//                 salesCount: salesData.salesCount,
//                 expenseCount: expenseData.count
//             });
//         }

//         res.json({
//             success: true,
//             data: { year: targetYear, financialSummary }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch financial summary',
//             error: error.message
//         });
//     }
// };

// export const getDailyReports = async (req, res) => {
//     try {
//         let { startDate, endDate } = req.query;

//         if (!startDate || !endDate) {
//             const today = new Date();
//             const past = new Date();
//             past.setDate(past.getDate() - 30);
//             startDate = startDate || past.toISOString().split('T')[0];
//             endDate = endDate || today.toISOString().split('T')[0];
//         }

//         let reports = await analyticsService.getSavedDailyReports(startDate, endDate);

//         if (!reports || reports.length === 0) {
//             console.log(`No saved reports found for ${startDate} to ${endDate}, generating...`);
//             // FIX: pass proper Date objects with end-of-day boundary
//             reports = await analyticsService.getDailyReports(
//                 toStartOfDay(startDate),
//                 toEndOfDay(endDate)
//             );
//         } else {
//             reports = reports.map(r => ({
//                 date: r.date,
//                 displayDate: r.displayDate,
//                 totalSales: r.totalSales,
//                 totalProfit: r.totalProfit,
//                 totalTransactions: r.totalTransactions,
//                 totalItems: r.totalItems,
//                 profitMargin: r.profitMargin,
//                 paymentBreakdown: r.paymentBreakdown,
//                 topItems: r.topItems,
//                 cashiers: r.cashiers
//             }));
//         }

//         res.json({
//             success: true,
//             data: { 
//                 reports,
//                 dateRange: { startDate, endDate },
//                 count: reports.length
//             }
//         });
//     } catch (error) {
//         console.error('Daily reports error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch daily reports',
//             error: error.message
//         });
//     }
// };

// export const runDailyReport = async (req, res) => {
//     try {
//         const { date } = req.query;
//         if (!date) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Query parameter `date` (YYYY-MM-DD) is required'
//             });
//         }
//         const doc = await analyticsService.updateDailyReportForDate(date);
//         if (!doc) {
//             return res.status(404).json({ success: false, message: 'No sales found for that date' });
//         }
//         res.json({ success: true, data: { report: doc } });
//     } catch (error) {
//         console.error('runDailyReport error', error);
//         res.status(500).json({ success: false, message: 'Failed to run daily report', error: error.message });
//     }
// };

// export const getProductSalesCount = async (req, res) => {
//     try {
//         const { period = 'monthly' } = req.query;
        
//         const now = new Date();
//         let startDate, endDate;
        
//         switch (period) {
//             case 'daily':
//                 startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
//                 endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
//                 break;
//             case 'weekly':
//                 const weekStart = now.getDate() - now.getDay();
//                 startDate = new Date(now.getFullYear(), now.getMonth(), weekStart, 0, 0, 0, 0);
//                 endDate = new Date(now.getFullYear(), now.getMonth(), weekStart + 6, 23, 59, 59, 999);
//                 break;
//             case 'monthly':
//                 startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
//                 endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
//                 break;
//             case 'yearly':
//                 startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
//                 endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
//                 break;
//             default:
//                 return res.status(400).json({
//                     success: false,
//                     message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
//                 });
//         }

//         const allProducts = await Product.find({ isActive: true })
//             .select('productId name category sellingPrice costPrice quantityAvailable')
//             .lean();

//         const salesData = await Sale.aggregate([
//             {
//                 $match: {
//                     createdAt: { $gte: startDate, $lte: endDate },
//                     status: 'completed'
//                 }
//             },
//             { $unwind: '$items' },
//             {
//                 $group: {
//                     _id: '$items.itemId',
//                     quantitySold: { $sum: '$items.quantitySold' },
//                     totalRevenue: { $sum: '$items.totalAmount' },
//                     totalProfit: { $sum: '$items.itemProfit' },
//                     transactionCount: { $sum: 1 }
//                 }
//             }
//         ]);

//         const salesMap = new Map();
//         salesData.forEach(sale => {
//             salesMap.set(sale._id.toString(), sale);
//         });

//         const productSalesCount = allProducts.map(product => {
//             const sales = salesMap.get(product._id.toString()) || {
//                 quantitySold: 0,
//                 totalRevenue: 0,
//                 totalProfit: 0,
//                 transactionCount: 0
//             };

//             return {
//                 productId: product.productId,
//                 productName: product.name,
//                 category: product.category,
//                 sellingPrice: product.sellingPrice,
//                 costPrice: product.costPrice,
//                 currentStock: product.quantityAvailable,
//                 quantitySold: sales.quantitySold,
//                 totalRevenue: sales.totalRevenue,
//                 totalProfit: sales.totalProfit,
//                 transactionCount: sales.transactionCount,
//                 profitMargin: sales.totalRevenue > 0 
//                     ? ((sales.totalProfit / sales.totalRevenue) * 100).toFixed(2) 
//                     : 0
//             };
//         });

//         productSalesCount.sort((a, b) => b.quantitySold - a.quantitySold);

//         res.json({
//             success: true,
//             data: {
//                 period,
//                 dateRange: {
//                     startDate: startDate.toISOString(),
//                     endDate: endDate.toISOString()
//                 },
//                 totalProducts: productSalesCount.length,
//                 productsWithSales: productSalesCount.filter(p => p.quantitySold > 0).length,
//                 productsWithoutSales: productSalesCount.filter(p => p.quantitySold === 0).length,
//                 products: productSalesCount
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch product sales count',
//             error: error.message
//         });
//     }
// };

import Sale from '../models/Sale.js';
import Expense from '../models/Expense.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import * as analyticsService from '../services/analyticsService.js';

// ─── Date helpers ─────────────────────────────────────────────────────────────
// When the frontend sends a bare date string like "2025-06-06", new Date() 
// parses it as UTC midnight: 2025-06-06T00:00:00.000Z.
// For startDate that's fine (we want from the beginning of the day).
// For endDate it's WRONG — it excludes every sale made during that day because
// they all have timestamps AFTER midnight. We must set end to 23:59:59.999.

const toStartOfDay = (dateStr) => {
    const d = new Date(dateStr);
    d.setUTCHours(0, 0, 0, 0);
    return d;
};

const toEndOfDay = (dateStr) => {
    const d = new Date(dateStr);
    d.setUTCHours(23, 59, 59, 999);
    return d;
};

export const getDashboardSummary = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // FIX: use start-of-day for start, end-of-day for end
        const start = startDate
            ? toStartOfDay(startDate)
            : (() => { const d = new Date(); d.setUTCDate(1); d.setUTCHours(0,0,0,0); return d; })();
        const end = endDate
            ? toEndOfDay(endDate)
            : toEndOfDay(new Date().toISOString().split('T')[0]);

        // Get sales analytics
        const salesAnalytics = await Sale.getSalesAnalytics(start, end);
        
        // Get expense analytics
        const expenseAnalytics = await Expense.getExpenseAnalytics(start, end);
        
        // Calculate net profit
        const netProfit = salesAnalytics.totalProfit - expenseAnalytics.totalAmount;
        
        // Get product counts
        const totalProducts = await Product.countDocuments({ isActive: true });
        const lowStockProducts = await Product.countDocuments({
            $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
            isActive: true
        });
        
        // Get user counts
        const totalUsers = await User.countDocuments({ isActive: true });
        
        // Get recent sales within date range (not all-time)
        const recentSales = await Sale.find({
            status: 'completed',
            createdAt: { $gte: start, $lte: end }
        })
            .populate('soldBy', 'firstName lastName')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            success: true,
            data: {
                summary: {
                    sales: {
                        totalSales: salesAnalytics.totalSales,
                        totalRevenue: salesAnalytics.totalRevenue,
                        totalProfit: salesAnalytics.totalProfit,
                        averageSaleValue: salesAnalytics.averageSaleValue
                    },
                    expenses: {
                        totalExpenses: expenseAnalytics.totalExpenses,
                        totalAmount: expenseAnalytics.totalAmount,
                        pendingAmount: expenseAnalytics.pendingAmount
                    },
                    profit: {
                        netProfit,
                        profitMargin: salesAnalytics.totalRevenue > 0 ? 
                            (netProfit / salesAnalytics.totalRevenue * 100).toFixed(2) : 0
                    },
                    inventory: {
                        totalProducts,
                        lowStockProducts
                    },
                    users: {
                        totalUsers
                    }
                },
                recentSales,
                dateRange: { start, end }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard summary',
            error: error.message
        });
    }
};

export const getProfitAnalysis = async (req, res) => {
    try {
        const { startDate, endDate, groupBy = 'day' } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        // FIX: end must be end-of-day, not midnight
        const start = toStartOfDay(startDate);
        const end = toEndOfDay(endDate);

        // Get sales data
        const salesData = await Sale.aggregate([
            {
                $match: {
                    createdAt: { $gte: start, $lte: end },
                    status: 'completed'
                }
            },
            {
                $group: {
                    _id: groupBy === 'month' ? {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    } : groupBy === 'year' ? {
                        year: { $year: '$createdAt' }
                    } : {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    revenue: { $sum: '$totalAmount' },
                    cost: { $sum: '$totalCost' },
                    profit: { $sum: '$totalProfit' },
                    salesCount: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
        ]);

        // Get expense data
        const expenseData = await Expense.aggregate([
            {
                $match: {
                    expenseDate: { $gte: start, $lte: end }
                }
            },
            {
                $group: {
                    _id: groupBy === 'month' ? {
                        year: { $year: '$expenseDate' },
                        month: { $month: '$expenseDate' }
                    } : groupBy === 'year' ? {
                        year: { $year: '$expenseDate' }
                    } : {
                        year: { $year: '$expenseDate' },
                        month: { $month: '$expenseDate' },
                        day: { $dayOfMonth: '$expenseDate' }
                    },
                    expenses: { $sum: '$amount' },
                    expenseCount: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
        ]);

        // Combine data
        const profitAnalysis = [];
        const expenseMap = new Map();
        
        expenseData.forEach(expense => {
            const key = JSON.stringify(expense._id);
            expenseMap.set(key, expense);
        });

        salesData.forEach(sale => {
            const key = JSON.stringify(sale._id);
            const expense = expenseMap.get(key) || { expenses: 0, expenseCount: 0 };
            
            profitAnalysis.push({
                period: sale._id,
                revenue: sale.revenue,
                cost: sale.cost,
                grossProfit: sale.profit,
                expenses: expense.expenses,
                netProfit: sale.profit - expense.expenses,
                salesCount: sale.salesCount,
                expenseCount: expense.expenseCount
            });
        });

        res.json({
            success: true,
            data: { profitAnalysis }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profit analysis',
            error: error.message
        });
    }
};

export const getInventoryAnalytics = async (req, res) => {
    try {
        const inventoryValue = await Product.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: null,
                    totalValue: { $sum: { $multiply: ['$quantityAvailable', '$costPrice'] } },
                    totalProducts: { $sum: 1 },
                    totalQuantity: { $sum: '$quantityAvailable' }
                }
            }
        ]);

        const lowStockProducts = await Product.find({
            $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
            isActive: true
        }).select('name quantityAvailable reorderLevel costPrice sellingPrice');

        const productsByCategory = await Product.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    totalValue: { $sum: { $multiply: ['$quantityAvailable', '$costPrice'] } },
                    totalQuantity: { $sum: '$quantityAvailable' }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const topProductsByValue = await Product.find({ isActive: true })
            .select('name quantityAvailable costPrice sellingPrice')
            .sort({ stockValue: -1 })
            .limit(10);

        res.json({
            success: true,
            data: {
                inventoryValue: inventoryValue[0] || { totalValue: 0, totalProducts: 0, totalQuantity: 0 },
                lowStockProducts,
                productsByCategory,
                topProductsByValue
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch inventory analytics',
            error: error.message
        });
    }
};

export const getUserPerformance = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        // FIX: end-of-day boundary
        const start = toStartOfDay(startDate);
        const end = toEndOfDay(endDate);

        const performance = await Sale.aggregate([
            {
                $match: {
                    createdAt: { $gte: start, $lte: end },
                    status: 'completed'
                }
            },
            {
                $group: {
                    _id: '$soldBy',
                    totalSales: { $sum: 1 },
                    totalRevenue: { $sum: '$totalAmount' },
                    totalProfit: { $sum: '$totalProfit' },
                    averageSaleValue: { $avg: '$totalAmount' }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            {
                $project: {
                    _id: 1,
                    userName: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
                    totalSales: 1,
                    totalRevenue: 1,
                    totalProfit: 1,
                    averageSaleValue: 1
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        res.json({
            success: true,
            data: { performance }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user performance',
            error: error.message
        });
    }
};

export const getFinancialSummary = async (req, res) => {
    try {
        const { year } = req.query;
        const targetYear = year ? parseInt(year) : new Date().getFullYear();

        const monthlySales = await Sale.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(`${targetYear}-01-01T00:00:00.000Z`),
                        $lte: new Date(`${targetYear}-12-31T23:59:59.999Z`)
                    },
                    status: 'completed'
                }
            },
            {
                $group: {
                    _id: { month: { $month: '$createdAt' } },
                    revenue: { $sum: '$totalAmount' },
                    profit: { $sum: '$totalProfit' },
                    salesCount: { $sum: 1 }
                }
            },
            { $sort: { '_id.month': 1 } }
        ]);

        const monthlyExpenses = await Expense.getMonthlyExpenses(targetYear);

        const financialSummary = [];
        for (let month = 1; month <= 12; month++) {
            const salesData = monthlySales.find(s => s._id.month === month) || 
                { revenue: 0, profit: 0, salesCount: 0 };
            const expenseData = monthlyExpenses.find(e => e._id.month === month) || 
                { totalAmount: 0, count: 0 };

            financialSummary.push({
                month,
                revenue: salesData.revenue,
                grossProfit: salesData.profit,
                expenses: expenseData.totalAmount,
                netProfit: salesData.profit - expenseData.totalAmount,
                salesCount: salesData.salesCount,
                expenseCount: expenseData.count
            });
        }

        res.json({
            success: true,
            data: { year: targetYear, financialSummary }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch financial summary',
            error: error.message
        });
    }
};

export const getDailyReports = async (req, res) => {
    try {
        let { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            const today = new Date();
            const past = new Date();
            past.setDate(past.getDate() - 30);
            startDate = startDate || past.toISOString().split('T')[0];
            endDate = endDate || today.toISOString().split('T')[0];
        }

        let reports = await analyticsService.getSavedDailyReports(startDate, endDate);

        if (!reports || reports.length === 0) {
            console.log(`No saved reports found for ${startDate} to ${endDate}, generating...`);
            // FIX: pass proper Date objects with end-of-day boundary
            reports = await analyticsService.getDailyReports(
                toStartOfDay(startDate),
                toEndOfDay(endDate)
            );
        } else {
            reports = reports.map(r => ({
                date: r.date,
                displayDate: r.displayDate,
                totalSales: r.totalSales,
                totalProfit: r.totalProfit,
                totalTransactions: r.totalTransactions,
                totalItems: r.totalItems,
                profitMargin: r.profitMargin,
                paymentBreakdown: r.paymentBreakdown,
                topItems: r.topItems,
                cashiers: r.cashiers
            }));
        }

        res.json({
            success: true,
            data: { 
                reports,
                dateRange: { startDate, endDate },
                count: reports.length
            }
        });
    } catch (error) {
        console.error('Daily reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch daily reports',
            error: error.message
        });
    }
};

export const runDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Query parameter `date` (YYYY-MM-DD) is required'
            });
        }
        const doc = await analyticsService.updateDailyReportForDate(date);
        if (!doc) {
            return res.status(404).json({ success: false, message: 'No sales found for that date' });
        }
        res.json({ success: true, data: { report: doc } });
    } catch (error) {
        console.error('runDailyReport error', error);
        res.status(500).json({ success: false, message: 'Failed to run daily report', error: error.message });
    }
};

export const getProductSalesCount = async (req, res) => {
    try {
        const { period = 'monthly' } = req.query;
        
        const now = new Date();
        let startDate, endDate;
        
        switch (period) {
            case 'daily':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
                endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
                break;
            case 'weekly':
                const weekStart = now.getDate() - now.getDay();
                startDate = new Date(now.getFullYear(), now.getMonth(), weekStart, 0, 0, 0, 0);
                endDate = new Date(now.getFullYear(), now.getMonth(), weekStart + 6, 23, 59, 59, 999);
                break;
            case 'monthly':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
                endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
                break;
            case 'yearly':
                startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
                endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
                });
        }

        const allProducts = await Product.find({ isActive: true })
            .select('productId name category sellingPrice costPrice quantityAvailable')
            .lean();

        const salesData = await Sale.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate, $lte: endDate },
                    status: 'completed'
                }
            },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.itemId',
                    quantitySold: { $sum: '$items.quantitySold' },
                    totalRevenue: { $sum: '$items.totalAmount' },
                    totalProfit: { $sum: '$items.itemProfit' },
                    transactionCount: { $sum: 1 }
                }
            }
        ]);

        const salesMap = new Map();
        salesData.forEach(sale => {
            salesMap.set(sale._id.toString(), sale);
        });

        const productSalesCount = allProducts.map(product => {
            const sales = salesMap.get(product._id.toString()) || {
                quantitySold: 0,
                totalRevenue: 0,
                totalProfit: 0,
                transactionCount: 0
            };

            return {
                productId: product.productId,
                productName: product.name,
                category: product.category,
                sellingPrice: product.sellingPrice,
                costPrice: product.costPrice,
                currentStock: product.quantityAvailable,
                quantitySold: sales.quantitySold,
                totalRevenue: sales.totalRevenue,
                totalProfit: sales.totalProfit,
                transactionCount: sales.transactionCount,
                profitMargin: sales.totalRevenue > 0 
                    ? ((sales.totalProfit / sales.totalRevenue) * 100).toFixed(2) 
                    : 0
            };
        });

        productSalesCount.sort((a, b) => b.quantitySold - a.quantitySold);

        res.json({
            success: true,
            data: {
                period,
                dateRange: {
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString()
                },
                totalProducts: productSalesCount.length,
                productsWithSales: productSalesCount.filter(p => p.quantitySold > 0).length,
                productsWithoutSales: productSalesCount.filter(p => p.quantitySold === 0).length,
                products: productSalesCount
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product sales count',
            error: error.message
        });
    }
};

// ── Inventory Extra Costs ─────────────────────────────────────────────────────
// The /products list endpoint returns slim objects without extraCosts populated.
// This endpoint queries Product directly with extraCosts included and aggregates
// them by date range server-side, so the frontend gets correct figures.
export const getInventoryExtraCosts = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'startDate and endDate are required'
            });
        }

        const start = toStartOfDay(startDate);
        const end   = toEndOfDay(endDate);

        // Aggregate extraCosts from all products within date range
        const result = await Product.aggregate([
            { $match: { isActive: true } },
            // Unwind the extraCosts array (skip products with no extraCosts)
            {
                $unwind: {
                    path: '$extraCosts',
                    preserveNullAndEmptyArrays: false
                }
            },
            // Filter by date — handle both Date objects and date-only strings
            {
                $match: {
                    $or: [
                        // Cost has a date field within range
                        { 'extraCosts.date':      { $gte: start, $lte: end } },
                        { 'extraCosts.createdAt': { $gte: start, $lte: end } },
                        { 'extraCosts.addedAt':   { $gte: start, $lte: end } },
                        // Cost has no date at all — include it (can't filter)
                        {
                            'extraCosts.date':      { $exists: false },
                            'extraCosts.createdAt': { $exists: false },
                            'extraCosts.addedAt':   { $exists: false }
                        }
                    ]
                }
            },
            // Group by label/type
            {
                $group: {
                    _id: {
                        $ifNull: [
                            '$extraCosts.label',
                            { $ifNull: ['$extraCosts.name', { $ifNull: ['$extraCosts.type', 'Other'] }] }
                        ]
                    },
                    totalAmount: {
                        $sum: {
                            $ifNull: [
                                '$extraCosts.amount',
                                { $ifNull: ['$extraCosts.value', { $ifNull: ['$extraCosts.cost', 0] }] }
                            ]
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { totalAmount: -1 } }
        ]);

        const totalAmount = result.reduce((s, r) => s + r.totalAmount, 0);

        res.json({
            success: true,
            data: {
                inventoryCosts: result.map(r => ({
                    label: r._id,
                    totalAmount: r.totalAmount,
                    count: r.count
                })),
                totalAmount,
                dateRange: { startDate, endDate }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch inventory extra costs',
            error: error.message
        });
    }
};