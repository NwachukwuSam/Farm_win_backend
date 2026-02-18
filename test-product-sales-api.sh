#!/bin/bash

# Test script for Product Sales Count API
# Make sure the server is running before executing this script

echo "🧪 Testing Product Sales Count API"
echo "=================================="
echo ""

# First, login to get a token
echo "📝 Step 1: Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Failed to get authentication token"
    echo "Response: $LOGIN_RESPONSE"
    echo ""
    echo "💡 Make sure you have created an admin user with:"
    echo "   npm run create-admin"
    exit 1
fi

echo "✅ Login successful!"
echo ""

# Test different periods
echo "📊 Step 2: Testing Product Sales Count API"
echo ""

echo "1️⃣  Testing DAILY sales count..."
echo "GET /api/analytics/product-sales-count?period=daily"
curl -s -X GET "http://localhost:3000/api/analytics/product-sales-count?period=daily" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo "---"
echo ""

echo "2️⃣  Testing WEEKLY sales count..."
echo "GET /api/analytics/product-sales-count?period=weekly"
curl -s -X GET "http://localhost:3000/api/analytics/product-sales-count?period=weekly" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo "---"
echo ""

echo "3️⃣  Testing MONTHLY sales count..."
echo "GET /api/analytics/product-sales-count?period=monthly"
curl -s -X GET "http://localhost:3000/api/analytics/product-sales-count?period=monthly" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo "---"
echo ""

echo "4️⃣  Testing YEARLY sales count..."
echo "GET /api/analytics/product-sales-count?period=yearly"
curl -s -X GET "http://localhost:3000/api/analytics/product-sales-count?period=yearly" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo "---"
echo ""

echo "✅ All tests completed!"
echo ""

# new daily reports check
echo "📊 Testing detailed daily reports (short range)"
echo "GET /api/analytics/daily-reports?startDate=2024-02-01&endDate=2024-02-07"
curl -s -X GET "http://localhost:3000/api/analytics/daily-reports?startDate=2024-02-01&endDate=2024-02-07" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" | jq '.'
echo ""

echo "📝 Note: The response should include daily objects with sales, profit, payment breakdown, top items and cashier performance."
echo "📝 Note: The response shows ALL products (including those with 0 sales)"
echo "   Products are sorted by quantity sold (highest to lowest)"
