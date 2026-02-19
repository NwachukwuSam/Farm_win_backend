#!/bin/bash

# Test script for Daily Reports endpoints
# Make sure your server is running before executing this script

BASE_URL="http://localhost:5000"
TOKEN=""

echo "=========================================="
echo "Daily Reports Endpoints Test"
echo "=========================================="
echo ""

# First, you need to login to get a token
echo "Step 1: Login to get authentication token"
echo "Please run this command first to login:"
echo ""
echo "curl -X POST ${BASE_URL}/api/auth/login \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"email\":\"your-email@example.com\",\"password\":\"your-password\"}'"
echo ""
echo "Copy the token from the response and set it:"
echo "export TOKEN='your-token-here'"
echo ""
read -p "Have you set the TOKEN environment variable? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Please set TOKEN first and run again"
    exit 1
fi

TOKEN=${TOKEN}

if [ -z "$TOKEN" ]; then
    echo "❌ TOKEN is not set. Please export TOKEN='your-token-here'"
    exit 1
fi

echo "✅ Token found"
echo ""

# Test 1: Get Daily Reports (last 30 days by default)
echo "=========================================="
echo "Test 1: GET /api/analytics/daily-reports"
echo "Description: Get daily reports (defaults to last 30 days)"
echo "=========================================="
echo ""
echo "Request:"
echo "curl -X GET '${BASE_URL}/api/analytics/daily-reports' \\"
echo "  -H 'Authorization: Bearer \$TOKEN'"
echo ""
echo "Response:"
curl -X GET "${BASE_URL}/api/analytics/daily-reports" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.'
echo ""
echo ""

# Test 2: Get Daily Reports with specific date range
echo "=========================================="
echo "Test 2: GET /api/analytics/daily-reports?startDate=...&endDate=..."
echo "Description: Get daily reports for specific date range"
echo "=========================================="
echo ""
START_DATE="2024-01-01"
END_DATE="2024-12-31"
echo "Request:"
echo "curl -X GET '${BASE_URL}/api/analytics/daily-reports?startDate=${START_DATE}&endDate=${END_DATE}' \\"
echo "  -H 'Authorization: Bearer \$TOKEN'"
echo ""
echo "Response:"
curl -X GET "${BASE_URL}/api/analytics/daily-reports?startDate=${START_DATE}&endDate=${END_DATE}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.'
echo ""
echo ""

# Test 3: Run Daily Report for specific date
echo "=========================================="
echo "Test 3: GET /api/analytics/daily-reports/run?date=..."
echo "Description: Force recompute and store report for a specific date"
echo "=========================================="
echo ""
REPORT_DATE="2024-02-19"
echo "Request:"
echo "curl -X GET '${BASE_URL}/api/analytics/daily-reports/run?date=${REPORT_DATE}' \\"
echo "  -H 'Authorization: Bearer \$TOKEN'"
echo ""
echo "Response:"
curl -X GET "${BASE_URL}/api/analytics/daily-reports/run?date=${REPORT_DATE}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.'
echo ""
echo ""

# Test 4: Run Daily Report for today
echo "=========================================="
echo "Test 4: GET /api/analytics/daily-reports/run?date=today"
echo "Description: Force recompute today's report"
echo "=========================================="
echo ""
TODAY=$(date +%Y-%m-%d)
echo "Request:"
echo "curl -X GET '${BASE_URL}/api/analytics/daily-reports/run?date=${TODAY}' \\"
echo "  -H 'Authorization: Bearer \$TOKEN'"
echo ""
echo "Response:"
curl -X GET "${BASE_URL}/api/analytics/daily-reports/run?date=${TODAY}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.'
echo ""
echo ""

echo "=========================================="
echo "All tests completed!"
echo "=========================================="
