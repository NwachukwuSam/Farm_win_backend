// import PosService from '../models/PosService.js';

// export const recordPosService = async (serviceData, userId) => {
//     const { transactionType, transactionAmount, serviceCharge, serviceChargePaymentMethod, transactionMethod } = serviceData;

//     const posService = new PosService({
//         transactionType,
//         transactionAmount,
//         serviceCharge,
//         serviceChargePaymentMethod,
//         transactionMethod,
//         processedBy: userId
//     });

//     await posService.save();
//     return posService;
// };

// export const getAllPosServices = async (filters = {}) => {
//     return await PosService.find(filters)
//         .populate('processedBy', 'firstName lastName email')
//         .sort({ createdAt: -1 });
// };

// // ... existing imports and code ...

// /**
//  * Get POS service totals by transaction type
//  * @param {Object} filters - Optional filters (e.g., date range)
//  * @returns {Object} Object with totals for each transaction type
//  */
// export const getPosServiceTotals = async (filters = {}) => {
//     try {
//         const matchStage = {};
        
//         // Add date filters if provided
//         if (filters.startDate || filters.endDate) {
//             matchStage.createdAt = {};
//             if (filters.startDate) {
//                 matchStage.createdAt.$gte = new Date(filters.startDate);
//             }
//             if (filters.endDate) {
//                 matchStage.createdAt.$lte = new Date(filters.endDate);
//             }
//         }

//         const aggregation = await PosService.aggregate([
//             { $match: matchStage },
//             {
//                 $group: {
//                     _id: '$transactionType',
//                     totalAmount: { $sum: '$transactionAmount' },
//                     totalServiceCharge: { $sum: '$serviceCharge' },
//                     transactionCount: { $sum: 1 },
//                     // Optional: Group by payment method within each transaction type
//                     byPaymentMethod: {
//                         $push: {
//                             method: '$transactionMethod',
//                             amount: '$transactionAmount',
//                             charge: '$serviceCharge'
//                         }
//                     }
//                 }
//             },
//             {
//                 $project: {
//                     transactionType: '$_id',
//                     totalAmount: 1,
//                     totalServiceCharge: 1,
//                     transactionCount: 1,
//                     // Calculate net amount (transaction amount - service charge)
//                     netAmount: { $subtract: ['$totalAmount', '$totalServiceCharge'] },
//                     byPaymentMethod: 1
//                 }
//             },
//             { $sort: { transactionType: 1 } }
//         ]);

//         // Format the response
//         const result = {
//             withdrawal: 0,
//             deposit: 0,
//             transfer: 0,
//             totals: {}
//         };

//         aggregation.forEach(item => {
//             const type = item.transactionType.toLowerCase();
//             result[type] = item.totalAmount;
//             result.totals[type] = {
//                 totalAmount: item.totalAmount,
//                 totalServiceCharge: item.totalServiceCharge,
//                 netAmount: item.netAmount,
//                 transactionCount: item.transactionCount,
//                 byPaymentMethod: item.byPaymentMethod
//             };
//         });

//         // Calculate grand totals
//         result.grandTotal = result.withdrawal + result.deposit + result.transfer;
//         result.totalServiceCharge = aggregation.reduce((sum, item) => 
//             sum + (item.totalServiceCharge || 0), 0
//         );
//         result.totalTransactions = aggregation.reduce((sum, item) => 
//             sum + (item.transactionCount || 0), 0
//         );

//         return result;

//     } catch (error) {
//         console.error('Get POS service totals error:', error);
//         throw error;
//     }
// };

// /**
//  * Get POS service totals by period (daily, weekly, monthly)
//  * @param {string} period - 'daily', 'weekly', or 'monthly'
//  * @returns {Object} Formatted totals
//  */
// export const getPosServiceTotalsByPeriod = async (period = 'daily') => {
//     try {
//         const now = new Date();
//         let startDate = new Date();
        
//         // Set start date based on period
//         switch (period.toLowerCase()) {
//             case 'daily':
//                 startDate.setHours(0, 0, 0, 0);
//                 break;
//             case 'weekly':
//                 startDate.setDate(now.getDate() - 7);
//                 break;
//             case 'monthly':
//                 startDate.setMonth(now.getMonth() - 1);
//                 break;
//             default:
//                 startDate.setHours(0, 0, 0, 0);
//         }

//         return await getPosServiceTotals({
//             startDate,
//             endDate: now
//         });

//     } catch (error) {
//         console.error('Get POS service totals by period error:', error);
//         throw error;
//     }
// };

// /**
//  * Get detailed breakdown with additional metrics
//  * @param {Object} filters - Optional filters
//  * @returns {Object} Detailed breakdown
//  */
// export const getDetailedPosBreakdown = async (filters = {}) => {
//     try {
//         const matchStage = {};
        
