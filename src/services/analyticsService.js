import Sale from '../models/Sale.js';
import User from '../models/User.js';
import Inventory from '../models/Inventory.js';

// Helper function to get date ranges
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

// Get total sales for a period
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

    return result[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        totalItemsSold: 0
    };
};

// Get top 10 most sold products for a period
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

    return result;
};

// Get cashier sales performance for a period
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

    return result;
};

// Get comprehensive analytics for a period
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

// Get sales trends (for charts/graphs)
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