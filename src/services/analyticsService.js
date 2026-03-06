// import Sale from '../models/Sale.js';
// import DailyReport from '../models/DailyReport.js';


// const formatCurrency = (amount) => {
//     if (amount === null || amount === undefined || isNaN(amount)) return '₦0.00';
    
//     return new Intl.NumberFormat('en-NG', {
//         style: 'currency',
//         currency: 'NGN',
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2
//     }).format(amount);
// };

// const getDateRange = (period) => {
//     const now = new Date();
//     let startDate, endDate;

//     switch (period) {
//         case 'daily':
//             startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//             endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
//             break;
//         case 'weekly':
//             const weekStart = now.getDate() - now.getDay();
//             startDate = new Date(now.getFullYear(), now.getMonth(), weekStart);
//             endDate = new Date(now.getFullYear(), now.getMonth(), weekStart + 7);
//             break;
//         case 'monthly':
//             startDate = new Date(now.getFullYear(), now.getMonth(), 1);
//             endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
//             break;
//         case 'yearly':
//             startDate = new Date(now.getFullYear(), 0, 1);
//             endDate = new Date(now.getFullYear() + 1, 0, 1);
//             break;
//         default:
//             throw new Error('Invalid period. Use: daily, weekly, monthly, or yearly');
//     }

//     return { startDate, endDate };
// };

// export const getTotalSales = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const result = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: null,
//                 totalRevenue: { $sum: '$totalAmount' },
//                 totalTransactions: { $sum: 1 },
//                 totalItemsSold: { $sum: '$quantity' }
//             }
//         }
//     ]);

//     const data = result[0] || {
//         totalRevenue: 0,
//         totalTransactions: 0,
//         totalItemsSold: 0
//     };

  
//     return {
//         ...data,
//         formattedRevenue: formatCurrency(data.totalRevenue),
//         formattedAverageTransaction: formatCurrency(
//             data.totalTransactions > 0 ? data.totalRevenue / data.totalTransactions : 0
//         )
//     };
// };

// export const getTopProducts = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const result = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: '$item',
//                 totalQuantitySold: { $sum: '$quantity' },
//                 totalRevenue: { $sum: '$totalAmount' },
//                 transactionCount: { $sum: 1 }
//             }
//         },
//         {
//             $lookup: {
//                 from: 'inventories',
//                 localField: '_id',
//                 foreignField: '_id',
//                 as: 'productInfo'
//             }
//         },
//         {
//             $unwind: '$productInfo'
//         },
//         {
//             $project: {
//                 productName: '$productInfo.name',
//                 totalQuantitySold: 1,
//                 totalRevenue: 1,
//                 transactionCount: 1,
//                 averagePrice: { $divide: ['$totalRevenue', '$totalQuantitySold'] }
//             }
//         },
//         {
//             $sort: { totalQuantitySold: -1 }
//         },
//         {
//             $limit: 10
//         }
//     ]);

//     return result.map(product => ({
//         ...product,
//         formattedRevenue: formatCurrency(product.totalRevenue),
//         formattedAveragePrice: formatCurrency(product.averagePrice)
//     }));
// };

// export const getCashierSales = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const result = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: '$soldBy',
//                 totalRevenue: { $sum: '$totalAmount' },
//                 totalTransactions: { $sum: 1 },
//                 totalItemsSold: { $sum: '$quantity' }
//             }
//         },
//         {
//             $lookup: {
//                 from: 'users',
//                 localField: '_id',
//                 foreignField: '_id',
//                 as: 'cashierInfo'
//             }
//         },
//         {
//             $unwind: '$cashierInfo'
//         },
//         {
//             $project: {
//                 cashierName: {
//                     $concat: ['$cashierInfo.firstName', ' ', '$cashierInfo.lastName']
//                 },
//                 cashierUsername: '$cashierInfo.username',
//                 cashierEmail: '$cashierInfo.email',
//                 totalRevenue: 1,
//                 totalTransactions: 1,
//                 totalItemsSold: 1,
//                 averageTransactionValue: {
//                     $divide: ['$totalRevenue', '$totalTransactions']
//                 }
//             }
//         },
//         {
//             $sort: { totalRevenue: -1 }
//         }
//     ]);

   
//     return result.map(cashier => ({
//         ...cashier,
//         formattedRevenue: formatCurrency(cashier.totalRevenue),
//         formattedAverageTransactionValue: formatCurrency(cashier.averageTransactionValue)
//     }));
// };

