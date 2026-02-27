// import { Schema, model } from 'mongoose';

// const productSchema = new Schema({
//     productId: {
//         type: String,
//         required: true,
//         unique: true,
//         uppercase: true
//     },
//     name: {
//         type: String,
//         required: true,
//         trim: true,
//         unique: true
//     },
//     sku: {
//         type: String,
//         unique: true,
//         sparse: true,
//         uppercase: true
//     },
//     category: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     description: {
//         type: String,
//         trim: true
//     },
//     costPrice: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     sellingPrice: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     quantityAvailable: {
//         type: Number,
//         required: true,
//         min: 0,
//         default: 0
//     },
//     unitsSold: {
//         type: Number,
//         default: 0,
//         min: 0
//     },
//     reorderLevel: {
//         type: Number,
//         default: 10,
//         min: 0
//     },
//     unit: {
//         type: String,
//         required: true,
//         default: 'piece'
//     },
//     supplier: {
//         name: String,
//         contact: String,
//         email: String
//     },
//     isActive: {
//         type: Boolean,
//         default: true
//     },
//     lastRestocked: {
//         type: Date
//     },
//     createdBy: {
//         type: Schema.Types.ObjectId,
//         ref: 'User',
//         required: true
//     }
// }, {
//     timestamps: true,
//     toJSON: { virtuals: true },
//     toObject: { virtuals: true }
// });

// // Virtual for profit per unit
// productSchema.virtual('profitPerUnit').get(function() {
//     return this.sellingPrice - this.costPrice;
// });

// // Virtual for profit margin percentage
// productSchema.virtual('profitMargin').get(function() {
//     if (this.sellingPrice === 0) return 0;
//     return ((this.sellingPrice - this.costPrice) / this.sellingPrice * 100).toFixed(2);
// });

// // Virtual for total value in stock
// productSchema.virtual('stockValue').get(function() {
//     return this.quantityAvailable * this.costPrice;
// });

// // Virtual for low stock alert
// productSchema.virtual('isLowStock').get(function() {
//     return this.quantityAvailable <= this.reorderLevel;
// });

// // Generate product ID
// productSchema.pre('save', async function(next) {
//     if (!this.productId) {
//         const count = await this.constructor.countDocuments();
//         this.productId = `PRD-${(count + 1).toString().padStart(6, '0')}`;
//     }
//     next();
// });

// // Update units sold when quantity changes due to sale
// productSchema.methods.recordSale = function(quantitySold) {
//     if (this.quantityAvailable >= quantitySold) {
//         this.quantityAvailable -= quantitySold;
//         this.unitsSold += quantitySold;
//         return this.save();
//     } else {
//         throw new Error('Insufficient stock');
//     }
// };

// // Restock method
// productSchema.methods.restock = function(quantity, costPrice = null) {
//     this.quantityAvailable += quantity;
//     if (costPrice !== null) {
//         this.costPrice = costPrice;
//     }
//     this.lastRestocked = new Date();
//     return this.save();
// };

// // Static method to get low stock products
// productSchema.statics.getLowStockProducts = function() {
//     return this.find({
//         $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
//         isActive: true
//     });
// };

// // Indexes
// productSchema.index({ productId: 1 });
// productSchema.index({ name: 1 });
// productSchema.index({ sku: 1 });
// productSchema.index({ category: 1 });
// productSchema.index({ isActive: 1 });

// export default model('Product', productSchema);

import { Schema, model } from 'mongoose';

