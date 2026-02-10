#!/bin/bash

echo "🚀 Starting Digital Sales & Inventory Book v2"
echo "=============================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your MongoDB URI and JWT_SECRET"
    echo ""
    exit 1
fi

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check MongoDB connection
echo "🔍 Checking configuration..."
if grep -q "mongodb+srv://username:password" .env; then
    echo "⚠️  Warning: Please update MONGODB_URI in .env file"
    echo ""
fi

if grep -q "your-super-secure-jwt-secret" .env; then
    echo "⚠️  Warning: Please update JWT_SECRET in .env file"
    echo ""
fi

echo "✅ Starting server..."
echo ""
npm run dev