// export const getAnalytics = async (period) => {
//     const [totalSales, topProducts, cashierSales] = await Promise.all([
//         getTotalSales(period),
//         getTopProducts(period),
//         getCashierSales(period)
//     ]);

//     const { startDate, endDate } = getDateRange(period);

//     return {
//         period,
//         dateRange: {
//             startDate: startDate.toISOString().split('T')[0],
//             endDate: new Date(endDate.getTime() - 1).toISOString().split('T')[0]
//         },
//         totalSales,
//         topProducts,
//         cashierSales
//     };
// };


// export const getSalesTrends = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
//     let groupBy;

//     switch (period) {
//         case 'daily':
//             groupBy = { $hour: '$createdAt' };
//             break;
//         case 'weekly':
//             groupBy = { $dayOfWeek: '$createdAt' };
//             break;
//         case 'monthly':
//             groupBy = { $dayOfMonth: '$createdAt' };
//             break;
//         case 'yearly':
//             groupBy = { $month: '$createdAt' };
//             break;
//     }

//     const result = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: groupBy,
//                 totalRevenue: { $sum: '$totalAmount' },
//                 totalTransactions: { $sum: 1 }
//             }
//         },
//         {
//             $sort: { _id: 1 }
//         }
//     ]);

//     return result;
// };

// // PosService functionality removed - not implemented in current version

// // Payment method analysis - PosService functionality removed
// export const getPaymentMethodAnalysis = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const salesByPayment = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: '$paymentMethod',
//                 totalAmount: { $sum: '$totalAmount' },
//                 totalServiceCharge: { $sum: '$serviceCharge' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     return {
//         salesByPaymentMethod: salesByPayment
//     };
// };


// // Combined cash analytics - PosService functionality removed
// export const getCombinedCashAnalytics = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const cashFromSales = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate },
//                 paymentMethod: 'Cash'
//             }
//         },
//         {
//             $group: {
//                 _id: null,
//                 totalAmount: { $sum: '$totalAmount' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     const salesCash = cashFromSales[0] || { totalAmount: 0, transactionCount: 0 };

//     const data = {
//         totalCashFromSales: salesCash.totalAmount,
//         totalCombinedCash: salesCash.totalAmount,
//         salesTransactions: salesCash.transactionCount,
//         totalTransactions: salesCash.transactionCount
//     };

//     return {
//         ...data,
//         formattedTotalCashFromSales: formatCurrency(data.totalCashFromSales),
//         formattedTotalCombinedCash: formatCurrency(data.totalCombinedCash)
//     };
// };

// // Combined POS analytics - PosService functionality removed
// export const getCombinedPosAnalytics = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const posMethodSales = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate },
//                 paymentMethod: { $in: ['Cash, Pos-Opay', 'Pos-Paralex', 'Transfer-Opay', 'Transfer-Parallex'] }
//             }
//         },
//         {
//             $group: {
//                 _id: '$paymentMethod',
//                 totalAmount: { $sum: '$totalAmount' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     const methods = ['Pos-Opay', 'Pos-Paralex', 'Transfer-Opay', 'Transfer-Parallex'];
//     const combinedResults = methods.map(method => {
//         const salesData = posMethodSales.find(item => item._id === method) || { totalAmount: 0, transactionCount: 0 };
        
//         return {
//             method,
//             totalFromSales: salesData.totalAmount,
//             combinedTotal: salesData.totalAmount,
//             salesTransactions: salesData.transactionCount,
//             totalTransactions: salesData.transactionCount,
            
//             formattedCombinedTotal: formatCurrency(salesData.totalAmount),
//             formattedTotalFromSales: formatCurrency(salesData.totalAmount)
//         };
//     });

//     return combinedResults;
// };

 
// export const buildDailyReport = async (isoDate) => {
//     // Create proper date range for the entire day
//     const startOfDay = new Date(isoDate);
//     startOfDay.setHours(0, 0, 0, 0);
    
//     const endOfDay = new Date(isoDate);
//     endOfDay.setHours(23, 59, 59, 999);
    
//     // reuse getDailyReports but restrict range to the single day
//     const reports = await getDailyReports(startOfDay, endOfDay);
//     return reports.length > 0 ? reports[0] : null;
// };


// export const updateDailyReportForDate = async (date) => {
//     const isoDate = new Date(date).toISOString().split('T')[0];
//     const reportObj = await buildDailyReport(isoDate);
//     if (!reportObj) return null;
//     const doc = await DailyReport.findOneAndUpdate(
//         { date: isoDate },
//         reportObj,
//         { upsert: true, new: true, setDefaultsOnInsert: true }
//     );
//     return doc;
// };

