# Postman Collection Guide

## 📦 Digital Sales & POS System API Collection

This comprehensive Postman collection includes all API endpoints for the Digital Sales & Inventory Book System.

## 🚀 Quick Start

### 1. Import the Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `Digital_Sales_POS_System.postman_collection.json`
5. Click **Import**

### 2. Configure Environment Variables

The collection uses two variables:

- `base_url`: API base URL (default: `http://localhost:5000/api`)
- `auth_token`: Authentication token (auto-set after login)

#### Option A: Use Collection Variables (Recommended)
The collection already has these variables configured. Just update the `base_url` if your server runs on a different port.

#### Option B: Create an Environment
1. Click **Environments** (left sidebar)
2. Click **+** to create new environment
3. Add variables:
   - `base_url` = `http://localhost:5000/api`
   - `auth_token` = (leave empty, will be auto-filled)
4. Save and select the environment

### 3. Login to Get Token

1. Open **Authentication** folder
2. Run **Login** request
3. The `auth_token` will be automatically saved
4. All subsequent requests will use this token

## 📚 Collection Structure

### 1. Authentication
- **Register User**: Create new user account
- **Login**: Authenticate and get JWT token (auto-saves token)
- **Get Profile**: Retrieve current user profile

### 2. Products
- **Get All Products**: List all products
- **Get Product by ID**: Get single product details
- **Get Product Categories**: List all product categories
- **Get Low Stock Products**: Products below reorder level
- **Create Product**: Add new product
- **Update Product**: Modify product details
- **Restock Product**: Add inventory quantity
- **Delete Product**: Remove product (soft delete)

### 3. Sales
- **Get All Sales**: List all sales transactions
- **Get Sale by ID**: Get single sale details
- **Get Sale by Transaction ID**: Find sale by transaction ID
- **Create Sale**: Record new sale
- **Update Sale**: Modify sale (e.g., refund)
- **Sales Analytics Summary**: Sales metrics for date range
- **Top Selling Products**: Best performing products
- **Daily Sales**: Sales breakdown by day

### 4. Expenses
- **Get All Expenses**: List all expenses
- **Get Expense by ID**: Get single expense details
- **Create Expense**: Record new expense
- **Update Expense**: Modify expense details
- **Approve Expense**: Approve pending expense
- **Mark Expense as Paid**: Update payment status
- **Reject Expense**: Reject pending expense
- **Delete Expense**: Remove expense
- **Expense Analytics Summary**: Expense metrics
- **Expenses by Category**: Group expenses by category
- **Monthly Expenses**: Expenses breakdown by month

### 5. Analytics
- **Dashboard Summary**: Comprehensive overview
- **Profit Analysis**: Revenue, cost, and profit trends
- **Inventory Analytics**: Stock value and distribution
- **User Performance**: Sales performance by user
- **Financial Summary**: Monthly financial breakdown
- **Product Sales Count - Daily**: All products with today's sales
- **Product Sales Count - Weekly**: All products with this week's sales
- **Product Sales Count - Monthly**: All products with this month's sales
- **Product Sales Count - Yearly**: All products with this year's sales

## 🎯 Key Features

### Auto-Authentication
The Login request includes a test script that automatically saves the JWT token:
```javascript
if (pm.response.code === 200) {
    var jsonData = pm.response.json();
    pm.collectionVariables.set("auth_token", jsonData.data.token);
}
```

### Sample Responses
Key endpoints include example responses showing the expected data structure.

### Query Parameters
Requests with query parameters have examples pre-filled for easy testing.

## 🔐 Authentication

All endpoints (except Register and Login) require authentication:
- **Type**: Bearer Token
- **Header**: `Authorization: Bearer {token}`
- **Auto-configured**: Token is automatically added after login

## 📊 New Feature: Product Sales Count

The collection includes the new Product Sales Count analytics endpoint with 4 variations:

### Daily Sales Count
```
GET /api/analytics/product-sales-count?period=daily
```
Shows all products with today's sales (including 0 sales)

### Weekly Sales Count
```
GET /api/analytics/product-sales-count?period=weekly
```
Shows all products with current week's sales

### Monthly Sales Count
```
GET /api/analytics/product-sales-count?period=monthly
```
Shows all products with current month's sales

### Yearly Sales Count
```
GET /api/analytics/product-sales-count?period=yearly
```
Shows all products with current year's sales

### Response Structure
```json
{
  "success": true,
  "data": {
    "period": "monthly",
    "dateRange": {
      "startDate": "2026-02-01T00:00:00.000Z",
      "endDate": "2026-03-01T00:00:00.000Z"
    },
    "totalProducts": 25,
    "productsWithSales": 24,
    "productsWithoutSales": 1,
    "products": [
      {
        "productId": "PRD-000001",
        "productName": "Basketball Wilson",
        "category": "Sports",
        "sellingPrice": 12000,
        "costPrice": 8000,
        "currentStock": 20,
        "quantitySold": 11,
        "totalRevenue": 132000,
        "totalProfit": 44000,
        "transactionCount": 11,
        "profitMargin": "33.33"
      }
    ]
  }
}
```

## 🧪 Testing Workflow

### Complete Test Flow:
1. **Register** a new user (or skip if user exists)
2. **Login** to get authentication token
3. **Create Products** to populate inventory
4. **Create Sales** to record transactions
5. **Create Expenses** to track costs
6. **Run Analytics** to view insights
7. **Test Product Sales Count** across different periods

### Quick Test with Mock Data:
If you've run the mock data script (`npm run add-mock-data`), you can immediately test all analytics endpoints with realistic data.

## 💡 Tips

### 1. Use Folders
Requests are organized in folders. Collapse/expand folders to navigate easily.

### 2. Save Responses
Click **Save Response** to keep example responses for reference.

### 3. Duplicate Requests
Right-click any request and select **Duplicate** to create variations.

### 4. Use Variables
Replace hardcoded IDs with variables for easier testing:
```
{{product_id}}
{{sale_id}}
{{expense_id}}
```

### 5. Test Scripts
Add test scripts to validate responses:
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has success field", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('success');
});
```

## 🔧 Troubleshooting

### Token Expired
If you get "Invalid token" errors:
1. Run the **Login** request again
2. Token will be automatically refreshed

### Connection Refused
If requests fail to connect:
1. Ensure server is running: `npm start`
2. Check the `base_url` variable matches your server
3. Verify port number (default: 5000)

### Permission Denied
If you get permission errors:
1. Check your user role (admin, sales, accountant)
2. Some endpoints require specific permissions
3. Login with an admin account for full access

## 📝 Default Credentials

From the mock data setup:
- **Username**: `Soggy`
- **Password**: `Ibra@1675`
- **Role**: Admin (full access)

## 🎨 Customization

### Change Base URL
For production or different environments:
1. Edit collection variables
2. Update `base_url` to your server URL
3. Example: `https://api.yourcompany.com/api`

### Add More Requests
1. Right-click on a folder
2. Select **Add Request**
3. Configure method, URL, and body
4. Save

## 📖 Additional Resources

- **API Documentation**: See `PRODUCT-SALES-COUNT-API.md`
- **Feature Summary**: See `FEATURE-SUMMARY.md`
- **Mock Data Setup**: See `MOCK-DATA-SETUP.md`

## ✅ Verification

After importing, you should see:
- ✅ 5 main folders (Authentication, Products, Sales, Expenses, Analytics)
- ✅ 50+ requests total
- ✅ 2 collection variables (base_url, auth_token)
- ✅ Sample responses for key endpoints

Happy testing! 🚀
