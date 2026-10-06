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
    
//     expenses: [{
//         date: {
//             type: Date,
//             required: true,
//             default: Date.now
//         },
//         type: {
//             type: String,
//             enum: ['initial_purchase', 'restock', 'additional_cost'],
//             required: true
//         },
//         quantity: {
//             type: Number,
//             required: true,
//             min: 1
//         },
//         unitCost: {
//             type: Number,
//             required: true,
//             min: 0
//         },
//         totalCost: {
//             type: Number,
//             required: true,
//             min: 0
//         },
//         paymentMethod: {
//             type: String,
//             enum: ['cash', 'card', 'bank_transfer', 'mobile_money', 'credit'],
//             default: 'cash'
//         },
//         paymentStatus: {
//             type: String,
//             enum: ['paid', 'pending', 'partial'],
//             default: 'paid'
//         },
//         reference: {
//             type: String,
//             trim: true
//         },
//         notes: {
//             type: String,
//             trim: true
//         },
//         recordedBy: {
//             type: Schema.Types.ObjectId,
//             ref: 'User',
//             required: true
//         }
//     }],
//     // New: Running average cost calculation
//     averageCost: {
//         type: Number,
//         default: 0,
//         min: 0
//     },
//     // New: Total investment in this product
//     totalInvestment: {
//         type: Number,
//         default: 0,
//         min: 0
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

// // Virtual for profit per unit (based on average cost)
// productSchema.virtual('profitPerUnit').get(function() {
//     const costToUse = this.averageCost || this.costPrice;
//     return this.sellingPrice - costToUse;
// });

// // Virtual for profit margin percentage
// productSchema.virtual('profitMargin').get(function() {
//     if (this.sellingPrice === 0) return 0;
//     const costToUse = this.averageCost || this.costPrice;
//     return ((this.sellingPrice - costToUse) / this.sellingPrice * 100).toFixed(2);
// });

// // Virtual for total value in stock (based on average cost)
// productSchema.virtual('stockValue').get(function() {
//     const costToUse = this.averageCost || this.costPrice;
//     return this.quantityAvailable * costToUse;
// });

// // Virtual for low stock alert
// productSchema.virtual('isLowStock').get(function() {
//     return this.quantityAvailable <= this.reorderLevel;
// });

// // Virtual for total expenses count
// productSchema.virtual('totalExpenseTransactions').get(function() {
//     return this.expenses.length;
// });

// // Generate product ID
// productSchema.pre('save', async function(next) {
//     if (!this.productId) {
//         const count = await this.constructor.countDocuments();
//         this.productId = `PRD-${(count + 1).toString().padStart(6, '0')}`;
//     }
//     next();
// });

// // Method to add expense and update averages
// productSchema.methods.addExpense = function(expenseData, userId) {
//     const expense = {
//         ...expenseData,
//         date: new Date(),
//         recordedBy: userId,
//         totalCost: expenseData.quantity * expenseData.unitCost
//     };
    
//     this.expenses.push(expense);
    
//     // Update total investment
//     this.totalInvestment += expense.totalCost;
    
//     // Recalculate average cost
//     const totalQuantity = this.expenses.reduce((sum, exp) => sum + exp.quantity, 0);
//     const totalCost = this.expenses.reduce((sum, exp) => sum + exp.totalCost, 0);
//     this.averageCost = totalCost / totalQuantity;
    
//     return this.save();
// };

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

// // Restock method with expense tracking
// productSchema.methods.restock = function(quantity, costPrice = null, expenseDetails = {}, userId) {
//     this.quantityAvailable += quantity;
    
//     if (costPrice !== null) {
//         // Add expense record
//         const expenseData = {
//             type: 'restock',
//             quantity: quantity,
//             unitCost: costPrice,
//             paymentMethod: expenseDetails.paymentMethod || 'cash',
//             paymentStatus: expenseDetails.paymentStatus || 'paid',
//             reference: expenseDetails.reference,
//             notes: expenseDetails.notes || `Restocked ${quantity} units`
//         };
        
//         return this.addExpense(expenseData, userId);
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

// // Method to get expense summary
// productSchema.methods.getExpenseSummary = function() {
//     const summary = {
//         totalExpenses: this.totalInvestment,
//         averageCost: this.averageCost,
//         currentStockValue: this.quantityAvailable * this.averageCost,
//         totalTransactions: this.expenses.length,
//         byType: {},
//         byPaymentMethod: {}
//     };
    