// export const getSavedDailyReports = async (startDate, endDate) => {
//     return DailyReport.find({
//         date: { $gte: startDate, $lte: endDate }
//     }).sort({ date: -1 });
// };




// const formatDisplayDate = (dateString) => {
//     const date = new Date(dateString);
//     const today = new Date();
//     const yesterday = new Date(today);
//     yesterday.setDate(yesterday.getDate() - 1);

//     if (date.toDateString() === today.toDateString()) {
//         return 'Today';
//     } else if (date.toDateString() === yesterday.toDateString()) {
//         return 'Yesterday';
//     }
//     return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
// };

// export const getDailyReports = async (startDate, endDate) => {
    
//     const start = new Date(startDate);
//     const end = new Date(endDate);

//     const match = {
//         createdAt: { $gte: start, $lte: end },
//         status: 'completed'
//     };

//     // summary per day (transactions, revenue, profit)
//     const summaryAgg = await Sale.aggregate([
//         { $match: match },
//         {
//             $addFields: {
//                 dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
//             }
//         },
//         {
//             $group: {
//                 _id: '$dateStr',
//                 totalSales: { $sum: '$totalAmount' },
//                 totalProfit: { $sum: '$totalProfit' },
//                 totalTransactions: { $sum: 1 }
//             }
//         },
//         { $sort: { _id: -1 } }
//     ]);

//     const itemsAgg = await Sale.aggregate([
//         { $match: match },
//         { $unwind: '$items' },
//         {
//             $addFields: {
//                 dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
//             }
//         },
//         {
//             $group: {
//                 _id: '$dateStr',
//                 totalItems: { $sum: '$items.quantitySold' }
//             }
//         }
//     ]);

//     const paymentAgg = await Sale.aggregate([
//         { $match: match },
//         {
//             $addFields: {
//                 dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
//             }
//         },
//         {
//             $group: {
//                 _id: { date: '$dateStr', paymentMethod: '$paymentMethod' },
//                 amount: { $sum: '$totalAmount' }
//             }
//         }
//     ]);

//     const topItemsAgg = await Sale.aggregate([
//         { $match: match },
//         { $unwind: '$items' },
//         {
//             $addFields: {
//                 dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
//             }
//         },
//         {
//             $group: {
//                 _id: { date: '$dateStr', name: '$items.itemName' },
//                 quantity: { $sum: '$items.quantitySold' },
//                 revenue: { $sum: '$items.totalAmount' },
//                 profit: { $sum: '$items.itemProfit' }
//             }
//         },
//         { $sort: { '_id.date': -1, quantity: -1 } },
//         {
//             $group: {
//                 _id: '$_id.date',
//                 items: {
//                     $push: {
//                         name: '$_id.name',
//                         quantity: '$quantity',
//                         revenue: '$revenue',
//                         profit: '$profit'
//                     }
//                 }
//             }
//         },
//         { $project: { items: { $slice: ['$items', 3] } } }
//     ]);

//     const cashierAgg = await Sale.aggregate([
//         { $match: match },
//         {
//             $addFields: {
//                 dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
//             }
//         },
//         {
//             $group: {
//                 _id: { date: '$dateStr', cashier: '$soldBy' },
//                 sales: { $sum: '$totalAmount' },
//                 transactions: { $sum: 1 }
//             }
//         },
//         {
//             $lookup: {
//                 from: 'users',
//                 localField: '_id.cashier',
//                 foreignField: '_id',
//                 as: 'user'
//             }
//         },
//         { $unwind: '$user' },
//         {
//             $group: {
//                 _id: '$_id.date',
//                 cashiers: {
//                     $push: {
//                         name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
//                         sales: '$sales',
//                         transactions: '$transactions'
//                     }
//                 }
//             }
//         }
//     ]);

//     // merge all pieces into a map keyed by date
//     const reportMap = new Map();

//     summaryAgg.forEach(s => {
//         reportMap.set(s._id, {
//             date: s._id,
//             displayDate: formatDisplayDate(s._id),
//             totalSales: s.totalSales,
//             totalProfit: s.totalProfit,
//             totalTransactions: s.totalTransactions,
//             totalItems: 0,
//             profitMargin: 0,
//             paymentBreakdown: { cash: 0, pos: 0, transfer: 0 },
//             topItems: [],
//             cashiers: []
//         });
//     });

