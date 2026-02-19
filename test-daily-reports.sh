#!/bin/bash

echo "=== Testing Daily Reports Endpoint ==="
echo ""

# Login and get token
echo "1. Logging in..."
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "soggy", "password": "Ibra@1675"}' | jq -r '.data.token')

if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
    echo "❌ Failed to get token"
    exit 1
fi

echo "✅ Token obtained successfully"
echo "Token: ${TOKEN:0:50}..."
echo ""

# Test 1: Get default (last 30 days)
echo "=== Test 1: Get daily reports (default last 30 days) ==="
curl -s -X GET "http://localhost:5000/api/analytics/daily-reports" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""
echo ""

# Test 2: Get specific date range
echo "=== Test 2: Get reports for specific date range ==="
START_DATE="2026-02-01"
END_DATE="2026-02-18"
echo "Date range: $START_DATE to $END_DATE"
curl -s -X GET "http://localhost:5000/api/analytics/daily-reports?startDate=$START_DATE&endDate=$END_DATE" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""
echo ""

# Test 3: Get single day report
echo "=== Test 3: Get single day report ==="
SINGLE_DATE="2026-02-17"
echo "Date: $SINGLE_DATE"
curl -s -X GET "http://localhost:5000/api/analytics/daily-reports?startDate=$SINGLE_DATE&endDate=$SINGLE_DATE" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""
echo ""

# Test 4: Manually generate report for yesterday (admin only)
echo "=== Test 4: Manually generate report for yesterday ==="
YESTERDAY=$(date -d "yesterday" +%Y-%m-%d 2>/dev/null || date -v-1d +%Y-%m-%d 2>/dev/null)
echo "Date: $YESTERDAY"
curl -s -X GET "http://localhost:5000/api/analytics/daily-reports/run?date=$YESTERDAY" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

echo "=== Tests completed ==="