//     this.expenses.forEach(expense => {
//         // Group by type
//         if (!summary.byType[expense.type]) {
//             summary.byType[expense.type] = {
//                 count: 0,
//                 totalCost: 0,
//                 totalQuantity: 0
//             };
//         }
//         summary.byType[expense.type].count++;
//         summary.byType[expense.type].totalCost += expense.totalCost;
//         summary.byType[expense.type].totalQuantity += expense.quantity;
        
//         // Group by payment method
//         if (!summary.byPaymentMethod[expense.paymentMethod]) {
//             summary.byPaymentMethod[expense.paymentMethod] = {
//                 count: 0,
//                 totalCost: 0
//             };
//         }
//         summary.byPaymentMethod[expense.paymentMethod].count++;
//         summary.byPaymentMethod[expense.paymentMethod].totalCost += expense.totalCost;
//     });
    
//     return summary;
// };

// // Indexes
// productSchema.index({ productId: 1 });
// productSchema.index({ name: 1 });
// productSchema.index({ sku: 1 });
// productSchema.index({ category: 1 });
// productSchema.index({ isActive: 1 });
// productSchema.index({ 'expenses.date': -1 });

// export default model('Product', productSchema);

import { Schema, model } from 'mongoose';

// ─────────────────────────────────────────────────────────────────────────────
//  Extra Cost Schema
//  Represents a single incidental cost tied to a product purchase
//  e.g. Transport, Port Clearance, Handling, Loading/Offloading
// ─────────────────────────────────────────────────────────────────────────────
const extraCostSchema = new Schema(
    {
        label: {
            type: String,
            required: true,
            trim: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        date: {
            type: Date,
            default: Date.now,
        },
        paymentMethod: {
            type: String,
            enum: ['cash', 'card', 'bank_transfer', 'mobile_money', 'credit'],
            default: 'cash',
        },
        paymentStatus: {
            type: String,
            enum: ['paid', 'pending', 'partial'],
            default: 'paid',
        },
        reference: {
            type: String,
            trim: true,
        },
        notes: {
            type: String,
            trim: true,
        },
        recordedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true }
);

// ─────────────────────────────────────────────────────────────────────────────
//  Product Schema
// ─────────────────────────────────────────────────────────────────────────────
const productSchema = new Schema(
    {
        productId: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        sku: {
            type: String,
            unique: true,
            sparse: true,
            uppercase: true,
        },
        category: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },

        // ── Stock & pricing ──────────────────────────────────────────────────
        costPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        sellingPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        quantityAvailable: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
        unitsSold: {
            type: Number,
            default: 0,
            min: 0,
        },
        reorderLevel: {
            type: Number,
            default: 10,
            min: 0,
        },
        unit: {
            type: String,
            required: true,
            default: 'piece',
        },

        // ── Supplier ─────────────────────────────────────────────────────────
        supplier: {
            name: String,
            contact: String,
            email: String,
        },

        // ── Extra / Incidental Costs ──────────────────────────────────────────
        //  All costs OUTSIDE the product purchase price:
        //  transport, handling, port clearance, loading, offloading, etc.
        extraCosts: {
            type: [extraCostSchema],
            default: [],
        },

        // ── Aggregated financials (kept in sync by instance methods) ──────────
        //  totalExtraCosts  = sum of all extraCosts[].amount
        //  totalInvestment  = (costPrice × quantityAvailable) + totalExtraCosts
        totalExtraCosts: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalInvestment: {
            type: Number,
            default: 0,
            min: 0,
        },

        // ── Meta ─────────────────────────────────────────────────────────────
        isActive: {
            type: Boolean,
            default: true,
        },
        lastRestocked: {
            type: Date,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// ─── Virtuals ─────────────────────────────────────────────────────────────────

productSchema.virtual('profitPerUnit').get(function () {
    return this.sellingPrice - this.costPrice;
});

productSchema.virtual('profitMargin').get(function () {
    if (this.sellingPrice === 0) return 0;
    return (((this.sellingPrice - this.costPrice) / this.sellingPrice) * 100).toFixed(2);
});

// Current stock value based on cost price only (excludes extra costs)
productSchema.virtual('stockValue').get(function () {
    return this.quantityAvailable * this.costPrice;
});

productSchema.virtual('isLowStock').get(function () {
    return this.quantityAvailable <= this.reorderLevel;
});

// ─── Pre-validate: auto-generate productId ───────────────────────────────────
//  Runs before validation because productId is required: a pre('save') hook
//  would only run after validation had already failed. Continues from the
//  highest ID issued rather than the document count, which repeats an ID once
//  any product has been deleted.

productSchema.pre('validate', async function (next) {
    if (!this.productId) {
        const last = await this.constructor
            .findOne({ productId: /^PRD-\d{6}$/ })
            .sort({ productId: -1 })
            .select('productId');
        const lastSeq = last ? parseInt(last.productId.slice(4), 10) : 0;
        this.productId = `PRD-${(lastSeq + 1).toString().padStart(6, '0')}`;
    }
    next();
});

// ─── Instance Methods ─────────────────────────────────────────────────────────

/**
 * Recalculate totalExtraCosts and totalInvestment from the extraCosts array.
 * Call this after any mutation of extraCosts, then save.
 */
productSchema.methods._recalcFinancials = function () {
    this.totalExtraCosts = this.extraCosts.reduce((sum, ec) => sum + ec.amount, 0);
    this.totalInvestment =
        this.costPrice * this.quantityAvailable + this.totalExtraCosts;
};

/**
 * Add one or more extra costs to the product.
 *
 * @param {Array<{label, amount, date?, paymentMethod?, paymentStatus?, reference?, notes?}>} costsArray
 * @param {ObjectId} userId
 */
productSchema.methods.addExtraCosts = function (costsArray, userId) {
    const sanitised = (costsArray || []).filter(
        (c) => c.label && parseFloat(c.amount) > 0
    );

    sanitised.forEach((c) => {
        this.extraCosts.push({
            label: String(c.label).trim(),
            amount: parseFloat(c.amount),
            date: c.date ? new Date(c.date) : new Date(),
            paymentMethod: c.paymentMethod || 'cash',
            paymentStatus: c.paymentStatus || 'paid',
            reference: c.reference || undefined,
            notes: c.notes || undefined,
            recordedBy: userId,
        });
    });

    this._recalcFinancials();
    return this.save();
};

/**
 * Remove a single extra cost by its subdocument _id and recalculate.
 *
 * @param {string|ObjectId} extraCostId
 */
productSchema.methods.removeExtraCost = function (extraCostId) {
    this.extraCosts = this.extraCosts.filter(
        (ec) => ec._id.toString() !== extraCostId.toString()
    );
    this._recalcFinancials();
    return this.save();
};

/**
 * Restock: increase quantity, update costPrice if provided, then recalc financials.
 *
 * @param {number}   quantity
 * @param {number}   [newCostPrice]   - if supplied, updates the stored costPrice
 */
productSchema.methods.restock = function (quantity, newCostPrice) {
    this.quantityAvailable += quantity;
    if (newCostPrice != null && newCostPrice > 0) {
        this.costPrice = newCostPrice;
    }
    this._recalcFinancials();
    this.lastRestocked = new Date();
    return this.save();
};

/**
 * Record a sale.
 */
productSchema.methods.recordSale = function (quantitySold) {
    if (this.quantityAvailable < quantitySold) {
        throw new Error('Insufficient stock');
    }
    this.quantityAvailable -= quantitySold;
    this.unitsSold += quantitySold;
    this._recalcFinancials();
    return this.save();
};

/**
 * Return a summary object suitable for API responses.
 */
productSchema.methods.getFinancialSummary = function () {
    // Group extra costs by label
    const byLabel = {};
    this.extraCosts.forEach((ec) => {
        byLabel[ec.label] = (byLabel[ec.label] || 0) + ec.amount;
    });

    return {
        costPrice: this.costPrice,
        sellingPrice: this.sellingPrice,
        quantityAvailable: this.quantityAvailable,
        stockValue: this.stockValue,
        totalExtraCosts: this.totalExtraCosts,
        totalInvestment: this.totalInvestment,
        extraCostsByLabel: byLabel,
        extraCostCount: this.extraCosts.length,
        profitPerUnit: this.profitPerUnit,
        profitMargin: this.profitMargin,
        potentialRevenue: this.quantityAvailable * this.sellingPrice,
        expectedProfit:
            this.quantityAvailable * this.sellingPrice -
            this.quantityAvailable * this.costPrice,
    };
};

// ─── Static Methods ───────────────────────────────────────────────────────────

productSchema.statics.getLowStockProducts = function () {
    return this.find({
        $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
        isActive: true,
    });
};

// ─── Indexes ──────────────────────────────────────────────────────────────────
//  productId, name and sku are declared `unique`, which already indexes them;
//  repeating them here makes MongoDB reject the duplicate on a fresh database.

productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ 'extraCosts.date': -1 });

export default model('Product', productSchema);