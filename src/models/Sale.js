// import mongoose from 'mongoose';

// const saleItemSchema = new mongoose.Schema({
//     itemId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'Product',
//         required: true
//     },
//     itemName: {
//         type: String,
//         required: true
//     },
//     unitPrice: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     costPrice: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     quantitySold: {
//         type: Number,
//         required: true,
//         min: 1
//     },
//     totalAmount: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     itemProfit: {
//         type: Number,
//         required: true
//     }
// });

// // Calculate item profit before saving
// saleItemSchema.pre('save', function(next) {
//     this.totalAmount = this.unitPrice * this.quantitySold;
//     this.itemProfit = (this.unitPrice - this.costPrice) * this.quantitySold;
//     next();
// });

// const saleSchema = new mongoose.Schema({
//     transactionId: {
//         type: String,
//         unique: true,
//         index: true
//     },
//     items: [saleItemSchema],
//     subtotal: {
//         type: Number,
//         required: false,  // Changed from true to false
//         min: 0
//     },
//     tax: {
//         type: Number,
//         default: 0,
//         min: 0
//     },
//     discount: {
//         type: Number,
//         default: 0,
//         min: 0
//     },
//     totalAmount: {
//         type: Number,
//         required: false,  // Changed from true to false
//         min: 0
//     },
//     totalCost: {
//         type: Number,
//         required: false,  // Changed from true to false
//         min: 0
//     },
//     totalProfit: {
//         type: Number,
//         required: false   // Changed from true to false
//     },
//     profitMargin: {
//         type: Number,
//         required: false   // Changed from true to false
//     },
//     paymentMethod: {
//         type: String,
//         required: true,
//         enum: ['Cash', 'Transfer-MONIEPOINT', 'POS-MONIEPOINT', 'TRANSFER-ECOBANK']
//     },
//     amountPaid: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     changeDue: {
//         type: Number,
//         default: 0,
//         min: 0
//     },
//     expenseIncurred: {
//         type: Number,
//         default: 0,
//         min: 0,
//         description: 'Per-sale expenses like delivery cost'
//     },
//     notes: {
//         type: String,
//         trim: true
//     },
//     soldBy: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true
//     },
//     customer: {
//         name: String,
//         phone: String,
//         email: String
//     },
//     status: {
//         type: String,
//         enum: ['completed', 'pending', 'cancelled', 'refunded'],
//         default: 'completed'
//     }
// }, {
//     timestamps: true,
//     toJSON: { virtuals: true },
//     toObject: { virtuals: true }
// });

// // Calculate totals before saving
// saleSchema.pre('save', function(next) {
//     try {
//         console.log('Pre-save hook - items:', this.items);
        
//         // Calculate subtotal and total cost
//         this.subtotal = this.items.reduce((sum, item) => sum + item.totalAmount, 0);
//         this.totalCost = this.items.reduce((sum, item) => sum + (item.costPrice * item.quantitySold), 0);
        
//         // Calculate total amount after tax and discount
//         this.totalAmount = this.subtotal + (this.tax || 0) - (this.discount || 0);
        
//         // Calculate total profit (subtract per-sale expenses)
//         const grossProfit = this.items.reduce((sum, item) => sum + item.itemProfit, 0);
//         this.totalProfit = grossProfit - (this.expenseIncurred || 0);
        
//         // Calculate profit margin
//         this.profitMargin = this.totalAmount > 0 ? (this.totalProfit / this.totalAmount * 100) : 0;
        
//         // Calculate change due
//         this.changeDue = Math.max(0, (this.amountPaid || 0) - (this.totalAmount || 0));
        
//         console.log('Pre-save hook calculated:', {
//             subtotal: this.subtotal,
//             totalCost: this.totalCost,
//             totalAmount: this.totalAmount,
//             totalProfit: this.totalProfit,
//             profitMargin: this.profitMargin,
//             changeDue: this.changeDue
//         });
        
