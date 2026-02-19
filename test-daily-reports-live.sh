#!/bin/bash

# Test Daily Reports Endpoints on Deployed Server
BASE_URL="https://sales-pos-api.onrender.com/api"

echo "=========================================="
echo "Testing Daily Reports Endpoints"
echo "Deployed URL: $BASE_URL"
echo "=========================================="
echo ""

# Check if TOKEN is set
if [ -z "$TOKEN" ]; then
    echo "⚠️  TOKEN not set. Please login first:"
    echo ""
    echo "Run this command to login:"
    echo ""
    echo "curl -X POST ${BASE_URL}/auth/login \\"
    echo "  -H 'Content-Type: application/json' \\"
    echo "  -d '{\"email\":\"your-email@example.com\",\"password\":\"your-password\"}'"
    echo ""
    echo "Then export the token:"
    echo "export TOKEN='your-token-here'"
    echo ""
    exit 1
fi

echo "✅ Using TOKEN: ${TOKEN:0:20}..."
echo ""

# Test 1: Get Daily Reports (default last 30 days)
echo "=========================================="
echo "Test 1: GET /analytics/daily-reports"
echo "=========================================="
curl -X GET "${BASE_URL}/analytics/daily-reports" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -s | jq '.'
echo ""

# Test 2: Get Daily Reports with date range
echo "=========================================="
echo "Test 2: GET /analytics/daily-reports?startDate&endDate"
echo "=========================================="
curl -X GET "${BASE_URL}/analytics/daily-reports?startDate=2024-01-01&endDate=2024-12-31" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -s | jq '.'
echo ""

# Test 3: Run Daily Report for specific date
echo "=========================================="
echo "Test 3: GET /analytics/daily-reports/run?date=2024-02-19"
echo "=========================================="
curl -X GET "${BASE_URL}/analytics/daily-reports/run?date=2024-02-19" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -s | jq '.'
echo ""

echo "=========================================="
echo "Tests completed!"
echo "=========================================="
