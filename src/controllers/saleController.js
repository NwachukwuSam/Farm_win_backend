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

      
//         if (quantity <= 0 || !Number.isInteger(quantity)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Quantity must be a positive integer'
//             });
//         }

       
//         const validPaymentMethods = ['Cash', 'Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'];
//         if (!validPaymentMethods.includes(paymentMethod)) {
//             return res.status(400).json({
//                 success: false,
//                 message: `Invalid payment method. Valid methods: ${validPaymentMethods.join(', ')}`
//             });
//         }

       
//         const saleData = {
//             itemId,
//             quantity: parseInt(quantity),
//             paymentMethod
//         };

     
//         const sale = await saleService.recordSale(saleData, req.user.id);

       
//         res.status(201).json({
//             success: true,
//             message: 'Sale recorded successfully',
//             data: {
//                 transactionId: sale.transactionId,
//                 item: {
//                     id: sale.item._id,
//                     name: sale.item.name,
//                     sellingPrice: sale.item.sellingPrice
//                 },
//                 quantity: sale.quantity,
//                 unitPrice: sale.unitPrice,
//                 totalAmount: sale.totalAmount,
//                 paymentMethod: sale.paymentMethod,
//                 soldBy: {
//                     id: sale.soldBy._id,
//                     name: sale.soldBy.name || sale.soldBy.username
//                 },
//                 timestamp: sale.createdAt
//             }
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
        
//         if (error.name === 'ValidationError') {
//             return res.status(400).json({
//                 success: false,
//                 message: Object.values(error.errors).map(err => err.message).join(', ')
//             });
//         }
        

//         if (error.code === 11000 && error.keyPattern?.transactionId) {
//             return res.status(409).json({
//                 success: false,
//                 message: 'Transaction ID conflict. Please try again.'
//             });
//         }
        
        
//         if (error.message.includes('Transaction')) {
//             return res.status(500).json({
//                 success: false,
//                 message: 'Transaction failed. Please try again.'
//             });
//         }
        
//         res.status(500).json({
//             success: false,
//             message: 'Internal server error'
//         });
//     }
// };


// export const getSalesHistory = async (req, res) => {
//     try {
//         const { 
//             page = 1, 
//             limit = 20,
//             search,
//             paymentMethod,
//             startDate,
//             endDate,
//             sortBy = 'createdAt',
//             sortOrder = 'desc'
//         } = req.query;

//         const filters = {};
        
//         if (search) {
//             filters.$or = [
//                 { transactionId: { $regex: search, $options: 'i' } },
//                 { 'item.name': { $regex: search, $options: 'i' } }
//             ];
//         }
        
//         if (paymentMethod) {
//             filters.paymentMethod = paymentMethod;
//         }
        
//         if (startDate || endDate) {
//             filters.createdAt = {};
//             if (startDate) {
//                 filters.createdAt.$gte = new Date(startDate);
//             }
//             if (endDate) {
//                 filters.createdAt.$lte = new Date(endDate);
//             }
//         }

//         const result = await saleService.getSales(filters, parseInt(page), parseInt(limit));

//         res.status(200).json({
//             success: true,
//             message: 'Sales history retrieved successfully',
//             data: {
//                 sales: result.sales,
//                 pagination: result.pagination
//             }
//         });

//     } catch (error) {
//         console.error('Get sales history error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to retrieve sales history'
//         });
//     }
// };

// export const getSaleDetails = async (req, res) => {
//     try {
//         const { transactionId } = req.params;

//         let sale;
//         if (transactionId.startsWith('TRX-')) {
//             sale = await saleService.getSaleByTransactionId(transactionId);
//         } else {
//             sale = await saleService.getSaleById(transactionId);
//         }

//         if (!sale) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Sale not found'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Sale details retrieved successfully',
//             data: sale
//         });

//     } catch (error) {
//         console.error('Get sale details error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to retrieve sale details'
//         });
//     }
// };

// export const getSalesSummary = async (req, res) => {
//     try {
//         const { period = 'today' } = req.query;
        
//         const summary = await saleService.getSalesSummary(period);

//         res.status(200).json({
//             success: true,
//             message: 'Sales summary retrieved successfully',
//             data: summary
//         });

//     } catch (error) {
//         console.error('Get sales summary error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to retrieve sales summary'
//         });
//     }
// };

// export const generateReceipt = async (req, res) => {
//     try {
//         const { transactionId } = req.params;

//         const sale = await saleService.getSaleByTransactionId(transactionId);
        
//         if (!sale) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Transaction not found'
//             });
//         }

