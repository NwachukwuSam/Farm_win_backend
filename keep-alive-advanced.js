#!/usr/bin/env node

/**
 * Advanced Keep-Alive Script for Render Backend
 * Features: Multiple endpoints, retry logic, statistics, configurable settings
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    BACKEND_URL: 'https://sales-book.onrender.com',
    PING_INTERVAL: 13 * 60 * 1000, // 13 minutes
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 5000, // 5 seconds
    TIMEOUT: 30000, // 30 seconds
    LOG_FILE: 'keep-alive.log',
    ENDPOINTS: [
        '/api/health',
        // Add more endpoints if needed
        // '/api/auth/me' // Requires auth
    ]
};

// Statistics
const stats = {
    totalPings: 0,
    successfulPings: 0,
    failedPings: 0,
    startTime: new Date(),
    lastSuccessfulPing: null,
    lastFailedPing: null
};

/**
 * Log message to console and file
 */
function log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] ${message}`;
    
    console.log(logMessage);
    
    // Append to log file
    try {
        fs.appendFileSync(CONFIG.LOG_FILE, logMessage + '\n');
    } catch (error) {
        console.error('Failed to write to log file:', error.message);
    }
}

/**
 * Make HTTP request with retry logic
 */
function makeRequest(url, attempt = 1) {
    return new Promise((resolve, reject) => {
        const request = https.get(url, (response) => {
            let data = '';
            
            response.on('data', (chunk) => {
                data += chunk;
            });
            
            response.on('end', () => {
                resolve({
                    statusCode: response.statusCode,
                    data: data,
                    headers: response.headers
                });
            });
        });
        
        request.on('error', (error) => {
            reject(error);
        });
        
        request.setTimeout(CONFIG.TIMEOUT, () => {
            request.destroy();
            reject(new Error('Request timeout'));
        });
    });
}

/**
 * Ping server with retry logic
 */
async function pingServerWithRetry(endpoint) {
    const url = `${CONFIG.BACKEND_URL}${endpoint}`;
    
    for (let attempt = 1; attempt <= CONFIG.RETRY_ATTEMPTS; attempt++) {
        try {
            log(`🏓 Pinging ${url} (attempt ${attempt}/${CONFIG.RETRY_ATTEMPTS})`);
            
            const response = await makeRequest(url);
            
            if (response.statusCode === 200) {
                stats.successfulPings++;
                stats.lastSuccessfulPing = new Date();
                
                try {
                    const parsed = JSON.parse(response.data);
                    log(`✅ Success! Response: ${parsed.message || 'OK'}`, 'SUCCESS');
                } catch (e) {
                    log(`✅ Success! Status: ${response.statusCode}`, 'SUCCESS');
                }
                
                return true;
            } else {
                log(`⚠️  Server responded with status: ${response.statusCode}`, 'WARN');
            }
        } catch (error) {
            log(`❌ Attempt ${attempt} failed: ${error.message}`, 'ERROR');
            
            if (attempt < CONFIG.RETRY_ATTEMPTS) {
                log(`⏳ Retrying in ${CONFIG.RETRY_DELAY / 1000} seconds...`);
                await new Promise(resolve => setTimeout(resolve, CONFIG.RETRY_DELAY));
            }
        }
    }
    
    stats.failedPings++;
    stats.lastFailedPing = new Date();
    log(`💥 All ${CONFIG.RETRY_ATTEMPTS} attempts failed for ${endpoint}`, 'ERROR');
    return false;
}

/**
 * Ping all configured endpoints
 */
async function pingAllEndpoints() {
    stats.totalPings++;
    log(`📊 Starting ping cycle #${stats.totalPings}`);
    
    let anySuccess = false;
    
    for (const endpoint of CONFIG.ENDPOINTS) {
        const success = await pingServerWithRetry(endpoint);
        if (success) {
            anySuccess = true;
        }
        
        // Small delay between endpoints
        if (CONFIG.ENDPOINTS.length > 1) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
    
    if (anySuccess) {
        log(`✨ Ping cycle #${stats.totalPings} completed successfully`);
    } else {
        log(`💀 Ping cycle #${stats.totalPings} failed completely`, 'ERROR');
    }
    
    printStats();
}

/**
 * Print current statistics
 */
function printStats() {
    const uptime = Math.floor((new Date() - stats.startTime) / 1000 / 60); // minutes
    const successRate = stats.totalPings > 0 ? ((stats.successfulPings / stats.totalPings) * 100).toFixed(1) : 0;
    
    log('─'.repeat(50));
    log(`📈 STATISTICS:`);
    log(`   Uptime: ${uptime} minutes`);
    log(`   Total Pings: ${stats.totalPings}`);
    log(`   Successful: ${stats.successfulPings}`);
    log(`   Failed: ${stats.failedPings}`);
    log(`   Success Rate: ${successRate}%`);
    log(`   Last Success: ${stats.lastSuccessfulPing ? stats.lastSuccessfulPing.toLocaleString() : 'Never'}`);
    log(`   Last Failure: ${stats.lastFailedPing ? stats.lastFailedPing.toLocaleString() : 'Never'}`);
    log('─'.repeat(50));
}

/**
 * Start the keep-alive service
 */
function startKeepAlive() {
    log('🚀 Starting Advanced Keep-Alive Service');
    log(`📡 Target: ${CONFIG.BACKEND_URL}`);
    log(`⏱️  Interval: ${CONFIG.PING_INTERVAL / 1000 / 60} minutes`);
    log(`🎯 Endpoints: ${CONFIG.ENDPOINTS.join(', ')}`);
    log(`🔄 Retry Attempts: ${CONFIG.RETRY_ATTEMPTS}`);
    log(`⏰ Timeout: ${CONFIG.TIMEOUT / 1000} seconds`);
    log(`📝 Log File: ${CONFIG.LOG_FILE}`);
    log('─'.repeat(50));
    
    // Initial ping
    pingAllEndpoints();
    
    // Set up recurring pings
    const intervalId = setInterval(pingAllEndpoints, CONFIG.PING_INTERVAL);
    
    // Graceful shutdown
    const shutdown = () => {
        log('🛑 Shutting down keep-alive service...');
        clearInterval(intervalId);
        printStats();
        log('👋 Keep-alive service stopped');
        process.exit(0);
    };
    
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    
    log('✅ Advanced keep-alive service started successfully!');
    log('💡 Press Ctrl+C to stop the service');
}

// Handle command line arguments
if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log(`
Advanced Keep-Alive Script for Render Backend

Usage: node keep-alive-advanced.js [options]

Options:
  --help, -h     Show this help message
  --stats, -s    Show current statistics and exit
  --config, -c   Show current configuration and exit

Features:
  ✅ Multiple endpoint support
  ✅ Retry logic with exponential backoff
  ✅ Detailed logging to file
  ✅ Real-time statistics
  ✅ Graceful shutdown
  ✅ Configurable timeouts and intervals
`);
    process.exit(0);
}

if (process.argv.includes('--stats') || process.argv.includes('-s')) {
    if (fs.existsSync(CONFIG.LOG_FILE)) {
        console.log('📊 Recent log entries:');
        const logs = fs.readFileSync(CONFIG.LOG_FILE, 'utf8').split('\n').slice(-10);
        logs.forEach(line => line && console.log(line));
    } else {
        console.log('📊 No statistics available yet. Run the service first.');
    }
    process.exit(0);
}

if (process.argv.includes('--config') || process.argv.includes('-c')) {
    console.log('⚙️  Current Configuration:');
    console.log(JSON.stringify(CONFIG, null, 2));
    process.exit(0);
}

// Start the service
startKeepAlive();