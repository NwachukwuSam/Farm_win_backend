import { Schema, model } from 'mongoose';

const posServiceSchema = new Schema({
    transactionType: {
        type: String,
        enum: ['Withdrawal', 'Deposit', 'Transfer'],
        required: true
    },
    transactionAmount: {
        type: Number,
        required: true,
        min: 0
    },
    serviceCharge: {
        type: Number,
        required: true,
        min: 0
    },
    serviceChargePaymentMethod: {
        type: String,
        enum: ['Cash', 'POS'],
        required: true
    },
    transactionMethod: {
        type: String,
        enum: ['Pos-Wema', 'Pos-UBA', 'Transfer-UBA', 'Transfer-Wema'],
        required: true
    },
    processedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

export default model('PosService', posServiceSchema);