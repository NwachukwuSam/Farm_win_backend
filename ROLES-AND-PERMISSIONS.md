# Roles and Permissions - Complete Access Control Guide

## 📋 Overview

This document provides a complete breakdown of all user roles, their permissions, and exactly which API endpoints they can access.

## 🎭 User Roles

### 1. Admin
**Full system access** - Can do everything

### 2. Accountant / Manager
**Financial and operational management** - Can manage inventory, expenses, view reports and profits

### 3. Sales Staff
**Sales operations only** - Can only record sales and view basic information

---

## 🔐 Permission Matrix

| Permission | Admin | Accountant/Manager | Sales Staff |
|-----------|-------|-------------------|-------------|
| canManageUsers | ✅ Yes | ❌ No | ❌ No |
| canManageInventory | ✅ Yes | ✅ Yes | ❌ No |
| canRecordSales | ✅ Yes | ✅ Yes | ✅ Yes |
| canViewReports | ✅ Yes | ✅ Yes | ❌ No |
| canManageExpenses | ✅ Yes | ✅ Yes | ❌ No |
| canViewProfits | ✅ Yes | ✅ Yes | ❌ No |

---

## 🌐 Public Endpoints (No Authentication Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Self-registration (creates sales_staff only) |
| POST | `/api/auth/login` | User login |
| GET | `/api/health` | Health check |

---

## 🔓 Authenticated Endpoints (All Logged-in Users)

These endpoints require authentication but no specific permission.

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/auth/profile` | Get current user profile | All authenticated users |

### Products (Read Only)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | Get all products | All authenticated users |
| GET | `/api/products/:id` | Get single product | All authenticated users |
| GET | `/api/products/categories` | Get product categories | All authenticated users |
| GET | `/api/products/low-stock` | Get low stock products | All authenticated users |

### Sales (Read/Update)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/sales` | Get all sales | All authenticated users |
| GET | `/api/sales/:id` | Get single sale | All authenticated users |
| GET | `/api/sales/transaction/:transactionId` | Get sale by transaction ID | All authenticated users |
| PUT | `/api/sales/:id` | Update sale (e.g., refund) | All authenticated users |

### Expenses (Read Only)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/expenses` | Get all expenses | All authenticated users |
| GET | `/api/expenses/:id` | Get single expense | All authenticated users |

---

## 👤 ADMIN ROLE - Complete Access

### Permissions
```json
{
  "canManageUsers": true,
  "canManageInventory": true,
  "canRecordSales": true,
  "canViewReports": true,
  "canManageExpenses": true,
  "canViewProfits": true
}
```

### Exclusive Admin Endpoints (canManageUsers)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/users` | Create new user (any role) |
| GET | `/api/auth/users` | Get all users |
| PUT | `/api/auth/users/:id` | Update user |
| DELETE | `/api/auth/users/:id` | Delete user (soft delete) |

### Product Management (canManageInventory)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/products` | Create new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| POST | `/api/products/:id/restock` | Restock product |

### Sales Operations (canRecordSales)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sales` | Create new sale |

### Expense Management (canManageExpenses)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Create new expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| POST | `/api/expenses/:id/approve` | Approve expense |
| POST | `/api/expenses/:id/pay` | Mark expense as paid |
| POST | `/api/expenses/:id/reject` | Reject expense |

### Reports & Analytics (canViewReports)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sales/analytics/summary` | Sales analytics summary |
| GET | `/api/sales/analytics/top-products` | Top selling products |
| GET | `/api/sales/analytics/daily` | Daily sales breakdown |
| GET | `/api/expenses/analytics/summary` | Expense analytics summary |
| GET | `/api/expenses/analytics/by-category` | Expenses by category |
| GET | `/api/expenses/analytics/monthly` | Monthly expenses |
| GET | `/api/analytics/inventory` | Inventory analytics |
| GET | `/api/analytics/user-performance` | User performance analytics |
| GET | `/api/analytics/product-sales-count` | Product sales count (all periods) |

