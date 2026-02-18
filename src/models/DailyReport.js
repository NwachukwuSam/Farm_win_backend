import mongoose from 'mongoose';

const dailyReportSchema = new mongoose.Schema({
    date: { // yyyy-mm-dd string for easy querying
        type: String,
        required: true,
        unique: true,
        index: true
    },
    displayDate: String,
    totalSales: { type: Number, default: 0 },
    totalProfit: { type: Number, default: 0 },
    totalTransactions: { type: Number, default: 0 },
    totalItems: { type: Number, default: 0 },
    profitMargin: { type: Number, default: 0 },
    paymentBreakdown: {
        cash: { type: Number, default: 0 },
        pos: { type: Number, default: 0 },
        transfer: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    topItems: [
        {
            name: String,
            quantity: Number,
            revenue: Number,
            profit: Number
        }
    ],
    cashiers: [
        {
            name: String,
            sales: Number,
            transactions: Number
        }
    ]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// virtual to compute profit margin if missing
dailyReportSchema.virtual('computedProfitMargin').get(function () {
    return this.totalSales > 0 ? (this.totalProfit / this.totalSales) * 100 : 0;
});

const DailyReport = mongoose.model('DailyReport', dailyReportSchema);
export default DailyReport;