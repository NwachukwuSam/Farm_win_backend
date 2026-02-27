// import Inventory from '../models/Inventory.js';

// export const addItem = async (itemData) => {
//     const { name, quantity, costPrice, sellingPrice } = itemData;

//     const existingItem = await Inventory.findOne({
//         name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });

//     if (existingItem) {
//         const error = new Error(
//             'This item already exists, click on refill to add stock instead'
//         );
//         error.statusCode = 409; 
//         throw error;
//     }

//     const newItem = new Inventory({
//         name,
//         quantity,
//         costPrice,
//         sellingPrice
//     });

//     await newItem.save();
//     return newItem;
// };


// export const updateQuantity = async (id, quantityToAdd) => {
//     const item = await Inventory.findById(id);
//     if (!item) {
//         throw new Error('Item not found');
//     }

//     item.quantity += Number(quantityToAdd);
//     await item.save();
//     return item;
// };

// export const updateItem = async (id, updateData) => {
//     const item = await Inventory.findById(id);
//     if (!item) {
//         throw new Error('Item not found');
//     }

//     const {sellingPrice, costPrice} = updateData;

//     if (sellingPrice) item.sellingPrice = sellingPrice;
//     if (costPrice) item.costPrice = costPrice;

//     await item.save();
//     return item;
// };

// export const getAllItems = async () => {
//     return await Inventory.find().sort({ createdAt: -1 });
// };

// services/inventoryService.js
import Inventory from '../models/Inventory.js';

export const addItem = async (itemData, userId) => {
    const { name, quantity, costPrice, sellingPrice, expenseDetails } = itemData;

    const existingItem = await Inventory.findOne({
        name: { $regex: new RegExp(`^${name}$`, 'i') }
    });

    if (existingItem) {
        const error = new Error(
            'This item already exists, click on refill to add stock instead'
        );
        error.statusCode = 409; 
        throw error;
    }

    const newItem = new Inventory({
        name,
        quantity,
        costPrice,
        sellingPrice
    });

    // Add initial expense if quantity and cost price provided
    if (quantity > 0 && costPrice > 0) {
        const expenseData = {
            type: 'initial_purchase',
            quantity: quantity,
            unitCost: costPrice,
            paymentMethod: expenseDetails?.paymentMethod || 'cash',
            paymentStatus: expenseDetails?.paymentStatus || 'paid',
            reference: expenseDetails?.reference,
            notes: expenseDetails?.notes || 'Initial stock purchase'
        };
        
        await newItem.addExpense(expenseData, userId);
    } else {
        await newItem.save();
    }

    return newItem;
};

export const updateQuantity = async (id, quantityToAdd, userId, costPrice = null, expenseDetails = {}) => {
    const item = await Inventory.findById(id);
    if (!item) {
        throw new Error('Item not found');
    }

    if (costPrice) {
        // If cost price provided, treat as restock with expense
        await item.restock(quantityToAdd, costPrice, expenseDetails, userId);
    } else {
        // Just update quantity without expense (e.g., adjustment)
        item.quantity += Number(quantityToAdd);
        await item.save();
    }

    return item;
};