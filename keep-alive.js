#!/usr/bin/env node

/**
 * Keep-Alive Script for Render Backend
 * Pings the backend every 13 minutes to prevent sleep
 */

const https = require('https');

const BACKEND_URL = 'https://sales-book.onrender.com';
const PING_INTERVAL = 13 * 60 * 1000; // 13 minutes in milliseconds

// Health check endpoint
const HEALTH_ENDPOINT = '/api/health';

/**
 * Make HTTP request to keep the server alive
 */
function pingServer() {
    const url = `${BACKEND_URL}${HEALTH_ENDPOINT}`;
    const timestamp = new Date().toISOString();
    
    console.log(`[${timestamp}] 🏓 Pinging server: ${url}`);
    
    const request = https.get(url, (response) => {
        let data = '';
        
        response.on('data', (chunk) => {
            data += chunk;
        });
        
        response.on('end', () => {
            const endTime = new Date().toISOString();
            
            if (response.statusCode === 200) {
                console.log(`[${endTime}] ✅ Server is alive! Status: ${response.statusCode}`);
                
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.message) {
                        console.log(`[${endTime}] 📝 Response: ${parsed.message}`);
                    }
                } catch (e) {
                    // Ignore JSON parse errors
                }
            } else {
                console.log(`[${endTime}] ⚠️  Server responded with status: ${response.statusCode}`);
            }
        });
    });
    
    request.on('error', (error) => {
        const errorTime = new Date().toISOString();
        console.error(`[${errorTime}] ❌ Error pinging server:`, error.message);
    });
    
    request.setTimeout(30000, () => {
        const timeoutTime = new Date().toISOString();
        console.error(`[${timeoutTime}] ⏰ Request timeout after 30 seconds`);
        request.destroy();
    });
}

/**
 * Start the keep-alive service
 */
function startKeepAlive() {
    console.log('🚀 Starting Keep-Alive Service');
    console.log(`📡 Target: ${BACKEND_URL}`);
    console.log(`⏱️  Interval: ${PING_INTERVAL / 1000 / 60} minutes`);
    console.log(`🎯 Endpoint: ${HEALTH_ENDPOINT}`);
    console.log('─'.repeat(50));
    
    // Initial ping
    pingServer();
    
    // Set up recurring pings
    const intervalId = setInterval(pingServer, PING_INTERVAL);
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down keep-alive service...');
        clearInterval(intervalId);
        process.exit(0);
    });
    
    process.on('SIGTERM', () => {
        console.log('\n🛑 Shutting down keep-alive service...');
        clearInterval(intervalId);
        process.exit(0);
    });
    
    console.log('✅ Keep-alive service started successfully!');
    console.log('💡 Press Ctrl+C to stop the service');
}

// Start the service
startKeepAlive();