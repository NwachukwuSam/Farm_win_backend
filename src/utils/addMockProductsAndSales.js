import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Sale from '../models/Sale.js';
import User from '../models/User.js';
import 'dotenv/config';

const addMockProductsAndSales = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Get users for sales
        const users = await User.find();
        if (users.length === 0) {
            console.log('❌ No users found. Please create users first.');
            return;
        }
        console.log(`👥 Found ${users.length} users`);

        // Mock product data
        const mockProducts = [
            { name: 'Samsung Galaxy S23', category: 'Electronics', costPrice: 450000, sellingPrice: 550000, quantityAvailable: 15, unit: 'piece' },
            { name: 'iPhone 14 Pro', category: 'Electronics', costPrice: 650000, sellingPrice: 800000, quantityAvailable: 8, unit: 'piece' },
            { name: 'HP Laptop 15s', category: 'Electronics', costPrice: 280000, sellingPrice: 350000, quantityAvailable: 12, unit: 'piece' },
            { name: 'Sony Headphones WH-1000XM5', category: 'Electronics', costPrice: 85000, sellingPrice: 120000, quantityAvailable: 25, unit: 'piece' },
            { name: 'Nike Air Max Sneakers', category: 'Footwear', costPrice: 35000, sellingPrice: 55000, quantityAvailable: 30, unit: 'pair' },
            { name: 'Adidas Running Shoes', category: 'Footwear', costPrice: 28000, sellingPrice: 45000, quantityAvailable: 20, unit: 'pair' },
            { name: 'Levi\'s Jeans', category: 'Clothing', costPrice: 12000, sellingPrice: 18000, quantityAvailable: 40, unit: 'piece' },
            { name: 'Polo T-Shirt', category: 'Clothing', costPrice: 5000, sellingPrice: 8500, quantityAvailable: 50, unit: 'piece' },
            { name: 'Leather Wallet', category: 'Accessories', costPrice: 8000, sellingPrice: 15000, quantityAvailable: 35, unit: 'piece' },
            { name: 'Wristwatch Casio', category: 'Accessories', costPrice: 25000, sellingPrice: 40000, quantityAvailable: 18, unit: 'piece' },
            { name: 'Backpack Travel Pro', category: 'Bags', costPrice: 15000, sellingPrice: 25000, quantityAvailable: 22, unit: 'piece' },
            { name: 'Office Chair Ergonomic', category: 'Furniture', costPrice: 45000, sellingPrice: 70000, quantityAvailable: 10, unit: 'piece' },
            { name: 'Desk Lamp LED', category: 'Furniture', costPrice: 8000, sellingPrice: 12000, quantityAvailable: 28, unit: 'piece' },
            { name: 'Water Bottle Stainless', category: 'Kitchen', costPrice: 3500, sellingPrice: 6000, quantityAvailable: 60, unit: 'piece' },
            { name: 'Blender 1.5L', category: 'Kitchen', costPrice: 18000, sellingPrice: 28000, quantityAvailable: 15, unit: 'piece' },
            { name: 'Rice Cooker 2.8L', category: 'Kitchen', costPrice: 22000, sellingPrice: 35000, quantityAvailable: 12, unit: 'piece' },
            { name: 'Yoga Mat Premium', category: 'Sports', costPrice: 6000, sellingPrice: 10000, quantityAvailable: 25, unit: 'piece' },
            { name: 'Dumbbell Set 20kg', category: 'Sports', costPrice: 35000, sellingPrice: 50000, quantityAvailable: 8, unit: 'set' },
            { name: 'Basketball Wilson', category: 'Sports', costPrice: 8000, sellingPrice: 12000, quantityAvailable: 20, unit: 'piece' },
            { name: 'Notebook A4 Pack', category: 'Stationery', costPrice: 2500, sellingPrice: 4000, quantityAvailable: 100, unit: 'pack' },
            { name: 'Pen Set Blue/Black', category: 'Stationery', costPrice: 1500, sellingPrice: 2500, quantityAvailable: 150, unit: 'pack' },
            { name: 'Marker Set 12 Colors', category: 'Stationery', costPrice: 3000, sellingPrice: 5000, quantityAvailable: 45, unit: 'set' },
            { name: 'Sunglasses Ray-Ban Style', category: 'Accessories', costPrice: 12000, sellingPrice: 20000, quantityAvailable: 16, unit: 'piece' },
            { name: 'Phone Case iPhone', category: 'Electronics', costPrice: 2000, sellingPrice: 4000, quantityAvailable: 80, unit: 'piece' },
            { name: 'Power Bank 20000mAh', category: 'Electronics', costPrice: 8500, sellingPrice: 15000, quantityAvailable: 35, unit: 'piece' },
        ];

        // Clear existing products (optional - comment out if you want to keep existing)
        console.log('🗑️  Clearing existing products and sales...');
        await Product.deleteMany({});
        await Sale.deleteMany({});

        // Create products
        console.log('📦 Creating mock products...');
        const createdProducts = [];
        
        // Get current product count for ID generation
        const existingCount = await Product.countDocuments();
        
        for (let i = 0; i < mockProducts.length; i++) {
            const productData = mockProducts[i];
            const product = new Product({
                ...productData,
                productId: `PRD-${(existingCount + i + 1).toString().padStart(6, '0')}`,
                createdBy: users[0]._id,
                reorderLevel: Math.floor(productData.quantityAvailable * 0.2)
            });
            
            await product.save();
            createdProducts.push(product);
        }

        console.log(`✅ Created ${createdProducts.length} products`);

        // Create sales data for different periods
        console.log('📊 Creating mock sales data...');
        const salesData = [];
        const today = new Date();
        const paymentMethods = ['Cash', 'POS-Opay', 'POS-Parallex', 'Transfer-Opay', 'Transfer-Parallex'];

        // Generate sales for the last 365 days (yearly data)
        for (let daysAgo = 0; daysAgo < 365; daysAgo++) {
            const saleDate = new Date(today);
            saleDate.setDate(today.getDate() - daysAgo);

            // More sales on recent days, fewer on older days
            const salesPerDay = daysAgo < 30 ? Math.floor(Math.random() * 8) + 3 : 
                                daysAgo < 90 ? Math.floor(Math.random() * 5) + 2 :
                                Math.floor(Math.random() * 3) + 1;

            for (let i = 0; i < salesPerDay; i++) {
                // 70% chance a product gets sold, 30% chance it doesn't (to create variety)
                const productIndex = Math.floor(Math.random() * createdProducts.length);
                const product = createdProducts[productIndex];
                const randomUser = users[Math.floor(Math.random() * users.length)];
                const randomPayment = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

                const quantity = Math.floor(Math.random() * 3) + 1;
                const randomHour = Math.floor(Math.random() * 12) + 8;
                const randomMinute = Math.floor(Math.random() * 60);
                saleDate.setHours(randomHour, randomMinute, 0, 0);

                const items = [{
                    itemId: product._id,
                    itemName: product.name,
                    unitPrice: product.sellingPrice,
                    costPrice: product.costPrice,
                    quantitySold: quantity,
                    totalAmount: product.sellingPrice * quantity,
                    itemProfit: (product.sellingPrice - product.costPrice) * quantity
                }];

                const subtotal = items[0].totalAmount;
                const totalAmount = subtotal;
                const totalCost = product.costPrice * quantity;
                const totalProfit = totalAmount - totalCost;

                const saleRecord = {
                    items,
                    subtotal,
                    tax: 0,
                    discount: 0,
                    totalAmount,
                    totalCost,
                    totalProfit,
                    profitMargin: (totalProfit / totalAmount) * 100,
                    paymentMethod: randomPayment,
                    amountPaid: totalAmount,
                    changeDue: 0,
                    soldBy: randomUser._id,
                    status: 'completed',
                    createdAt: new Date(saleDate)
                };

                salesData.push(saleRecord);
            }
        }

        // Insert sales
        console.log(`💾 Inserting ${salesData.length} sales records...`);
        
        // Save sales one by one to trigger pre-save hooks for transactionId generation
        let savedCount = 0;
        let lastTransactionId = null;
        
        for (const saleData of salesData) {
            const sale = new Sale(saleData);
            
            // Manually generate unique transactionId to avoid race conditions
            const saleDate = new Date(saleData.createdAt);
            const dateStr = saleDate.toISOString().split('T')[0].replace(/-/g, '');
            sale.transactionId = `TXN-${dateStr}-${(savedCount + 1).toString().padStart(4, '0')}`;
            
            await sale.save();
            savedCount++;
            
            // Show progress every 100 sales
            if (savedCount % 100 === 0) {
                console.log(`   Saved ${savedCount}/${salesData.length} sales...`);
            }
        }
        
        console.log(`✅ Saved all ${savedCount} sales records`);

        console.log('✅ Mock data created successfully!');
        console.log('\n📈 Summary:');
        console.log(`   Products: ${createdProducts.length}`);
        console.log(`   Sales: ${salesData.length}`);
        
        const totalRevenue = salesData.reduce((sum, sale) => sum + sale.totalAmount, 0);
        const totalProfit = salesData.reduce((sum, sale) => sum + sale.totalProfit, 0);
        
        console.log(`   Total Revenue: ₦${totalRevenue.toLocaleString()}`);
        console.log(`   Total Profit: ₦${totalProfit.toLocaleString()}`);

        // Show period breakdown
        const now = new Date();
        const dailySales = salesData.filter(s => {
            const saleDate = new Date(s.createdAt);
            return saleDate.toDateString() === now.toDateString();
        });
        
        const weeklySales = salesData.filter(s => {
            const saleDate = new Date(s.createdAt);
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay());
            return saleDate >= weekStart;
        });
        
        const monthlySales = salesData.filter(s => {
            const saleDate = new Date(s.createdAt);
            return saleDate.getMonth() === now.getMonth() && 
                   saleDate.getFullYear() === now.getFullYear();
        });

        console.log('\n📊 Sales by Period:');
        console.log(`   Daily: ${dailySales.length} sales`);
        console.log(`   Weekly: ${weeklySales.length} sales`);
        console.log(`   Monthly: ${monthlySales.length} sales`);
        console.log(`   Yearly: ${salesData.length} sales`);

        console.log('\n🎯 You can now test the product sales count API with:');
        console.log('   GET /api/analytics/product-sales-count?period=daily');
        console.log('   GET /api/analytics/product-sales-count?period=weekly');
        console.log('   GET /api/analytics/product-sales-count?period=monthly');
        console.log('   GET /api/analytics/product-sales-count?period=yearly');

    } catch (error) {
        console.error('❌ Error creating mock data:', error.message);
        console.error(error);
    } finally {
        await mongoose.connection.close();
        console.log('\n📡 MongoDB connection closed');
    }
};

addMockProductsAndSales();
