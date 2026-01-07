# Postman Testing Guide for Analytics API

## Base URL
```
https://sales-system-production.up.railway.app
```

## Authentication Setup
For all requests, add to Headers:
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

## 1. Complete Analytics Dashboard

### URL: `GET {{base_url}}/api/analytics/daily`
### URL: `GET {{base_url}}/api/analytics/weekly`
### URL: `GET {{base_url}}/api/analytics/monthly`
### URL: `GET {{base_url}}/api/analytics/yearly`

**Production URLs:**
- `GET https://sales-system-production.up.railway.app/api/analytics/daily`
- `GET https://sales-system-production.up.railway.app/api/analytics/weekly`
- `GET https://sales-system-production.up.railway.app/api/analytics/monthly`
- `GET https://sales-system-production.up.railway.app/api/analytics/yearly`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "application/json"
}
```

**Expected Response:**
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
    "topProducts": [
      {
        "_id": "product_id_here",
        "productName": "Coca Cola",
        "totalQuantitySold": 50,
        "totalRevenue": 2500,
        "transactionCount": 15,
        "averagePrice": 50
      },
      {
        "_id": "product_id_here_2",
        "productName": "Pepsi",
        "totalQuantitySold": 35,
        "totalRevenue": 1750,
        "transactionCount": 12,
        "averagePrice": 50
      }
    ],
    "cashierSales": [
      {
        "_id": "cashier_id_here",
        "cashierName": "John Doe",
        "cashierEmail": "john@example.com",
        "totalRevenue": 8000,
        "totalTransactions": 15,
        "totalItemsSold": 25,
        "averageTransactionValue": 533.33
      },
      {
        "_id": "cashier_id_here_2",
        "cashierName": "Jane Smith",
        "cashierEmail": "jane@example.com",
        "totalRevenue": 7000,
        "totalTransactions": 10,
        "totalItemsSold": 20,
        "averageTransactionValue": 700
      }
    ]
  }
}
```

---

## 2. Total Sales Only

### URL: `GET {{base_url}}/api/analytics/daily/total-sales`
### URL: `GET {{base_url}}/api/analytics/weekly/total-sales`
### URL: `GET {{base_url}}/api/analytics/monthly/total-sales`
### URL: `GET {{base_url}}/api/analytics/yearly/total-sales`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "application/json"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Daily total sales retrieved successfully",
  "totalSales": {
    "totalRevenue": 15000,
    "totalTransactions": 25,
    "totalItemsSold": 45
  }
}
```

---

## 3. Top 10 Products

### URL: `GET {{base_url}}/api/analytics/daily/top-products`
### URL: `GET {{base_url}}/api/analytics/weekly/top-products`
### URL: `GET {{base_url}}/api/analytics/monthly/top-products`
### URL: `GET {{base_url}}/api/analytics/yearly/top-products`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "application/json"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Top 10 products for daily period retrieved successfully",
  "topProducts": [
    {
      "_id": "product_id_1",
      "productName": "Coca Cola",
      "totalQuantitySold": 50,
      "totalRevenue": 2500,
      "transactionCount": 15,
      "averagePrice": 50
    },
    {
      "_id": "product_id_2",
      "productName": "Pepsi",
      "totalQuantitySold": 35,
      "totalRevenue": 1750,
      "transactionCount": 12,
      "averagePrice": 50
    },
    {
      "_id": "product_id_3",
      "productName": "Sprite",
      "totalQuantitySold": 30,
      "totalRevenue": 1500,
      "transactionCount": 10,
      "averagePrice": 50
    }
  ]
}
```

---

## 4. Cashier Sales Performance

### URL: `GET {{base_url}}/api/analytics/daily/cashier-sales`
### URL: `GET {{base_url}}/api/analytics/weekly/cashier-sales`
### URL: `GET {{base_url}}/api/analytics/monthly/cashier-sales`
### URL: `GET {{base_url}}/api/analytics/yearly/cashier-sales`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "application/json"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Cashier sales for daily period retrieved successfully",
  "cashierSales": [
    {
      "_id": "cashier_id_1",
      "cashierName": "John Doe",
      "cashierEmail": "john@example.com",
      "totalRevenue": 8000,
      "totalTransactions": 15,
      "totalItemsSold": 25,
      "averageTransactionValue": 533.33
    },
    {
      "_id": "cashier_id_2",
      "cashierName": "Jane Smith",
      "cashierEmail": "jane@example.com",
      "totalRevenue": 7000,
      "totalTransactions": 10,
      "totalItemsSold": 20,
      "averageTransactionValue": 700
    },
    {
      "_id": "cashier_id_3",
      "cashierName": "Mike Johnson",
      "cashierEmail": "mike@example.com",
      "totalRevenue": 5000,
      "totalTransactions": 8,
      "totalItemsSold": 15,
      "averageTransactionValue": 625
    }
  ]
}
```

---

## 5. Sales Trends (for Charts)

### URL: `GET {{base_url}}/api/analytics/daily/trends`
### URL: `GET {{base_url}}/api/analytics/weekly/trends`
### URL: `GET {{base_url}}/api/analytics/monthly/trends`
### URL: `GET {{base_url}}/api/analytics/yearly/trends`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "application/json"
}
```

