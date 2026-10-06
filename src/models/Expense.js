import { Schema, model } from 'mongoose';
import { toBusinessDateStr } from '../utils/dateRange.js';

// A rejected expense was never spent, so it must not count as a cost
const COUNTED_STATUS = { $ne: 'rejected' };

const expenseSchema = new Schema({
    expenseId: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: [
            'Rent',
            'Salaries',
            'Utilities',
            'Office Supplies',
            'Maintenance',
            'Marketing',
            'Transportation',
            'Food & Entertainment',
            'Insurance',
            'Taxes',
            'Software',
            'Equipment',
            'Inventory Purchase',
            'Delivery Costs',
            'Other'
        ]
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    expenseDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    relatedSale: {
        type: Schema.Types.ObjectId,
        ref: 'Sale',
        default: null
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['Cash', 'Bank Transfer', 'Cheque', 'POS', 'Online Transfer', 'Card', 'Other']
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'paid'],
        default: 'pending'
    },
    receiptNumber: {
        type: String,
        sparse: true
    },
    vendorName: {
        type: String,
        trim: true
    },
    vendorContact: {
        type: String,
        trim: true
    },
    attachment: {
        type: String,
        default: null
    },
    approvedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    approvedAt: {
        type: Date
    },
    paidBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    paidAt: {
        type: Date
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    department: {
        type: String,
        enum: ['Administration', 'Sales', 'Operations', 'Finance', 'Marketing', 'IT', 'General'],
        default: 'General'
    },
    notes: {
        type: String,
        trim: true
    },
    isRecurring: {
        type: Boolean,
        default: false
    },
    recurrence: {
        frequency: {
            type: String,
            enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly']
        },
        nextDue: {
            type: Date
        },
        endDate: {
            type: Date
        }
    },
    tags: [{
        type: String,
        trim: true
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Generate expense ID. This runs before validation because expenseId is
// required: a pre('save') hook would only run after validation had failed.
expenseSchema.pre('validate', async function(next) {
    if (!this.expenseId) {
        const dateStr = toBusinessDateStr().replace(/-/g, '');

        const lastExpense = await this.constructor.findOne({
            expenseId: new RegExp(`^EXP-${dateStr}-\\d{4}$`)
        }).sort({ expenseId: -1 });
        
        let sequence = 1;
        if (lastExpense && lastExpense.expenseId) {
            const parts = lastExpense.expenseId.split('-');
            if (parts.length >= 3) {
                const lastSeq = parseInt(parts[parts.length - 1]);
                if (!isNaN(lastSeq)) {
                    sequence = lastSeq + 1;
                }
            }
        }
        
        this.expenseId = `EXP-${dateStr}-${sequence.toString().padStart(4, '0')}`;
    }
    next();
});

// Virtual for formatted date
expenseSchema.virtual('formattedDate').get(function() {
    return this.expenseDate.toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});

// Virtual to check if expense is per-sale
expenseSchema.virtual('isPerSale').get(function() {
    return this.relatedSale !== null;
});

// Instance methods
expenseSchema.methods.approve = async function(userId) {
    this.status = 'approved';
    this.approvedBy = userId;
    this.approvedAt = new Date();
    return this.save();
};

expenseSchema.methods.markAsPaid = async function(userId) {
    this.status = 'paid';
    this.paidBy = userId;
    this.paidAt = new Date();
    return this.save();
};

expenseSchema.methods.reject = async function() {
    this.status = 'rejected';
    return this.save();
};

// Static methods for analytics
expenseSchema.statics.getExpenseAnalytics = async function(startDate, endDate, filters = {}) {
    const matchStage = {
        expenseDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
        status: COUNTED_STATUS,
        ...filters
    };

    const analytics = await this.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: null,
                totalExpenses: { $sum: 1 },
                totalAmount: { $sum: '$amount' },
                pendingAmount: {
                    $sum: { $cond: [{ $eq: ['$status', 'pending'] }, '$amount', 0] }
                },
                approvedAmount: {
                    $sum: { $cond: [{ $in: ['$status', ['approved', 'paid']] }, '$amount', 0] }
                },
                averageExpense: { $avg: '$amount' }
            }
        }
    ]);

    return analytics[0] || {
        totalExpenses: 0,
        totalAmount: 0,
        pendingAmount: 0,
        approvedAmount: 0,
        averageExpense: 0
    };
};

expenseSchema.statics.getExpensesByCategory = async function(startDate, endDate) {
    return this.aggregate([
        {
            $match: {
                expenseDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
                status: COUNTED_STATUS
            }
        },
        {
            $group: {
                _id: '$category',
                totalAmount: { $sum: '$amount' },
                count: { $sum: 1 },
                averageAmount: { $avg: '$amount' }
            }
        },
        { $sort: { totalAmount: -1 } }
    ]);
};

expenseSchema.statics.getMonthlyExpenses = async function(year = new Date().getFullYear()) {
    return this.aggregate([
        {
            $match: {
                // Up to, but not including, 1 January of the next year, so
                // that all of 31 December is counted
                expenseDate: {
                    $gte: new Date(`${year}-01-01T00:00:00.000Z`),
                    $lt: new Date(`${Number(year) + 1}-01-01T00:00:00.000Z`)
                },
                status: COUNTED_STATUS
            }
        },
        {
            $group: {
                _id: {
                    year: { $year: '$expenseDate' },
                    month: { $month: '$expenseDate' }
                },
                totalAmount: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
};

// Indexes (expenseId is declared `unique`, which already indexes it)
expenseSchema.index({ category: 1 });
expenseSchema.index({ status: 1 });
expenseSchema.index({ expenseDate: -1 });
expenseSchema.index({ createdBy: 1 });
expenseSchema.index({ relatedSale: 1 });
expenseSchema.index({ department: 1 });

const Expense = model('Expense', expenseSchema);

export default Expense;