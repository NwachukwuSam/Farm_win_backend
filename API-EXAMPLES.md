# 📚 API Usage Examples

## Authentication

### Login (Multiple Ways)

The login endpoint accepts **either email OR username** in the request body.

#### Option 1: Login with Email
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ibrahim@pos.com",
    "password": "Ibra@1675"
  }'
```

#### Option 2: Login with Username
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "soggy",
    "password": "Ibra@1675"
  }'
```

#### Option 3: Case-Insensitive
Both email and username are case-insensitive:
```bash
# Works with uppercase
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "SOGGY",
    "password": "Ibra@1675"
  }'

# Works with mixed case
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "Ibrahim@Pos.Com",
    "password": "Ibra@1675"
  }'
```

#### Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "698b242b4a70b1c32da571f0",
      "firstName": "Ibrahim",
      "lastName": "Suleiman",
      "username": "soggy",
      "email": "ibrahim@pos.com",
      "role": "admin",
      "permissions": {
        "canManageInventory": true,
        "canRecordSales": true,
        "canViewReports": true,
        "canManageUsers": true,
        "canManageExpenses": true,
        "canViewProfits": true
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Register New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "phoneNumber": "+1234567890",
    "role": "sales_staff"
  }'
```

### Get User Profile
```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Products

### Create Product
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Samsung Galaxy S24",
    "sku": "SAM-S24-128",
    "category": "Electronics",
    "description": "Latest Samsung flagship phone",
    "costPrice": 45000,
    "sellingPrice": 65000,
    "quantityAvailable": 50,
    "reorderLevel": 10,
    "unit": "piece",
    "supplier": {
      "name": "Tech Distributors Ltd",
      "contact": "+2348012345678",
      "email": "sales@techdist.com"
    }
```

### Get All Products
```bash
# Basic
curl http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# With filters
curl "http://localhost:5000/api/products?category=Electronics&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Search
curl "http://localhost:5000/api/products?search=Samsung" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Low Stock Products
```bash
curl http://localhost:5000/api/products/low-stock \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Restock Product
```bash
curl -X POST http://localhost:5000/api/products/PRODUCT_ID/restock \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 100,
    "costPrice": 46000
  }'
```

---

## Sales

### Create Sale
```bash
curl -X POST http://localhost:5000/api/sales \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "itemId": "PRODUCT_ID_1",
        "quantitySold": 2
      },
      {
        "itemId": "PRODUCT_ID_2",
        "quantitySold": 1
      }
    ],
    "tax": 500,
    "discount": 1000,
    "paymentMethod": "Cash",
    "amountPaid": 130000,
    "expenseIncurred": 2000,
    "notes": "Delivery to customer address",
    "customer": {
      "name": "Jane Smith",
      "phone": "+2348098765432",
      "email": "jane@example.com"
    }
  }'
```

### Get All Sales
```bash
# Basic
curl http://localhost:5000/api/sales \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# With date range
curl "http://localhost:5000/api/sales?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# With status filter
curl "http://localhost:5000/api/sales?status=completed" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Sale by Transaction ID
```bash
curl http://localhost:5000/api/sales/transaction/TXN-20260210-0001 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Sales Analytics
```bash
# Summary
curl "http://localhost:5000/api/sales/analytics/summary?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Top Products
curl "http://localhost:5000/api/sales/analytics/top-products?startDate=2026-01-01&endDate=2026-02-10&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Daily Sales
curl "http://localhost:5000/api/sales/analytics/daily?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Detailed daily reports (includes items breakdown, payment methods, cashiers)
# These records are persisted automatically after each sale – the first
# request after a given day will compute and save the data, subsequent
# calls return the stored document for fast response.
curl "http://localhost:5000/api/analytics/daily-reports?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# (maintenance) force‑recompute a single day
curl "http://localhost:5000/api/analytics/daily-reports/run?date=2026-02-12" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"```

---

## Expenses

### Create Expense
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Office rent for February",
    "category": "Rent",
    "amount": 150000,
    "expenseDate": "2026-02-01",
    "paymentMethod": "Bank Transfer",
    "vendorName": "Property Management Ltd",
    "vendorContact": "+2348011111111",
    "department": "Administration",
    "notes": "Monthly rent payment"
  }'
```

### Create Per-Sale Expense
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Delivery cost for sale TXN-20260210-0001",
    "category": "Delivery Costs",
    "amount": 2000,
    "relatedSale": "SALE_ID_HERE",
    "paymentMethod": "Cash"
  }'
```

