# Troubleshooting Guide

## Common Issues and Solutions

### 1. "Route not found" Error

**Problem**: Getting `{"success": false, "message": "Route not found"}` when calling an endpoint.

**Solutions**:

#### A. Restart the Server
After pulling new code or making changes, always restart the server:

```bash
# If using npm start
Ctrl+C to stop
npm start

# If using nodemon (development)
# It should auto-restart, but if not:
Ctrl+C to stop
npm run dev
```

#### B. Check the Correct Port
Make sure you're calling the correct port:
- Default port: `5000`
- Check your `.env` file for `PORT` variable
- Server logs show: `🚀 Digital Sales & Inventory Book running on port 5000`

#### C. Verify the Route Path
Ensure you're using the correct path:
- ✅ Correct: `http://localhost:5000/api/auth/users`
- ❌ Wrong: `http://localhost:5000/auth/users` (missing `/api`)
- ❌ Wrong: `http://localhost:3000/api/auth/users` (wrong port)

### 2. "Invalid token" or "Token expired" Error

**Problem**: Getting authentication errors even with a token.

**Solutions**:

#### A. Get a Fresh Token
Tokens expire after 7 days by default. Login again:

```bash
POST /api/auth/login
{
  "username": "your_username",
  "password": "your_password"
}
```

#### B. Check Token Format
Ensure the Authorization header is correct:
- ✅ Correct: `Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- ❌ Wrong: `Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (missing "Bearer")

#### C. Check for Extra Spaces
Remove any trailing spaces or newlines from the token.

### 3. "Permission denied" Error

**Problem**: Getting permission errors when calling endpoints.

**Solutions**:

#### A. Check Your Role
Different endpoints require different permissions:

| Endpoint | Required Permission | Roles with Access |
|----------|-------------------|-------------------|
| `/api/auth/users` | canManageUsers | Admin only |
| `/api/products` (POST/PUT/DELETE) | canManageInventory | Admin, Manager, Accountant |
| `/api/sales` (POST) | canRecordSales | All roles |
| `/api/analytics/*` | canViewReports or canViewProfits | Admin, Manager, Accountant |
| `/api/expenses` (POST/PUT/DELETE) | canManageExpenses | Admin, Manager, Accountant |

#### B. Login with Correct User
If you need admin access, login with an admin account:
- Default admin: `username: Soggy`, `password: Ibra@1675`

#### C. Check User Permissions
Get your profile to see your permissions:

```bash
GET /api/auth/profile
Authorization: Bearer {your_token}
```

### 4. "User with this email or username already exists"

**Problem**: Cannot create or register a user.

**Solutions**:

#### A. Use Different Credentials
Choose a unique username and email that hasn't been used before.

#### B. Check Existing Users (Admin Only)
```bash
GET /api/auth/users
Authorization: Bearer {admin_token}
```

### 5. MongoDB Connection Error

**Problem**: Server fails to start with MongoDB connection error.

**Solutions**:

#### A. Check MongoDB URI
Verify your `.env` file has the correct `MONGODB_URI`:

```env
MONGODB_URI=mongodb://localhost:27017/your_database
# or for MongoDB Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

#### B. Check MongoDB is Running
For local MongoDB:
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB if not running
sudo systemctl start mongod
```

For MongoDB Atlas:
- Check your IP is whitelisted
- Verify credentials are correct

### 6. "Cannot find module" Error

**Problem**: Server crashes with module not found error.

**Solutions**:

#### A. Install Dependencies
```bash
npm install
```

#### B. Check Node Version
Ensure you're using Node.js 18 or higher:
```bash
node --version
```

### 7. Postman Collection Issues

**Problem**: Postman requests not working.

**Solutions**:

#### A. Update Collection Variables
1. Click on the collection name
2. Go to **Variables** tab
3. Update `base_url` if needed (default: `http://localhost:5000/api`)

#### B. Login First
Always run the **Login** request first to get a token. It will automatically save the token for other requests.

#### C. Check Environment
Make sure you have the correct environment selected (if using environments).

### 8. "Validation failed" Error

**Problem**: Getting validation errors when creating/updating records.

**Solutions**:

#### A. Check Required Fields
Ensure all required fields are provided:

**User Creation**:
- firstName, lastName, username, email, password, phoneNumber (all required)

**Product Creation**:
- name, category, costPrice, sellingPrice, quantityAvailable, unit (all required)

**Sale Creation**:
- items (array with itemId, itemName, unitPrice, costPrice, quantitySold)
- paymentMethod, amountPaid (required)

#### B. Check Field Formats
- Email: Must be valid email format
- Phone: Include country code (e.g., +2348012345678)
- Prices: Must be positive numbers
- Quantities: Must be positive integers

### 9. Server Not Starting

**Problem**: `npm start` fails or server crashes immediately.

**Solutions**:

#### A. Check for Syntax Errors
```bash
# Run with more verbose output
node app.js
```

#### B. Check Port Availability
```bash
# Check if port 5000 is already in use
lsof -i :5000

# Kill the process if needed
kill -9 <PID>
```

#### C. Check Environment Variables
Ensure `.env` file exists and has required variables:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
```

### 10. Mock Data Script Fails

**Problem**: `npm run add-mock-data` fails.

**Solutions**:

#### A. Ensure User Exists
Create an admin user first:
```bash
npm run create-admin
```

#### B. Check MongoDB Connection
Ensure MongoDB is running and accessible.

#### C. Clear Existing Data
If you get duplicate key errors, the script tries to clear existing data. If it fails, manually clear:
```javascript
// In MongoDB shell or Compass
db.products.deleteMany({})
db.sales.deleteMany({})
```

## Quick Diagnostic Commands

### Check Server Status
```bash
curl http://localhost:5000/api/health
```

### Test Authentication
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"Soggy","password":"Ibra@1675"}'
```

### Check User Permissions
```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Getting Help

If you're still experiencing issues:

1. Check the server logs for error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB is running and accessible
4. Try restarting the server
5. Check the Postman collection is up to date
6. Review the relevant documentation files:
   - `USER-MANAGEMENT-GUIDE.md`
   - `PRODUCT-SALES-COUNT-API.md`
   - `POSTMAN-COLLECTION-GUIDE.md`

## Testing Scripts

Use the provided test scripts to verify functionality:

```bash
# Test product sales count API
python3 test_api.py

# Test user management
python3 test_user_management.py
```

These scripts will show you exactly what's working and what's not.
