// import Sale from '../models/Sale.js';
// import Inventory from '../models/Inventory.js';
// import mongoose from 'mongoose';

// export const recordSale = async (saleData, userId) => {
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//         const { itemId, quantity, paymentMethod } = saleData;

//         const item = await Inventory.findById(itemId).session(session);
//         if (!item) {
//             throw new Error('Item not found');
//         }

//         if (item.quantity < quantity) {
//             throw new Error(`Insufficient inventory. Available: ${item.quantity}`);
//         }

//         item.quantity -= quantity;
//         await item.save({ session });

//         const totalAmount = item.sellingPrice * quantity;

//         const sale = new Sale({
//             item: itemId,
//             unitPrice: item.sellingPrice,
//             quantity,
//             totalAmount,
//             paymentMethod,
//             soldBy: userId
//         });

//         await sale.save({ session });

//         await session.commitTransaction();
//         session.endSession();

//         return sale;

//     } catch (error) {
//         await session.abortTransaction();
//         session.endSession();
//         throw error;
//     }
// };

import Sale from '../models/Sale.js';
import Inventory from '../models/Inventory.js';
import mongoose from 'mongoose';

export const recordSale = async (saleData, userId) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { itemId, quantity, paymentMethod } = saleData;

        const item = await Inventory.findById(itemId).session(session);
        if (!item) {
            throw new Error('Item not found');
        }

        if (item.quantity < quantity) {
            throw new Error(`Insufficient inventory. Available: ${item.quantity}`);
        }

       
        item.quantity -= quantity;
        await item.save({ session });

        
        const totalAmount = item.sellingPrice * quantity;

        const sale = new Sale({
            item: itemId,
            unitPrice: item.sellingPrice,
            quantity,
            totalAmount,
            paymentMethod,
            soldBy: userId
        });

        await sale.save({ session });

        await session.commitTransaction();
        session.endSession();

        
        const populatedSale = await Sale.findById(sale._id)
            .populate('item', 'name sellingPrice')
            .populate('soldBy', 'username name')
            .lean();

        return populatedSale;

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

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

        const [sales, total] = await Promise.all([
            Sale.find(query)
                .populate('item', 'name category sellingPrice')
                .populate('soldBy', 'username name')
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

export const getSaleById = async (saleId) => {
    try {
        const sale = await Sale.findById(saleId)
            .populate('item', 'name sellingPrice category')
            .populate('soldBy', 'username name email')
            .lean();
        
        if (!sale) {
            throw new Error('Sale not found');
        }
        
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
                    totalItemsSold: { $sum: '$quantity' },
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


export const getNextTransactionId = async () => {
    try {
        const Counter = mongoose.model('Counter');
        const counter = await Counter.findByIdAndUpdate(
            { _id: 'salesTransactionId' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        
        return `TRX-${counter.seq.toString().padStart(5, '0')}`;
    } catch (error) {
        throw error;
    }
};

export const getSaleByTransactionId = async (transactionId) => {
    try {
        const sale = await Sale.findOne({ transactionId })
            .populate('item', 'name sellingPrice category')
            .populate('soldBy', 'username name email')
            .lean();
        
        return sale;
    } catch (error) {
        throw error;
    }
};