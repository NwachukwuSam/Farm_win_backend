# Mock Data Setup Guide

## Overview
This script creates mock products and sales data to test the new Product Sales Count analytics feature.

## What Gets Created

### Products (25 items)
- Electronics (phones, laptops, headphones, accessories)
- Footwear (sneakers, running shoes)
- Clothing (jeans, t-shirts)
- Accessories (wallets, watches, sunglasses)
- Bags (backpacks)
- Furniture (chairs, lamps)
- Kitchen items (blenders, rice cookers, water bottles)
- Sports equipment (yoga mats, dumbbells, basketballs)
- Stationery (notebooks, pens, markers)

### Sales Data
- **365 days** of sales history (yearly data)
- **Varied sales patterns**: More recent sales, fewer older sales
- **Multiple transactions per day**: 1-10 sales per day
- **Different payment methods**: Cash, POS-Opay, POS-Parallex, Transfer-Opay, Transfer-Parallex
- **Realistic data**: Some products will have more sales, some will have fewer or none

## How to Run

### Step 1: Make sure your MongoDB is running
```bash
# Check if MongoDB is running or start it
```

### Step 2: Make sure you have a user in the database
```bash
# If you don't have a user, create an admin first
npm run create-admin
```

### Step 3: Run the mock data script
```bash
npm run add-mock-data
```

## What the Script Does

1. **Connects to MongoDB** using your `.env` configuration
2. **Clears existing products** (optional - you can comment this out in the script)
3. **Creates 25 diverse products** across different categories
4. **Generates sales data** for the past 365 days with realistic patterns
5. **Shows summary statistics** including:
   - Total products created
   - Total sales generated
   - Revenue and profit totals
   - Sales breakdown by period (daily, weekly, monthly, yearly)

## Expected Output

```
✅ Connected to MongoDB
👥 Found 2 users
🗑️  Clearing existing products...
📦 Creating mock products...
✅ Created 25 products
📊 Creating mock sales data...
💾 Inserting 1247 sales records...
✅ Mock data created successfully!

📈 Summary:
   Products: 25
   Sales: 1247
   Total Revenue: ₦45,678,900
   Total Profit: ₦12,345,600

📊 Sales by Period:
   Daily: 8 sales
   Weekly: 45 sales
   Monthly: 156 sales
   Yearly: 1247 sales

🎯 You can now test the product sales count API with:
   GET /api/analytics/product-sales-count?period=daily
   GET /api/analytics/product-sales-count?period=weekly
   GET /api/analytics/product-sales-count?period=monthly
   GET /api/analytics/product-sales-count?period=yearly

📡 MongoDB connection closed
```

## Testing the API

After running the script, you can test the new analytics endpoint:

### Using cURL
```bash
# Daily sales count
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/analytics/product-sales-count?period=daily

# Weekly sales count
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/analytics/product-sales-count?period=weekly

# Monthly sales count
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/analytics/product-sales-count?period=monthly

# Yearly sales count
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/analytics/product-sales-count?period=yearly
```

### Using Postman or Thunder Client
1. Set method to `GET`
2. URL: `http://localhost:3000/api/analytics/product-sales-count?period=monthly`
3. Add Authorization header with your JWT token
4. Send request

## Expected Results

You should see:
- **All 25 products** listed (even those with 0 sales)
- **Sales counts** for each product in the selected period
- **Revenue and profit** data per product
- **Summary statistics** showing:
  - Total products
  - Products with sales
  - Products without sales (0 sales)

## Customization

You can modify the script to:
- Add more products (edit the `mockProducts` array)
- Change the number of days (modify the loop from 365 to any number)
- Adjust sales frequency (change `salesPerDay` calculation)
- Keep existing products (comment out the `deleteMany` line)

## Troubleshooting

### Error: No users found
Run `npm run create-admin` first to create a user.

### Error: Connection failed
Check your `.env` file and ensure `MONGODB_URI` is correct.

### Error: Duplicate key error
The script clears existing products by default. If you commented that out and have duplicate product names, you'll get this error.

## Notes

- The script intentionally creates varied sales patterns so some products will have 0 sales in certain periods
- This is perfect for testing the analytics feature that shows ALL products including those with no sales
- Sales are distributed across the year with more recent activity
- Each sale includes realistic profit margins based on cost vs selling price
