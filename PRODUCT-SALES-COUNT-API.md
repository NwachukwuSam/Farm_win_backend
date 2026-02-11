# Product Sales Count API

## Overview
This new analytics endpoint shows sales count for ALL products (including those with 0 sales) across different time periods.

## Endpoint
```
GET /api/analytics/product-sales-count
```

## Authentication
Requires authentication and `canViewReports` permission.

## Query Parameters
- `period` (optional): Time period for sales analysis
  - `daily` - Current day
  - `weekly` - Current week (Sunday to Saturday)
  - `monthly` - Current month (default)
  - `yearly` - Current year

## Example Requests

### Get Monthly Product Sales Count
```bash
GET /api/analytics/product-sales-count?period=monthly
```

### Get Daily Product Sales Count
```bash
GET /api/analytics/product-sales-count?period=daily
```

### Get Weekly Product Sales Count
```bash
GET /api/analytics/product-sales-count?period=weekly
```

### Get Yearly Product Sales Count
```bash
GET /api/analytics/product-sales-count?period=yearly
```

## Response Format

```json
{
  "success": true,
  "data": {
    "period": "monthly",
    "dateRange": {
      "startDate": "2026-02-01T00:00:00.000Z",
      "endDate": "2026-03-01T00:00:00.000Z"
    },
    "totalProducts": 50,
    "productsWithSales": 35,
    "productsWithoutSales": 15,
    "products": [
      {
        "productId": "PRD-000001",
        "productName": "Product A",
        "category": "Electronics",
        "sellingPrice": 5000,
        "costPrice": 3000,
        "currentStock": 45,
        "quantitySold": 25,
        "totalRevenue": 125000,
        "totalProfit": 50000,
        "transactionCount": 15,
        "profitMargin": "40.00"
      },
      {
        "productId": "PRD-000002",
        "productName": "Product B",
        "category": "Clothing",
        "sellingPrice": 2000,
        "costPrice": 1200,
        "currentStock": 100,
        "quantitySold": 0,
        "totalRevenue": 0,
        "totalProfit": 0,
        "transactionCount": 0,
        "profitMargin": "0"
      }
    ]
  }
}
```

## Response Fields

### Summary Fields
- `period`: The time period analyzed
- `dateRange`: Start and end dates for the analysis
- `totalProducts`: Total number of active products
- `productsWithSales`: Number of products that had sales in the period
- `productsWithoutSales`: Number of products with 0 sales in the period

### Product Fields
- `productId`: Unique product identifier
- `productName`: Name of the product
- `category`: Product category
- `sellingPrice`: Current selling price
- `costPrice`: Current cost price
- `currentStock`: Current quantity available in inventory
- `quantitySold`: Total quantity sold in the period (can be 0)
- `totalRevenue`: Total revenue generated from this product
- `totalProfit`: Total profit from this product
- `transactionCount`: Number of transactions involving this product
- `profitMargin`: Profit margin percentage

## Features
- Shows ALL active products, even those with 0 sales
- Products are sorted by quantity sold (highest to lowest)
- Includes financial metrics (revenue, profit, margin)
- Includes current stock levels
- Provides summary statistics

## Use Cases
1. Identify slow-moving or non-selling products
2. Track product performance over different time periods
3. Make inventory decisions based on sales velocity
4. Compare product performance across categories
5. Identify products that need marketing attention (0 sales)
