// import { Schema, model } from 'mongoose';

// const saleSchema = new Schema({
//     item: {
//         type: Schema.Types.ObjectId,
//         ref: 'Inventory',
//         required: true
//     },
//     unitPrice: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     quantity: {
//         type: Number,
//         required: true,
//         min: 1
//     },
//     totalAmount: {
//         type: Number,
//         required: true,
//         min: 0
//     },
//     paymentMethod: {
//         type: String,
//         enum: ['Cash', 'Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'],
//         required: true
//     },
//     soldBy: {
//         type: Schema.Types.ObjectId,
//         ref: 'User',
//         required: true
//     }
// }, {
//     timestamps: true
// });

// export default model('Sale', saleSchema);

import { Schema, model } from 'mongoose';

const saleSchema = new Schema({
    transactionId: {
        type: String,
        required: true,
        unique: true,
        default: function() {
            // Generate a default value but you'll need to implement sequence logic
            return `TRX-${Date.now().toString().slice(-5)}`;
        }
    },
    item: {
        type: Schema.Types.ObjectId,
        ref: 'Inventory',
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
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'],
        required: true
    },
    soldBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Pre-save hook to generate sequential transaction ID
saleSchema.pre('save', async function(next) {
    if (this.isNew) {
        try {
            // Find the latest sale to get the last transaction number
            const lastSale = await this.constructor.findOne(
                {},
                { transactionId: 1 },
                { sort: { createdAt: -1 } }
            );
            
            let nextNumber = 1;
            
            if (lastSale && lastSale.transactionId) {
                // Extract the numeric part from the last transaction ID
                const match = lastSale.transactionId.match(/\d+/);
                if (match) {
                    nextNumber = parseInt(match[0]) + 1;
                }
            }
            
            // Format the number with leading zeros (5 digits)
            this.transactionId = `TRX-${nextNumber.toString().padStart(5, '0')}`;
        } catch (error) {
            return next(error);
        }
    }
    next();
});

export default model('Sale', saleSchema);
