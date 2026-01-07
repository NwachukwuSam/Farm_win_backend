# Render Deployment Settings

## Basic Settings
- **Name**: `sales-pos-api` (or any name you prefer)
- **Environment**: `Node`
- **Region**: Choose closest to your location
- **Branch**: `main`
- **Root Directory**: Leave empty (uses root)

## Build & Deploy Settings
- **Build Command**: `npm install`
- **Start Command**: `npm start`

## Environment Variables
Add these environment variables in Render dashboard:

### Required Variables:
```
NODE_ENV=production
PORT=10000
JWT_SECRET=your-super-secure-jwt-secret-key-here-make-it-long-and-random-123456789
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sales_pos_db
```

### Optional Variables:
```
```

## MongoDB Atlas Setup (If not done already)

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Create Account/Login**
3. **Create New Cluster** (Free tier is fine)
4. **Create Database User**:
   - Username: `salespos_user`
   - Password: Generate strong password
   - Role: Read and write to any database

5. **Network Access**:
   - Add IP Address: `0.0.0.0/0` (Allow access from anywhere)
   - Or add Render's IP ranges if you prefer more security

6. **Get Connection String**:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `sales_pos_db`

## Example Connection String:
```
mongodb+srv://salespos_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/sales_pos_db?retryWrites=true&w=majority
```

## Render Deployment Steps:

1. **Repository**: Select `NwachukwuSam/Sales-Book`
2. **Name**: `sales-pos-api`
3. **Environment**: `Node`
4. **Build Command**: `npm install`
5. **Start Command**: `npm start`
6. **Add Environment Variables** (see above)
7. **Click "Create Web Service"**

## After Deployment:

Your API will be available at:
```
https://sales-pos-api.onrender.com
```

## Test Endpoints:
```
GET https://sales-pos-api.onrender.com/api/health
POST https://sales-pos-api.onrender.com/api/auth/login
GET https://sales-pos-api.onrender.com/api/analytics/daily
```

## Important Notes:

1. **Free Tier Limitations**:
   - Service spins down after 15 minutes of inactivity
   - First request after spin-down takes 30-60 seconds
   - 750 hours/month free (enough for development)

2. **Database Connection**:
   - Make sure MongoDB Atlas allows connections from `0.0.0.0/0`
   - Test connection string locally first

3. **Environment Variables**:
   - JWT_SECRET should be long and random
   - Never commit real secrets to GitHub

4. **Monitoring**:
   - Check Render logs for any deployment issues
   - Monitor database connections in MongoDB Atlas

## Troubleshooting:

If deployment fails:
1. Check Render build logs
2. Verify environment variables are set correctly
3. Test MongoDB connection string
4. Ensure all dependencies are in package.json