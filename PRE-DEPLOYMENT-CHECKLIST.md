# Pre-Deployment Checklist ✅

## Local Testing

### 1. Environment Setup
- [ ] `.env` file created and configured
- [ ] `MONGODB_URI` updated with your MongoDB connection string
- [ ] `JWT_SECRET` set (minimum 32 characters)
- [ ] `PORT` set to 5001 (or your preferred port)

### 2. Dependencies
- [ ] Run `npm install` to install all dependencies
- [ ] Verify Node.js version >= 18.0.0: `node --version`
- [ ] Verify npm version >= 8.0.0: `npm --version`

### 3. Database Connection
- [ ] MongoDB Atlas cluster created
- [ ] Database user created with read/write permissions
- [ ] IP whitelist configured (0.0.0.0/0 for development)
- [ ] Connection string tested

### 4. Admin User
- [ ] Run `npm run create-admin` to create admin user
- [ ] Verify admin user created successfully
- [ ] Note down admin credentials:
  - Username: Soggy
  - Email: ibrahim@pos.com
  - Password: Ibra@1675

### 5. Start Server
- [ ] Run `npm run dev` for development
- [ ] Server starts without errors
- [ ] Visit `http://localhost:5001/api/health`
- [ ] Health check returns success response

### 6. Test Endpoints
- [ ] Import Postman collection: `Digital_Sales_POS_System_v2.postman_collection.json`
- [ ] Test login endpoint with admin credentials
- [ ] Receive JWT token
- [ ] Test authenticated endpoints

---

## Render Deployment

### 1. Code Repository
- [ ] Code pushed to GitHub/GitLab
- [ ] `.env` file NOT committed (check .gitignore)
- [ ] `render.yaml` file present in root
- [ ] All changes committed and pushed

### 2. MongoDB Configuration
- [ ] MongoDB Atlas IP whitelist includes `0.0.0.0/0`
- [ ] Database user has correct permissions
- [ ] Connection string ready for production

### 3. Render Setup
- [ ] Render account created
- [ ] Repository connected to Render
- [ ] Blueprint detected (render.yaml)

### 4. Environment Variables
- [ ] `NODE_ENV` = production
- [ ] `PORT` = 10000
- [ ] `JWT_SECRET` = (strong secret key)
- [ ] `MONGODB_URI` = (your production MongoDB URI)

### 5. Deployment
- [ ] Click "Apply" to deploy
- [ ] Wait for build to complete
- [ ] Check deployment logs for errors
- [ ] Service status shows "Live"

### 6. Post-Deployment
- [ ] Visit `https://your-app.onrender.com/api/health`
- [ ] Health check returns success
- [ ] Create admin user on production (if needed)
- [ ] Test login endpoint
- [ ] Update Postman base URL to production URL
- [ ] Test all critical endpoints

---

## Security Checklist

- [ ] `.env` file in `.gitignore`
- [ ] Strong JWT_SECRET (32+ characters, random)
- [ ] MongoDB user has minimal required permissions
- [ ] Default admin password changed after first login
- [ ] CORS configured for production frontend
- [ ] HTTPS enabled (automatic on Render)

---

## Testing Checklist

### Authentication
- [ ] Register new user
- [ ] Login with credentials
- [ ] Access protected routes with token
- [ ] Profile endpoint returns user data

### Products
- [ ] Create product
- [ ] Get all products
- [ ] Get single product
- [ ] Update product
- [ ] Restock product
- [ ] Check low stock alerts

### Sales
- [ ] Create sale transaction
- [ ] Inventory auto-updates
- [ ] Profit calculated correctly
- [ ] Get sales history
- [ ] View sales analytics

### Expenses
- [ ] Create expense
- [ ] Link expense to sale
- [ ] Approve expense
- [ ] Mark as paid
- [ ] View expense analytics

### Analytics
- [ ] Dashboard summary loads
- [ ] Profit analysis shows data
- [ ] Financial summary accurate
- [ ] Inventory analytics working

---

## Common Issues & Solutions

### Issue: MongoDB Connection Failed
**Solution:**
- Check IP whitelist (add 0.0.0.0/0)
- Verify connection string format
- Check database user credentials

### Issue: Port Already in Use
**Solution:**
- Change PORT in .env file
- Kill process using the port: `lsof -ti:5001 | xargs kill -9`

### Issue: Admin Creation Fails
**Solution:**
- Verify MongoDB connection
- Check if admin already exists
- Ensure User model path is correct (v2)

### Issue: JWT Token Invalid
**Solution:**
- Ensure JWT_SECRET is same across restarts
- Check token expiration
- Verify token format in Authorization header

### Issue: Render Build Fails
**Solution:**
- Check Node.js version in package.json
- Verify all dependencies in package.json
- Review build logs for specific errors

---

## Quick Commands

```bash
# Install dependencies
npm install

# Create admin user
npm run create-admin

# Start development server
npm run dev

# Start production server
npm start

# Quick start (uses script)
./start-local.sh

# Check Node version
node --version

# Check npm version
npm --version

# Test health endpoint
curl http://localhost:5001/api/health
```

---

## Support Resources

- **Render Docs**: https://render.com/docs
- **MongoDB Atlas**: https://www.mongodb.com/docs/atlas/
- **Express.js**: https://expressjs.com/
- **Mongoose**: https://mongoosejs.com/

---

## Ready to Deploy? 🚀

Once all checkboxes are complete:
1. Commit and push your code
2. Go to Render Dashboard
3. Create new Blueprint
4. Connect repository
5. Apply configuration
6. Monitor deployment logs
7. Test production API

**Good luck with your deployment!** 🎉
