// import Product from '../models/Product.js';

// export const createProduct = async (req, res) => {
//     try {
//         const { 
//             initialExpense, 
//             ...productData 
//         } = req.body;

//         const product = new Product({
//             ...productData,
//             createdBy: req.user.userId
//         });

//         // If there's initial stock, record it as an expense
//         if (productData.quantityAvailable > 0 && productData.costPrice > 0) {
//             const expenseData = {
//                 type: 'initial_purchase',
//                 quantity: productData.quantityAvailable,
//                 unitCost: productData.costPrice,
//                 paymentMethod: initialExpense?.paymentMethod || 'cash',
//                 paymentStatus: initialExpense?.paymentStatus || 'paid',
//                 reference: initialExpense?.reference,
//                 notes: initialExpense?.notes || 'Initial stock purchase'
//             };
            
//             await product.addExpense(expenseData, req.user.userId);
//         } else {
//             await product.save();
//         }

//         res.status(201).json({
//             success: true,
//             message: 'Product created successfully',
//             data: { 
//                 product,
//                 expenseSummary: product.getExpenseSummary()
//             }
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

// export const restockProduct = async (req, res) => {
//     try {
//         const { quantity, costPrice, ...expenseDetails } = req.body;
//         const product = await Product.findById(req.params.id);

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         await product.restock(quantity, costPrice, expenseDetails, req.user.userId);

//         res.json({
//             success: true,
//             message: 'Product restocked successfully',
//             data: { 
//                 product,
//                 expenseSummary: product.getExpenseSummary()
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to restock product',
//             error: error.message
//         });
//     }
// };