**Expected Response for Daily Trends (hourly breakdown):**
```json
{
  "success": true,
  "message": "Sales trends for daily period retrieved successfully",
  "trends": [
    {
      "_id": 9,
      "totalRevenue": 1200,
      "totalTransactions": 3
    },
    {
      "_id": 10,
      "totalRevenue": 2500,
      "totalTransactions": 5
    },
    {
      "_id": 11,
      "totalRevenue": 1800,
      "totalTransactions": 4
    },
    {
      "_id": 14,
      "totalRevenue": 3200,
      "totalTransactions": 6
    },
    {
      "_id": 16,
      "totalRevenue": 2800,
      "totalTransactions": 5
    }
  ]
}
```

**Expected Response for Weekly Trends (daily breakdown):**
```json
{
  "success": true,
  "message": "Sales trends for weekly period retrieved successfully",
  "trends": [
    {
      "_id": 1,
      "totalRevenue": 5000,
      "totalTransactions": 12
    },
    {
      "_id": 2,
      "totalRevenue": 7500,
      "totalTransactions": 18
    },
    {
      "_id": 3,
      "totalRevenue": 6200,
      "totalTransactions": 15
    }
  ]
}
```

**Expected Response for Monthly Trends (daily breakdown):**
```json
{
  "success": true,
  "message": "Sales trends for monthly period retrieved successfully",
  "trends": [
    {
      "_id": 1,
      "totalRevenue": 15000,
      "totalTransactions": 35
    },
    {
      "_id": 2,
      "totalRevenue": 18500,
      "totalTransactions": 42
    },
    {
      "_id": 3,
      "totalRevenue": 12300,
      "totalTransactions": 28
    }
  ]
}
```

**Expected Response for Yearly Trends (monthly breakdown):**
```json
{
  "success": true,
  "message": "Sales trends for yearly period retrieved successfully",
  "trends": [
    {
      "_id": 1,
      "totalRevenue": 125000,
      "totalTransactions": 350
    },
    {
      "_id": 2,
      "totalRevenue": 135000,
      "totalTransactions": 380
    },
    {
      "_id": 3,
      "totalRevenue": 142000,
      "totalTransactions": 420
    }
  ]
}
```

---

## Error Responses

### Invalid Period (400 Bad Request)
```json
{
  "success": false,
  "message": "Invalid period. Use: daily, weekly, monthly, or yearly"
}
```

### Unauthorized (401 Unauthorized)
```json
{
  "success": false,
  "message": "No token provided, authorization denied"
}
```

### Forbidden - Not Admin (403 Forbidden)
```json
{
  "success": false,
  "message": "Admin access required"
}
```

### Server Error (500 Internal Server Error)
```json
{
  "success": false,
  "message": "Server error while retrieving analytics"
}
```

---

## Postman Collection Setup

1. Create a new collection called "Sales Analytics API"
2. Set collection variables:
   - `base_url`: `http://localhost:5000`
   - `admin_token`: `YOUR_ADMIN_JWT_TOKEN`

3. Add pre-request script to collection:
```javascript
pm.request.headers.add({
    key: 'Authorization',
    value: 'Bearer ' + pm.collectionVariables.get('admin_token')
});
```

4. Create folders for each endpoint type:
   - Complete Analytics
   - Total Sales
   - Top Products
   - Cashier Sales
   - Sales Trends

5. Add requests for each period (daily, weekly, monthly, yearly) in each folder.

## Testing Notes

- **_id values**: These will be actual MongoDB ObjectIds in real responses
- **Trends _id meanings**:
  - Daily: Hour of day (0-23)
  - Weekly: Day of week (1=Sunday, 2=Monday, etc.)
  - Monthly: Day of month (1-31)
  - Yearly: Month (1-12)
- **Empty results**: If no sales data exists for a period, arrays will be empty `[]`
- **Date ranges**: Automatically calculated based on current date and selected period