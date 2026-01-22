// services/saleService.js
import Sale from '../models/Sale.js';
import Inventory from '../models/Inventory.js';
import mongoose from 'mongoose';

// Generate transaction ID
const generateTransactionId = async () => {
    try {
        const today = new Date();
        const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
        
        // Find the last transaction for today
        const lastSale = await Sale.findOne({
            transactionId: new RegExp(`^TXN-${dateStr}`)
        }).sort({ createdAt: -1 });
        
        let sequence = 1;
        if (lastSale && lastSale.transactionId) {
            const parts = lastSale.transactionId.split('-');
            if (parts.length >= 3) {
                const lastSeq = parseInt(parts[parts.length - 1]);
                if (!isNaN(lastSeq)) {
                    sequence = lastSeq + 1;
                }
            }
        }
        
        return `TXN-${dateStr}-${sequence.toString().padStart(4, '0')}`;
    } catch (error) {
        console.error('Error generating transaction ID:', error);
        return `TXN-${Date.now().toString().slice(-8)}`;
    }
};

// Record bulk sale (multiple items) - NO CUSTOMER
export const recordBulkSale = async (saleData) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const {
            items,
            subtotal,
            tax,
            discount,
            totalAmount,
            paymentMethod,
            amountPaid,
            changeDue,
            notes,
            soldBy
        } = saleData;

        // Process each item
        const saleItems = [];
        const inventoryUpdates = [];

        for (const itemData of items) {
            const { itemId, quantity, price } = itemData;

            // Validate item
            const inventoryItem = await Inventory.findById(itemId).session(session);
            if (!inventoryItem) {
                throw new Error(`Item not found: ${itemId}`);
            }

            // Check stock
            if (inventoryItem.quantity < quantity) {
                throw new Error(`Insufficient inventory for ${inventoryItem.name}. Available: ${inventoryItem.quantity}`);
            }

            // Update inventory
            inventoryItem.quantity -= quantity;
            inventoryUpdates.push(inventoryItem.save({ session }));

            // Create sale item
            saleItems.push({
                item: itemId,
                name: inventoryItem.name,
                unitPrice: price,
                quantity,
                totalAmount: price * quantity
            });
        }

        // Generate transaction ID
        const transactionId = await generateTransactionId();

        // Create the sale record (NO CUSTOMER FIELDS)
        const sale = new Sale({
            transactionId,
            items: saleItems,
            subtotal,
            tax,
            discount,
            totalAmount,
            paymentMethod,
            amountPaid,
            changeDue,
            notes,
            soldBy
        });

        // Save all updates
        await Promise.all(inventoryUpdates);
        await sale.save({ session });

        // Commit transaction
        await session.commitTransaction();
        session.endSession();

        // Populate and return the sale
        const populatedSale = await Sale.findById(sale._id)
            .populate('items.item', 'name sellingPrice')
            .populate('soldBy', 'username firstName lastName')
            .lean();

        return populatedSale;

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

// Get sales - NO CUSTOMER FILTERS
export const getSales = async (filters = {}, page = 1, limit = 20) => {
    try {
        const skip = (page - 1) * limit;
        
        const query = {};
        
        if (filters.transactionId) {
            query.transactionId = { $regex: filters.transactionId, $options: 'i' };
        }
        if (filters.paymentMethod) {
            query.paymentMethod = filters.paymentMethod;
        }
        if (filters.startDate && filters.endDate) {
            query.createdAt = {
                $gte: new Date(filters.startDate),
                $lte: new Date(filters.endDate)
            };
        }
        if (filters.soldBy) {
            query.soldBy = filters.soldBy;
        }
        if (filters.$or) {
            query.$or = filters.$or;
        }

        const [sales, total] = await Promise.all([
            Sale.find(query)
                .populate('items.item', 'name category sellingPrice')
                .populate('soldBy', 'username firstName lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Sale.countDocuments(query)
        ]);

        return {
            sales,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };

    } catch (error) {
        throw error;
    }
};

// Other functions remain the same
export const getSaleById = async (saleId) => {
    try {
        const sale = await Sale.findById(saleId)
            .populate('items.item', 'name sellingPrice category')
            .populate('soldBy', 'username firstName lastName email')
            .lean();
        
        if (!sale) {
            throw new Error('Sale not found');
        }
        
        return sale;
    } catch (error) {
        throw error;
    }
};

export const getSaleByTransactionId = async (transactionId) => {
    try {
        const sale = await Sale.findOne({ transactionId })
            .populate('items.item', 'name sellingPrice category')
            .populate('soldBy', 'username firstName lastName email')
            .lean();
        
        return sale;
    } catch (error) {
        throw error;
    }
};

export const getSalesSummary = async (period = 'today') => {
    try {
        const now = new Date();
        let startDate;

        switch (period) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }

        const sales = await Sale.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: '$totalAmount' },
                    totalTransactions: { $sum: 1 },
                    totalItemsSold: { 
                        $sum: { 
                            $reduce: {
                                input: '$items',
                                initialValue: 0,
                                in: { $add: ['$$value', '$$this.quantity'] }
                            }
                        }
                    },
                    averageTransaction: { $avg: '$totalAmount' }
                }
            }
        ]);

        const paymentMethods = await Sale.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$paymentMethod',
                    total: { $sum: '$totalAmount' },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);

        return {
            summary: sales[0] || {
                totalSales: 0,
                totalTransactions: 0,
                totalItemsSold: 0,
                averageTransaction: 0
            },
            paymentMethods
        };

    } catch (error) {
        throw error;
    }
};