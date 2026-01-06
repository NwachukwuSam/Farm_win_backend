# Sales Analytics API Documentation

## Overview
The analytics API provides comprehensive sales data for admins with daily, weekly, monthly, and yearly breakdowns.

## Authentication
All analytics endpoints require:
- Valid JWT token in Authorization header: `Bearer <token>`
- Admin role access

## Endpoints

### 1. Get Comprehensive Analytics
```
GET /api/analytics/{period}
```
Returns complete analytics including total sales, top products, and cashier performance.

**Parameters:**
- `period`: `daily` | `weekly` | `monthly` | `yearly`

**Response:**
```json
{
  "success": true,
  "message": "Daily analytics retrieved successfully",
  "analytics": {
    "period": "daily",
    "dateRange": {
      "startDate": "2024-01-06",
      "endDate": "2024-01-06"
    },
    "totalSales": {
      "totalRevenue": 15000,
      "totalTransactions": 25,
      "totalItemsSold": 45
    },
    "topProducts": [...],
    "cashierSales": [...]
  }
}
```

### 2. Get Total Sales Only
```
GET /api/analytics/{period}/total-sales
```

**Response:**
```json
{
  "success": true,
  "totalSales": {
    "totalRevenue": 15000,
    "totalTransactions": 25,
    "totalItemsSold": 45
  }
}
```

### 3. Get Top 10 Products
```
GET /api/analytics/{period}/top-products
```

**Response:**
```json
{
  "success": true,
  "topProducts": [
    {
      "productName": "Coca Cola",
      "totalQuantitySold": 50,
      "totalRevenue": 2500,
      "transactionCount": 15,
      "averagePrice": 50
    }
  ]
}
```

### 4. Get Cashier Sales Performance
```
GET /api/analytics/{period}/cashier-sales
```

**Response:**
```json
{
  "success": true,
  "cashierSales": [
    {
      "cashierName": "John Doe",
      "cashierEmail": "john@example.com",
      "totalRevenue": 8000,
      "totalTransactions": 15,
      "totalItemsSold": 25,
      "averageTransactionValue": 533.33
    }
  ]
}
```

### 5. Get Sales Trends
```
GET /api/analytics/{period}/trends
```
Returns data for charts/graphs showing sales patterns over time.

**Response:**
```json
{
  "success": true,
  "trends": [
    {
      "_id": 9,
      "totalRevenue": 1200,
      "totalTransactions": 3
    }
  ]
}
```

## Period Types
- **daily**: Current day (hourly breakdown in trends)
- **weekly**: Current week (daily breakdown in trends)
- **monthly**: Current month (daily breakdown in trends)
- **yearly**: Current year (monthly breakdown in trends)

## Example Usage

```javascript
// Get daily analytics
const response = await fetch('/api/analytics/daily', {
  headers: {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
  }
});

// Get monthly top products
const topProducts = await fetch('/api/analytics/monthly/top-products', {
  headers: {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
  }
});
```