// export const addProductExpense = async (req, res) => {
//     try {
//         const product = await Product.findById(req.params.id);

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         const expenseData = {
//             ...req.body,
//             type: req.body.type || 'additional_cost'
//         };

//         await product.addExpense(expenseData, req.user.userId);

//         res.json({
//             success: true,
//             message: 'Expense added successfully',
//             data: { 
//                 product,
//                 expenseSummary: product.getExpenseSummary()
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to add expense',
//             error: error.message
//         });
//     }
// };

// export const getProductExpenses = async (req, res) => {
//     try {
//         const product = await Product.findById(req.params.id)
//             .populate('createdBy', 'firstName lastName')
//             .populate('expenses.recordedBy', 'firstName lastName');

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         const { startDate, endDate, type } = req.query;
        
//         // Filter expenses if date range or type provided
//         let filteredExpenses = [...product.expenses];
        
//         if (startDate || endDate) {
//             filteredExpenses = filteredExpenses.filter(expense => {
//                 const expenseDate = new Date(expense.date);
//                 if (startDate && expenseDate < new Date(startDate)) return false;
//                 if (endDate && expenseDate > new Date(endDate)) return false;
//                 return true;
//             });
//         }
        
//         if (type) {
//             filteredExpenses = filteredExpenses.filter(expense => expense.type === type);
//         }

//         res.json({
//             success: true,
//             data: {
//                 productId: product.productId,
//                 name: product.name,
//                 totalExpenses: product.totalInvestment,
//                 averageCost: product.averageCost,
//                 currentStockValue: product.stockValue,
//                 expenses: filteredExpenses.sort((a, b) => b.date - a.date),
//                 summary: product.getExpenseSummary()
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch product expenses',
//             error: error.message
//         });
//     }
// };

// export const getProductProfitAnalysis = async (req, res) => {
//     try {
//         const product = await Product.findById(req.params.id);

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         const analysis = {
//             productInfo: {
//                 name: product.name,
//                 productId: product.productId,
//                 sku: product.sku
//             },
//             currentMetrics: {
//                 quantityAvailable: product.quantityAvailable,
//                 unitsSold: product.unitsSold,
//                 averageCost: product.averageCost || product.costPrice,
//                 currentSellingPrice: product.sellingPrice,
//                 profitPerUnit: product.profitPerUnit,
//                 profitMargin: product.profitMargin,
//                 stockValue: product.stockValue
//             },
//             investmentAnalysis: {
//                 totalInvested: product.totalInvestment,
//                 revenueFromSales: product.unitsSold * product.sellingPrice,
//                 costOfGoodsSold: product.unitsSold * (product.averageCost || product.costPrice),
//                 grossProfit: (product.unitsSold * product.sellingPrice) - 
//                             (product.unitsSold * (product.averageCost || product.costPrice)),
//                 grossMargin: product.unitsSold > 0 ? 
//                     (((product.unitsSold * product.sellingPrice) - 
//                       (product.unitsSold * (product.averageCost || product.costPrice))) / 
//                       (product.unitsSold * product.sellingPrice) * 100).toFixed(2) : 0
//             },
//             projectedReturns: {
//                 potentialRevenue: product.quantityAvailable * product.sellingPrice,
//                 expectedProfit: (product.quantityAvailable * product.sellingPrice) - 
//                                (product.quantityAvailable * (product.averageCost || product.costPrice)),
//                 returnOnInvestment: product.totalInvestment > 0 ?
//                     (((product.quantityAvailable * product.sellingPrice) - 
//                       (product.quantityAvailable * (product.averageCost || product.costPrice))) / 
//                       product.totalInvestment * 100).toFixed(2) : 0
//             },
//             expenseBreakdown: product.getExpenseSummary()
//         };

//         res.json({
//             success: true,
//             data: analysis
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to analyze product profitability',
//             error: error.message
//         });
//     }
// };

// export const updateProductExpense = async (req, res) => {
//     try {
//         const { expenseId } = req.params;
//         const updates = req.body;
        
//         const product = await Product.findOneAndUpdate(
//             { 'expenses._id': expenseId },
//             { 
//                 $set: {
//                     'expenses.$.unitCost': updates.unitCost,
//                     'expenses.$.paymentMethod': updates.paymentMethod,
//                     'expenses.$.paymentStatus': updates.paymentStatus,
//                     'expenses.$.reference': updates.reference,
//                     'expenses.$.notes': updates.notes
//                 }
//             },
//             { new: true }
//         );

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Expense not found'
//             });
//         }

//         // Recalculate totals
//         const totalQuantity = product.expenses.reduce((sum, exp) => sum + exp.quantity, 0);
//         const totalCost = product.expenses.reduce((sum, exp) => sum + exp.totalCost, 0);
//         product.averageCost = totalCost / totalQuantity;
//         product.totalInvestment = totalCost;
//         await product.save();

//         res.json({
//             success: true,
//             message: 'Expense updated successfully',
//             data: { product }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to update expense',
//             error: error.message
//         });
//     }
// };
// export
//  const getAllProducts = async (req, res) => {
//     try {
//         const { category, search, lowStock } = req.query;
//         let query = {};

//         if (category) {
//             query.category = category;
//         }

//         if (search) {
//             query.$or = [
//                 { name: { $regex: search, $options: 'i' } },
//                 { sku: { $regex: search, $options: 'i' } },
//                 { productId: { $regex: search, $options: 'i' } }
//             ];
//         }

//         if (lowStock === 'true') {
//             query.$expr = { $lte: ['$quantityAvailable', '$reorderLevel'] };
//         }

//         const products = await Product.find(query)
//             .populate('createdBy', 'firstName lastName')
//             .sort({ createdAt: -1 });

//         res.json({
//             success: true,
//             data: { products }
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
//             { $set: req.body },
//             { new: true, runValidators: true }
//         );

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
//         const product = await Product.findByIdAndDelete(req.params.id);

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found'
//             });
//         }

//         res.json({
//             success: true,
//             message: 'Product deleted successfully'
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Failed to delete product',
//             error: error.message
//         });
//     }
// };

// export const getLowStockProducts = async (req, res) => {
//     try {
//         const products = await Product.find({
//             $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] }
//         })
//         .populate('createdBy', 'firstName lastName')
//         .sort({ quantityAvailable: 1 });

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
//         const categories = await Product.distinct('category');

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

import Product from '../models/Product.js';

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

// ─── Create Product ───────────────────────────────────────────────────────────

export const createProduct = async (req, res) => {
    try {
        const { extraCosts, ...productData } = req.body;

        const product = new Product({
            ...productData,
            createdBy: req.user.userId,
        });

        // Attach any extra costs provided at creation time
        const sanitised = sanitiseExtraCosts(extraCosts);
        if (sanitised.length > 0) {
            sanitised.forEach((c) =>
                product.extraCosts.push({ ...c, recordedBy: req.user.userId })
            );
        }

        product._recalcFinancials();
        await product.save();

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: {
                product,
                financialSummary: product.getFinancialSummary(),
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'A product with this name or SKU already exists',
            });
        }
        res.status(500).json({
            success: false,
            message: 'Failed to create product',
            error: error.message,
        });
    }
};

// ─── Get All Products ─────────────────────────────────────────────────────────

export const getAllProducts = async (req, res) => {
    try {
        const { category, search, lowStock, page = 1, limit = 50 } = req.query;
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
        const total = await Product.countDocuments(query);

        const products = await Product.find(query)
            .populate('createdBy', 'firstName lastName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total,
                },
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch products',
            error: error.message,
        });
    }
};

// ─── Get Single Product ───────────────────────────────────────────────────────

export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('createdBy', 'firstName lastName')
            .populate('extraCosts.recordedBy', 'firstName lastName');

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({
            success: true,
            data: {
                product,
                financialSummary: product.getFinancialSummary(),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product',
            error: error.message,
        });
    }
};

// ─── Update Product (price, reorder level, etc.) ─────────────────────────────