//         const receipt = {
//             transactionId: sale.transactionId,
//             date: sale.createdAt,
//             items: [{
//                 name: sale.item.name,
//                 quantity: sale.quantity,
//                 unitPrice: sale.unitPrice,
//                 total: sale.totalAmount
//             }],
//             subtotal: sale.totalAmount,
//             tax: 0, 
//             total: sale.totalAmount,
//             paymentMethod: sale.paymentMethod,
//             cashier: sale.soldBy.name || sale.soldBy.username,
//             storeInfo: {
//                 name: 'PASORIDO STORE',
//                 address: '123 Business Street',
//                 phone: '+234 123 456 7890'
//             }
//         };

//         res.status(200).json({
//             success: true,
//             message: 'Receipt generated successfully',
//             data: receipt
//         });

//     } catch (error) {
//         console.error('Generate receipt error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to generate receipt'
//         });
//     }
// };


import * as saleService from '../services/saleService.js';

export const recordSale = async (req, res) => {
    try {
        const {
            items,
            subtotal,
            tax = 0,
            discount = 0,
            totalAmount,
            paymentMethod,
            amountPaid,
            changeDue = 0,
            notes = ''
        } = req.body;

        // Validate required fields
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one item'
            });
        }

        if (!totalAmount || totalAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Total amount must be greater than 0'
            });
        }

        if (!paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'Payment method is required'
            });
        }

        // Validate payment method
        const validPaymentMethods = ['Cash', 'Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'];
        if (!validPaymentMethods.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: `Invalid payment method. Valid methods: ${validPaymentMethods.join(', ')}`
            });
        }

        // Validate cash payments
        if (paymentMethod === 'Cash' && (!amountPaid || amountPaid < totalAmount)) {
            return res.status(400).json({
                success: false,
                message: `For cash payments, amount paid must be at least ${totalAmount}`
            });
        }

        // Validate each item
        for (const item of items) {
            if (!item.itemId || !item.quantity || !item.price) {
                return res.status(400).json({
                    success: false,
                    message: 'Each item must have itemId, quantity, and price'
                });
            }

            if (item.quantity <= 0 || !Number.isInteger(item.quantity)) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity must be a positive integer'
                });
            }

            if (item.price <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Price must be greater than 0'
                });
            }
        }

        // Prepare sale data (NO CUSTOMER FIELDS)
        const saleData = {
            items,
            subtotal: subtotal || totalAmount,
            tax,
            discount,
            totalAmount,
            paymentMethod,
            amountPaid: amountPaid || totalAmount,
            changeDue,
            notes,
            soldBy: req.user.id
        };

        // Record the sale
        const sale = await saleService.recordBulkSale(saleData);

        // Return response (NO CUSTOMER INFO)
        res.status(201).json({
            success: true,
            message: 'Sale recorded successfully',
            data: {
                transactionId: sale.transactionId,
                items: sale.items.map(item => ({
                    id: item.item?._id || item.item,
                    name: item.name,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    totalAmount: item.totalAmount
                })),
                subtotal: sale.subtotal,
                tax: sale.tax,
                discount: sale.discount,
                totalAmount: sale.totalAmount,
                paymentMethod: sale.paymentMethod,
                amountPaid: sale.amountPaid,
                changeDue: sale.changeDue,
                soldBy: {
                    id: sale.soldBy?._id || sale.soldBy,
                    name: sale.soldBy?.name || sale.soldBy?.username || 'System'
                },
                timestamp: sale.createdAt,
                notes: sale.notes
            }
        });

    } catch (error) {
        console.error('Record sale error:', error);
        
        // Handle specific errors
        if (error.message === 'Item not found') {
            return res.status(404).json({
                success: false,
                message: 'One or more items not found'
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
            message: 'Internal server error',
            error: error.message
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
                { 'items.name': { $regex: search, $options: 'i' } }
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
        if (transactionId.startsWith('TXN-')) {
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

        // Receipt without customer info
        const receipt = {
            transactionId: sale.transactionId,
            date: sale.createdAt,
            items: sale.items.map(item => ({
                name: item.name || item.item?.name,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                total: item.totalAmount
            })),
            subtotal: sale.subtotal,
            tax: sale.tax || 0,
            discount: sale.discount || 0,
            totalAmount: sale.totalAmount,
            paymentMethod: sale.paymentMethod,
            amountPaid: sale.amountPaid,
            changeDue: sale.changeDue || 0,
            cashier: sale.soldBy?.name || sale.soldBy?.username || 'System',
            notes: sale.notes || '',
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