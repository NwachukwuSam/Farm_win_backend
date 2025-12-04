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

        return sale;

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};
