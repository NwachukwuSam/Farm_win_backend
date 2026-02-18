# Daily Reports System

## Overview
The daily reports system automatically saves sales reports to the database at midnight every day and allows querying reports by date range.

## How It Works

### 1. Automatic Daily Report Generation
- **Schedule**: Every day at **00:00 (midnight)** Nigerian time (Africa/Lagos timezone)
- **Action**: Automatically generates and saves the previous day's sales report to the database
- **Data Saved**: 
  - Total sales and profit
  - Total transactions and items sold
  - Payment breakdown (cash, POS, transfer)
  - Top 3 selling items
  - Cashier performance

### 2. On Startup
- When the server starts, it automatically generates/verifies yesterday's report
- This ensures no data is lost if the server was down at midnight

### 3. Query Reports by Date Range

#### Endpoint
```
GET /api/analytics/daily-reports?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
```

#### Examples

**Get last 30 days (default if no dates provided):**
```bash
GET /api/analytics/daily-reports
```

**Get specific date range:**
```bash
GET /api/analytics/daily-reports?startDate=2024-01-01&endDate=2024-01-31
```

**Get single day report:**
```bash
GET /api/analytics/daily-reports?startDate=2024-01-15&endDate=2024-01-15
```

#### Response Format
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "date": "2024-01-15",
        "displayDate": "Jan 15, 2024",
        "totalSales": 150000,
        "totalProfit": 45000,
        "totalTransactions": 25,
        "totalItems": 120,
        "profitMargin": 30,
        "paymentBreakdown": {
          "cash": 50000,
          "pos": 70000,
          "transfer": 30000
        },
        "topItems": [
          {
            "name": "Product A",
            "quantity": 50,
            "revenue": 75000,
            "profit": 22500
          }
        ],
        "cashiers": [
          {
            "name": "John Doe",
            "sales": 80000,
            "transactions": 15
          }
        ]
      }
    ],
    "dateRange": {
      "startDate": "2024-01-01",
      "endDate": "2024-01-31"
    },
    "count": 31
  }
}
```

### 4. Manual Report Generation

If you need to manually generate a report for a specific date (for testing or backfilling):

#### Endpoint
```
GET /api/analytics/daily-reports/run?date=YYYY-MM-DD
```

#### Example
```bash
GET /api/analytics/daily-reports/run?date=2024-01-15
```

This will:
1. Generate the report for the specified date
2. Save it to the database
3. Return the generated report

## Database Collection

Reports are stored in the `dailyreports` collection with the following schema:
- `date`: ISO date string (YYYY-MM-DD) - unique index
- `displayDate`: Human-readable date
- `totalSales`: Total revenue for the day
- `totalProfit`: Total profit for the day
- `totalTransactions`: Number of transactions
- `totalItems`: Total items sold
- `profitMargin`: Profit margin percentage
- `paymentBreakdown`: Object with cash, pos, transfer amounts
- `topItems`: Array of top 3 selling items
- `cashiers`: Array of cashier performance data
- `createdAt`: Timestamp when report was generated
- `updatedAt`: Timestamp when report was last updated

## Benefits

1. **Performance**: Pre-computed reports load instantly instead of running complex aggregations
2. **Historical Data**: Preserved even if sales data is modified or deleted
3. **Reliability**: Automatic daily backups of sales performance
4. **Flexibility**: Can query any date range without performance impact
5. **Timezone Aware**: Uses Nigerian timezone for accurate daily boundaries

## Monitoring

Check the server logs for scheduler activity:
- `✅ Daily report scheduler started` - Scheduler is running
- `🕐 Running scheduled daily report for YYYY-MM-DD` - Report generation started
- `✅ Daily report saved successfully` - Report saved with summary
- `ℹ️ No sales data found` - No sales for that day

## Permissions

- **View Reports**: `canViewReports` permission required
- **Manual Generation**: `canViewProfits` permission required (admin only)
