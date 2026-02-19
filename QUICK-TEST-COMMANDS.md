# Quick Test Commands for Daily Reports Endpoints

## Deployed API Base URL
```
https://sales-pos-api.onrender.com/api
```

---

## Step 1: Login and Get Token

```bash
curl -X POST https://sales-pos-api.onrender.com/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"your-email@example.com","password":"your-password"}'
```

**Save the token from response:**
```bash
export TOKEN="your-token-here"
```

---

## Endpoint 1: Get Daily Reports

**URL:** `GET /analytics/daily-reports`

### Test 1: Get last 30 days (default)
```bash
curl -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports' \
  -H "Authorization: Bearer $TOKEN"
```

### Test 2: Get specific date range
```bash
curl -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports?startDate=2024-01-01&endDate=2024-12-31' \
  -H "Authorization: Bearer $TOKEN"
```

### Test 3: Get last 7 days
```bash
curl -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports?startDate=2024-02-12&endDate=2024-02-19' \
  -H "Authorization: Bearer $TOKEN"
```

---

## Endpoint 2: Run/Force Daily Report

**URL:** `GET /analytics/daily-reports/run?date=YYYY-MM-DD`

### Test 1: Generate report for specific date
```bash
curl -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports/run?date=2024-02-19' \
  -H "Authorization: Bearer $TOKEN"
```

### Test 2: Generate report for yesterday
```bash
curl -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports/run?date=2024-02-18' \
  -H "Authorization: Bearer $TOKEN"
```

---

## One-Liner Tests (with jq for pretty output)

```bash
# Test daily reports
curl -s -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports' \
  -H "Authorization: Bearer $TOKEN" | jq '.'

# Test run daily report
curl -s -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports/run?date=2024-02-19' \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

## Complete Test Flow

```bash
# 1. Login and save token
TOKEN=$(curl -s -X POST https://sales-pos-api.onrender.com/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"admin123"}' \
  | jq -r '.data.token')

# 2. Verify token
echo "Token: $TOKEN"

# 3. Test endpoint 1 - Get daily reports
echo "Testing GET /analytics/daily-reports..."
curl -s -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports' \
  -H "Authorization: Bearer $TOKEN" | jq '.'

# 4. Test endpoint 2 - Run daily report
echo "Testing GET /analytics/daily-reports/run..."
curl -s -X GET 'https://sales-pos-api.onrender.com/api/analytics/daily-reports/run?date=2024-02-19' \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

## Endpoint Summary

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/analytics/daily-reports` | GET | Get daily reports (default: last 30 days) | Yes (canViewReports) |
| `/analytics/daily-reports?startDate=...&endDate=...` | GET | Get daily reports for date range | Yes (canViewReports) |
| `/analytics/daily-reports/run?date=...` | GET | Force recompute report for specific date | Yes (canViewProfits) |

---

## Response Examples

### Success Response (daily-reports)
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
        "paymentBreakdown": {...},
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

### Success Response (run)
```json
{
  "success": true,
  "data": {
    "report": {
      "date": "2024-02-19T00:00:00.000Z",
      "displayDate": "2024-02-19",
      "totalSales": 5000,
      "totalProfit": 1500,
      ...
    }
  }
}
```