### Approve Expense
```bash
curl -X POST http://localhost:5000/api/expenses/EXPENSE_ID/approve \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Mark Expense as Paid
```bash
curl -X POST http://localhost:5000/api/expenses/EXPENSE_ID/pay \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expense Analytics
```bash
# Summary
curl "http://localhost:5000/api/expenses/analytics/summary?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# By Category
curl "http://localhost:5000/api/expenses/analytics/by-category?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Monthly
curl "http://localhost:5000/api/expenses/analytics/monthly?year=2026" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Analytics

### Dashboard Summary
```bash
curl "http://localhost:5000/api/analytics/dashboard?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Profit Analysis
```bash
curl "http://localhost:5000/api/analytics/profit-analysis?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Financial Summary
```bash
curl "http://localhost:5000/api/analytics/financial-summary?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Inventory Analytics
```bash
curl http://localhost:5000/api/analytics/inventory \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### User Performance
```bash
curl "http://localhost:5000/api/analytics/user-performance?startDate=2026-01-01&endDate=2026-02-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Testing Tips

### 1. Save Token as Variable
```bash
# Login and save token
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ibrahim@pos.com","password":"Ibra@1675"}' \
  | jq -r '.data.token')

# Use token in subsequent requests
curl http://localhost:5000/api/products \
  -H "Authorization: Bearer $TOKEN"
```

### 2. Pretty Print JSON
```bash
curl http://localhost:5000/api/health | jq .
```

### 3. Check Response Status
```bash
curl -w "\nHTTP Status: %{http_code}\n" \
  http://localhost:5000/api/health
```

### 4. Use Postman Collection
Import `Digital_Sales_POS_System.postman_collection.json` for a complete set of pre-configured requests.

---

## Common Response Formats

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Field 'email' is required",
    "Field 'password' must be at least 6 characters"
  ]
}
```

---

## Environment URLs

- **Local Development**: `http://localhost:5000/api`
- **Production (Render)**: `https://your-app.onrender.com/api`

Update the base URL in your requests based on your environment.


---

## 📊 Daily Reports API

### Get Daily Reports by Date Range

Retrieve saved daily sales reports for a specific date range.

#### Get Last 30 Days (Default)
```bash
curl -X GET http://localhost:5000/api/analytics/daily-reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Specific Date Range
```bash
curl -X GET "http://localhost:5000/api/analytics/daily-reports?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Single Day Report
```bash
curl -X GET "http://localhost:5000/api/analytics/daily-reports?startDate=2024-01-15&endDate=2024-01-15" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Response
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
          },
          {
            "name": "Product B",
            "quantity": 40,
            "revenue": 50000,
            "profit": 15000
          },
          {
            "name": "Product C",
            "quantity": 30,
            "revenue": 25000,
            "profit": 7500
          }
        ],
        "cashiers": [
          {
            "name": "John Doe",
            "sales": 80000,
            "transactions": 15
          },
          {
            "name": "Jane Smith",
            "sales": 70000,
            "transactions": 10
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

### Manually Generate/Update Report

Force generation of a report for a specific date (Admin only).

```bash
curl -X GET "http://localhost:5000/api/analytics/daily-reports/run?date=2024-01-15" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

#### Response
```json
{
  "success": true,
  "data": {
    "report": {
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
      "topItems": [...],
      "cashiers": [...],
      "createdAt": "2024-01-16T00:00:05.123Z",
      "updatedAt": "2024-01-16T00:00:05.123Z"
    }
  }
}
```

### Automatic Report Generation

Reports are automatically generated and saved to the database:
- **When**: Every day at **00:00 (midnight)** Nigerian time
- **What**: Previous day's complete sales report
- **Timezone**: Africa/Lagos (WAT/GMT+1)

### Testing the Scheduler

Run the test script to verify the scheduler setup:

```bash
npm run test-scheduler
```

This will:
1. Connect to your database
2. Generate a report for yesterday
3. Display the report summary
4. Verify everything is working correctly

### Permissions Required

- **View Reports**: `canViewReports` permission (Sales, Accountant, Admin roles)
- **Manual Generation**: `canViewProfits` permission (Admin role only)

### Notes

1. **Performance**: Saved reports load instantly without running complex aggregations
2. **Historical Data**: Reports are preserved even if sales data changes
3. **Fallback**: If no saved report exists, it will be generated on-the-fly
4. **Date Format**: Use ISO date format (YYYY-MM-DD) for all date parameters
5. **Timezone**: All dates are in Nigerian timezone (Africa/Lagos)