//     itemsAgg.forEach(i => {
//         const r = reportMap.get(i._id);
//         if (r) r.totalItems = i.totalItems;
//     });

//     paymentAgg.forEach(p => {
//         const r = reportMap.get(p._id.date);
//         if (r) {
//             const key = p._id.paymentMethod.toLowerCase();
//             // normalize to expected keys
//             if (key.includes('cash')) r.paymentBreakdown.cash = p.amount;
//             else if (key.includes('pos')) r.paymentBreakdown.pos = p.amount;
//             else if (key.includes('transfer')) r.paymentBreakdown.transfer = p.amount;
//             else r.paymentBreakdown[key] = p.amount;
//         }
//     });

//     topItemsAgg.forEach(t => {
//         const r = reportMap.get(t._id);
//         if (r) r.topItems = t.items;
//     });

//     cashierAgg.forEach(c => {
//         const r = reportMap.get(c._id);
//         if (r) r.cashiers = c.cashiers;
//     });

//     const reports = Array.from(reportMap.values()).map(r => {
//         r.profitMargin = r.totalSales > 0 ? (r.totalProfit / r.totalSales) * 100 : 0;
//         return r;
//     });

//     // sort descending by date
//     reports.sort((a, b) => new Date(b.date) - new Date(a.date));

//     return reports;
// };

import Sale from '../models/Sale.js';
import DailyReport from '../models/DailyReport.js';

const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) return '₦0.00';
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};

// FIX: all internal date range helpers now use $lte with 23:59:59.999 end boundaries
// so that sales recorded at any time during the end date are included.
const getDateRange = (period) => {
    const now = new Date();
    let startDate, endDate;

    switch (period) {
        case 'daily':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
            endDate   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            break;
        case 'weekly':
            const weekStart = now.getDate() - now.getDay();
            startDate = new Date(now.getFullYear(), now.getMonth(), weekStart, 0, 0, 0, 0);
            endDate   = new Date(now.getFullYear(), now.getMonth(), weekStart + 6, 23, 59, 59, 999);
            break;
        case 'monthly':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
            endDate   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            break;
        case 'yearly':
            startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
            endDate   = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
            break;
        default:
            throw new Error('Invalid period. Use: daily, weekly, monthly, or yearly');
    }

    return { startDate, endDate };
};

export const getTotalSales = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const result = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }  // FIX: $lte not $lt
            }
        },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: '$totalAmount' },
                totalTransactions: { $sum: 1 },
                totalItemsSold: { $sum: '$quantity' }
            }
        }
    ]);

    const data = result[0] || { totalRevenue: 0, totalTransactions: 0, totalItemsSold: 0 };

    return {
        ...data,
        formattedRevenue: formatCurrency(data.totalRevenue),
        formattedAverageTransaction: formatCurrency(
            data.totalTransactions > 0 ? data.totalRevenue / data.totalTransactions : 0
        )
    };
};

export const getTopProducts = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const result = await Sale.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
            $group: {
                _id: '$item',
                totalQuantitySold: { $sum: '$quantity' },
                totalRevenue: { $sum: '$totalAmount' },
                transactionCount: { $sum: 1 }
            }
        },
        {
            $lookup: {
                from: 'inventories',
                localField: '_id',
                foreignField: '_id',
                as: 'productInfo'
            }
        },
        { $unwind: '$productInfo' },
        {
            $project: {
                productName: '$productInfo.name',
                totalQuantitySold: 1,
                totalRevenue: 1,
                transactionCount: 1,
                averagePrice: { $divide: ['$totalRevenue', '$totalQuantitySold'] }
            }
        },
        { $sort: { totalQuantitySold: -1 } },
        { $limit: 10 }
    ]);

    return result.map(product => ({
        ...product,
        formattedRevenue: formatCurrency(product.totalRevenue),
        formattedAveragePrice: formatCurrency(product.averagePrice)
    }));
};

export const getCashierSales = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const result = await Sale.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
            $group: {
                _id: '$soldBy',
                totalRevenue: { $sum: '$totalAmount' },
                totalTransactions: { $sum: 1 },
                totalItemsSold: { $sum: '$quantity' }
            }
        },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'cashierInfo'
            }
        },
        { $unwind: '$cashierInfo' },
        {
            $project: {
                cashierName: { $concat: ['$cashierInfo.firstName', ' ', '$cashierInfo.lastName'] },
                cashierUsername: '$cashierInfo.username',
                cashierEmail: '$cashierInfo.email',
                totalRevenue: 1,
                totalTransactions: 1,
                totalItemsSold: 1,
                averageTransactionValue: { $divide: ['$totalRevenue', '$totalTransactions'] }
            }
        },
        { $sort: { totalRevenue: -1 } }
    ]);

    return result.map(cashier => ({
        ...cashier,
        formattedRevenue: formatCurrency(cashier.totalRevenue),
        formattedAverageTransactionValue: formatCurrency(cashier.averageTransactionValue)
    }));
};

