// import Product from '../models/Product.js';

// export const createProduct = async (req, res) => {
//     try {
//         const productData = {
//             ...req.body,
//             createdBy: req.user.userId
//         };

//         const product = new Product(productData);
//         await product.save();

//         res.status(201).json({
//             success: true,
//             message: 'Product created successfully',
//             data: { product }
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Product with this name or SKU already exists'
//             });
//         }
//         res.status(500).json({
//             success: false,
//             message: 'Failed to create product',
//             error: error.message
//         });
//     }
// };

// export const getAllProducts = async (req, res) => {
//     try {
//         const { page = 1, limit = 20, category, isActive = true, search } = req.query;
        
//         const filter = { isActive };
//         if (category) filter.category = category;
//         if (search) {
//             filter.$or = [
//                 { name: { $regex: search, $options: 'i' } },
//                 { productId: { $regex: search, $options: 'i' } },
//                 { sku: { $regex: search, $options: 'i' } }
//             ];
//         }

//         const products = await Product.find(filter)
//             .populate('createdBy', 'firstName lastName')
//             .sort({ createdAt: -1 })
//             .limit(limit * 1)
//             .skip((page - 1) * limit);

//         const total = await Product.countDocuments(filter);

//         res.json({
//             success: true,
//             data: {
//                 products,
//                 pagination: {
//                     current: page,
//                     pages: Math.ceil(total / limit),
//                     total
//                 }
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch products',
//             error: error.message
//         });
//     }
// };