//         next();
//     } catch (error) {
//         console.error('Error in pre-save hook:', error);
//         next(error);
//     }
// });

// // Generate transaction ID
// saleSchema.pre('save', async function(next) {
//     if (!this.transactionId) {
//         try {
//             const today = new Date();
//             const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
            
//             const lastSale = await this.constructor.findOne({
//                 transactionId: new RegExp(`^TXN-${dateStr}`)
//             }).sort({ createdAt: -1 });
            
//             let sequence = 1;
//             if (lastSale && lastSale.transactionId) {
//                 const parts = lastSale.transactionId.split('-');
//                 if (parts.length >= 3) {
//                     const lastSeq = parseInt(parts[parts.length - 1]);
//                     if (!isNaN(lastSeq)) {
//                         sequence = lastSeq + 1;
//                     }
//                 }
//             }
            
//             this.transactionId = `TXN-${dateStr}-${sequence.toString().padStart(4, '0')}`;
//         } catch (error) {
//             console.error('Error generating transaction ID:', error);
//             this.transactionId = `TXN-${Date.now().toString().slice(-8)}`;
//         }
//     }
//     next();
// });

// // Virtual for net profit (after expenses)
// saleSchema.virtual('netProfit').get(function() {
//     return this.totalProfit;
// });

// // Static methods for analytics
// saleSchema.statics.getSalesAnalytics = async function(startDate, endDate, filters = {}) {
//     const matchStage = {
//         createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
//         status: 'completed',
//         ...filters
//     };

//     const analytics = await this.aggregate([
//         { $match: matchStage },
//         {
//             $group: {
//                 _id: null,
//                 totalSales: { $sum: 1 },
//                 totalRevenue: { $sum: '$totalAmount' },
//                 totalCost: { $sum: '$totalCost' },
//                 totalProfit: { $sum: '$totalProfit' },
//                 totalExpenses: { $sum: '$expenseIncurred' },
//                 averageSaleValue: { $avg: '$totalAmount' },
//                 averageProfit: { $avg: '$totalProfit' }
//             }
//         }
//     ]);

//     return analytics[0] || {
//         totalSales: 0,
//         totalRevenue: 0,
//         totalCost: 0,
//         totalProfit: 0,
//         totalExpenses: 0,
//         averageSaleValue: 0,
//         averageProfit: 0
//     };
// };

// saleSchema.statics.getTopSellingProducts = async function(startDate, endDate, limit = 10) {
//     return this.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
//                 status: 'completed'
//             }
//         },
//         { $unwind: '$items' },
//         {
//             $group: {
//                 _id: '$items.itemId',
//                 productName: { $first: '$items.itemName' },
//                 totalQuantitySold: { $sum: '$items.quantitySold' },
//                 totalRevenue: { $sum: '$items.totalAmount' },
//                 totalProfit: { $sum: '$items.itemProfit' }
//             }
//         },
//         { $sort: { totalQuantitySold: -1 } },
//         { $limit: limit }
//     ]);
// };

// saleSchema.statics.getDailySales = async function(startDate, endDate) {
//     return this.aggregate([
//         {
//             $match: {
//                 createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
//                 status: 'completed'
//             }
//         },
//         {
//             $group: {
//                 _id: {
//                     year: { $year: '$createdAt' },
//                     month: { $month: '$createdAt' },
//                     day: { $dayOfMonth: '$createdAt' }
//                 },
//                 dailySales: { $sum: 1 },
//                 dailyRevenue: { $sum: '$totalAmount' },
//                 dailyProfit: { $sum: '$totalProfit' }
//             }
//         },
//         { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
//     ]);
// };

// // Indexes
// saleSchema.index({ transactionId: 1 });
// saleSchema.index({ soldBy: 1 });
// saleSchema.index({ createdAt: -1 });
// saleSchema.index({ status: 1 });
// saleSchema.index({ 'customer.phone': 1 });

// const Sale = mongoose.model('Sale', saleSchema);

// export default Sale;

