import * as analyticsService from '../services/analyticsService.js';

export const getAnalytics = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const analytics = await analyticsService.getAnalytics(period);

        res.json({
            success: true,
            message: `${period.charAt(0).toUpperCase() + period.slice(1)} analytics retrieved successfully`,
            analytics
        });

    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving analytics'
        });
    }
};

export const getTotalSales = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const totalSales = await analyticsService.getTotalSales(period);

        res.json({
            success: true,
            message: `${period.charAt(0).toUpperCase() + period.slice(1)} total sales retrieved successfully`,
            totalSales
        });

    } catch (error) {
        console.error('Get total sales error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving total sales'
        });
    }
};

export const getTopProducts = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const topProducts = await analyticsService.getTopProducts(period);

        res.json({
            success: true,
            message: `Top 10 products for ${period} period retrieved successfully`,
            topProducts
        });

    } catch (error) {
        console.error('Get top products error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving top products'
        });
    }
};

export const getCashierSales = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const cashierSales = await analyticsService.getCashierSales(period);

        res.json({
            success: true,
            message: `Cashier sales for ${period} period retrieved successfully`,
            cashierSales
        });

    } catch (error) {
        console.error('Get cashier sales error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving cashier sales'
        });
    }
};

export const getSalesTrends = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const trends = await analyticsService.getSalesTrends(period);

        res.json({
            success: true,
            message: `Sales trends for ${period} period retrieved successfully`,
            trends
        });

    } catch (error) {
        console.error('Get sales trends error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving sales trends'
        });
    }
};
export const getPosTotals = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const posTotals = await analyticsService.getPosTotals(period);

        res.json({
            success: true,
            message: `POS service totals for ${period} period retrieved successfully`,
            posTotals
        });

    } catch (error) {
        console.error('Get POS totals error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving POS totals'
        });
    }
};

export const getPaymentMethodAnalysis = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const analysis = await analyticsService.getPaymentMethodAnalysis(period);

        res.json({
            success: true,
            message: `Payment method analysis for ${period} period retrieved successfully`,
            analysis
        });

    } catch (error) {
        console.error('Get payment method analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving payment method analysis'
        });
    }
};

export const getCombinedCashAnalytics = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const cashAnalytics = await analyticsService.getCombinedCashAnalytics(period);

        res.json({
            success: true,
            message: `Combined cash analytics for ${period} period retrieved successfully`,
            cashAnalytics
        });

    } catch (error) {
        console.error('Get combined cash analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving combined cash analytics'
        });
    }
};

export const getCombinedPosAnalytics = async (req, res) => {
    try {
        const { period } = req.params;
        
        if (!['daily', 'weekly', 'monthly', 'yearly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid period. Use: daily, weekly, monthly, or yearly'
            });
        }

        const posAnalytics = await analyticsService.getCombinedPosAnalytics(period);

        res.json({
            success: true,
            message: `Combined POS analytics for ${period} period retrieved successfully`,
            posAnalytics
        });

    } catch (error) {
        console.error('Get combined POS analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while retrieving combined POS analytics'
        });
    }
};

// In your analyticsController.js
export const getCashierDailyAnalytics = async (req, res) => {
  try {
    const cashierId = req.user.id; // Get logged-in cashier ID
    
    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get cashier's sales for today
    const todaySales = await Sale.find({
      soldBy: cashierId,
      createdAt: {
        $gte: today,
        $lt: tomorrow
      }
    });

    // Calculate metrics
    const totalRevenue = todaySales.reduce((sum, sale) => sum + (sale.totalAmount || 0), 0);
    const totalTransactions = todaySales.length;
    
    // Get unique customers (if you have customer data)
    const uniqueCustomers = [...new Set(todaySales.map(sale => sale.customer?.toString()).filter(Boolean))];

    res.status(200).json({
      success: true,
      analytics: {
        totalRevenue,
        totalTransactions,
        customersServed: uniqueCustomers.length,
        todaySales: todaySales.slice(0, 5) // Return recent sales
      }
    });
  } catch (error) {
    console.error('Error fetching cashier analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
      error: error.message
    });
  }
};
