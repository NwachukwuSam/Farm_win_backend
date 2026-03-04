// import Inventory from '../models/Inventory.js';

// export const addItem = async (itemData, userId) => {
//     const { name, quantity, costPrice, sellingPrice, expenseDetails } = itemData;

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

//     // Add initial expense if quantity and cost price provided
//     if (quantity > 0 && costPrice > 0) {
//         const expenseData = {
//             type: 'initial_purchase',
//             quantity: quantity,
//             unitCost: costPrice,
//             paymentMethod: expenseDetails?.paymentMethod || 'cash',
//             paymentStatus: expenseDetails?.paymentStatus || 'paid',
//             reference: expenseDetails?.reference,
//             notes: expenseDetails?.notes || 'Initial stock purchase'
//         };
        
//         await newItem.addExpense(expenseData, userId);
//     } else {
//         await newItem.save();
//     }

//     return newItem;
// };

// export const updateQuantity = async (id, quantityToAdd, userId, costPrice = null, expenseDetails = {}) => {
//     const item = await Inventory.findById(id);
//     if (!item) {
//         throw new Error('Item not found');
//     }

//     if (costPrice) {
//         // If cost price provided, treat as restock with expense
//         await item.restock(quantityToAdd, costPrice, expenseDetails, userId);
//     } else {
//         // Just update quantity without expense (e.g., adjustment)
//         item.quantity += Number(quantityToAdd);
//         await item.save();
//     }

//     return item;
// };

//import Product from '../models/Product.js';
import Inventory from '../models/Inventory.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sanitiseExtraCosts = (raw = []) =>
    (raw || [])
        .filter((c) => c && String(c.label || '').trim() && parseFloat(c.amount) > 0)
        .map((c) => ({
            label: String(c.label).trim(),
            amount: parseFloat(c.amount),
            date: c.date ? new Date(c.date) : new Date(),
            paymentMethod: c.paymentMethod || 'cash',
            paymentStatus: c.paymentStatus || 'paid',
            reference: c.reference || undefined,
            notes: c.notes || undefined,
        }));

// ─── Product CRUD ─────────────────────────────────────────────────────────────

export const createProductService = async (productData, extraCosts = [], userId) => {
    const product = new Inventory({ ...productData, createdBy: userId });

    const sanitised = sanitiseExtraCosts(extraCosts);
    if (sanitised.length > 0) {
        sanitised.forEach((c) =>
            product.extraCosts.push({ ...c, recordedBy: userId })
        );
    }

    product._recalcFinancials();
    await product.save();
    return product;
};

export const getAllProductsService = async ({ category, search, lowStock, page = 1, limit = 50 }) => {
    const query = {};

    if (category) query.category = category;

    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { sku: { $regex: search, $options: 'i' } },
            { productId: { $regex: search, $options: 'i' } },
        ];
    }

    if (lowStock === 'true') {
        query.$expr = { $lte: ['$quantityAvailable', '$reorderLevel'] };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Inventory.countDocuments(query);
    const products = await Inventory.find(query)
        .populate('createdBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    return {
        products,
        pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            total,
        },
    };
};

export const getProductByIdService = async (id) => {
    return Inventory.findById(id)
        .populate('createdBy', 'firstName lastName')
        .populate('extraCosts.recordedBy', 'firstName lastName');
};

export const updateProductService = async (id, updates) => {
    // Strip computed fields so they cannot be overwritten directly
    const { totalExtraCosts, totalInvestment, extraCosts, ...safeUpdates } = updates;

    const product = await Inventory.findByIdAndUpdate(
        id,
        { $set: safeUpdates },
        { new: true, runValidators: true }
    );

    if (!product) return null;

    product._recalcFinancials();
    await product.save();
    return product;
};

export const deleteProductService = async (id) => {
    return Inventory.findByIdAndDelete(id);
};

// ─── Restock ──────────────────────────────────────────────────────────────────

export const restockProductService = async (id, quantity, newCostPrice) => {
    const product = await Inventory.findById(id);
    if (!product) return null;
    await product.restock(parseInt(quantity), newCostPrice ? parseFloat(newCostPrice) : null);
    return product;
};

// ─── Extra Costs ──────────────────────────────────────────────────────────────

export const addExtraCostsService = async (productId, costsArray, userId) => {
    const product = await Inventory.findById(productId);
    if (!product) return null;
    await product.addExtraCosts(sanitiseExtraCosts(costsArray), userId);
    return product;
};

export const removeExtraCostService = async (extraCostId) => {
    const product = await Inventory.findOne({ 'extraCosts._id': extraCostId });
    if (!product) return null;
    await product.removeExtraCost(extraCostId);
    return product;
};

export const getExtraCostsService = async (productId, { startDate, endDate, label } = {}) => {
    const product = await Inventory.findById(productId)
        .populate('extraCosts.recordedBy', 'firstName lastName');
    if (!product) return null;

    let costs = [...product.extraCosts];

    if (startDate || endDate) {
        costs = costs.filter((ec) => {
            const d = new Date(ec.date);
            if (startDate && d < new Date(startDate)) return false;
            if (endDate && d > new Date(endDate)) return false;
            return true;
        });
    }

    if (label) {
        costs = costs.filter((ec) =>
            ec.label.toLowerCase().includes(label.toLowerCase())
        );
    }

    return {
        product,
        costs: costs.sort((a, b) => new Date(b.date) - new Date(a.date)),
    };
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export const getLowStockProductsService = async () => {
    return Product.find({
        $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
    })
        .populate('createdBy', 'firstName lastName')
        .sort({ quantityAvailable: 1 });
};

export const getProductCategoriesService = async () => {
    return Product.distinct('category');
};