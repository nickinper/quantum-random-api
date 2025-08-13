// Quantum Random API - Production Server
// Copyright 2025 Nicolas K. Perkins
// 
// This is the production backend server for the Quantum Random API SaaS service.
// It provides true quantum random numbers from NIST-certified sources to Unity games
// and other applications through a simple REST API.

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import quantum number generation module
const quantumService = require('./services/quantum-service');
const authService = require('./services/auth-service');

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting - more generous for production
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  }
});

app.use('/api/', limiter);

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} ${req.method} ${req.url} - IP: ${req.ip}`);
  next();
});

// Root endpoint - API information
app.get('/', (req, res) => {
  res.json({
    name: 'Quantum Random API',
    version: '1.0.0',
    description: 'True quantum random number generation for games and applications',
    author: 'Nicolas K. Perkins',
    documentation: 'https://github.com/nickinper/quantum-rng-unity-sdk',
    website: 'https://nickinper.github.io/quantum-random-api/',
    endpoints: {
      '/api/v1/random': 'Generate quantum random numbers',
      '/api/v1/health': 'Service health check',
      '/api/v1/usage': 'API key usage statistics'
    },
    quantum_sources: [
      'NIST Randomness Beacon',
      'Quantum entropy from physical processes'
    ]
  });
});

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    quantum_sources_available: true
  });
});

// Main quantum random number generation endpoint
app.get('/api/v1/random', async (req, res) => {
  try {
    // Extract and validate API key
    const apiKey = req.headers['x-api-key'] || req.query.api_key;
    
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: 'API key required. Include x-api-key header or api_key query parameter.',
        get_key: 'https://nickinper.github.io/quantum-random-api/'
      });
    }

    // Validate API key and check usage limits
    const authResult = await authService.validateApiKey(apiKey);
    if (!authResult.valid) {
      return res.status(401).json({
        success: false,
        error: authResult.error,
        get_key: 'https://nickinper.github.io/quantum-random-api/'
      });
    }

    // Extract and validate count parameter
    const count = Math.min(parseInt(req.query.count || '1'), 1000);
    if (count < 1 || count > 1000) {
      return res.status(400).json({
        success: false,
        error: 'Count must be between 1 and 1000'
      });
    }

    console.log(`🎲 Generating ${count} quantum random numbers for API key: ${apiKey.substring(0, 8)}...`);

    // Generate quantum random numbers
    const quantumResult = await quantumService.generateQuantumNumbers(count);
    
    if (!quantumResult.success) {
      console.error('❌ Quantum generation failed:', quantumResult.error);
      return res.status(503).json({
        success: false,
        error: 'Quantum random number generation temporarily unavailable',
        fallback: 'Service will retry automatically'
      });
    }

    // Record usage for the API key
    await authService.recordUsage(apiKey, count);

    // Return successful response
    const response = {
      success: true,
      count: quantumResult.data.length,
      data: quantumResult.data,
      proof: {
        source: quantumResult.source,
        timestamp: new Date().toISOString(),
        pulseUri: quantumResult.pulseUri || null
      }
    };

    console.log(`✅ Successfully generated ${count} quantum numbers from ${quantumResult.source}`);
    res.json(response);

  } catch (error) {
    console.error('💥 Server error in /api/v1/random:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Please try again later'
    });
  }
});

// API key usage statistics endpoint
app.get('/api/v1/usage', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'] || req.query.api_key;
    
    if (!apiKey) {
      return res.status(401).json({
        error: 'API key required'
      });
    }

    const usage = await authService.getUsageStats(apiKey);
    
    if (!usage.valid) {
      return res.status(401).json({
        error: 'Invalid API key'
      });
    }

    res.json({
      api_key: apiKey.substring(0, 8) + '...',
      current_month_usage: usage.currentMonth,
      monthly_limit: usage.limit,
      remaining: usage.remaining,
      percentage_used: Math.round((usage.currentMonth / usage.limit) * 100),
      tier: usage.tier,
      reset_date: usage.resetDate
    });

  } catch (error) {
    console.error('Error getting usage stats:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: 'Check the API documentation at https://github.com/nickinper/quantum-rng-unity-sdk',
    available_endpoints: [
      'GET /',
      'GET /api/v1/random',
      'GET /api/v1/health',
      'GET /api/v1/usage'
    ]
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('💥 Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: 'Something went wrong. Please try again later.'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Quantum Random API Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/v1/health`);
  console.log(`🎲 Random endpoint: http://localhost:${PORT}/api/v1/random?count=10&api_key=YOUR_KEY`);
  console.log(`🌐 Website: https://nickinper.github.io/quantum-random-api/`);
  console.log(`📚 Unity SDK: https://github.com/nickinper/quantum-rng-unity-sdk`);
});

module.exports = app;