const productSchema = new Schema({
    productId: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    sku: {
        type: String,
        unique: true,
        sparse: true,
        uppercase: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    costPrice: {
        type: Number,
        required: true,
        min: 0
    },
    sellingPrice: {
        type: Number,
        required: true,
        min: 0
    },
    quantityAvailable: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    unitsSold: {
        type: Number,
        default: 0,
        min: 0
    },
    reorderLevel: {
        type: Number,
        default: 10,
        min: 0
    },
    unit: {
        type: String,
        required: true,
        default: 'piece'
    },
    supplier: {
        name: String,
        contact: String,
        email: String
    },
    // New: Track purchase/restocking expenses
    expenses: [{
        date: {
            type: Date,
            required: true,
            default: Date.now
        },
        type: {
            type: String,
            enum: ['initial_purchase', 'restock', 'additional_cost'],
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        unitCost: {
            type: Number,
            required: true,
            min: 0
        },
        totalCost: {
            type: Number,
            required: true,
            min: 0
        },
        paymentMethod: {
            type: String,
            enum: ['cash', 'card', 'bank_transfer', 'mobile_money', 'credit'],
            default: 'cash'
        },
        paymentStatus: {
            type: String,
            enum: ['paid', 'pending', 'partial'],
            default: 'paid'
        },
        reference: {
            type: String,
            trim: true
        },
        notes: {
            type: String,
            trim: true
        },
        recordedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    }],
    // New: Running average cost calculation
    averageCost: {
        type: Number,
        default: 0,
        min: 0
    },
    // New: Total investment in this product
    totalInvestment: {
        type: Number,
        default: 0,
        min: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastRestocked: {
        type: Date
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for profit per unit (based on average cost)
productSchema.virtual('profitPerUnit').get(function() {
    const costToUse = this.averageCost || this.costPrice;
    return this.sellingPrice - costToUse;
});

// Virtual for profit margin percentage
productSchema.virtual('profitMargin').get(function() {
    if (this.sellingPrice === 0) return 0;
    const costToUse = this.averageCost || this.costPrice;
    return ((this.sellingPrice - costToUse) / this.sellingPrice * 100).toFixed(2);
});

// Virtual for total value in stock (based on average cost)
productSchema.virtual('stockValue').get(function() {
    const costToUse = this.averageCost || this.costPrice;
    return this.quantityAvailable * costToUse;
});

// Virtual for low stock alert
productSchema.virtual('isLowStock').get(function() {
    return this.quantityAvailable <= this.reorderLevel;
});

// Virtual for total expenses count
productSchema.virtual('totalExpenseTransactions').get(function() {
    return this.expenses.length;
});

// Generate product ID
productSchema.pre('save', async function(next) {
    if (!this.productId) {
        const count = await this.constructor.countDocuments();
        this.productId = `PRD-${(count + 1).toString().padStart(6, '0')}`;
    }
    next();
});

// Method to add expense and update averages
productSchema.methods.addExpense = function(expenseData, userId) {
    const expense = {
        ...expenseData,
        date: new Date(),
        recordedBy: userId,
        totalCost: expenseData.quantity * expenseData.unitCost
    };
    
    this.expenses.push(expense);
    
    // Update total investment
    this.totalInvestment += expense.totalCost;
    
    // Recalculate average cost
    const totalQuantity = this.expenses.reduce((sum, exp) => sum + exp.quantity, 0);
    const totalCost = this.expenses.reduce((sum, exp) => sum + exp.totalCost, 0);
    this.averageCost = totalCost / totalQuantity;
    
    return this.save();
};

// Update units sold when quantity changes due to sale
productSchema.methods.recordSale = function(quantitySold) {
    if (this.quantityAvailable >= quantitySold) {
        this.quantityAvailable -= quantitySold;
        this.unitsSold += quantitySold;
        return this.save();
    } else {
        throw new Error('Insufficient stock');
    }
};

// Restock method with expense tracking
productSchema.methods.restock = function(quantity, costPrice = null, expenseDetails = {}, userId) {
    this.quantityAvailable += quantity;
    
    if (costPrice !== null) {
        // Add expense record
        const expenseData = {
            type: 'restock',
            quantity: quantity,
            unitCost: costPrice,
            paymentMethod: expenseDetails.paymentMethod || 'cash',
            paymentStatus: expenseDetails.paymentStatus || 'paid',
            reference: expenseDetails.reference,
            notes: expenseDetails.notes || `Restocked ${quantity} units`
        };
        
        return this.addExpense(expenseData, userId);
    }
    
    this.lastRestocked = new Date();
    return this.save();
};

// Static method to get low stock products
productSchema.statics.getLowStockProducts = function() {
    return this.find({
        $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
        isActive: true
    });
};

// Method to get expense summary
productSchema.methods.getExpenseSummary = function() {
    const summary = {
        totalExpenses: this.totalInvestment,
        averageCost: this.averageCost,
        currentStockValue: this.quantityAvailable * this.averageCost,
        totalTransactions: this.expenses.length,
        byType: {},
        byPaymentMethod: {}
    };
    
    this.expenses.forEach(expense => {
        // Group by type
        if (!summary.byType[expense.type]) {
            summary.byType[expense.type] = {
                count: 0,
                totalCost: 0,
                totalQuantity: 0
            };
        }
        summary.byType[expense.type].count++;
        summary.byType[expense.type].totalCost += expense.totalCost;
        summary.byType[expense.type].totalQuantity += expense.quantity;
        
        // Group by payment method
        if (!summary.byPaymentMethod[expense.paymentMethod]) {
            summary.byPaymentMethod[expense.paymentMethod] = {
                count: 0,
                totalCost: 0
            };
        }
        summary.byPaymentMethod[expense.paymentMethod].count++;
        summary.byPaymentMethod[expense.paymentMethod].totalCost += expense.totalCost;
    });
    
    return summary;
};

// Indexes
productSchema.index({ productId: 1 });
productSchema.index({ name: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ 'expenses.date': -1 });

export default model('Product', productSchema);