### Profit Analytics (canViewProfits)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Dashboard summary with profits |
| GET | `/api/analytics/profit-analysis` | Profit analysis over time |
| GET | `/api/analytics/financial-summary` | Financial summary by month |

### Total Admin Access: **50+ endpoints**

---

## 💼 ACCOUNTANT / MANAGER ROLE

### Permissions
```json
{
  "canManageUsers": false,
  "canManageInventory": true,
  "canRecordSales": true,
  "canViewReports": true,
  "canManageExpenses": true,
  "canViewProfits": true
}
```

### Product Management (canManageInventory)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/products` | Create new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| POST | `/api/products/:id/restock` | Restock product |
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get single product |
| GET | `/api/products/categories` | Get categories |
| GET | `/api/products/low-stock` | Get low stock products |

### Sales Operations (canRecordSales)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sales` | Create new sale |
| GET | `/api/sales` | Get all sales |
| GET | `/api/sales/:id` | Get single sale |
| GET | `/api/sales/transaction/:transactionId` | Get sale by transaction ID |
| PUT | `/api/sales/:id` | Update sale |

### Expense Management (canManageExpenses)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Create new expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| POST | `/api/expenses/:id/approve` | Approve expense |
| POST | `/api/expenses/:id/pay` | Mark expense as paid |
| POST | `/api/expenses/:id/reject` | Reject expense |
| GET | `/api/expenses` | Get all expenses |
| GET | `/api/expenses/:id` | Get single expense |

### Reports & Analytics (canViewReports)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sales/analytics/summary` | Sales analytics summary |
| GET | `/api/sales/analytics/top-products` | Top selling products |
| GET | `/api/sales/analytics/daily` | Daily sales breakdown |
| GET | `/api/expenses/analytics/summary` | Expense analytics summary |
| GET | `/api/expenses/analytics/by-category` | Expenses by category |
| GET | `/api/expenses/analytics/monthly` | Monthly expenses |
| GET | `/api/analytics/inventory` | Inventory analytics |
| GET | `/api/analytics/user-performance` | User performance analytics |
| GET | `/api/analytics/product-sales-count` | Product sales count (all periods) |

### Profit Analytics (canViewProfits)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Dashboard summary with profits |
| GET | `/api/analytics/profit-analysis` | Profit analysis over time |
| GET | `/api/analytics/financial-summary` | Financial summary by month |

### What Accountant/Manager CANNOT Do:
- ❌ Create, update, or delete users
- ❌ View list of all users
- ❌ Change user roles or permissions

### Total Accountant/Manager Access: **45+ endpoints**

---

## 🛒 SALES STAFF ROLE

### Permissions
```json
{
  "canManageUsers": false,
  "canManageInventory": false,
  "canRecordSales": true,
  "canViewReports": false,
  "canManageExpenses": false,
  "canViewProfits": false
}
```

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/profile` | Get own profile |

### Products (Read Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get single product |
| GET | `/api/products/categories` | Get categories |
| GET | `/api/products/low-stock` | Get low stock products |

### Sales Operations (canRecordSales)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sales` | Create new sale |
| GET | `/api/sales` | Get all sales |
| GET | `/api/sales/:id` | Get single sale |
| GET | `/api/sales/transaction/:transactionId` | Get sale by transaction ID |
| PUT | `/api/sales/:id` | Update sale |

### Expenses (Read Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all expenses |
| GET | `/api/expenses/:id` | Get single expense |

### What Sales Staff CANNOT Do:
- ❌ Manage users
- ❌ Create, update, or delete products
- ❌ Restock products
- ❌ Create, update, or delete expenses
- ❌ Approve or reject expenses
- ❌ View any analytics or reports
- ❌ View profit information
- ❌ View dashboard

### Total Sales Staff Access: **13 endpoints**

---

## 📊 Endpoint Summary by Category

