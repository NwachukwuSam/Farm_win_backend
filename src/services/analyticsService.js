import Sale from '../models/Sale.js';
import PosService from '../models/PosService.js';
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

const getDateRange = (period) => {
    const now = new Date();
    let startDate, endDate;

    switch (period) {
        case 'daily':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            break;
        case 'weekly':
            const weekStart = now.getDate() - now.getDay();
            startDate = new Date(now.getFullYear(), now.getMonth(), weekStart);
            endDate = new Date(now.getFullYear(), now.getMonth(), weekStart + 7);
            break;
        case 'monthly':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            break;
        case 'yearly':
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear() + 1, 0, 1);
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
                createdAt: { $gte: startDate, $lt: endDate }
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

    const data = result[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        totalItemsSold: 0
    };

  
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
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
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
        {
            $unwind: '$productInfo'
        },
        {
            $project: {
                productName: '$productInfo.name',
                totalQuantitySold: 1,
                totalRevenue: 1,
                transactionCount: 1,
                averagePrice: { $divide: ['$totalRevenue', '$totalQuantitySold'] }
            }
        },
        {
            $sort: { totalQuantitySold: -1 }
        },
        {
            $limit: 10
        }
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
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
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
        {
            $unwind: '$cashierInfo'
        },
        {
            $project: {
                cashierName: {
                    $concat: ['$cashierInfo.firstName', ' ', '$cashierInfo.lastName']
                },
                cashierUsername: '$cashierInfo.username',
                cashierEmail: '$cashierInfo.email',
                totalRevenue: 1,
                totalTransactions: 1,
                totalItemsSold: 1,
                averageTransactionValue: {
                    $divide: ['$totalRevenue', '$totalTransactions']
                }
            }
        },
        {
            $sort: { totalRevenue: -1 }
        }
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
            endDate: new Date(endDate.getTime() - 1).toISOString().split('T')[0]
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
        case 'daily':
            groupBy = { $hour: '$createdAt' };
            break;
        case 'weekly':
            groupBy = { $dayOfWeek: '$createdAt' };
            break;
        case 'monthly':
            groupBy = { $dayOfMonth: '$createdAt' };
            break;
        case 'yearly':
            groupBy = { $month: '$createdAt' };
            break;
    }

    const result = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: groupBy,
                totalRevenue: { $sum: '$totalAmount' },
                totalTransactions: { $sum: 1 }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);

    return result;
};

export const getPosTotals = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const result = await PosService.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: null,
                totalTransactionAmount: { $sum: '$transactionAmount' },
                totalServiceCharge: { $sum: '$serviceCharge' },
                totalTransactions: { $sum: 1 }
            }
        }
    ]);

    return result[0] || {
        totalTransactionAmount: 0,
        totalServiceCharge: 0,
        totalTransactions: 0
    };
};

