import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

export const createSale = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { items, tax, discount, paymentMethod, amountPaid, expenseIncurred, notes, customer } = req.body;

        // Validate and prepare sale items
        const saleItems = [];
        for (const item of items) {
            const product = await Product.findById(item.itemId).session(session);
            
            if (!product) {
                throw new Error(`Product with ID ${item.itemId} not found`);
            }

            if (product.quantityAvailable < item.quantitySold) {
                throw new Error(`Insufficient stock for ${product.name}. Available: ${product.quantityAvailable}, Requested: ${item.quantitySold}`);
            }

            // Update product stock
            await product.recordSale(item.quantitySold);

            saleItems.push({
                itemId: product._id,
                itemName: product.name,
                unitPrice: item.unitPrice || product.sellingPrice,
                costPrice: product.costPrice,
                quantitySold: item.quantitySold,
                totalAmount: (item.unitPrice || product.sellingPrice) * item.quantitySold,
                itemProfit: ((item.unitPrice || product.sellingPrice) - product.costPrice) * item.quantitySold
            });
        }

        // Create sale
        const sale = new Sale({
            items: saleItems,
            tax: tax || 0,
            discount: discount || 0,
            paymentMethod,
            amountPaid,
            expenseIncurred: expenseIncurred || 0,
            notes,
            customer,
            soldBy: req.user.userId
        });

        await sale.save({ session });
        await session.commitTransaction();

        // Populate the saved sale
        const populatedSale = await Sale.findById(sale._id)
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId');

        // asynchronously update/persist daily report for the sale date
        import('../services/analyticsService.js').then(module => {
            module.updateDailyReportForDate(sale.createdAt).catch(err => {
                console.error('Daily report update failed:', err);
            });
        });

        res.status(201).json({
            success: true,
            message: 'Sale recorded successfully',
            data: { sale: populatedSale }
        });

    } catch (error) {
        await session.abortTransaction();
        console.error('Sale creation error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create sale'
        });
    } finally {
        session.endSession();
    }
};

export const getAllSales = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20, 
            startDate, 
            endDate, 
            soldBy, 
            paymentMethod,
            status = 'completed'
        } = req.query;

        const filter = { status };
        
        if (startDate && endDate) {
            filter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }
        
        if (soldBy) filter.soldBy = soldBy;
        if (paymentMethod) filter.paymentMethod = paymentMethod;

        const sales = await Sale.find(filter)
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Sale.countDocuments(filter);

        res.json({
            success: true,
            data: {
                sales,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sales',
            error: error.message
        });
    }
};

export const getSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id)
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId category');

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Sale not found'
            });
        }

        res.json({
            success: true,
            data: { sale }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sale',
            error: error.message
        });
    }
};

export const getSaleByTransactionId = async (req, res) => {
    try {
        const sale = await Sale.findOne({ transactionId: req.params.transactionId })
            .populate('soldBy', 'firstName lastName')
            .populate('items.itemId', 'name productId category');

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Sale not found'
            });
        }

        res.json({
            success: true,
            data: { sale }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sale',
            error: error.message
        });
    }
};

export const updateSale = async (req, res) => {
    try {
        const { notes, customer, status } = req.body;
        
        const sale = await Sale.findByIdAndUpdate(
            req.params.id,
            { notes, customer, status },
            { new: true, runValidators: true }
        ).populate('soldBy', 'firstName lastName')
         .populate('items.itemId', 'name productId');

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Sale not found'
            });
        }

        res.json({
            success: true,
            message: 'Sale updated successfully',
            data: { sale }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update sale',
            error: error.message
        });
    }
};

export const getSalesAnalytics = async (req, res) => {
    try {
        const { startDate, endDate, soldBy } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const filters = {};
        if (soldBy) filters.soldBy = new mongoose.Types.ObjectId(soldBy);

        const analytics = await Sale.getSalesAnalytics(startDate, endDate, filters);

        res.json({
            success: true,
            data: { analytics }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sales analytics',
            error: error.message
        });
    }
};

export const getTopSellingProducts = async (req, res) => {
    try {
        const { startDate, endDate, limit = 10 } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const topProducts = await Sale.getTopSellingProducts(startDate, endDate, parseInt(limit));

        res.json({
            success: true,
            data: { topProducts }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch top selling products',
            error: error.message
        });
    }
};

export const getDailySales = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const dailySales = await Sale.getDailySales(startDate, endDate);

        res.json({
            success: true,
            data: { dailySales }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch daily sales',
            error: error.message
        });
    }
};