import mongoose from 'mongoose';
import { toBusinessDateStr } from '../utils/dateRange.js';

const saleItemSchema = new mongoose.Schema({
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    itemName: {
        type: String,
        required: true
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    costPrice: {
        type: Number,
        required: true,
        min: 0
    },
    quantitySold: {
        type: Number,
        required: true,
        min: 1
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    itemProfit: {
        type: Number,
        required: true
    }
});

// FIXED: Added expenses array to track multiple expenses per sale
const expenseSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['delivery', 'packaging', 'discount', 'other'],
        default: 'other'
    },
    description: {
        type: String,
        trim: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    paidBy: {
        type: String,
        enum: ['cashier', 'customer', 'company'],
        default: 'cashier'
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'card', 'transfer', 'mobile_money', 'deducted'],
        default: 'cash'
    },
    reference: String,
    date: {
        type: Date,
        default: Date.now
    }
});

const saleSchema = new mongoose.Schema({
    transactionId: {
        type: String,
        unique: true,
        index: true
    },
    items: [saleItemSchema],
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    tax: {
        type: Number,
        default: 0,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    totalCost: {
        type: Number,
        required: true,
        min: 0
    },
    totalProfit: {
        type: Number,
        required: true
    },
    profitMargin: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['Cash', 'Transfer-MONIEPOINT', 'POS-MONIEPOINT', 'TRANSFER-ECOBANK']
    },
    amountPaid: {
        type: Number,
        required: true,
        min: 0
    },
    changeDue: {
        type: Number,
        default: 0,
        min: 0
    },
    // FIXED: Changed from single expenseIncurred to expenses array
    expenses: [expenseSchema],
    // Keep backward compatibility
    expenseIncurred: {
        type: Number,
        default: 0,
        min: 0
    },
    notes: {
        type: String,
        trim: true
    },
    soldBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    customer: {
        name: String,
        phone: String,
        email: String,
        address: String
    },
    status: {
        type: String,
        enum: ['completed', 'pending', 'cancelled', 'refunded'],
        default: 'completed'
    },
    paymentBreakdown: [{
        // Free text: the POS sends one entry per payment channel
        // (cash, transfer_moniepoint, pos_moniepoint, transfer_ecobank, ...)
        method: {
            type: String,
            lowercase: true,
            trim: true
        },
        amount: Number,
        reference: String
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Calculate totals before saving
saleSchema.pre('save', function(next) {
    try {
        // Calculate subtotal and total cost
        this.subtotal = this.items.reduce((sum, item) => sum + item.totalAmount, 0);
        this.totalCost = this.items.reduce((sum, item) => sum + (item.costPrice * item.quantitySold), 0);
        
        // Calculate total amount after tax and discount
        this.totalAmount = this.subtotal + (this.tax || 0) - (this.discount || 0);
        
        // Calculate gross profit from items
        const grossProfit = this.items.reduce((sum, item) => sum + item.itemProfit, 0);
        
        // FIXED: Calculate total expenses from expenses array
        const totalExpenses = this.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
        this.expenseIncurred = totalExpenses; // Update legacy field
        
        // Net profit after expenses
        this.totalProfit = grossProfit - totalExpenses;
        
        // Calculate profit margin
        this.profitMargin = this.totalAmount > 0 ? (this.totalProfit / this.totalAmount * 100) : 0;
        
        // Calculate change due
        this.changeDue = Math.max(0, (this.amountPaid || 0) - (this.totalAmount || 0));
        
        next();
    } catch (error) {
        console.error('Error in pre-save hook:', error);
        next(error);
    }
});

// Generate transaction ID
saleSchema.pre('save', async function(next) {
    if (!this.transactionId) {
        try {
            const dateStr = toBusinessDateStr().replace(/-/g, '');

            // Highest sequence issued today. Two sales saved at the same instant
            // can still pick the same number; the unique index rejects one and
            // createSale retries it.
            const lastSale = await this.constructor.findOne({
                transactionId: new RegExp(`^TXN-${dateStr}-\\d{4}$`)
            }).sort({ transactionId: -1 });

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
            
            this.transactionId = `TXN-${dateStr}-${sequence.toString().padStart(4, '0')}`;
        } catch (error) {
            console.error('Error generating transaction ID:', error);
            this.transactionId = `TXN-${Date.now().toString().slice(-8)}`;
        }
    }
    next();
});

// Virtual for total expenses
saleSchema.virtual('totalExpenses').get(function() {
    return this.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
});

// Virtual for net profit (after expenses)
saleSchema.virtual('netProfit').get(function() {
    return this.totalProfit;
});

// Method to add expense
saleSchema.methods.addExpense = function(expenseData) {
    if (!this.expenses) {
        this.expenses = [];
    }
    this.expenses.push(expenseData);
    return this.save();
};

// Static methods for analytics
saleSchema.statics.getSalesAnalytics = async function(startDate, endDate, filters = {}) {
    const matchStage = {
        createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
        status: 'completed',
        ...filters
    };

    const analytics = await this.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: null,
                totalSales: { $sum: 1 },
                totalRevenue: { $sum: '$totalAmount' },
                totalCost: { $sum: '$totalCost' },
                totalProfit: { $sum: '$totalProfit' },
                totalExpenses: { $sum: '$expenseIncurred' },
                averageSaleValue: { $avg: '$totalAmount' },
                averageProfit: { $avg: '$totalProfit' }
            }
        },
        {
            $project: {
                _id: 0,
                totalSales: 1,
                totalRevenue: 1,
                totalCost: 1,
                totalProfit: 1,
                totalExpenses: 1,
                averageSaleValue: { $round: ['$averageSaleValue', 2] },
                averageProfit: { $round: ['$averageProfit', 2] }
            }
        }
    ]);

    return analytics[0] || {
        totalSales: 0,
        totalRevenue: 0,
        totalCost: 0,
        totalProfit: 0,
        totalExpenses: 0,
        averageSaleValue: 0,
        averageProfit: 0
    };
};

