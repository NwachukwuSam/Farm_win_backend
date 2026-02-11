# User Management Guide

## 🔐 User Registration & Management System

This system provides two ways to create users with different permission levels.

## 📋 User Roles

### 1. Admin
- **Full access** to all features
- Can manage users, inventory, sales, expenses
- Can view all reports and profits
- Can create other admins

### 2. Sales Staff (Default)
- Can **record sales only**
- Limited access to other features
- Cannot view profits or manage inventory

### 3. Accountant / Manager
- Can manage inventory and expenses
- Can view reports and profits
- Can record sales
- Cannot manage users

## 🚀 How Users Register

### Option 1: Self-Registration (Public)
**For Sales Staff Only**

Anyone can register through the public registration endpoint, but they will automatically be assigned the `sales_staff` role regardless of what role they specify.

**Endpoint**: `POST /api/auth/register`

**Request Body**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phoneNumber": "+2348012345678",
  "role": "sales_staff"
}
```

**Response**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "698c76309230e44edb9a089e",
      "firstName": "John",
      "lastName": "Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "phoneNumber": "+2348012345678",
      "role": "sales_staff",
      "permissions": {
        "canManageInventory": false,
        "canRecordSales": true,
        "canViewReports": false,
        "canManageUsers": false,
        "canManageExpenses": false,
        "canViewProfits": false
      },
      "isActive": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Security Note**: Even if someone tries to register with `"role": "admin"`, the system will automatically change it to `sales_staff` for security.

### Option 2: Admin Creates User (Protected)
**For All Roles Including Admin, Accountant, Manager**

Only admins can create users with privileged roles through the user management endpoint.

**Endpoint**: `POST /api/auth/users`

**Headers**:
```
Authorization: Bearer {admin_token}
```

**Request Body**:
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "username": "janesmith",
  "email": "jane@example.com",
  "password": "SecurePass123!",
  "phoneNumber": "+2348098765432",
  "role": "accountant"
}
```

**Available Roles**:
- `admin` - Full access
- `accountant` - Financial management
- `manager` - Inventory and reports
- `sales_staff` - Sales only

**Response**:
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "_id": "698c76309230e44edb9a089f",
      "firstName": "Jane",
      "lastName": "Smith",
      "username": "janesmith",
      "email": "jane@example.com",
      "phoneNumber": "+2348098765432",
      "role": "accountant",
      "permissions": {
        "canManageInventory": true,
        "canRecordSales": true,
        "canViewReports": true,
        "canManageUsers": false,
        "canManageExpenses": true,
        "canViewProfits": true
      },
      "isActive": true
    }
  }
}
```

## 👥 User Management Endpoints (Admin Only)

### 1. Get All Users
**Endpoint**: `GET /api/auth/users`

**Headers**:
```
Authorization: Bearer {admin_token}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "698c76309230e44edb9a089e",
        "firstName": "John",
        "lastName": "Doe",
        "username": "johndoe",
        "email": "john@example.com",
        "role": "sales_staff",
        "isActive": true
      }
    ],
    "count": 1
  }
}
```

### 2. Update User
**Endpoint**: `PUT /api/auth/users/:id`

**Headers**:
```
Authorization: Bearer {admin_token}
```

**Request Body** (all fields optional):
```json
{
  "firstName": "John Updated",
  "lastName": "Doe Updated",
  "email": "john.updated@example.com",
  "phoneNumber": "+2348012345679",
  "role": "manager",
  "isActive": true
}
```

**Response**:
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "user": {
      "_id": "698c76309230e44edb9a089e",
      "firstName": "John Updated",
      "role": "manager",
      "permissions": {
        "canManageInventory": true,
        "canRecordSales": true,
        "canViewReports": true,
        "canManageUsers": false,
        "canManageExpenses": true,
        "canViewProfits": true
      }
    }
  }
}
```

### 3. Delete User (Soft Delete)
**Endpoint**: `DELETE /api/auth/users/:id`

**Headers**:
```
Authorization: Bearer {admin_token}
```

**Response**:
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Note**: This is a soft delete - the user's `isActive` field is set to `false`. They cannot login but their data is preserved.

## 🔒 Permission Matrix

| Feature | Admin | Accountant/Manager | Sales Staff |
|---------|-------|-------------------|-------------|
| Manage Users | ✅ | ❌ | ❌ |
| Manage Inventory | ✅ | ✅ | ❌ |
| Record Sales | ✅ | ✅ | ✅ |
| View Reports | ✅ | ✅ | ❌ |
| Manage Expenses | ✅ | ✅ | ❌ |
| View Profits | ✅ | ✅ | ❌ |

## 📝 Typical Workflows

### Workflow 1: New Sales Staff Joins
1. Sales staff visits registration page
2. Fills out registration form
3. System creates account with `sales_staff` role
4. They can immediately login and start recording sales

### Workflow 2: Hiring an Accountant
1. Admin logs into system
2. Goes to user management section
3. Creates new user with `accountant` role
4. Provides credentials to the accountant
5. Accountant logs in with full financial access

### Workflow 3: Promoting a Sales Staff
1. Admin logs into system
2. Finds the sales staff user
3. Updates their role to `manager` or `accountant`
4. Permissions are automatically updated
5. User gets expanded access on next login

### Workflow 4: Removing a User
1. Admin logs into system
2. Finds the user to remove
3. Deletes the user (soft delete)
4. User can no longer login
5. All their historical data is preserved

## 🛡️ Security Features

### 1. Role Protection
- Public registration is restricted to `sales_staff` only
- Privileged roles require admin creation
- Prevents unauthorized privilege escalation

### 2. Self-Protection
- Users cannot delete their own account
- Prevents accidental lockout

### 3. Soft Delete
- Deleted users are deactivated, not removed
- Preserves audit trail and historical data
- Can be reactivated if needed

### 4. Password Security
- Passwords are hashed with bcrypt
- Never stored or transmitted in plain text
- Minimum security requirements enforced

## 🧪 Testing

### Test Self-Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test123!",
    "phoneNumber": "+2348012345678"
  }'
```

### Test Admin User Creation
```bash
# First login as admin to get token
TOKEN="your_admin_token_here"

curl -X POST http://localhost:5000/api/auth/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Manager",
    "lastName": "User",
    "username": "manager1",
    "email": "manager@example.com",
    "password": "Manager123!",
    "phoneNumber": "+2348098765432",
    "role": "manager"
  }'
```

## ❓ FAQ

**Q: Can sales staff create other users?**
A: No, only admins can create users through the management endpoint.

**Q: Can I change my own role?**
A: No, only admins can change user roles.

**Q: What happens if I try to register as admin?**
A: The system will automatically change your role to `sales_staff` for security.

**Q: Can deleted users be restored?**
A: Yes, admins can update the user's `isActive` field back to `true`.

**Q: How do I create the first admin?**
A: Use the `npm run create-admin` script which creates the default admin account.

**Q: Can I have multiple admins?**
A: Yes, admins can create other admin accounts through the user management endpoint.

## 🔄 Migration from Old System

If you have existing users who registered before this update:
- They will keep their existing roles
- The new security measures apply to new registrations only
- Existing admins retain full access
- No action needed for existing users
