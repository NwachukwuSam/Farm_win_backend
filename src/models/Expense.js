import { Schema, model } from 'mongoose';

const expenseSchema = new Schema({
  expenseId: {
    type: String,
    required: true,
    unique: true,
    default: () => `EXP-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  },
  expenseType: {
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
      'Other'
    ]
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['Cash', 'Bank Transfer', 'Cheque', 'POS', 'Online Transfer', 'Other']
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Paid'],
    default: 'Pending'
  },
  expenseDate: {
    type: Date,
    required: true,
    default: Date.now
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
    type: String, // URL or file path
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
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
expenseSchema.index({ expenseId: 1 });
expenseSchema.index({ expenseType: 1 });
expenseSchema.index({ status: 1 });
expenseSchema.index({ expenseDate: -1 });
expenseSchema.index({ createdBy: 1 });
expenseSchema.index({ department: 1 });
expenseSchema.index({ amount: 1 });

// Virtual for formatted date
expenseSchema.virtual('formattedDate').get(function() {
  return this.expenseDate.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Pre-save middleware to generate expense ID if not provided
expenseSchema.pre('save', function(next) {
  if (!this.expenseId) {
    this.expenseId = `EXP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
  next();
});

// Method to approve expense
expenseSchema.methods.approve = async function(userId) {
  this.status = 'Approved';
  this.approvedBy = userId;
  this.approvedAt = new Date();
  return this.save();
};

// Method to mark as paid
expenseSchema.methods.markAsPaid = async function(userId) {
  this.status = 'Paid';
  this.paidBy = userId;
  this.paidAt = new Date();
  return this.save();
};

// Method to reject expense
expenseSchema.methods.reject = async function() {
  this.status = 'Rejected';
  return this.save();
};

// Static method to get statistics
expenseSchema.statics.getStatistics = async function(filters = {}) {
  const stats = await this.aggregate([
    { $match: filters },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
        totalCount: { $sum: 1 },
        pendingAmount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'Pending'] }, '$amount', 0]
          }
        },
        pendingCount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0]
          }
        },
        approvedAmount: {
          $sum: {
            $cond: [{ $in: ['$status', ['Approved', 'Paid']] }, '$amount', 0]
          }
        },
        approvedCount: {
          $sum: {
            $cond: [{ $in: ['$status', ['Approved', 'Paid']] }, 1, 0]
          }
        },
        averageAmount: { $avg: '$amount' }
      }
    }
  ]);
  
  return stats[0] || {
    totalAmount: 0,
    totalCount: 0,
    pendingAmount: 0,
    pendingCount: 0,
    approvedAmount: 0,
    approvedCount: 0,
    averageAmount: 0
  };
};

// Static method to get monthly summary
expenseSchema.statics.getMonthlySummary = async function(year = new Date().getFullYear()) {
  const result = await this.aggregate([
    {
      $match: {
        expenseDate: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        }
      }
    },
    {
      $group: {
        _id: { 
          year: { $year: '$expenseDate' },
          month: { $month: '$expenseDate' }
        },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
        types: { $addToSet: '$expenseType' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);
  
  return result;
};

// Static method to get expense by type
expenseSchema.statics.getByType = async function(startDate, endDate) {
  const result = await this.aggregate([
    {
      $match: {
        expenseDate: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: '$expenseType',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
        averageAmount: { $avg: '$amount' }
      }
    },
    { $sort: { totalAmount: -1 } }
  ]);
  
  return result;
};

const Expense = model('Expense', expenseSchema);

export default Expense;