//         // Add date filters if provided
//         if (filters.startDate || filters.endDate) {
//             matchStage.createdAt = {};
//             if (filters.startDate) {
//                 matchStage.createdAt.$gte = new Date(filters.startDate);
//             }
//             if (filters.endDate) {
//                 matchStage.createdAt.$lte = new Date(filters.endDate);
//             }
//         }

//         const aggregation = await PosService.aggregate([
//             { $match: matchStage },
//             {
//                 $group: {
//                     _id: {
//                         transactionType: '$transactionType',
//                         transactionMethod: '$transactionMethod',
//                         serviceChargePaymentMethod: '$serviceChargePaymentMethod'
//                     },
//                     totalAmount: { $sum: '$transactionAmount' },
//                     totalServiceCharge: { $sum: '$serviceCharge' },
//                     transactionCount: { $sum: 1 },
//                     avgAmount: { $avg: '$transactionAmount' },
//                     minAmount: { $min: '$transactionAmount' },
//                     maxAmount: { $max: '$transactionAmount' }
//                 }
//             },
//             {
//                 $group: {
//                     _id: '$_id.transactionType',
//                     totalAmount: { $sum: '$totalAmount' },
//                     totalServiceCharge: { $sum: '$totalServiceCharge' },
//                     transactionCount: { $sum: '$transactionCount' },
//                     byMethod: {
//                         $push: {
//                             method: '$_id.transactionMethod',
//                             serviceChargeMethod: '$_id.serviceChargePaymentMethod',
//                             totalAmount: '$totalAmount',
//                             totalServiceCharge: '$totalServiceCharge',
//                             transactionCount: '$transactionCount',
//                             avgAmount: '$avgAmount',
//                             minAmount: '$minAmount',
//                             maxAmount: '$maxAmount'
//                         }
//                     }
//                 }
//             },
//             {
//                 $project: {
//                     transactionType: '$_id',
//                     totalAmount: 1,
//                     totalServiceCharge: 1,
//                     netAmount: { $subtract: ['$totalAmount', '$totalServiceCharge'] },
//                     transactionCount: 1,
//                     byMethod: 1
//                 }
//             },
//             { $sort: { transactionType: 1 } }
//         ]);

//         // Format the response
//         const result = {
//             summary: {
//                 withdrawal: 0,
//                 deposit: 0,
//                 transfer: 0,
//                 totalAmount: 0,
//                 totalServiceCharge: 0,
//                 totalTransactions: 0
//             },
//             details: {}
//         };

//         aggregation.forEach(item => {
//             const type = item.transactionType.toLowerCase();
            
//             result.summary[type] = item.totalAmount;
//             result.summary.totalAmount += item.totalAmount;
//             result.summary.totalServiceCharge += item.totalServiceCharge;
//             result.summary.totalTransactions += item.transactionCount;
            
//             result.details[type] = {
//                 totalAmount: item.totalAmount,
//                 totalServiceCharge: item.totalServiceCharge,
//                 netAmount: item.netAmount,
//                 transactionCount: item.transactionCount,
//                 avgTransactionAmount: item.totalAmount / item.transactionCount,
//                 byMethod: item.byMethod
//             };
//         });

//         return result;

//     } catch (error) {
//         console.error('Get detailed POS breakdown error:', error);
//         throw error;
//     }
// };



import PosService from '../models/PosService.js';

export const recordPosService = async (serviceData, userId) => {
    const { transactionType, transactionAmount, serviceCharge, serviceChargePaymentMethod, transactionMethod } = serviceData;

    const posService = new PosService({
        transactionType,
        transactionAmount,
        serviceCharge,
        serviceChargePaymentMethod,
        transactionMethod,
        processedBy: userId
    });

    await posService.save();
    return posService;
};

export const getAllPosServices = async (filters = {}) => {
    return await PosService.find(filters)
        .populate('processedBy', 'firstName lastName email')
        .sort({ createdAt: -1 });
};

/**
 * Get POS service totals
 * @param {Object} filters - Optional filters (e.g., date range)
 * @returns {Object} Object with totals for each transaction type
 */
