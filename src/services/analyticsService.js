// import Sale from '../models/Sale.js';
// import User from '../models/User.js';
// import Inventory from '../models/Inventory.js';
// import PosService from '../models/PosService.js';

// // Helper function to get date ranges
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

// // Get total sales for a period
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

//     return result[0] || {
//         totalRevenue: 0,
//         totalTransactions: 0,
//         totalItemsSold: 0
//     };
// };

// // Get top 10 most sold products for a period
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

//     return result;
// };

// // Get cashier sales performance for a period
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

//     return result;
// };

// // Get comprehensive analytics for a period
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

// // Get sales trends (for charts/graphs)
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
// //Get POS service totals for a period
// export const getPosTotals = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     const result = await PosService.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: null,
//                 totalTransactionAmount: { $sum: '$transactionAmount' },
//                 totalServiceCharge: { $sum: '$serviceCharge' },
//                 totalTransactions: { $sum: 1 }
//             }
//         }
//     ]);

//     return result[0] || {
//         totalTransactionAmount: 0,
//         totalServiceCharge: 0,
//         totalTransactions: 0
//     };
// };

// // Get payment method analysis for a period
// export const getPaymentMethodAnalysis = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     // Sales by payment method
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
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     // POS services by payment method
//     const posServicesByPayment = await PosService.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: '$transactionMethod',
//                 totalAmount: { $sum: '$transactionAmount' },
//                 totalServiceCharge: { $sum: '$serviceCharge' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     // POS service charges by payment method
//     const serviceChargesByPayment = await PosService.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: '$serviceChargePaymentMethod',
//                 totalServiceCharge: { $sum: '$serviceCharge' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     return {
//         salesByPaymentMethod: salesByPayment,
//         posServicesByPaymentMethod: posServicesByPayment,
//         serviceChargesByPaymentMethod: serviceChargesByPayment
//     };
// };

// // Get combined cash analytics
// export const getCombinedCashAnalytics = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     // Cash from sales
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

//     // Cash from POS service charges
//     const cashFromPosServices = await PosService.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate },
//                 serviceChargePaymentMethod: 'Cash'
//             }
//         },
//         {
//             $group: {
//                 _id: null,
//                 totalServiceCharge: { $sum: '$serviceCharge' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     const salesCash = cashFromSales[0] || { totalAmount: 0, transactionCount: 0 };
//     const servicesCash = cashFromPosServices[0] || { totalServiceCharge: 0, transactionCount: 0 };

//     return {
//         totalCashFromSales: salesCash.totalAmount,
//         totalCashFromServices: servicesCash.totalServiceCharge,
//         totalCombinedCash: salesCash.totalAmount + servicesCash.totalServiceCharge,
//         salesTransactions: salesCash.transactionCount,
//         serviceTransactions: servicesCash.transactionCount,
//         totalTransactions: salesCash.transactionCount + servicesCash.transactionCount
//     };
// };

// // Get combined POS analytics
// export const getCombinedPosAnalytics = async (period) => {
//     const { startDate, endDate } = getDateRange(period);
    
//     // POS sales by method
//     const posMethodSales = await Sale.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate },
//                 paymentMethod: { $in: ['Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'] }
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

//     // POS services by method
//     const posMethodServices = await PosService.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: startDate, $lt: endDate }
//             }
//         },
//         {
//             $group: {
//                 _id: '$transactionMethod',
//                 totalAmount: { $sum: '$transactionAmount' },
//                 totalServiceCharge: { $sum: '$serviceCharge' },
//                 transactionCount: { $sum: 1 }
//             }
//         }
//     ]);

//     // Combine results by method
//     const methods = ['Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'];
//     const combinedResults = methods.map(method => {
//         const salesData = posMethodSales.find(item => item._id === method) || { totalAmount: 0, transactionCount: 0 };
//         const serviceData = posMethodServices.find(item => item._id === method) || { totalAmount: 0, totalServiceCharge: 0, transactionCount: 0 };
        
//         return {
//             method,
//             totalFromSales: salesData.totalAmount,
//             totalFromServices: serviceData.totalAmount,
//             totalServiceCharges: serviceData.totalServiceCharge,
//             combinedTotal: salesData.totalAmount + serviceData.totalAmount,
//             salesTransactions: salesData.transactionCount,
//             serviceTransactions: serviceData.transactionCount,
//             totalTransactions: salesData.transactionCount + serviceData.transactionCount
//         };
//     });

//     return combinedResults;
// };

import Sale from '../models/Sale.js';
import User from '../models/User.js';
import Inventory from '../models/Inventory.js';
import PosService from '../models/PosService.js';

// Helper function to format currency to Naira
const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) return '₦0.00';
    
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};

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

    const data = result[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        totalItemsSold: 0
    };

    // Add formatted values
    return {
        ...data,
        formattedRevenue: formatCurrency(data.totalRevenue),
        formattedAverageTransaction: formatCurrency(
            data.totalTransactions > 0 ? data.totalRevenue / data.totalTransactions : 0
        )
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

    // Add formatted values to each product
    return result.map(product => ({
        ...product,
        formattedRevenue: formatCurrency(product.totalRevenue),
        formattedAveragePrice: formatCurrency(product.averagePrice)
    }));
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

    // Add formatted values to each cashier
    return result.map(cashier => ({
        ...cashier,
        formattedRevenue: formatCurrency(cashier.totalRevenue),
        formattedAverageTransactionValue: formatCurrency(cashier.averageTransactionValue)
    }));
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

// Get POS service totals for a period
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

// Get payment method analysis for a period
export const getPaymentMethodAnalysis = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    // Sales by payment method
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
                transactionCount: { $sum: 1 }
            }
        }
    ]);

    // POS services by payment method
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

    // POS service charges by payment method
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

// Get combined cash analytics
export const getCombinedCashAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    // Cash from sales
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

    // Cash from POS service charges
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

    // Add formatted values
    return {
        ...data,
        formattedTotalCashFromSales: formatCurrency(data.totalCashFromSales),
        formattedTotalCashFromServices: formatCurrency(data.totalCashFromServices),
        formattedTotalCombinedCash: formatCurrency(data.totalCombinedCash)
    };
};

// Get combined POS analytics
export const getCombinedPosAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    
    // POS sales by method
    const posMethodSales = await Sale.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate },
                paymentMethod: { $in: ['Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'] }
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

    // POS services by method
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

    // Combine results by method
    const methods = ['Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'];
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
            // Add formatted values
            formattedCombinedTotal: formatCurrency(combinedTotal),
            formattedTotalFromSales: formatCurrency(salesData.totalAmount),
            formattedTotalFromServices: formatCurrency(serviceData.totalAmount)
        };
    });

    return combinedResults;
};