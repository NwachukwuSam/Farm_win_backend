#!/bin/bash

# Simple test script for Daily Reports endpoints
# Usage: ./test-daily-reports-simple.sh

BASE_URL="http://localhost:5000"

echo "======================================"
echo "Daily Reports API Test"
echo "======================================"
echo ""

# Check if server is running
echo "Checking if server is running..."
if ! curl -s "${BASE_URL}/api/health" > /dev/null 2>&1; then
    echo "❌ Server is not running!"
    echo "Please start your server first with: npm start"
    exit 1
fi
echo "✅ Server is running"
echo ""

# Step 1: Login
echo "Step 1: Logging in..."
echo "--------------------------------------"
read -p "Enter your email: " EMAIL
read -sp "Enter your password: " PASSWORD
echo ""

LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASSWORD}\"}")

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Login failed!"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi

echo "✅ Login successful!"
echo ""

# Step 2: Test GET /api/analytics/daily-reports
echo "======================================"
echo "Test 1: GET /api/analytics/daily-reports"
echo "======================================"
echo "URL: ${BASE_URL}/api/analytics/daily-reports"
echo ""
curl -s -X GET "${BASE_URL}/api/analytics/daily-reports" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | python3 -m json.tool 2>/dev/null || cat
echo ""
echo ""

# Step 3: Test with date range
echo "======================================"
echo "Test 2: GET /api/analytics/daily-reports (with date range)"
echo "======================================"
echo "URL: ${BASE_URL}/api/analytics/daily-reports?startDate=2024-02-01&endDate=2024-02-19"
echo ""
curl -s -X GET "${BASE_URL}/api/analytics/daily-reports?startDate=2024-02-01&endDate=2024-02-19" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | python3 -m json.tool 2>/dev/null || cat
echo ""
echo ""

# Step 4: Test run daily report
echo "======================================"
echo "Test 3: GET /api/analytics/daily-reports/run"
echo "======================================"
TODAY=$(date +%Y-%m-%d)
echo "URL: ${BASE_URL}/api/analytics/daily-reports/run?date=${TODAY}"
echo ""
curl -s -X GET "${BASE_URL}/api/analytics/daily-reports/run?date=${TODAY}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | python3 -m json.tool 2>/dev/null || cat
echo ""
echo ""

echo "======================================"
echo "✅ All tests completed!"
echo "======================================"
