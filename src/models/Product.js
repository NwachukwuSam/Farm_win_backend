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

// Virtual for profit per unit
productSchema.virtual('profitPerUnit').get(function() {
    return this.sellingPrice - this.costPrice;
});

// Virtual for profit margin percentage
productSchema.virtual('profitMargin').get(function() {
    if (this.sellingPrice === 0) return 0;
    return ((this.sellingPrice - this.costPrice) / this.sellingPrice * 100).toFixed(2);
});

// Virtual for total value in stock
productSchema.virtual('stockValue').get(function() {
    return this.quantityAvailable * this.costPrice;
});

// Virtual for low stock alert
productSchema.virtual('isLowStock').get(function() {
    return this.quantityAvailable <= this.reorderLevel;
});

// Generate product ID
productSchema.pre('save', async function(next) {
    if (!this.productId) {
        const count = await this.constructor.countDocuments();
        this.productId = `PRD-${(count + 1).toString().padStart(6, '0')}`;
    }
    next();
});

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

// Restock method
productSchema.methods.restock = function(quantity, costPrice = null) {
    this.quantityAvailable += quantity;
    if (costPrice !== null) {
        this.costPrice = costPrice;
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

// Indexes
productSchema.index({ productId: 1 });
productSchema.index({ name: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });

export default model('Product', productSchema);