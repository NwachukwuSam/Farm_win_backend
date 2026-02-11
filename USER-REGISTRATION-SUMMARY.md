# User Registration Summary

## ✅ How Users Register

### 🌐 Public Registration (Self-Service)
**For: Sales Staff Only**

Anyone can register at `/api/auth/register` but will automatically get `sales_staff` role:

```bash
POST /api/auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phoneNumber": "+2348012345678"
}
```

**Result**: User created with `sales_staff` role (can only record sales)

### 🔐 Admin Creates User (Protected)
**For: Admin, Accountant, Manager roles**

Only admins can create privileged users at `/api/auth/users`:

```bash
POST /api/auth/users
Authorization: Bearer {admin_token}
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

**Result**: User created with specified role and appropriate permissions

## 👥 User Roles & Permissions

| Role | Can Manage Users | Can Manage Inventory | Can Record Sales | Can View Reports | Can Manage Expenses | Can View Profits |
|------|-----------------|---------------------|------------------|------------------|--------------------|--------------------|
| **Admin** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Accountant/Manager** | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Sales Staff** | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |

## 🔧 Admin User Management

### Get All Users
```bash
GET /api/auth/users
Authorization: Bearer {admin_token}
```

### Update User
```bash
PUT /api/auth/users/:id
Authorization: Bearer {admin_token}
{
  "role": "manager",
  "isActive": true
}
```

### Delete User (Soft Delete)
```bash
DELETE /api/auth/users/:id
Authorization: Bearer {admin_token}
```

## 🛡️ Security Features

1. **Role Protection**: Public registration limited to sales_staff
2. **Admin Control**: Only admins can create privileged users
3. **Self-Protection**: Users cannot delete themselves
4. **Soft Delete**: Deleted users are deactivated, not removed
5. **Password Security**: All passwords hashed with bcrypt

## 📝 Typical Workflows

### New Sales Staff Joins
1. Visit registration page
2. Fill form → Auto-assigned `sales_staff` role
3. Login and start recording sales

### Hiring an Accountant
1. Admin logs in
2. Creates user with `accountant` role
3. Provides credentials to accountant
4. Accountant logs in with full financial access

### Promoting a User
1. Admin finds user
2. Updates role to `manager` or `accountant`
3. Permissions auto-update
4. User gets expanded access

## 🧪 Testing in Postman

1. Import `Digital_Sales_POS_System.postman_collection.json`
2. Run **Login** request (saves token automatically)
3. Test **Authentication** folder endpoints:
   - Register User (public)
   - Create User (admin only)
   - Get All Users (admin only)
   - Update User (admin only)
   - Delete User (admin only)

## 📚 Documentation

- **Full Guide**: See `USER-MANAGEMENT-GUIDE.md`
- **Postman Collection**: See `POSTMAN-COLLECTION-GUIDE.md`
- **API Endpoints**: Import Postman collection for complete API docs