export const getPaymentMethodAnalysis = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    

    const salesByPayment = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: '$paymentMethod',
                totalAmount: { $sum: '$totalAmount' },
                totalServiceCharge: { $sum: '$serviceCharge' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    const posServicesByPayment = await PosService.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: '$transactionMethod',
                totalAmount: { $sum: '$transactionAmount' },
                totalServiceCharge: { $sum: '$serviceCharge' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);


    const serviceChargesByPayment = await PosService.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: '$serviceChargePaymentMethod',
                totalServiceCharge: { $sum: '$serviceCharge' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    return {
        salesByPaymentMethod: salesByPayment,
        posServicesByPaymentMethod: posServicesByPayment,
        serviceChargesByPaymentMethod: serviceChargesByPayment
    };
};


export const getCombinedCashAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    const cashFromSales = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate },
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

    const cashFromPosServices = await PosService.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate },
                serviceChargePaymentMethod: 'Cash'
            }
        },
        {
            $group: {
                _id: null,
                totalServiceCharge: { $sum: '$serviceCharge' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    const salesCash = cashFromSales[0] || { totalAmount: 0, transactionCount: 0 };
    const servicesCash = cashFromPosServices[0] || { totalServiceCharge: 0, transactionCount: 0 };

    const data = {
        totalCashFromSales: salesCash.totalAmount,
        totalCashFromServices: servicesCash.totalServiceCharge,
        totalCombinedCash: salesCash.totalAmount + servicesCash.totalServiceCharge,
        salesTransactions: salesCash.transactionCount,
        serviceTransactions: servicesCash.transactionCount,
        totalTransactions: salesCash.transactionCount + servicesCash.transactionCount
    };

    return {
        ...data,
        formattedTotalCashFromSales: formatCurrency(data.totalCashFromSales),
        formattedTotalCashFromServices: formatCurrency(data.totalCashFromServices),
        formattedTotalCombinedCash: formatCurrency(data.totalCombinedCash)
    };
};

export const getCombinedPosAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
   
    const posMethodSales = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate },
                paymentMethod: { $in: ['Cash, Pos-Opay', 'Pos-Paralex', 'Transfer-Opay', 'Transfer-Parallex'] }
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

    const posMethodServices = await PosService.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: '$transactionMethod',
                totalAmount: { $sum: '$transactionAmount' },
                totalServiceCharge: { $sum: '$serviceCharge' },
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    const methods = ['Pos-Opay', 'Pos-Paralex', 'Transfer-Opay', 'Transfer-Parallex'];
    const combinedResults = methods.map(method => {
        const salesData = posMethodSales.find(item => item._id === method) || { totalAmount: 0, transactionCount: 0 };
        const serviceData = posMethodServices.find(item => item._id === method) || { totalAmount: 0, totalServiceCharge: 0, transactionCount: 0 };
        
        const combinedTotal = salesData.totalAmount + serviceData.totalAmount;
        
        return {
            method,
            totalFromSales: salesData.totalAmount,
            totalFromServices: serviceData.totalAmount,
            totalServiceCharges: serviceData.totalServiceCharge,
            combinedTotal,
            salesTransactions: salesData.transactionCount,
            serviceTransactions: serviceData.transactionCount,
            totalTransactions: salesData.transactionCount + serviceData.transactionCount,
            
            formattedCombinedTotal: formatCurrency(combinedTotal),
            formattedTotalFromSales: formatCurrency(salesData.totalAmount),
            formattedTotalFromServices: formatCurrency(serviceData.totalAmount)
        };
    });

    return combinedResults;
};

// ---------- daily report persistence helpers ----------

/**
 * Build a report object for the given ISO date string (yyyy-mm-dd).
 * the structure matches what the React frontend expects.
 */
export const buildDailyReport = async (isoDate) => {
    // reuse getDailyReports but restrict range to the single day
    const reports = await getDailyReports(isoDate, isoDate);
    return reports.length > 0 ? reports[0] : null;
};

/**
 * Upsert the report for a given date into the collection.
 * Returns the saved document.
 */
export const updateDailyReportForDate = async (date) => {
    const isoDate = new Date(date).toISOString().split('T')[0];
    const reportObj = await buildDailyReport(isoDate);
    if (!reportObj) return null;
    const doc = await DailyReport.findOneAndUpdate(
        { date: isoDate },
        reportObj,
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return doc;
};

/**
 * Retrieve persisted daily reports within the given inclusive range.
 */
export const getSavedDailyReports = async (startDate, endDate) => {
    return DailyReport.find({
        date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });
};


// -------------------------------------------------------------
// Daily reports used by front-end daily sales report page
// -------------------------------------------------------------

const formatDisplayDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const getDailyReports = async (startDate, endDate) => {
    // This method remains for on-the-fly generation but will also be used
    // internally when we fallback to dynamic aggregation. It always returns
    // the same structure that we store in the database.

    const start = new Date(startDate);
    const end = new Date(endDate);

    const match = {
        createdAt: { $gte: start, $lte: end },
        status: 'completed'
    };

    // summary per day (transactions, revenue, profit)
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

    // total items sold per day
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

    // payment breakdown per day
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

    // top selling items per day (limited to 3)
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

    // cashier performance per day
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

    // merge all pieces into a map keyed by date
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
            // normalize to expected keys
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

    // sort descending by date
    reports.sort((a, b) => new Date(b.date) - new Date(a.date));

    return reports;
};