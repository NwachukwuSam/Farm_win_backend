# 🚀 START HERE - Quick Setup Guide

## ✅ What's Been Done

All v2 references have been removed from the codebase. The project is now clean and ready for deployment!

## 🎯 Quick Start (3 Steps)

### Step 1: Install & Configure
```bash
# Install dependencies
npm install

# Configure environment (if not already done)
# Edit .env with your MongoDB URI and JWT_SECRET
```

### Step 2: Create Admin User
```bash
npm run create-admin
```

### Step 3: Start Server
```bash
# Development mode
npm run dev

# Or production mode
npm start
```

## 🧪 Test It Works

Open your browser or use curl:
```bash
curl http://localhost:5001/api/health
```

You should see:
```json
{
  "success": true,
  "message": "Digital Sales & Inventory Book API is running",
  "version": "1.0.0"
}
```

## 📱 Test with Postman

1. Import: `Digital_Sales_POS_System.postman_collection.json`
2. Set base URL: `http://localhost:5001`
3. Login with admin credentials:
   - Email: `ibrahim@pos.com`
   - Password: `Ibra@1675`

## 🌐 Deploy to Render

### Option 1: Using Blueprint (Recommended)
```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Go to Render Dashboard
# 3. New + → Blueprint
# 4. Connect your repo
# 5. Click Apply
```

### Option 2: Manual Setup
1. Go to Render Dashboard
2. New + → Web Service
3. Connect repository
4. Configure:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add environment variables (see below)

### Required Environment Variables on Render
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
NODE_ENV=production
PORT=10000
```

## 📚 Documentation

- **README.md** - Full project documentation
- **DEPLOYMENT.md** - Detailed deployment guide
- **PRE-DEPLOYMENT-CHECKLIST.md** - Step-by-step checklist
- **MIGRATION-COMPLETE.md** - What changed from v2

## 🔑 Default Admin Credentials

After running `npm run create-admin`:
- **Username**: Soggy
- **Email**: ibrahim@pos.com
- **Password**: Ibra@1675

⚠️ **Change the password after first login!**

## 📊 API Endpoints

All endpoints now use `/api/*` instead of `/api/v2/*`:

- `POST /api/auth/login` - Login
- `GET /api/products` - Get products
- `POST /api/sales` - Create sale
- `GET /api/analytics/dashboard` - Dashboard

See README.md for complete API documentation.

## ✅ Verification Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured
- [ ] Admin user created (`npm run create-admin`)
- [ ] Server starts without errors (`npm run dev`)
- [ ] Health check works (`http://localhost:5001/api/health`)
- [ ] Can login with admin credentials
- [ ] Postman collection imported and working

## 🆘 Common Issues

### "MongoDB connection failed"
- Check your `MONGODB_URI` in `.env`
- Ensure IP whitelist includes `0.0.0.0/0` in MongoDB Atlas
- Verify database user credentials

### "Port 5001 already in use"
- Change `PORT` in `.env` to another port (e.g., 5002)
- Or kill the process: `lsof -ti:5001 | xargs kill -9`

### "Admin user already exists"
- This is normal if you've already created an admin
- Use the existing credentials to login

### "Cannot find module"
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then `npm install`

## 🎉 You're Ready!

Once the health check works and you can login, you're ready to:
1. Create products
2. Record sales
3. Track expenses
4. View analytics
5. Deploy to production

## 📞 Need Help?

Check these files in order:
1. This file (START-HERE.md)
2. README.md
3. DEPLOYMENT.md
4. PRE-DEPLOYMENT-CHECKLIST.md

---

**Happy coding! 🚀**
