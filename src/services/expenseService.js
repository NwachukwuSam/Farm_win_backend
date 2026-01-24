import Expense from '../models/Expense.js';

export const createExpense = async (expenseData, userId) => {
  const expense = new Expense({
    ...expenseData,
    createdBy: userId
  });
  
  await expense.save();
  return expense;
};

export const getExpenseById = async (expenseId) => {
  const expense = await Expense.findOne({ expenseId })
    .populate('createdBy', 'firstName lastName email role')
    .populate('approvedBy', 'firstName lastName email')
    .populate('paidBy', 'firstName lastName email');
  
  if (!expense) {
    throw new Error('Expense not found');
  }
  
  return expense;
};

export const getAllExpenses = async (filters = {}, page = 1, limit = 10, sortBy = '-createdAt') => {
  const query = {};
  
  // Apply filters
  if (filters.expenseType) query.expenseType = filters.expenseType;
  if (filters.status) query.status = filters.status;
  if (filters.department) query.department = filters.department;
  if (filters.paymentMethod) query.paymentMethod = filters.paymentMethod;
  if (filters.createdBy) query.createdBy = filters.createdBy;
  if (filters.isRecurring !== undefined) query.isRecurring = filters.isRecurring;
  
  // Date range filter
  if (filters.startDate || filters.endDate) {
    query.expenseDate = {};
    if (filters.startDate) {
      query.expenseDate.$gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      query.expenseDate.$lte = new Date(filters.endDate);
    }
  }
  
  // Amount range filter
  if (filters.minAmount || filters.maxAmount) {
    query.amount = {};
    if (filters.minAmount) {
      query.amount.$gte = parseFloat(filters.minAmount);
    }
    if (filters.maxAmount) {
      query.amount.$lte = parseFloat(filters.maxAmount);
    }
  }
  
  // Search by description or vendor name
  if (filters.search) {
    query.$or = [
      { description: { $regex: filters.search, $options: 'i' } },
      { vendorName: { $regex: filters.search, $options: 'i' } },
      { expenseId: { $regex: filters.search, $options: 'i' } }
    ];
  }
  
  const skip = (page - 1) * limit;
  
  const [expenses, total] = await Promise.all([
    Expense.find(query)
      .populate('createdBy', 'firstName lastName email role')
      .populate('approvedBy', 'firstName lastName email')
      .populate('paidBy', 'firstName lastName email')
      .sort(sortBy)
      .skip(skip)
      .limit(limit),
    Expense.countDocuments(query)
  ]);
  
  const totalPages = Math.ceil(total / limit);
  
  return {
    expenses,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

export const updateExpense = async (expenseId, updateData, userId) => {
  const expense = await Expense.findOne({ expenseId });
  
  if (!expense) {
    throw new Error('Expense not found');
  }
  
  // Check if user is authorized to update
  if (expense.createdBy.toString() !== userId.toString()) {
    throw new Error('Not authorized to update this expense');
  }
  
  // Don't allow updating certain fields if expense is already approved/paid
  if (['Approved', 'Paid'].includes(expense.status)) {
    delete updateData.amount;
    delete updateData.expenseType;
    delete updateData.description;
  }
  
  Object.assign(expense, updateData);
  await expense.save();
  
  return expense;
};

export const deleteExpense = async (expenseId, userId) => {
  const expense = await Expense.findOne({ expenseId });
  
  if (!expense) {
    throw new Error('Expense not found');
  }
  
  // Check if user is authorized to delete
  if (expense.createdBy.toString() !== userId.toString()) {
    throw new Error('Not authorized to delete this expense');
  }
  
  // Don't allow deleting approved or paid expenses
  if (['Approved', 'Paid'].includes(expense.status)) {
    throw new Error('Cannot delete approved or paid expenses');
  }
  
  await expense.deleteOne();
  return { message: 'Expense deleted successfully' };
};

export const approveExpense = async (expenseId, userId) => {
  const expense = await Expense.findOne({ expenseId });
  
  if (!expense) {
    throw new Error('Expense not found');
  }
  
  if (expense.status !== 'Pending') {
    throw new Error(`Expense is already ${expense.status}`);
  }
  
  await expense.approve(userId);
  return expense;
};

export const markAsPaid = async (expenseId, userId) => {
  const expense = await Expense.findOne({ expenseId });
  
  if (!expense) {
    throw new Error('Expense not found');
  }
  
  if (expense.status !== 'Approved') {
    throw new Error('Expense must be approved before marking as paid');
  }
  
  await expense.markAsPaid(userId);
  return expense;
};

export const rejectExpense = async (expenseId, reason = '') => {
  const expense = await Expense.findOne({ expenseId });
  
  if (!expense) {
    throw new Error('Expense not found');
  }
  
  if (expense.status !== 'Pending') {
    throw new Error(`Expense is already ${expense.status}`);
  }
  
  await expense.reject();
  return expense;
};

export const getExpenseStatistics = async (filters = {}) => {
  const stats = await Expense.getStatistics(filters);
  
  // Get top expenses by amount
  const topExpenses = await Expense.find(filters)
    .sort({ amount: -1 })
    .limit(5)
    .populate('createdBy', 'firstName lastName')
    .select('expenseId description amount expenseType status expenseDate');
  
  // Get monthly summary
  const currentYear = new Date().getFullYear();
  const monthlySummary = await Expense.getMonthlySummary(currentYear);
  
  // Get expenses by type for current month
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
  const expensesByType = await Expense.getByType(startOfMonth, endOfMonth);
  
  return {
    ...stats,
    topExpenses,
    monthlySummary,
    expensesByType
  };
};

export const getRecurringExpenses = async () => {
  const expenses = await Expense.find({ 
    isRecurring: true,
    'recurrence.nextDue': { $lte: new Date(new Date().setDate(new Date().getDate() + 7)) }
  })
    .populate('createdBy', 'firstName lastName email')
    .sort({ 'recurrence.nextDue': 1 });
  
  return expenses;
};

export const createRecurringExpense = async (expenseData, userId, recurrence) => {
  const expense = new Expense({
    ...expenseData,
    createdBy: userId,
    isRecurring: true,
    recurrence
  });
  
  await expense.save();
  return expense;
};

export const exportExpensesToCSV = async (filters = {}) => {
  const expenses = await Expense.find(filters)
    .populate('createdBy', 'firstName lastName email')
    .populate('approvedBy', 'firstName lastName')
    .populate('paidBy', 'firstName lastName')
    .sort({ expenseDate: -1 });
  
  // Convert to CSV format
  const headers = [
    'Expense ID',
    'Date',
    'Type',
    'Description',
    'Amount',
    'Payment Method',
    'Status',
    'Department',
    'Vendor',
    'Created By',
    'Approved By',
    'Paid By',
    'Notes'
  ];
  
  const rows = expenses.map(expense => [
    expense.expenseId,
    expense.expenseDate.toISOString().split('T')[0],
    expense.expenseType,
    expense.description,
    expense.amount,
    expense.paymentMethod,
    expense.status,
    expense.department,
    expense.vendorName || '',
    expense.createdBy ? `${expense.createdBy.firstName} ${expense.createdBy.lastName}` : '',
    expense.approvedBy ? `${expense.approvedBy.firstName} ${expense.approvedBy.lastName}` : '',
    expense.paidBy ? `${expense.paidBy.firstName} ${expense.paidBy.lastName}` : '',
    expense.notes || ''
  ]);
  
  return { headers, rows };
};