export const getPosServiceTotals = async (filters = {}) => {
    try {
        const matchStage = {};
        
        // Add date filters if provided
        if (filters.startDate || filters.endDate) {
            matchStage.createdAt = {};
            if (filters.startDate) {
                matchStage.createdAt.$gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                matchStage.createdAt.$lte = new Date(filters.endDate);
            }
        }

        const aggregation = await PosService.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$transactionType',
                    totalAmount: { $sum: '$transactionAmount' },
                    totalServiceCharge: { $sum: '$serviceCharge' },
                    transactionCount: { $sum: 1 }
                }
            },
            {
                $project: {
                    transactionType: '$_id',
                    totalAmount: 1,
                    totalServiceCharge: 1,
                    transactionCount: 1,
                    netAmount: { $subtract: ['$totalAmount', '$totalServiceCharge'] }
                }
            },
            { $sort: { transactionType: 1 } }
        ]);

        // Initialize result object
        const result = {
            withdrawal: 0,
            deposit: 0,
            transfer: 0,
            totals: {}
        };

        // Populate results from aggregation
        aggregation.forEach(item => {
            const type = item.transactionType.toLowerCase();
            result[type] = item.totalAmount;
            result.totals[type] = {
                totalAmount: item.totalAmount,
                totalServiceCharge: item.totalServiceCharge,
                netAmount: item.netAmount,
                transactionCount: item.transactionCount
            };
        });

        // Calculate grand totals
        result.grandTotal = result.withdrawal + result.deposit + result.transfer;
        result.totalServiceCharge = aggregation.reduce((sum, item) => 
            sum + (item.totalServiceCharge || 0), 0
        );
        result.totalTransactions = aggregation.reduce((sum, item) => 
            sum + (item.transactionCount || 0), 0
        );

        return result;

    } catch (error) {
        console.error('Get POS service totals error:', error);
        throw error;
    }
};

/**
 * Get POS service totals by period
 * @param {string} period - 'daily', 'weekly', or 'monthly'
 * @returns {Object} Formatted totals
 */
export const getPosServiceTotalsByPeriod = async (period = 'daily') => {
    try {
        const now = new Date();
        let startDate = new Date();
        
        // Set start date based on period
        switch (period.toLowerCase()) {
            case 'daily':
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'weekly':
                startDate.setDate(now.getDate() - 7);
                break;
            case 'monthly':
                startDate.setMonth(now.getMonth() - 1);
                break;
            default:
                startDate.setHours(0, 0, 0, 0);
        }

        return await getPosServiceTotals({
            startDate,
            endDate: now
        });

    } catch (error) {
        console.error('Get POS service totals by period error:', error);
        throw error;
    }
};

/**
 * Get detailed breakdown
 * @param {Object} filters - Optional filters
 * @returns {Object} Detailed breakdown
 */
export const getDetailedPosBreakdown = async (filters = {}) => {
    try {
        const matchStage = {};
        
        // Add date filters if provided
        if (filters.startDate || filters.endDate) {
            matchStage.createdAt = {};
            if (filters.startDate) {
                matchStage.createdAt.$gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                matchStage.createdAt.$lte = new Date(filters.endDate);
            }
        }

        const aggregation = await PosService.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        transactionType: '$transactionType',
                        transactionMethod: '$transactionMethod',
                        serviceChargePaymentMethod: '$serviceChargePaymentMethod'
                    },
                    totalAmount: { $sum: '$transactionAmount' },
                    totalServiceCharge: { $sum: '$serviceCharge' },
                    transactionCount: { $sum: 1 },
                    avgAmount: { $avg: '$transactionAmount' },
                    minAmount: { $min: '$transactionAmount' },
                    maxAmount: { $max: '$transactionAmount' }
                }
            },
            {
                $group: {
                    _id: '$_id.transactionType',
                    totalAmount: { $sum: '$totalAmount' },
                    totalServiceCharge: { $sum: '$totalServiceCharge' },
                    transactionCount: { $sum: '$transactionCount' },
                    byMethod: {
                        $push: {
                            method: '$_id.transactionMethod',
                            serviceChargeMethod: '$_id.serviceChargePaymentMethod',
                            totalAmount: '$totalAmount',
                            totalServiceCharge: '$totalServiceCharge',
                            transactionCount: '$transactionCount',
                            avgAmount: '$avgAmount',
                            minAmount: '$minAmount',
                            maxAmount: '$maxAmount'
                        }
                    }
                }
            },
            {
                $project: {
                    transactionType: '$_id',
                    totalAmount: 1,
                    totalServiceCharge: 1,
                    netAmount: { $subtract: ['$totalAmount', '$totalServiceCharge'] },
                    transactionCount: 1,
                    byMethod: 1
                }
            },
            { $sort: { transactionType: 1 } }
        ]);

        // Format the response
        const result = {
            summary: {
                withdrawal: 0,
                deposit: 0,
                transfer: 0,
                totalAmount: 0,
                totalServiceCharge: 0,
                totalTransactions: 0
            },
            details: {}
        };

        aggregation.forEach(item => {
            const type = item.transactionType.toLowerCase();
            
            result.summary[type] = item.totalAmount;
            result.summary.totalAmount += item.totalAmount;
            result.summary.totalServiceCharge += item.totalServiceCharge;
            result.summary.totalTransactions += item.transactionCount;
            
            result.details[type] = {
                totalAmount: item.totalAmount,
                totalServiceCharge: item.totalServiceCharge,
                netAmount: item.netAmount,
                transactionCount: item.transactionCount,
                avgTransactionAmount: item.totalAmount / item.transactionCount,
                byMethod: item.byMethod
            };
        });

        return result;

    } catch (error) {
        console.error('Get detailed POS breakdown error:', error);
        throw error;
    }
};