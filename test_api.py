#!/usr/bin/env python3
import requests
import json

# Login
print("🔐 Logging in...")
login_response = requests.post(
    "http://localhost:5000/api/auth/login",
    json={"username": "Soggy", "password": "Ibra@1675"}
)
login_data = login_response.json()

if not login_data.get("success"):
    print("❌ Login failed:", login_data.get("message"))
    exit(1)

token = login_data["data"]["token"]
print("✅ Login successful!\n")

# Test different periods
periods = ["daily", "weekly", "monthly", "yearly"]
headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}

for period in periods:
    print(f"📊 Testing {period.upper()} sales count...")
    print(f"GET /api/analytics/product-sales-count?period={period}")
    
    response = requests.get(
        f"http://localhost:5000/api/analytics/product-sales-count?period={period}",
        headers=headers
    )
    
    data = response.json()
    
    if data.get("success"):
        summary = data["data"]
        print(f"✅ Success!")
        print(f"   Period: {summary['period']}")
        print(f"   Total Products: {summary['totalProducts']}")
        print(f"   Products with Sales: {summary['productsWithSales']}")
        print(f"   Products without Sales: {summary['productsWithoutSales']}")
        print(f"\n   Top 5 Products by Sales:")
        
        for i, product in enumerate(summary['products'][:5], 1):
            print(f"   {i}. {product['productName']}")
            print(f"      - Quantity Sold: {product['quantitySold']}")
            print(f"      - Revenue: ₦{product['totalRevenue']:,.2f}")
            print(f"      - Profit: ₦{product['totalProfit']:,.2f}")
            print(f"      - Current Stock: {product['currentStock']}")
        
        print(f"\n   Products with 0 sales: {summary['productsWithoutSales']}")
        zero_sales = [p for p in summary['products'] if p['quantitySold'] == 0]
        if zero_sales:
            print(f"   Examples:")
            for product in zero_sales[:3]:
                print(f"   - {product['productName']} (Stock: {product['currentStock']})")
    else:
        print(f"❌ Failed: {data.get('message')}")
    
    print("\n" + "="*80 + "\n")

# After product sales count tests run the new daily reports endpoint
print("📊 Testing detailed daily reports endpoint...")
reports_response = requests.get(
    "http://localhost:5000/api/analytics/daily-reports?startDate=2024-02-01&endDate=2024-02-12",
    headers=headers
)
reports_data = reports_response.json()
if reports_data.get("success"):
    reports = reports_data["data"]["reports"]
    print(f"✅ Retrieved {len(reports)} daily report(s)")
    if len(reports) > 0:
        first = reports[0]
        print(f"  First report date: {first['date']}, totalSales: ₦{first['totalSales']:,.2f}")
else:
    print(f"❌ Daily reports request failed: {reports_data.get('message')}")

# run maintenance endpoint for a specific day
print("\n🛠️  Triggering manual report rebuild for 2024-02-10")
manual = requests.get(
    "http://localhost:5000/api/analytics/daily-reports/run?date=2024-02-10",
    headers=headers
)
manual_data = manual.json()
if manual_data.get("success"):
    print("✅ Manual rebuild succeeded for", manual_data['data']['report']['date'])
else:
    print("❌ Manual rebuild error:", manual_data.get('message'))

print("✅ All tests completed!")