export const updateProduct = async (req, res) => {
    try {
        // Prevent direct overwrite of computed fields
        const { totalExtraCosts, totalInvestment, extraCosts, ...safeUpdates } = req.body;

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: safeUpdates },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Recalc after any cost-price/quantity change
        product._recalcFinancials();
        await product.save();

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: { product },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update product',
            error: error.message,
        });
    }
};

// ─── Delete Product ───────────────────────────────────────────────────────────

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete product',
            error: error.message,
        });
    }
};

// ─── Restock Product ──────────────────────────────────────────────────────────

export const restockProduct = async (req, res) => {
    try {
        const { quantity, costPrice } = req.body;

        if (!quantity || parseInt(quantity) <= 0) {
            return res.status(400).json({ success: false, message: 'quantity must be a positive number' });
        }

        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        await product.restock(parseInt(quantity), costPrice ? parseFloat(costPrice) : null);

        res.json({
            success: true,
            message: 'Product restocked successfully',
            data: {
                product,
                financialSummary: product.getFinancialSummary(),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to restock product',
            error: error.message,
        });
    }
};

// ─── Add Extra Costs to a Product ────────────────────────────────────────────

export const addExtraCosts = async (req, res) => {
    try {
        const { extraCosts } = req.body;
        const sanitised = sanitiseExtraCosts(extraCosts);

        if (sanitised.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid extra costs provided. Each cost needs a label and a positive amount.',
            });
        }

        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        await product.addExtraCosts(sanitised, req.user.userId);

        res.json({
            success: true,
            message: `${sanitised.length} extra cost(s) added successfully`,
            data: {
                product,
                financialSummary: product.getFinancialSummary(),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to add extra costs',
            error: error.message,
        });
    }
};

// ─── Remove a Single Extra Cost ───────────────────────────────────────────────

export const removeExtraCost = async (req, res) => {
    try {
        const { extraCostId } = req.params;

        const product = await Product.findOne({ 'extraCosts._id': extraCostId });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Extra cost not found' });
        }

        await product.removeExtraCost(extraCostId);

        res.json({
            success: true,
            message: 'Extra cost removed successfully',
            data: {
                product,
                financialSummary: product.getFinancialSummary(),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to remove extra cost',
            error: error.message,
        });
    }
};

// ─── Get Extra Costs for a Product ───────────────────────────────────────────

export const getExtraCosts = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('extraCosts.recordedBy', 'firstName lastName');

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const { startDate, endDate, label } = req.query;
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

        res.json({
            success: true,
            data: {
                productId: product.productId,
                name: product.name,
                extraCosts: costs.sort((a, b) => new Date(b.date) - new Date(a.date)),
                financialSummary: product.getFinancialSummary(),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch extra costs',
            error: error.message,
        });
    }
};

// ─── Profit Analysis ──────────────────────────────────────────────────────────

export const getProductProfitAnalysis = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const revenue = product.unitsSold * product.sellingPrice;
        const cogs = product.unitsSold * product.costPrice;

        const analysis = {
            productInfo: {
                name: product.name,
                productId: product.productId,
                sku: product.sku,
            },
            currentMetrics: {
                quantityAvailable: product.quantityAvailable,
                unitsSold: product.unitsSold,
                costPrice: product.costPrice,
                sellingPrice: product.sellingPrice,
                profitPerUnit: product.profitPerUnit,
                profitMargin: product.profitMargin,
                stockValue: product.stockValue,
            },
            investmentAnalysis: {
                stockCost: product.stockValue,
                totalExtraCosts: product.totalExtraCosts,
                totalInvestment: product.totalInvestment,
                revenueFromSales: revenue,
                costOfGoodsSold: cogs,
                grossProfit: revenue - cogs,
                grossMargin: revenue > 0
                    ? (((revenue - cogs) / revenue) * 100).toFixed(2)
                    : 0,
            },
            projectedReturns: {
                potentialRevenue: product.quantityAvailable * product.sellingPrice,
                expectedProfit:
                    product.quantityAvailable * product.sellingPrice -
                    product.quantityAvailable * product.costPrice,
            },
            extraCostBreakdown: product.getFinancialSummary().extraCostsByLabel,
        };

        res.json({ success: true, data: analysis });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to analyse product profitability',
            error: error.message,
        });
    }
};

// ─── Low Stock ────────────────────────────────────────────────────────────────

export const getLowStockProducts = async (req, res) => {
    try {
        const products = await Product.find({
            $expr: { $lte: ['$quantityAvailable', '$reorderLevel'] },
        })
            .populate('createdBy', 'firstName lastName')
            .sort({ quantityAvailable: 1 });

        res.json({ success: true, data: { products } });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch low stock products',
            error: error.message,
        });
    }
};

// ─── Categories ───────────────────────────────────────────────────────────────

export const getProductCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json({ success: true, data: { categories } });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message,
        });
    }
};