### Authentication & User Management (5 endpoints)
- **Public**: 2 (register, login)
- **All Users**: 1 (profile)
- **Admin Only**: 4 (create, get all, update, delete users)

### Products (12 endpoints)
- **All Users**: 4 (get all, get one, categories, low stock)
- **Admin/Accountant/Manager**: 4 (create, update, delete, restock)

### Sales (11 endpoints)
- **All Users**: 4 (get all, get one, get by transaction, update)
- **All Users (with canRecordSales)**: 1 (create sale)
- **Admin/Accountant/Manager**: 3 (sales analytics)

### Expenses (14 endpoints)
- **All Users**: 2 (get all, get one)
- **Admin/Accountant/Manager**: 6 (create, update, delete, approve, pay, reject)
- **Admin/Accountant/Manager**: 3 (expense analytics)

### Analytics (9 endpoints)
- **Admin/Accountant/Manager (canViewReports)**: 3 (inventory, user performance, product sales count)
- **Admin/Accountant/Manager (canViewProfits)**: 3 (dashboard, profit analysis, financial summary)

### Total Endpoints: **50+**

---

## 🔍 Quick Reference

### "Can I access this endpoint?"

#### User Management
- Create/Update/Delete Users → **Admin only**

#### Products
- View Products → **Everyone**
- Create/Update/Delete Products → **Admin, Accountant, Manager**

#### Sales
- Record Sales → **Everyone**
- View Sales → **Everyone**
- Sales Analytics → **Admin, Accountant, Manager**

#### Expenses
- View Expenses → **Everyone**
- Manage Expenses → **Admin, Accountant, Manager**
- Expense Analytics → **Admin, Accountant, Manager**

#### Analytics & Reports
- All Analytics → **Admin, Accountant, Manager**
- Profit Information → **Admin, Accountant, Manager**

---

## 🧪 Testing Access

### Test as Admin
```bash
# Login as admin
POST /api/auth/login
{
  "username": "Soggy",
  "password": "Ibra@1675"
}

# Try admin-only endpoint
GET /api/auth/users
Authorization: Bearer {admin_token}
```

### Test as Sales Staff
```bash
# Register as sales staff
POST /api/auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "Test123!",
  "phoneNumber": "+2348012345678"
}

# Try to access analytics (should fail)
GET /api/analytics/dashboard
Authorization: Bearer {sales_staff_token}
# Expected: 403 Forbidden
```

### Test as Accountant
```bash
# Admin creates accountant
POST /api/auth/users
Authorization: Bearer {admin_token}
{
  "firstName": "Jane",
  "lastName": "Smith",
  "username": "janesmith",
  "email": "jane@example.com",
  "password": "Test123!",
  "phoneNumber": "+2348098765432",
  "role": "accountant"
}

# Login as accountant
POST /api/auth/login
{
  "username": "janesmith",
  "password": "Test123!"
}

# Try to access analytics (should work)
GET /api/analytics/dashboard
Authorization: Bearer {accountant_token}

# Try to manage users (should fail)
GET /api/auth/users
Authorization: Bearer {accountant_token}
# Expected: 403 Forbidden
```

---

## 📝 Notes

1. **Authentication Required**: All endpoints except `/register`, `/login`, and `/health` require a valid JWT token
2. **Token Format**: `Authorization: Bearer {token}`
3. **Token Expiry**: Tokens expire after 7 days by default
4. **Permission Checks**: Middleware automatically checks permissions before allowing access
5. **Soft Delete**: Deleted users are deactivated, not removed from database
6. **Role Changes**: When a user's role is updated, permissions are automatically recalculated

---

## 🔗 Related Documentation

- **User Management**: See `USER-MANAGEMENT-GUIDE.md`
- **API Testing**: See `POSTMAN-COLLECTION-GUIDE.md`
- **Troubleshooting**: See `TROUBLESHOOTING.md`
- **Product Analytics**: See `PRODUCT-SALES-COUNT-API.md`
