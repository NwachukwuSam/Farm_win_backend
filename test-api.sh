#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="${1:-http://localhost:5001}"
API_URL="$BASE_URL/api"

echo "🧪 Testing Digital Sales & Inventory Book API"
echo "=============================================="
echo "Base URL: $API_URL"
echo ""

# Test 1: Health Check
echo "1️⃣  Testing Health Check..."
HEALTH_RESPONSE=$(curl -s "$API_URL/health")
if echo "$HEALTH_RESPONSE" | grep -q "success"; then
    echo -e "${GREEN}✅ Health check passed${NC}"
    echo "$HEALTH_RESPONSE" | jq '.' 2>/dev/null || echo "$HEALTH_RESPONSE"
else
    echo -e "${RED}❌ Health check failed${NC}"
    echo "$HEALTH_RESPONSE"
    exit 1
fi
echo ""

# Test 2: Login (requires admin user)
echo "2️⃣  Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "ibrahim@pos.com",
        "password": "Ibra@1675"
    }')

if echo "$LOGIN_RESPONSE" | grep -q "token"; then
    echo -e "${GREEN}✅ Login successful${NC}"
    TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token' 2>/dev/null)
    echo "Token: ${TOKEN:0:50}..."
else
    echo -e "${YELLOW}⚠️  Login failed (admin user may not exist yet)${NC}"
    echo "Run: npm run create-admin"
    echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
fi
echo ""

# Test 3: Get Profile (if logged in)
if [ ! -z "$TOKEN" ]; then
    echo "3️⃣  Testing Get Profile..."
    PROFILE_RESPONSE=$(curl -s "$API_URL/auth/profile" \
        -H "Authorization: Bearer $TOKEN")
    
    if echo "$PROFILE_RESPONSE" | grep -q "success"; then
        echo -e "${GREEN}✅ Profile retrieved${NC}"
        echo "$PROFILE_RESPONSE" | jq '.data.user | {firstName, lastName, email, role}' 2>/dev/null
    else
        echo -e "${RED}❌ Profile retrieval failed${NC}"
        echo "$PROFILE_RESPONSE"
    fi
    echo ""
fi

echo "================================================"
echo "✅ API Testing Complete!"
echo ""
echo "Next steps:"
echo "1. Import Postman collection for full testing"
echo "2. Create products, sales, and expenses"
echo "3. Test analytics endpoints"
echo ""
echo "Postman Collection: Digital_Sales_POS_System.postman_collection.json"
