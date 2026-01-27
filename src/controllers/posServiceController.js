// import * as posServiceService from '../services/posServiceService.js';

// export const recordPosService = async (req, res) => {
//     try {
//         const { transactionType, transactionAmount, serviceCharge, serviceChargePaymentMethod, transactionMethod } = req.body;

//         if (!transactionType || !transactionAmount || !serviceCharge || !serviceChargePaymentMethod || !transactionMethod) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Please provide all required fields'
//             });
//         }

//         const posService = await posServiceService.recordPosService(req.body, req.user.id);

//         res.status(201).json({
//             success: true,
//             message: 'POS service transaction recorded successfully',
//             posService
//         });

//     } catch (error) {
//         console.error('Record POS service error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Server error'
//         });
//     }
// };

// export const getPosServices = async (req, res) => {
//     try {
//         const posServices = await posServiceService.getAllPosServices();
        
//         res.json({
//             success: true,
//             posServices
//         });
//     } catch (error) {
//         console.error('Get POS services error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Server error'
//         });
//     }
// };

// // ... existing imports and code ...

// /**
//  * Get POS service totals
//  */
// export const getPosServiceTotals = async (req, res) => {
//     try {
//         const { period, startDate, endDate } = req.query;
        
//         let totals;
        
//         if (period) {
//             // Get totals by period
//             totals = await posServiceService.getPosServiceTotalsByPeriod(period);
//         } else if (startDate || endDate) {
//             // Get totals by date range
//             totals = await posServiceService.getPosServiceTotals({
//                 startDate,
//                 endDate
//             });
//         } else {
//             // Get all-time totals
//             totals = await posServiceService.getPosServiceTotals();
//         }

//         res.json({
//             success: true,
//             message: 'POS service totals retrieved successfully',
//             ...totals
//         });

//     } catch (error) {
//         console.error('Get POS service totals controller error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Server error while retrieving POS service totals'
//         });
//     }
// };

// /**
//  * Get detailed POS breakdown
//  */
// export const getDetailedPosBreakdown = async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;
        
//         const breakdown = await posServiceService.getDetailedPosBreakdown({
//             startDate,
//             endDate
//         });

//         res.json({
//             success: true,
//             message: 'Detailed POS breakdown retrieved successfully',
//             ...breakdown
//         });

//     } catch (error) {
//         console.error('Get detailed POS breakdown controller error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Server error while retrieving detailed POS breakdown'
//         });
//     }
// };

// /**
//  * Get POS analytics for dashboard
//  */
// export const getPosAnalytics = async (req, res) => {
//     try {
//         const { period = 'daily' } = req.params;
        
//         // Get totals by period
//         const totals = await posServiceService.getPosServiceTotalsByPeriod(period);
        
//         // Get detailed breakdown for the period
//         const now = new Date();
//         let startDate = new Date();
        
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
//         }
        
//         const breakdown = await posServiceService.getDetailedPosBreakdown({
//             startDate,
//             endDate: now
//         });

//         res.json({
//             success: true,
//             message: `POS analytics for ${period} period retrieved successfully`,
//             period,
//             startDate,
//             endDate: now,
//             totals,
//             breakdown
//         });

//     } catch (error) {
//         console.error('Get POS analytics error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Server error while retrieving POS analytics'
//         });
//     }
// };

import * as posServiceService from '../services/posServiceService.js';

export const recordPosService = async (req, res) => {
    try {
        const { transactionType, transactionAmount, serviceCharge, serviceChargePaymentMethod, transactionMethod } = req.body;

        if (!transactionType || !transactionAmount || !serviceCharge || !serviceChargePaymentMethod || !transactionMethod) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const posService = await posServiceService.recordPosService(req.body, req.user.id);

        res.status(201).json({
            success: true,
            message: 'POS service transaction recorded successfully',
            posService
        });

    } catch (error) {
        console.error('Record POS service error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

export const getPosServices = async (req, res) => {
    try {
        const posServices = await posServiceService.getAllPosServices();
        
        res.json({
            success: true,
            posServices
        });
    } catch (error) {
        console.error('Get POS services error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

/**
 * Get POS service totals
 */
export const getPosServiceTotals = async (req, res) => {
    try {
        const { period, startDate, endDate } = req.query;
        
        let totals;
        
        if (period) {
            // Get totals by period
            totals = await posServiceService.getPosServiceTotalsByPeriod(period);
        } else if (startDate || endDate) {
            // Get totals by date range
            totals = await posServiceService.getPosServiceTotals({
                startDate,
                endDate
            });
        } else {
            // Get all-time totals
            totals = await posServiceService.getPosServiceTotals();
        }

        res.json({
            success: true,
            message: 'POS service totals retrieved successfully',
            ...totals
        });

    } catch (error) {
        console.error('Get POS service totals controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving POS service totals'
        });
    }
};

/**
 * Get detailed POS breakdown
 */
export const getDetailedPosBreakdown = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        const breakdown = await posServiceService.getDetailedPosBreakdown({
            startDate,
            endDate
        });

        res.json({
            success: true,
            message: 'Detailed POS breakdown retrieved successfully',
            ...breakdown
        });

    } catch (error) {
        console.error('Get detailed POS breakdown controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving detailed POS breakdown'
        });
    }
};

/**
 * Get POS analytics for dashboard
 */
export const getPosAnalytics = async (req, res) => {
    try {
        const { period = 'daily' } = req.params;
        
        // Get totals by period
        const totals = await posServiceService.getPosServiceTotalsByPeriod(period);
        
        // Get detailed breakdown for the period
        const now = new Date();
        let startDate = new Date();
        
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
        }
        
        const breakdown = await posServiceService.getDetailedPosBreakdown({
            startDate,
            endDate: now
        });

        res.json({
            success: true,
            message: `POS analytics for ${period} period retrieved successfully`,
            period,
            startDate,
            endDate: now,
            totals,
            breakdown
        });

    } catch (error) {
        console.error('Get POS analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving POS analytics'
        });
    }
};