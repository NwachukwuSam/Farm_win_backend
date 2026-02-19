# Postman Guide - Daily Reports Endpoints

## Import Instructions

1. Open Postman
2. Click "Import" button (top left)
3. Select the file: `Daily-Reports-Endpoints.postman_collection.json`
4. The collection will be imported with all endpoints ready to test

---

## Collection Variables

The collection uses these variables (already configured):

- `base_url`: `https://sales-pos-api.onrender.com/api`
- `auth_token`: (automatically set after login)

---

## How to Test

### Step 1: Login to Get Token

1. Open the collection: **Daily Reports Endpoints**
2. Navigate to: **Auth → Login (Admin)**
3. Click **Send**
4. The token will be automatically saved to `{{auth_token}}` variable
5. You should see a success response with user details

**Request Details:**
- Method: `POST`
- URL: `{{base_url}}/auth/login`
- Body:
```json
{
  "email": "ibrahim@pos.com",
  "password": "Ibra@1675"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "firstName": "Ibrahim",
      "lastName": "Suleiman",
      "email": "ibrahim@pos.com",
      "role": "admin",
      ...
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Step 2: Test Endpoint 1 - Get Daily Reports

Navigate to: **Daily Reports → Get Daily Reports (Last 30 Days)**

**Request Details:**
- Method: `GET`
- URL: `{{base_url}}/analytics/daily-reports`
- Headers:
  - `Authorization: Bearer {{auth_token}}`
  - `Content-Type: application/json`

**What it does:**
- Retrieves daily sales reports
- Defaults to last 30 days if no dates provided
- Returns saved reports or generates them on-the-fly

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "date": "2024-02-19T00:00:00.000Z",
        "displayDate": "2024-02-19",
        "totalSales": 5000,
        "totalProfit": 1500,
        "totalTransactions": 25,
        "totalItems": 100,
        "profitMargin": 30,
        "paymentBreakdown": {
          "cash": 3000,
          "card": 2000
        },
        "topItems": [...],
        "cashiers": [...]
      }
    ],
    "dateRange": {
      "startDate": "2024-01-20",
      "endDate": "2024-02-19"
    },
    "count": 30
  }
}
```

---

### Step 3: Test with Custom Date Range

Navigate to: **Daily Reports → Get Daily Reports (Custom Date Range)**

**Request Details:**
- Method: `GET`
- URL: `{{base_url}}/analytics/daily-reports?startDate=2024-01-01&endDate=2024-12-31`
- Query Parameters:
  - `startDate`: `2024-01-01` (modify as needed)
  - `endDate`: `2024-12-31` (modify as needed)

**How to modify dates:**
1. Click on the request
2. Go to "Params" tab
3. Change the values for `startDate` and `endDate`
4. Click **Send**

---

### Step 4: Test Endpoint 2 - Run Daily Report

Navigate to: **Daily Reports → Run Daily Report (Specific Date)**

**Request Details:**
- Method: `GET`
- URL: `{{base_url}}/analytics/daily-reports/run?date=2024-02-19`
- Query Parameters:
  - `date`: `2024-02-19` (required, modify as needed)

**What it does:**
- Forces recomputation of the daily report for the specified date
- Saves the report to the database
- Useful for debugging or regenerating reports

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "report": {
      "date": "2024-02-19T00:00:00.000Z",
      "displayDate": "2024-02-19",
      "totalSales": 5000,
      "totalProfit": 1500,
      "totalTransactions": 25,
      "totalItems": 100,
      "profitMargin": 30,
      "paymentBreakdown": {...},
      "topItems": [...],
      "cashiers": [...]
    }
  }
}
```

**Error Response (no date):**
```json
{
  "success": false,
  "message": "Query parameter `date` (YYYY-MM-DD) is required"
}
```

**Error Response (no sales):**
```json
{
  "success": false,
  "message": "No sales found for that date"
}
```

---

## All Available Requests in Collection

1. **Auth → Login (Admin)**
   - Login and auto-save token

2. **Daily Reports → Get Daily Reports (Last 30 Days)**
   - Get reports with default date range

3. **Daily Reports → Get Daily Reports (Custom Date Range)**
   - Get reports for specific dates (2024-01-01 to 2024-12-31)

4. **Daily Reports → Get Daily Reports (Last 7 Days)**
   - Get reports for last week

5. **Daily Reports → Run Daily Report (Specific Date)**
   - Force regenerate report for 2024-02-19

6. **Daily Reports → Run Daily Report (Today)**
   - Force regenerate today's report

---

## Tips

1. **Always login first** - The token expires after 7 days
2. **Check the Console** - Postman console shows the saved token
3. **Modify dates easily** - Use the Params tab to change query parameters
4. **Save responses** - Right-click response → Save as Example
5. **Environment variables** - You can create a Postman environment for different servers (dev, staging, production)

---

## Troubleshooting

### "Invalid token" error
- Run the Login request again to get a fresh token
- The token auto-saves to `{{auth_token}}`

### "Unauthorized" error
- Make sure you're logged in as admin
- Admin has `canViewReports` and `canViewProfits` permissions

### No data returned
- Check if there are sales for the date range
- Try a different date range
- Use the "Run Daily Report" endpoint to generate a report first

---

## Endpoint Summary

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/login` | POST | No | Login and get token |
| `/analytics/daily-reports` | GET | Yes | Get daily reports (default: last 30 days) |
| `/analytics/daily-reports?startDate&endDate` | GET | Yes | Get daily reports for date range |
| `/analytics/daily-reports/run?date` | GET | Yes | Force recompute report for specific date |

---

## Admin Credentials

```
Email: ibrahim@pos.com
Password: Ibra@1675
```

These are already configured in the Login request.
