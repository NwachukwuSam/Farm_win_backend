import Sale from '../models/Sale.js';
import DailyReport from '../models/DailyReport.js';
import {
    BUSINESS_TZ,
    isDateOnly,
    toBusinessDateStr,
    startOfBusinessDay,
    endOfBusinessDay
} from '../utils/dateRange.js';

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
    const reports = await getDailyReports(isoDate, isoDate);
    return reports.length > 0 ? reports[0] : null;
};

// Accepts a YYYY-MM-DD business date, or any instant that falls inside one
export const updateDailyReportForDate = async (date) => {
    const isoDate = isDateOnly(date) ? date : toBusinessDateStr(date);
    const reportObj = await buildDailyReport(isoDate);
    if (!reportObj) {
        // Every sale that day was cancelled or refunded: drop the stale report
        await DailyReport.deleteOne({ date: isoDate });
        return null;
    }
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

// Relative to the moment of the request, so it must be computed on read and
// never trusted from a saved report.
export const formatDisplayDate = (dateString) => {
    const DAY_MS = 24 * 60 * 60 * 1000;
    if (dateString === toBusinessDateStr()) return 'Today';
    if (dateString === toBusinessDateStr(Date.now() - DAY_MS)) return 'Yesterday';
    return new Date(`${dateString}T00:00:00Z`).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
    });
};

// Accepts Date objects (exact boundaries) or YYYY-MM-DD strings (whole business days)
export const getDailyReports = async (startDate, endDate) => {
    const start = startOfBusinessDay(startDate);
    const end = endOfBusinessDay(endDate);

    const match = {
        createdAt: { $gte: start, $lte: end },  // FIX: was $lte: end but end was midnight
        status: 'completed'
    };

    const summaryAgg = await Sale.aggregate([
        { $match: match },
        {
            $addFields: {
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: BUSINESS_TZ } }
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
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: BUSINESS_TZ } }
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
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: BUSINESS_TZ } }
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
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: BUSINESS_TZ } }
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
                dateStr: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: BUSINESS_TZ } }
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
            // Several methods share a bucket (e.g. two transfer banks), so add up
            if (key.includes('cash')) r.paymentBreakdown.cash += p.amount;
            else if (key.includes('pos')) r.paymentBreakdown.pos += p.amount;
            else if (key.includes('transfer')) r.paymentBreakdown.transfer += p.amount;
            else r.paymentBreakdown.other = (r.paymentBreakdown.other || 0) + p.amount;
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