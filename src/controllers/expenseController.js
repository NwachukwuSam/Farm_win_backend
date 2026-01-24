import * as expenseService from '../services/expenseService.js';

export const createExpense = async (req, res) => {
  try {
    const { 
      expenseType, 
      amount, 
      description, 
      paymentMethod,
      expenseDate,
      receiptNumber,
      vendorName,
      vendorContact,
      attachment,
      department,
      notes,
      isRecurring,
      recurrence
    } = req.body;

    // Validate required fields
    if (!expenseType || !amount || !description || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Please provide expense type, amount, description, and payment method'
      });
    }

    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a positive number'
      });
    }

    const expenseData = {
      expenseType,
      amount: parseFloat(amount),
      description,
      paymentMethod,
      expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
      receiptNumber,
      vendorName,
      vendorContact,
      attachment,
      department: department || 'General',
      notes,
      isRecurring: isRecurring || false,
      recurrence
    };

    const expense = await expenseService.createExpense(expenseData, req.user.id);

    res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      expense
    });

  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create expense'
    });
  }
};

export const getExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const expense = await expenseService.getExpenseById(expenseId);

    res.json({
      success: true,
      expense
    });

  } catch (error) {
    console.error('Get expense error:', error);
    
    if (error.message === 'Expense not found') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch expense'
    });
  }
};

export const getAllExpenses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = '-createdAt',
      expenseType,
      status,
      department,
      paymentMethod,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      search,
      createdBy,
      isRecurring
    } = req.query;

    const filters = {};
    if (expenseType) filters.expenseType = expenseType;
    if (status) filters.status = status;
    if (department) filters.department = department;
    if (paymentMethod) filters.paymentMethod = paymentMethod;
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (minAmount) filters.minAmount = minAmount;
    if (maxAmount) filters.maxAmount = maxAmount;
    if (search) filters.search = search;
    if (createdBy) filters.createdBy = createdBy;
    if (isRecurring !== undefined) filters.isRecurring = isRecurring === 'true';

    const result = await expenseService.getAllExpenses(
      filters,
      parseInt(page),
      parseInt(limit),
      sortBy
    );

    res.json({
      success: true,
      data: result.expenses,
      pagination: result.pagination
    });

  } catch (error) {
    console.error('Get all expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses'
    });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const updateData = req.body;

    const expense = await expenseService.updateExpense(expenseId, updateData, req.user.id);

    res.json({
      success: true,
      message: 'Expense updated successfully',
      expense
    });

  } catch (error) {
    console.error('Update expense error:', error);
    
    if (error.message === 'Expense not found') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    if (error.message === 'Not authorized to update this expense') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this expense'
      });
    }
    
    if (error.message.includes('Cannot delete approved or paid expenses')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update expense'
    });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const result = await expenseService.deleteExpense(expenseId, req.user.id);

    res.json({
      success: true,
      message: result.message
    });

  } catch (error) {
    console.error('Delete expense error:', error);
    
    if (error.message === 'Expense not found') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    if (error.message === 'Not authorized to delete this expense') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this expense'
      });
    }
    
    if (error.message.includes('Cannot delete approved or paid expenses')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to delete expense'
    });
  }
};

export const approveExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const expense = await expenseService.approveExpense(expenseId, req.user.id);

    res.json({
      success: true,
      message: 'Expense approved successfully',
      expense
    });

  } catch (error) {
    console.error('Approve expense error:', error);
    
    if (error.message === 'Expense not found') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    if (error.message.includes('Expense is already')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to approve expense'
    });
  }
};

export const markAsPaid = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const expense = await expenseService.markAsPaid(expenseId, req.user.id);

    res.json({
      success: true,
      message: 'Expense marked as paid successfully',
      expense
    });

  } catch (error) {
    console.error('Mark as paid error:', error);
    
    if (error.message === 'Expense not found') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    if (error.message === 'Expense must be approved before marking as paid') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to mark expense as paid'
    });
  }
};

export const rejectExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const { reason } = req.body;

    const expense = await expenseService.rejectExpense(expenseId, reason);

    res.json({
      success: true,
      message: 'Expense rejected successfully',
      expense
    });

  } catch (error) {
    console.error('Reject expense error:', error);
    
    if (error.message === 'Expense not found') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    if (error.message.includes('Expense is already')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to reject expense'
    });
  }
};

export const getExpenseStatistics = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      expenseType,
      department,
      status
    } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (expenseType) filters.expenseType = expenseType;
    if (department) filters.department = department;
    if (status) filters.status = status;

    const statistics = await expenseService.getExpenseStatistics(filters);

    res.json({
      success: true,
      statistics
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
};

export const getRecurringExpenses = async (req, res) => {
  try {
    const expenses = await expenseService.getRecurringExpenses();

    res.json({
      success: true,
      expenses
    });

  } catch (error) {
    console.error('Get recurring expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recurring expenses'
    });
  }
};

export const createRecurringExpense = async (req, res) => {
  try {
    const { 
      expenseType, 
      amount, 
      description, 
      paymentMethod,
      recurrence
    } = req.body;

    if (!expenseType || !amount || !description || !paymentMethod || !recurrence) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields including recurrence details'
      });
    }

    if (!recurrence.frequency || !recurrence.nextDue) {
      return res.status(400).json({
        success: false,
        message: 'Recurrence must include frequency and next due date'
      });
    }

    const expenseData = {
      expenseType,
      amount: parseFloat(amount),
      description,
      paymentMethod,
      expenseDate: recurrence.nextDue,
      department: req.body.department || 'General',
      notes: req.body.notes
    };

    const expense = await expenseService.createRecurringExpense(
      expenseData, 
      req.user.id, 
      recurrence
    );

    res.status(201).json({
      success: true,
      message: 'Recurring expense created successfully',
      expense
    });

  } catch (error) {
    console.error('Create recurring expense error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create recurring expense'
    });
  }
};

export const exportExpenses = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      expenseType,
      department,
      status
    } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (expenseType) filters.expenseType = expenseType;
    if (department) filters.department = department;
    if (status) filters.status = status;

    const { headers, rows } = await expenseService.exportExpensesToCSV(filters);

    // Convert to CSV string
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Set headers for file download
    const filename = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Export expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export expenses'
    });
  }
};