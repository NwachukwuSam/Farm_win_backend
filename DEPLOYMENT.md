# Deployment Guide - Digital Sales & Inventory Book v2

## 🚀 Local Development Setup

### Prerequisites
- Node.js >= 18.0.0
- npm >= 8.0.0
- MongoDB Atlas account (or local MongoDB)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Environment Configuration
1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
PORT=5001
NODE_ENV=development
```

### Step 3: Create Admin User
```bash
npm run create-admin
```

This creates an admin user with:
- Username: Soggy
- Email: ibrahim@pos.com
- Password: Ibra@1675

### Step 4: Start Development Server
```bash
npm run dev
```

Or for production mode:
```bash
npm start
```

The API will be available at: `http://localhost:5001`

### Step 5: Test the API
Visit: `http://localhost:5001/api/health`

You should see:
```json
{
  "success": true,
  "message": "Digital Sales & Inventory Book API is running",
  "version": "1.0.0"
}
```

---

## 🌐 Render Deployment

### Method 1: Using render.yaml (Recommended)

1. **Push to GitHub**
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. **Connect to Render**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Blueprint"
   - Connect your GitHub repository
   - Render will automatically detect `render.yaml`

3. **Environment Variables** (Auto-configured from render.yaml)
   - `NODE_ENV`: production
   - `PORT`: 10000
   - `JWT_SECRET`: Auto-generated
   - `MONGODB_URI`: Your MongoDB connection string

4. **Deploy**
   - Click "Apply"
   - Wait for deployment to complete

### Method 2: Manual Web Service

1. **Create New Web Service**
   - Go to Render Dashboard
   - Click "New +" → "Web Service"
   - Connect your repository

2. **Configure Service**
   - Name: `sales-pos-api-v2`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free

3. **Add Environment Variables**
   ```
   NODE_ENV=production
   PORT=10000
   JWT_SECRET=your-secret-key-here
   MONGODB_URI=your-mongodb-uri-here
   ```

4. **Deploy**
   - Click "Create Web Service"

### After Deployment

1. **Create Admin User**
   - SSH into Render or use Render Shell
   - Run: `npm run create-admin`

2. **Test Your API**
   - Visit: `https://your-app.onrender.com/api/health`

3. **Import Postman Collection**
   - Use `Digital_Sales_POS_System_v2.postman_collection.json`
   - Update base URL to your Render URL

---

## 📝 API Endpoints

### Base URL
- Local: `http://localhost:5001/api`
- Production: `https://your-app.onrender.com/api`

### Authentication
- POST `/auth/register` - Register new user
- POST `/auth/login` - Login
- GET `/auth/profile` - Get user profile

### Products
- POST `/products` - Create product
- GET `/products` - Get all products
- GET `/products/:id` - Get single product
- PUT `/products/:id` - Update product
- DELETE `/products/:id` - Delete product
- POST `/products/:id/restock` - Restock product

### Sales
- POST `/sales` - Create sale
- GET `/sales` - Get all sales
- GET `/sales/:id` - Get single sale
- GET `/sales/analytics/summary` - Sales analytics

### Expenses
- POST `/expenses` - Create expense
- GET `/expenses` - Get all expenses
- GET `/expenses/:id` - Get single expense
- POST `/expenses/:id/approve` - Approve expense

### Analytics
- GET `/analytics/dashboard` - Dashboard summary
- GET `/analytics/profit-analysis` - Profit analysis
- GET `/analytics/financial-summary` - Financial summary

---

## 🔧 Troubleshooting

### MongoDB Connection Issues
- Ensure IP whitelist includes `0.0.0.0/0` for Render
- Check connection string format
- Verify database user permissions

### Port Issues
- Render uses PORT environment variable (10000)
- Local development uses PORT from .env (5001)

### Admin Creation Fails
- Check MongoDB connection
- Verify User model path is correct
- Ensure no existing admin user

---

## 📊 Monitoring

### Render Dashboard
- View logs in real-time
- Monitor CPU/Memory usage
- Check deployment status

### Health Check
- Endpoint: `/api/health`
- Returns API status and version

---

## 🔐 Security Notes

1. **Never commit `.env` file**
2. **Use strong JWT_SECRET** (min 32 characters)
3. **Change default admin password** after first login
4. **Enable MongoDB IP whitelist** in production
5. **Use HTTPS** in production (Render provides this)

---

## 📦 Project Structure
```
.
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── utils/
├── app.js
├── package.json
├── render.yaml
└── .env
```

---

## 🎯 Next Steps

1. Test all endpoints locally
2. Deploy to Render
3. Create admin user on production
4. Test production API
5. Connect frontend application
6. Monitor and optimize

---

## 📞 Support

For issues or questions:
- Check logs in Render Dashboard
- Review MongoDB Atlas logs
- Test endpoints with Postman collection
