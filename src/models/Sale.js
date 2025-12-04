import { Schema, model } from 'mongoose';

const saleSchema = new Schema({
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

export default model('Sale', saleSchema);