saleSchema.statics.getTopSellingProducts = async function(startDate, endDate, limit = 10) {
    return this.aggregate([
        {
            $match: {
                createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
                status: 'completed'
            }
        },
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.itemId',
                productName: { $first: '$items.itemName' },
                totalQuantitySold: { $sum: '$items.quantitySold' },
                totalRevenue: { $sum: '$items.totalAmount' },
                totalProfit: { $sum: '$items.itemProfit' }
            }
        },
        { $sort: { totalQuantitySold: -1 } },
        { $limit: limit }
    ]);
};

saleSchema.statics.getDailySales = async function(startDate, endDate) {
    return this.aggregate([
        {
            $match: {
                createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
                status: 'completed'
            }
        },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' }
                },
                dailySales: { $sum: 1 },
                dailyRevenue: { $sum: '$totalAmount' },
                dailyProfit: { $sum: '$totalProfit' },
                dailyExpenses: { $sum: '$expenseIncurred' }
            }
        },
        {
            $project: {
                _id: 0,
                date: {
                    $dateToString: {
                        format: '%Y-%m-%d',
                        date: {
                            $dateFromParts: {
                                year: '$_id.year',
                                month: '$_id.month',
                                day: '$_id.day'
                            }
                        }
                    }
                },
                sales: '$dailySales',
                revenue: '$dailyRevenue',
                profit: '$dailyProfit',
                expenses: '$dailyExpenses'
            }
        },
        { $sort: { date: 1 } }
    ]);
};

// Indexes (transactionId is declared `unique`, which already indexes it)
saleSchema.index({ soldBy: 1 });
saleSchema.index({ createdAt: -1 });
saleSchema.index({ status: 1 });
saleSchema.index({ 'customer.phone': 1 });
saleSchema.index({ 'expenses.type': 1 });

const Sale = mongoose.model('Sale', saleSchema);

export default Sale;