# 📊 Digital Sales & Inventory Book System

A comprehensive backend system for managing inventory, sales, expenses, and financial analytics for small to medium-sized businesses.

## 🚀 Features

- **Inventory Management**: Track products, stock levels, and reorder alerts
- **Sales Recording**: Detailed transaction tracking with profit calculations
- **Expense Management**: Track business expenses with approval workflows
- **Financial Analytics**: Dashboard, profit analysis, and comprehensive reports
- **Role-Based Access Control**: Admin, Sales Staff, Accountant, and Manager roles
- **Per-Sale Expense Tracking**: Link expenses directly to sales transactions

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 8.0.0
- MongoDB Atlas account (or local MongoDB)

## 🛠️ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
PORT=5001
NODE_ENV=development
```

### 3. Create Admin User
```bash
npm run create-admin
```

Default admin credentials:
- Username: `Soggy`
- Email: `ibrahim@pos.com`
- Password: `Ibra@1675`

### 4. Start Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### 5. Test API
Visit: `http://localhost:5001/api/health`

## 📚 API Documentation

### Base URL
- Local: `http://localhost:5001/api`
- Production: `https://your-app.onrender.com/api`

### Authentication
```bash
# Register
POST /api/auth/register

# Login
POST /api/auth/login

# Get Profile
GET /api/auth/profile
```

### Products
```bash
GET    /api/products              # Get all products
POST   /api/products              # Create product
GET    /api/products/:id          # Get single product
PUT    /api/products/:id          # Update product
DELETE /api/products/:id          # Delete product
POST   /api/products/:id/restock  # Restock product
GET    /api/products/low-stock    # Get low stock products
GET    /api/products/categories   # Get categories
```

### Sales
```bash
POST /api/sales                        # Create sale
GET  /api/sales                        # Get all sales
GET  /api/sales/:id                    # Get single sale
GET  /api/sales/transaction/:txnId     # Get by transaction ID
PUT  /api/sales/:id                    # Update sale
GET  /api/sales/analytics/summary      # Sales analytics
GET  /api/sales/analytics/top-products # Top selling products
GET  /api/sales/analytics/daily        # Daily sales
```

### Expenses
```bash
POST /api/expenses                      # Create expense
GET  /api/expenses                      # Get all expenses
GET  /api/expenses/:id                  # Get single expense
PUT  /api/expenses/:id                  # Update expense
DELETE /api/expenses/:id                # Delete expense
POST /api/expenses/:id/approve          # Approve expense
POST /api/expenses/:id/pay              # Mark as paid
POST /api/expenses/:id/reject           # Reject expense
GET  /api/expenses/analytics/summary    # Expense analytics
GET  /api/expenses/analytics/by-category # By category
GET  /api/expenses/analytics/monthly    # Monthly expenses
```

### Analytics
```bash
GET  /api/analytics/daily-reports    # Detailed daily sales report (for frontend)
#                                   stored automatically when sales occur
GET /api/analytics/dashboard         # Dashboard summary
GET /api/analytics/profit-analysis   # Profit analysis
GET /api/analytics/financial-summary # Financial summary
GET /api/analytics/inventory         # Inventory analytics
GET /api/analytics/user-performance  # User performance
```

## 🔐 User Roles & Permissions

### Admin
- Full system access
- User management
- All CRUD operations
- View all reports and profits

### Sales Staff
- Record sales
- View products
- Limited access

### Accountant/Manager
- Manage expenses
- View reports and profits
- Manage inventory
- Record sales

## 🧪 Testing

### Using Postman
Import the collection: `Digital_Sales_POS_System.postman_collection.json`

### Using cURL
```bash
# Health check
curl http://localhost:5001/api/health

# Login
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ibrahim@pos.com","password":"Ibra@1675"}'
```

### Using Test Script
```bash
./test-api.sh
```

## 🌐 Deployment

### Deploy to Render

1. **Push to GitHub**
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. **Connect to Render**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Blueprint"
   - Connect your repository
   - Render will use `render.yaml` configuration

3. **Environment Variables**
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: Auto-generated or custom
   - `NODE_ENV`: production
   - `PORT`: 10000

4. **Deploy**
   - Click "Apply"
   - Wait for deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## 📁 Project Structure

```
.
├── src/
│   ├── controllers/     # Business logic
│   ├── models/          # Database schemas
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & validation
│   └── utils/           # Helper functions
├── app.js               # Main application
├── package.json         # Dependencies
├── render.yaml          # Render config
└── .env                 # Environment variables
```

## 🔧 Scripts

```bash
npm start              # Start production server
npm run dev            # Start development server
npm run create-admin   # Create admin user
```

## 📊 Data Models

### Product
- Product ID, Name, SKU
- Cost Price, Selling Price
- Quantity Available, Units Sold
- Category, Supplier Info
- Reorder Level, Low Stock Alerts

### Sale
- Transaction ID
- Items (with profit per item)
- Subtotal, Tax, Discount
- Total Amount, Total Profit
- Payment Method
- Per-sale Expenses
- Customer Info

### Expense
- Expense ID, Description
- Category, Amount
- Status (pending/approved/paid)
- Related Sale (optional)
- Approval Workflow
- Vendor Info

### User
- Name, Email, Username
- Role (admin/sales_staff/accountant/manager)
- Permissions (granular access control)
- Last Login

## 🛡️ Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Environment variable protection
- MongoDB injection prevention

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Check IP whitelist (add 0.0.0.0/0)
- Verify connection string
- Check database user credentials

### Port Already in Use
```bash
# Change PORT in .env or kill process
lsof -ti:5001 | xargs kill -9
```

### Admin Creation Fails
- Verify MongoDB connection
- Check if admin already exists
- Ensure correct model paths

## 📝 License

MIT License

## 👥 Support

For issues or questions:
- Check [DEPLOYMENT.md](DEPLOYMENT.md)
- Review [PRE-DEPLOYMENT-CHECKLIST.md](PRE-DEPLOYMENT-CHECKLIST.md)
- See [MIGRATION-COMPLETE.md](MIGRATION-COMPLETE.md)

---

**Built with Node.js, Express, MongoDB, and ❤️**
