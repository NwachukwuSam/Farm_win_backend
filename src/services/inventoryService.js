import Inventory from '../models/Inventory.js';

// export const addItem = async (itemData) => {
//     const { name, quantity, costPrice, sellingPrice } = itemData;

//     const newItem = new Inventory({
//         name,
//         quantity,
//         costPrice,
//         sellingPrice
//     });

//     await newItem.save();
//     return newItem;
// };
export const addItem = async (itemData) => {
    const { name, quantity, costPrice, sellingPrice } = itemData;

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

    await newItem.save();
    return newItem;
};


export const updateQuantity = async (id, quantityToAdd) => {
    const item = await Inventory.findById(id);
    if (!item) {
        throw new Error('Item not found');
    }

    item.quantity += Number(quantityToAdd);
    await item.save();
    return item;
};

export const updateItem = async (id, updateData) => {
    const item = await Inventory.findById(id);
    if (!item) {
        throw new Error('Item not found');
    }

    const {sellingPrice, costPrice} = updateData;

    if (sellingPrice) item.sellingPrice = sellingPrice;
    if (costPrice) item.costPrice = costPrice;

    await item.save();
    return item;
};

export const getAllItems = async () => {
    return await Inventory.find().sort({ createdAt: -1 });
};
