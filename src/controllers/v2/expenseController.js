import Expense from '../../models/v2/Expense.js';

export const createExpense = async (req, res) => {
    try {
        const expenseData = {
            ...req.body,
            createdBy: req.user.userId
        };

        const expense = new Expense(expenseData);
        await expense.save();

        const populatedExpense = await Expense.findById(expense._id)
            .populate('createdBy', 'firstName lastName')
            .populate('relatedSale', 'transactionId totalAmount');

        res.status(201).json({
            success: true,
            message: 'Expense created successfully',
            data: { expense: populatedExpense }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create expense',
            error: error.message
        });
    }
};

export const getAllExpenses = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20, 
            startDate, 
            endDate, 
            category, 
            status,
            department,
            createdBy
        } = req.query;

        const filter = {};
        
        if (startDate && endDate) {
            filter.expenseDate = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }
        
        if (category) filter.category = category;
        if (status) filter.status = status;
        if (department) filter.department = department;
        if (createdBy) filter.createdBy = createdBy;

        const expenses = await Expense.find(filter)
            .populate('createdBy', 'firstName lastName')
            .populate('approvedBy', 'firstName lastName')
            .populate('paidBy', 'firstName lastName')
            .populate('relatedSale', 'transactionId totalAmount')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Expense.countDocuments(filter);

        res.json({
            success: true,
            data: {
                expenses,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch expenses',
            error: error.message
        });
    }
};

export const getExpense = async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id)
            .populate('createdBy', 'firstName lastName')
            .populate('approvedBy', 'firstName lastName')
            .populate('paidBy', 'firstName lastName')
            .populate('relatedSale', 'transactionId totalAmount');

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        res.json({
            success: true,
            data: { expense }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch expense',
            error: error.message
        });
    }
};

export const updateExpense = async (req, res) => {
    try {
        const expense = await Expense.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('createdBy', 'firstName lastName')
         .populate('approvedBy', 'firstName lastName')
         .populate('paidBy', 'firstName lastName')
         .populate('relatedSale', 'transactionId totalAmount');

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        res.json({
            success: true,
            message: 'Expense updated successfully',
            data: { expense }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update expense',
            error: error.message
        });
    }
};

export const deleteExpense = async (req, res) => {
    try {
        const expense = await Expense.findByIdAndDelete(req.params.id);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        res.json({
            success: true,
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete expense',
            error: error.message
        });
    }
};

export const approveExpense = async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        if (expense.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending expenses can be approved'
            });
        }

        await expense.approve(req.user.userId);

        const updatedExpense = await Expense.findById(expense._id)
            .populate('createdBy', 'firstName lastName')
            .populate('approvedBy', 'firstName lastName');

        res.json({
            success: true,
            message: 'Expense approved successfully',
            data: { expense: updatedExpense }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to approve expense',
            error: error.message
        });
    }
};

export const markExpenseAsPaid = async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        if (expense.status !== 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Only approved expenses can be marked as paid'
            });
        }

        await expense.markAsPaid(req.user.userId);

        const updatedExpense = await Expense.findById(expense._id)
            .populate('createdBy', 'firstName lastName')
            .populate('approvedBy', 'firstName lastName')
            .populate('paidBy', 'firstName lastName');

        res.json({
            success: true,
            message: 'Expense marked as paid successfully',
            data: { expense: updatedExpense }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to mark expense as paid',
            error: error.message
        });
    }
};

export const rejectExpense = async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        if (expense.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending expenses can be rejected'
            });
        }

        await expense.reject();

        const updatedExpense = await Expense.findById(expense._id)
            .populate('createdBy', 'firstName lastName');

        res.json({
            success: true,
            message: 'Expense rejected successfully',
            data: { expense: updatedExpense }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to reject expense',
            error: error.message
        });
    }
};

export const getExpenseAnalytics = async (req, res) => {
    try {
        const { startDate, endDate, category, department } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const filters = {};
        if (category) filters.category = category;
        if (department) filters.department = department;

        const analytics = await Expense.getExpenseAnalytics(startDate, endDate, filters);

        res.json({
            success: true,
            data: { analytics }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch expense analytics',
            error: error.message
        });
    }
};

export const getExpensesByCategory = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const expensesByCategory = await Expense.getExpensesByCategory(startDate, endDate);

        res.json({
            success: true,
            data: { expensesByCategory }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch expenses by category',
            error: error.message
        });
    }
};

export const getMonthlyExpenses = async (req, res) => {
    try {
        const { year } = req.query;
        const targetYear = year ? parseInt(year) : new Date().getFullYear();

        const monthlyExpenses = await Expense.getMonthlyExpenses(targetYear);

        res.json({
            success: true,
            data: { monthlyExpenses }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch monthly expenses',
            error: error.message
        });
    }
};