// export const getProduct = async (req, res) => {
//     try {
//         const product = await Product.findById(req.params.id)
//             .populate('createdBy', 'firstName lastName');

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         res.json({
//             success: true,
//             data: { product }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch product',
//             error: error.message
//         });
//     }
// };

// export const updateProduct = async (req, res) => {
//     try {
//         const product = await Product.findByIdAndUpdate(
//             req.params.id,
//             req.body,
//             { new: true, runValidators: true }
//         ).populate('createdBy', 'firstName lastName');

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         res.json({
//             success: true,
//             message: 'Product updated successfully',
//             data: { product }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to update product',
//             error: error.message
//         });
//     }
// };

// export const deleteProduct = async (req, res) => {
//     try {
//         const product = await Product.findByIdAndUpdate(
//             req.params.id,
//             { isActive: false },
//             { new: true }
//         );

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         res.json({
//             success: true,
//             message: 'Product deactivated successfully'
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to delete product',
//             error: error.message
//         });
//     }
// };

// export const restockProduct = async (req, res) => {
//     try {
//         const { quantity, costPrice } = req.body;
//         const product = await Product.findById(req.params.id);

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         await product.restock(quantity, costPrice);

//         res.json({
//             success: true,
//             message: 'Product restocked successfully',
//             data: { product }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to restock product',
//             error: error.message
//         });
//     }
// };

// export const getLowStockProducts = async (req, res) => {
//     try {
//         const products = await Product.getLowStockProducts()
//             .populate('createdBy', 'firstName lastName');

//         res.json({
//             success: true,
//             data: { products }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch low stock products',
//             error: error.message
//         });
//     }
// };

// export const getProductCategories = async (req, res) => {
//     try {
//         const categories = await Product.distinct('category', { isActive: true });
        
//         res.json({
//             success: true,
//             data: { categories }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch categories',
//             error: error.message
//         });
//     }
// };

// controllers/productController.js
import Product from '../models/Product.js';

export const createProduct = async (req, res) => {
    try {
        const { 
            initialExpense, // New: capture initial expense details
            ...productData 
        } = req.body;

        const product = new Product({
            ...productData,
            createdBy: req.user.userId
        });

        // If there's initial stock, record it as an expense
        if (productData.quantityAvailable > 0 && productData.costPrice > 0) {
            const expenseData = {
                type: 'initial_purchase',
                quantity: productData.quantityAvailable,
                unitCost: productData.costPrice,
                paymentMethod: initialExpense?.paymentMethod || 'cash',
                paymentStatus: initialExpense?.paymentStatus || 'paid',
                reference: initialExpense?.reference,
                notes: initialExpense?.notes || 'Initial stock purchase'
            };
            
            await product.addExpense(expenseData, req.user.userId);
        } else {
            await product.save();
        }

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: { 
                product,
                expenseSummary: product.getExpenseSummary()
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Product with this name or SKU already exists'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Failed to create product',
            error: error.message
        });
    }
};

export const restockProduct = async (req, res) => {
    try {
        const { quantity, costPrice, ...expenseDetails } = req.body;
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        await product.restock(quantity, costPrice, expenseDetails, req.user.userId);

        res.json({
            success: true,
            message: 'Product restocked successfully',
            data: { 
                product,
                expenseSummary: product.getExpenseSummary()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to restock product',
            error: error.message
        });
    }
};

export const addProductExpense = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const expenseData = {
            ...req.body,
            type: req.body.type || 'additional_cost'
        };

        await product.addExpense(expenseData, req.user.userId);

        res.json({
            success: true,
            message: 'Expense added successfully',
            data: { 
                product,
                expenseSummary: product.getExpenseSummary()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to add expense',
            error: error.message
        });
    }
};

export const getProductExpenses = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('createdBy', 'firstName lastName')
            .populate('expenses.recordedBy', 'firstName lastName');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const { startDate, endDate, type } = req.query;
        
        // Filter expenses if date range or type provided
        let filteredExpenses = [...product.expenses];
        
        if (startDate || endDate) {
            filteredExpenses = filteredExpenses.filter(expense => {
                const expenseDate = new Date(expense.date);
                if (startDate && expenseDate < new Date(startDate)) return false;
                if (endDate && expenseDate > new Date(endDate)) return false;
                return true;
            });
        }
        
        if (type) {
            filteredExpenses = filteredExpenses.filter(expense => expense.type === type);
        }

        res.json({
            success: true,
            data: {
                productId: product.productId,
                name: product.name,
                totalExpenses: product.totalInvestment,
                averageCost: product.averageCost,
                currentStockValue: product.stockValue,
                expenses: filteredExpenses.sort((a, b) => b.date - a.date),
                summary: product.getExpenseSummary()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product expenses',
            error: error.message
        });
    }
};

export const getProductProfitAnalysis = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const analysis = {
            productInfo: {
                name: product.name,
                productId: product.productId,
                sku: product.sku
            },
            currentMetrics: {
                quantityAvailable: product.quantityAvailable,
                unitsSold: product.unitsSold,
                averageCost: product.averageCost || product.costPrice,
                currentSellingPrice: product.sellingPrice,
                profitPerUnit: product.profitPerUnit,
                profitMargin: product.profitMargin,
                stockValue: product.stockValue
            },
            investmentAnalysis: {
                totalInvested: product.totalInvestment,
                revenueFromSales: product.unitsSold * product.sellingPrice,
                costOfGoodsSold: product.unitsSold * (product.averageCost || product.costPrice),
                grossProfit: (product.unitsSold * product.sellingPrice) - 
                            (product.unitsSold * (product.averageCost || product.costPrice)),
                grossMargin: product.unitsSold > 0 ? 
                    (((product.unitsSold * product.sellingPrice) - 
                      (product.unitsSold * (product.averageCost || product.costPrice))) / 
                      (product.unitsSold * product.sellingPrice) * 100).toFixed(2) : 0
            },
            projectedReturns: {
                potentialRevenue: product.quantityAvailable * product.sellingPrice,
                expectedProfit: (product.quantityAvailable * product.sellingPrice) - 
                               (product.quantityAvailable * (product.averageCost || product.costPrice)),
                returnOnInvestment: product.totalInvestment > 0 ?
                    (((product.quantityAvailable * product.sellingPrice) - 
                      (product.quantityAvailable * (product.averageCost || product.costPrice))) / 
                      product.totalInvestment * 100).toFixed(2) : 0
            },
            expenseBreakdown: product.getExpenseSummary()
        };

        res.json({
            success: true,
            data: analysis
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to analyze product profitability',
            error: error.message
        });
    }
};

export const updateProductExpense = async (req, res) => {
    try {
        const { expenseId } = req.params;
        const updates = req.body;
        
        const product = await Product.findOneAndUpdate(
            { 'expenses._id': expenseId },
            { 
                $set: {
                    'expenses.$.unitCost': updates.unitCost,
                    'expenses.$.paymentMethod': updates.paymentMethod,
                    'expenses.$.paymentStatus': updates.paymentStatus,
                    'expenses.$.reference': updates.reference,
                    'expenses.$.notes': updates.notes
                }
            },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        // Recalculate totals
        const totalQuantity = product.expenses.reduce((sum, exp) => sum + exp.quantity, 0);
        const totalCost = product.expenses.reduce((sum, exp) => sum + exp.totalCost, 0);
        product.averageCost = totalCost / totalQuantity;
        product.totalInvestment = totalCost;
        await product.save();

        res.json({
            success: true,
            message: 'Expense updated successfully',
            data: { product }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update expense',
            error: error.message
        });
    }
};