export const getAnalytics = async (period) => {
    const [totalSales, topProducts, cashierSales] = await Promise.all([
        getTotalSales(period),
        getTopProducts(period),
        getCashierSales(period)
    ]);

    const { startDate, endDate } = getDateRange(period);

    return {
        period,
        dateRange: {
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0]
        },
        totalSales,
        topProducts,
        cashierSales
    };
};

export const getSalesTrends = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    let groupBy;

    switch (period) {
        case 'daily':   groupBy = { $hour: '$createdAt' };       break;
        case 'weekly':  groupBy = { $dayOfWeek: '$createdAt' };  break;
        case 'monthly': groupBy = { $dayOfMonth: '$createdAt' }; break;
        case 'yearly':  groupBy = { $month: '$createdAt' };      break;
    }

    const result = await Sale.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
            $group: {
                _id: groupBy,
                totalRevenue: { $sum: '$totalAmount' },
                totalTransactions: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    return result;
};

export const getPaymentMethodAnalysis = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const salesByPayment = await Sale.aggregate([
        { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
        {
            $group: {
                _id: '$paymentMethod',
                totalAmount: { $sum: '$totalAmount' },
                totalServiceCharge: { $sum: '$serviceCharge' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    return { salesByPaymentMethod: salesByPayment };
};

export const getCombinedCashAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const cashFromSales = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
                paymentMethod: 'Cash'
            }
        },
        {
            $group: {
                _id: null,
                totalAmount: { $sum: '$totalAmount' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    const salesCash = cashFromSales[0] || { totalAmount: 0, transactionCount: 0 };

    const data = {
        totalCashFromSales: salesCash.totalAmount,
        totalCombinedCash: salesCash.totalAmount,
        salesTransactions: salesCash.transactionCount,
        totalTransactions: salesCash.transactionCount
    };

    return {
        ...data,
        formattedTotalCashFromSales: formatCurrency(data.totalCashFromSales),
        formattedTotalCombinedCash: formatCurrency(data.totalCombinedCash)
    };
};

export const getCombinedPosAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const posMethodSales = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
                paymentMethod: { $in: ['Pos-Opay', 'Pos-Paralex', 'Transfer-Opay', 'Transfer-Parallex'] }
            }
        },
        {
            $group: {
                _id: '$paymentMethod',
                totalAmount: { $sum: '$totalAmount' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    const methods = ['Pos-Opay', 'Pos-Paralex', 'Transfer-Opay', 'Transfer-Parallex'];
    return methods.map(method => {
        const salesData = posMethodSales.find(item => item._id === method) || { totalAmount: 0, transactionCount: 0 };
        return {
            method,
            totalFromSales: salesData.totalAmount,
            combinedTotal: salesData.totalAmount,
            salesTransactions: salesData.transactionCount,
            totalTransactions: salesData.transactionCount,
            formattedCombinedTotal: formatCurrency(salesData.totalAmount),
            formattedTotalFromSales: formatCurrency(salesData.totalAmount)
        };
    });
};

export const buildDailyReport = async (isoDate) => {
    const startOfDay = new Date(isoDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(isoDate);
    endOfDay.setUTCHours(23, 59, 59, 999);
    
    const reports = await getDailyReports(startOfDay, endOfDay);
    return reports.length > 0 ? reports[0] : null;
};

export const updateDailyReportForDate = async (date) => {
    const isoDate = new Date(date).toISOString().split('T')[0];
    const reportObj = await buildDailyReport(isoDate);
    if (!reportObj) return null;
    return DailyReport.findOneAndUpdate(
        { date: isoDate },
        reportObj,
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
};

export const getSavedDailyReports = async (startDate, endDate) => {
    return DailyReport.find({
        date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });
};

const formatDisplayDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// FIX: accepts Date objects (with correct boundaries set by callers) or strings
export const getDailyReports = async (startDate, endDate) => {
    // If strings are passed, apply proper boundaries
    const start = startDate instanceof Date ? startDate : (() => {
        const d = new Date(startDate); d.setUTCHours(0, 0, 0, 0); return d;
    })();
    const end = endDate instanceof Date ? endDate : (() => {
        const d = new Date(endDate); d.setUTCHours(23, 59, 59, 999); return d;
    })();

    const match = {
        createdAt: { $gte: start, $lte: end },  // FIX: was $lte: end but end was midnight
        status: 'completed'
    };

    const summaryAgg = await Sale.aggregate([
        { $match: match },
        {
            $addFields: {
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            }
        },
        {
            $group: {
                _id: '$dateStr',
                totalSales: { $sum: '$totalAmount' },
                totalProfit: { $sum: '$totalProfit' },
                totalTransactions: { $sum: 1 }
            }
        },
        { $sort: { _id: -1 } }
    ]);

    const itemsAgg = await Sale.aggregate([
        { $match: match },
        { $unwind: '$items' },
        {
            $addFields: {
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            }
        },
        {
            $group: {
                _id: '$dateStr',
                totalItems: { $sum: '$items.quantitySold' }
            }
        }
    ]);

    const paymentAgg = await Sale.aggregate([
        { $match: match },
        {
            $addFields: {
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            }
        },
        {
            $group: {
                _id: { date: '$dateStr', paymentMethod: '$paymentMethod' },
                amount: { $sum: '$totalAmount' }
            }
        }
    ]);

    const topItemsAgg = await Sale.aggregate([
        { $match: match },
        { $unwind: '$items' },
        {
            $addFields: {
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            }
        },
        {
            $group: {
                _id: { date: '$dateStr', name: '$items.itemName' },
                quantity: { $sum: '$items.quantitySold' },
                revenue: { $sum: '$items.totalAmount' },
                profit: { $sum: '$items.itemProfit' }
            }
        },
        { $sort: { '_id.date': -1, quantity: -1 } },
        {
            $group: {
                _id: '$_id.date',
                items: {
                    $push: {
                        name: '$_id.name',
                        quantity: '$quantity',
                        revenue: '$revenue',
                        profit: '$profit'
                    }
                }
            }
        },
        { $project: { items: { $slice: ['$items', 3] } } }
    ]);

    const cashierAgg = await Sale.aggregate([
        { $match: match },
        {
            $addFields: {
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            }
        },
        {
            $group: {
                _id: { date: '$dateStr', cashier: '$soldBy' },
                sales: { $sum: '$totalAmount' },
                transactions: { $sum: 1 }
            }
        },
        {
            $lookup: {
                from: 'users',
                localField: '_id.cashier',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: '$user' },
        {
            $group: {
                _id: '$_id.date',
                cashiers: {
                    $push: {
                        name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
                        sales: '$sales',
                        transactions: '$transactions'
                    }
                }
            }
        }
    ]);

    const reportMap = new Map();

    summaryAgg.forEach(s => {
        reportMap.set(s._id, {
            date: s._id,
            displayDate: formatDisplayDate(s._id),
            totalSales: s.totalSales,
            totalProfit: s.totalProfit,
            totalTransactions: s.totalTransactions,
            totalItems: 0,
            profitMargin: 0,
            paymentBreakdown: { cash: 0, pos: 0, transfer: 0 },
            topItems: [],
            cashiers: []
        });
    });

    itemsAgg.forEach(i => {
        const r = reportMap.get(i._id);
        if (r) r.totalItems = i.totalItems;
    });

    paymentAgg.forEach(p => {
        const r = reportMap.get(p._id.date);
        if (r) {
            const key = p._id.paymentMethod.toLowerCase();
            if (key.includes('cash')) r.paymentBreakdown.cash = p.amount;
            else if (key.includes('pos')) r.paymentBreakdown.pos = p.amount;
            else if (key.includes('transfer')) r.paymentBreakdown.transfer = p.amount;
            else r.paymentBreakdown[key] = p.amount;
        }
    });

    topItemsAgg.forEach(t => {
        const r = reportMap.get(t._id);
        if (r) r.topItems = t.items;
    });

    cashierAgg.forEach(c => {
        const r = reportMap.get(c._id);
        if (r) r.cashiers = c.cashiers;
    });

    const reports = Array.from(reportMap.values()).map(r => {
        r.profitMargin = r.totalSales > 0 ? (r.totalProfit / r.totalSales) * 100 : 0;
        return r;
    });

    reports.sort((a, b) => new Date(b.date) - new Date(a.date));
    return reports;
};