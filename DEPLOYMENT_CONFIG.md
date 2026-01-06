# Deployment Configuration Guide

## Environment Variables Setup

Create a `.env` file for local development and configure these variables in your deployment platform:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sales_pos_db

# Authentication
JWT_SECRET=your-super-secure-jwt-secret-key-here-make-it-long-and-random

# Server
PORT=5000
NODE_ENV=production

# Optional: CORS Origins (for production)
CORS_ORIGIN=https://your-frontend-domain.com
```

## Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js",
    "build": "echo 'No build step required for Node.js backend'",
    "test": "echo 'No tests specified'"
  },
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=8.0.0"
  }
}
```

## Platform-Specific Configurations

### 1. Heroku Deployment

Create `Procfile` in root directory:
```
web: node app.js
```

Heroku CLI commands:
```bash
# Login to Heroku
heroku login

# Create app
heroku create your-sales-pos-api

# Set environment variables
heroku config:set MONGODB_URI="your-mongodb-connection-string"
heroku config:set JWT_SECRET="your-jwt-secret"
heroku config:set NODE_ENV="production"

# Deploy
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### 2. Railway Deployment

Create `railway.toml`:
```toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "node app.js"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

Railway CLI commands:
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### 3. Render Deployment

Create `render.yaml`:
```yaml
services:
  - type: web
    name: sales-pos-api
    env: node
    buildCommand: npm install
    startCommand: node app.js
    envVars:
      - key: NODE_ENV
        value: production
      - key: MONGODB_URI
        fromDatabase:
          name: sales-pos-db
          property: connectionString
      - key: JWT_SECRET
        generateValue: true
```

### 4. Vercel Deployment

Create `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "app.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/app.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

## Database Setup (MongoDB Atlas)

1. **Create MongoDB Atlas Account**
   - Go to https://cloud.mongodb.com
   - Create free cluster

2. **Configure Database**
   - Create database: `sales_pos_db`
   - Create collections: `users`, `inventories`, `sales`
   - Set up database user with read/write permissions

3. **Get Connection String**
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `sales_pos_db`

4. **Network Access**
   - Add `0.0.0.0/0` to allow access from anywhere (for deployment)
   - Or add specific IP addresses of your deployment platform

## CORS Configuration Update

Update your `app.js` CORS configuration for production:

```javascript
import cors from 'cors';

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.CORS_ORIGIN || 'https://your-frontend-domain.com'
    : 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
```

## Security Enhancements for Production

### 1. Add Helmet for Security Headers
```bash
npm install helmet
```

```javascript
import helmet from 'helmet';
app.use(helmet());
```

### 2. Add Rate Limiting
```bash
npm install express-rate-limit
```

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 3. Add Request Logging
```bash
npm install morgan
```

```javascript
import morgan from 'morgan';
app.use(morgan('combined'));
```

## Health Check Endpoint

Your existing health check endpoint is good:
```javascript
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Sales POS System API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});
```

## Environment-Specific Configurations

### Development
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/sales_pos_dev
JWT_SECRET=dev-secret-key
PORT=5000
```

### Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/sales_pos_prod
JWT_SECRET=super-secure-production-secret
PORT=5000
```

## SSL/HTTPS Configuration

Most deployment platforms handle SSL automatically, but ensure:
- Use HTTPS URLs in production
- Update CORS origins to use HTTPS
- Set secure cookie flags if using sessions

## Monitoring and Logging

Consider adding:
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- Log aggregation (LogDNA, Papertrail)

## Backup Strategy

- MongoDB Atlas provides automatic backups
- Consider setting up automated database exports
- Document your restore procedures