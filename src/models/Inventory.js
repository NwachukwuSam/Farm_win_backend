import { Schema, model } from 'mongoose';

const inventorySchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0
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
    }
}, {
    timestamps: true
});

export default model('Inventory', inventorySchema);
