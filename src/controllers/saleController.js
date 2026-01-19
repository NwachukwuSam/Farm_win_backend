// import * as saleService from '../services/saleService.js';

// export const recordSale = async (req, res) => {
//     try {
//         const { itemId, quantity, paymentMethod } = req.body;

//         if (!itemId || !quantity || !paymentMethod) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Please provide all required fields'
//             });
//         }

//         const sale = await saleService.recordSale(req.body, req.user.id);

//         res.status(201).json({
//             success: true,
//             message: 'Sale recorded successfully',
//             sale
//         });

//     } catch (error) {
//         console.error('Record sale error:', error);
//         if (error.message === 'Item not found') {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Item not found'
//             });
//         }
//         if (error.message.startsWith('Insufficient inventory')) {
//             return res.status(400).json({
//                 success: false,
//                 message: error.message
//             });
//         }
//         res.status(500).json({
//             success: false,
//             message: 'Server error'
//         });
//     }
// };


import * as saleService from '../services/saleService.js';

export const recordSale = async (req, res) => {
    try {
        const { itemId, quantity, paymentMethod } = req.body;

        if (!itemId || !quantity || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

      
        if (quantity <= 0 || !Number.isInteger(quantity)) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive integer'
            });
        }

       
        const validPaymentMethods = ['Cash', 'Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'];
        if (!validPaymentMethods.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: `Invalid payment method. Valid methods: ${validPaymentMethods.join(', ')}`
            });
        }

       
        const saleData = {
            itemId,
            quantity: parseInt(quantity),
            paymentMethod
        };

     
        const sale = await saleService.recordSale(saleData, req.user.id);

       
        res.status(201).json({
            success: true,
            message: 'Sale recorded successfully',
            data: {
                transactionId: sale.transactionId,
                item: {
                    id: sale.item._id,
                    name: sale.item.name,
                    sellingPrice: sale.item.sellingPrice
                },
                quantity: sale.quantity,
                unitPrice: sale.unitPrice,
                totalAmount: sale.totalAmount,
                paymentMethod: sale.paymentMethod,
                soldBy: {
                    id: sale.soldBy._id,
                    name: sale.soldBy.name || sale.soldBy.username
                },
                timestamp: sale.createdAt
            }
        });

    } catch (error) {
        console.error('Record sale error:', error);
        
        
        if (error.message === 'Item not found') {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }
        if (error.message.startsWith('Insufficient inventory')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: Object.values(error.errors).map(err => err.message).join(', ')
            });
        }
        

        if (error.code === 11000 && error.keyPattern?.transactionId) {
            return res.status(409).json({
                success: false,
                message: 'Transaction ID conflict. Please try again.'
            });
        }
        
        
        if (error.message.includes('Transaction')) {
            return res.status(500).json({
                success: false,
                message: 'Transaction failed. Please try again.'
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


export const getSalesHistory = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20,
            search,
            paymentMethod,
            startDate,
            endDate,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        const filters = {};
        
        if (search) {
            filters.$or = [
                { transactionId: { $regex: search, $options: 'i' } },
                { 'item.name': { $regex: search, $options: 'i' } }
            ];
        }
        
        if (paymentMethod) {
            filters.paymentMethod = paymentMethod;
        }
        
        if (startDate || endDate) {
            filters.createdAt = {};
            if (startDate) {
                filters.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                filters.createdAt.$lte = new Date(endDate);
            }
        }

        const result = await saleService.getSales(filters, parseInt(page), parseInt(limit));

        res.status(200).json({
            success: true,
            message: 'Sales history retrieved successfully',
            data: {
                sales: result.sales,
                pagination: result.pagination
            }
        });

    } catch (error) {
        console.error('Get sales history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve sales history'
        });
    }
};

export const getSaleDetails = async (req, res) => {
    try {
        const { transactionId } = req.params;

        let sale;
        if (transactionId.startsWith('TRX-')) {
            sale = await saleService.getSaleByTransactionId(transactionId);
        } else {
            sale = await saleService.getSaleById(transactionId);
        }

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Sale not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Sale details retrieved successfully',
            data: sale
        });

    } catch (error) {
        console.error('Get sale details error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve sale details'
        });
    }
};

export const getSalesSummary = async (req, res) => {
    try {
        const { period = 'today' } = req.query;
        
        const summary = await saleService.getSalesSummary(period);

        res.status(200).json({
            success: true,
            message: 'Sales summary retrieved successfully',
            data: summary
        });

    } catch (error) {
        console.error('Get sales summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve sales summary'
        });
    }
};

export const generateReceipt = async (req, res) => {
    try {
        const { transactionId } = req.params;

        const sale = await saleService.getSaleByTransactionId(transactionId);
        
        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }

        const receipt = {
            transactionId: sale.transactionId,
            date: sale.createdAt,
            items: [{
                name: sale.item.name,
                quantity: sale.quantity,
                unitPrice: sale.unitPrice,
                total: sale.totalAmount
            }],
            subtotal: sale.totalAmount,
            tax: 0, 
            total: sale.totalAmount,
            paymentMethod: sale.paymentMethod,
            cashier: sale.soldBy.name || sale.soldBy.username,
            storeInfo: {
                name: 'PASORIDO STORE',
                address: '123 Business Street',
                phone: '+234 123 456 7890'
            }
        };

        res.status(200).json({
            success: true,
            message: 'Receipt generated successfully',
            data: receipt
        });

    } catch (error) {
        console.error('Generate receipt error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate receipt'
        });
    }
};