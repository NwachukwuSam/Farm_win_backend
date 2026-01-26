// models/Sale.js
import mongoose from 'mongoose';

const saleItemSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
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
    paymentMethod: {
        type: String,
        required: true,
        enum: ['Cash', 'Pos-Opay', 'Pos-Parallex', 'Transfer-Opay', 'Transfer-Parallex']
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
    notes: String,
    soldBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Auto-generate transaction ID before saving
saleSchema.pre('save', async function(next) {
    if (!this.transactionId) {
        try {
            const today = new Date();
            const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
            
            // Find the last transaction for today
            const lastSale = await this.constructor.findOne({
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
            
            this.transactionId = `TXN-${dateStr}-${sequence.toString().padStart(4, '0')}`;
        } catch (error) {
            console.error('Error generating transaction ID:', error);
            // Fallback
            this.transactionId = `TXN-${Date.now().toString().slice(-8)}`;
        }
    }
    next();
});

const Sale = mongoose.model('Sale', saleSchema);

export default Sale;