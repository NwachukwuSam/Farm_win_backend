# Daily Reports API Endpoints Guide

## Base URL
```
http://localhost:5000
```

## Authentication Required
Both endpoints require authentication. You need to login first and get a JWT token.

### Login First
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"your-email@example.com","password":"your-password"}'
```

Copy the token from the response and use it in the following requests.

---

## Endpoint 1: Get Daily Reports

**URL:** `GET /api/analytics/daily-reports`

**Description:** Retrieves daily sales reports. If no dates are provided, defaults to the last 30 days.

**Query Parameters:**
- `startDate` (optional): Start date in YYYY-MM-DD format
- `endDate` (optional): End date in YYYY-MM-DD format

### Example 1: Get last 30 days (default)
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

### Example 2: Get specific date range
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports?startDate=2024-01-01&endDate=2024-12-31' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

### Example 3: Get last 7 days
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports?startDate=2024-02-12&endDate=2024-02-19' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Response Format:**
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
      "startDate": "2024-01-01",
      "endDate": "2024-12-31"
    },
    "count": 30
  }
}
```

---

## Endpoint 2: Run/Force Daily Report

**URL:** `GET /api/analytics/daily-reports/run`

**Description:** Force recompute and store the daily report for a specific date. Useful for debugging or regenerating reports.

**Query Parameters:**
- `date` (required): Date in YYYY-MM-DD format

### Example 1: Generate report for specific date
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports/run?date=2024-02-19' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

### Example 2: Generate report for today
```bash
# Replace with today's date
curl -X GET 'http://localhost:5000/api/analytics/daily-reports/run?date=2024-02-19' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

### Example 3: Generate report for yesterday
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports/run?date=2024-02-18' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Response Format:**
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

**Error Response (no date provided):**
```json
{
  "success": false,
  "message": "Query parameter `date` (YYYY-MM-DD) is required"
}
```

**Error Response (no sales found):**
```json
{
  "success": false,
  "message": "No sales found for that date"
}
```

---

## Quick Test Commands

### 1. Login and save token
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"admin123"}' \
  | jq -r '.data.token')

# Verify token
echo $TOKEN
```

### 2. Test daily reports endpoint
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports' \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

### 3. Test run daily report endpoint
```bash
curl -X GET 'http://localhost:5000/api/analytics/daily-reports/run?date=2024-02-19' \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

## Notes

- Both endpoints require authentication with a valid JWT token
- The first endpoint (`/daily-reports`) tries to fetch saved reports first, then generates them on-the-fly if not found
- The second endpoint (`/daily-reports/run`) always recomputes and saves the report for the specified date
- Dates should be in YYYY-MM-DD format
- The `run` endpoint requires `canViewProfits` permission (typically Admin or Accountant role)
- The regular `daily-reports` endpoint requires `canViewReports` permission
