// Test script for Quantum Random API
// Run with: npm test

const fetch = require('node-fetch');

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

async function runTests() {
  console.log('🧪 Testing Quantum Random API');
  console.log(`📡 Base URL: ${BASE_URL}`);
  console.log('================================================');

  try {
    // Test 1: Health check
    console.log('\n1️⃣ Testing health endpoint...');
    const healthResponse = await fetch(`${BASE_URL}/api/v1/health`);
    const health = await healthResponse.json();
    console.log('✅ Health check:', health.status);

    // Test 2: Root endpoint
    console.log('\n2️⃣ Testing root endpoint...');
    const rootResponse = await fetch(`${BASE_URL}/`);
    const root = await rootResponse.json();
    console.log('✅ API info:', root.name, root.version);

    // Test 3: Random numbers without API key (should fail)
    console.log('\n3️⃣ Testing without API key (should fail)...');
    const noKeyResponse = await fetch(`${BASE_URL}/api/v1/random?count=5`);
    const noKey = await noKeyResponse.json();
    console.log(noKeyResponse.status === 401 ? '✅' : '❌', 'No API key error:', noKey.error);

    // Test 4: Random numbers with demo API key
    console.log('\n4️⃣ Testing with demo API key...');
    const randomResponse = await fetch(`${BASE_URL}/api/v1/random?count=5`, {
      headers: {
        'x-api-key': 'your_api_key_here'
      }
    });
    
    if (randomResponse.ok) {
      const randomData = await randomResponse.json();
      console.log('✅ Random numbers generated:', randomData.count);
      console.log('📊 Source:', randomData.proof.source);
      console.log('🎲 Sample numbers:', randomData.data.slice(0, 3), '...');
    } else {
      const error = await randomResponse.json();
      console.log('❌ Random generation failed:', error.error);
    }

    // Test 5: Usage statistics
    console.log('\n5️⃣ Testing usage endpoint...');
    const usageResponse = await fetch(`${BASE_URL}/api/v1/usage`, {
      headers: {
        'x-api-key': 'your_api_key_here'
      }
    });
    
    if (usageResponse.ok) {
      const usage = await usageResponse.json();
      console.log('✅ Usage stats:', `${usage.current_month_usage}/${usage.monthly_limit}`);
    } else {
      console.log('❌ Usage stats failed');
    }

    // Test 6: Invalid endpoint
    console.log('\n6️⃣ Testing 404 handling...');
    const notFoundResponse = await fetch(`${BASE_URL}/api/v1/nonexistent`);
    const notFound = await notFoundResponse.json();
    console.log(notFoundResponse.status === 404 ? '✅' : '❌', '404 handling:', notFound.error);

    console.log('\n================================================');
    console.log('🎉 All tests completed!');

  } catch (error) {
    console.error('💥 Test failed:', error.message);
    console.error('Make sure the server is running:', `${BASE_URL}`);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { runTests };