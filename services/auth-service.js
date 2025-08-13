// Authentication and Usage Tracking Service
// Handles API key validation, usage limits, and tier management
// For production, this would integrate with a proper database

const { v4: uuidv4 } = require('uuid');

class AuthService {
  constructor() {
    // In-memory store for demo/testing
    // In production, this would be a database (PostgreSQL, MongoDB, etc.)
    this.apiKeys = new Map();
    this.usageTracking = new Map();
    
    // Initialize with some demo API keys for testing
    this.initializeDemoKeys();
  }

  /**
   * Initialize demo API keys for testing
   */
  initializeDemoKeys() {
    // Demo free tier key
    const freeKey = 'demo_free_' + uuidv4().substring(0, 8);
    this.createApiKey(freeKey, 'free', 'Demo Free User', 'demo@example.com');
    
    // Demo pro tier key  
    const proKey = 'demo_pro_' + uuidv4().substring(0, 8);
    this.createApiKey(proKey, 'pro', 'Demo Pro User', 'pro@example.com');

    // Universal demo key for Unity testing
    this.createApiKey('your_api_key_here', 'free', 'Unity Test User', 'unity@test.com');
    
    console.log('🔑 Demo API keys initialized:');
    console.log(`   Free tier: ${freeKey}`);
    console.log(`   Pro tier:  ${proKey}`);
    console.log(`   Unity test: your_api_key_here`);
  }

  /**
   * Create a new API key
   * @param {string} key - The API key string
   * @param {string} tier - 'free' or 'pro'
   * @param {string} name - User name
   * @param {string} email - User email
   */
  createApiKey(key, tier, name, email) {
    const keyData = {
      key,
      tier,
      name,
      email,
      created: new Date().toISOString(),
      active: true,
      monthlyLimit: tier === 'pro' ? 100000 : 1000
    };
    
    this.apiKeys.set(key, keyData);
    
    // Initialize usage tracking
    this.usageTracking.set(key, {
      currentMonth: 0,
      lastReset: new Date().toISOString(),
      totalRequests: 0,
      totalNumbers: 0
    });
    
    return keyData;
  }

  /**
   * Validate an API key and check if it's within usage limits
   * @param {string} apiKey - The API key to validate
   * @returns {Promise<Object>} Validation result
   */
  async validateApiKey(apiKey) {
    if (!apiKey || typeof apiKey !== 'string') {
      return {
        valid: false,
        error: 'Invalid API key format'
      };
    }

    // Check if key exists
    const keyData = this.apiKeys.get(apiKey);
    if (!keyData) {
      return {
        valid: false,
        error: 'API key not found. Get a valid key at https://nickinper.github.io/quantum-random-api/'
      };
    }

    // Check if key is active
    if (!keyData.active) {
      return {
        valid: false,
        error: 'API key has been deactivated. Contact support.'
      };
    }

    // Check usage limits
    const usage = this.usageTracking.get(apiKey);
    if (!usage) {
      // Initialize usage if missing
      this.usageTracking.set(apiKey, {
        currentMonth: 0,
        lastReset: new Date().toISOString(),
        totalRequests: 0,
        totalNumbers: 0
      });
    } else {
      // Reset monthly usage if new month
      const now = new Date();
      const lastReset = new Date(usage.lastReset);
      
      if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
        usage.currentMonth = 0;
        usage.lastReset = now.toISOString();
        this.usageTracking.set(apiKey, usage);
      }

      // Check if over monthly limit
      if (usage.currentMonth >= keyData.monthlyLimit) {
        return {
          valid: false,
          error: `Monthly limit of ${keyData.monthlyLimit.toLocaleString()} quantum numbers exceeded. Upgrade your plan or wait for next month.`,
          usage: {
            current: usage.currentMonth,
            limit: keyData.monthlyLimit,
            tier: keyData.tier
          }
        };
      }
    }

    return {
      valid: true,
      keyData,
      usage: this.usageTracking.get(apiKey)
    };
  }

  /**
   * Record usage for an API key
   * @param {string} apiKey - The API key
   * @param {number} numbersGenerated - Count of numbers generated
   */
  async recordUsage(apiKey, numbersGenerated) {
    const usage = this.usageTracking.get(apiKey);
    if (!usage) {
      console.error(`⚠️ No usage tracking found for API key: ${apiKey}`);
      return;
    }

    usage.currentMonth += numbersGenerated;
    usage.totalRequests += 1;
    usage.totalNumbers += numbersGenerated;

    this.usageTracking.set(apiKey, usage);

    console.log(`📊 Usage recorded for ${apiKey.substring(0, 8)}...: +${numbersGenerated} (total this month: ${usage.currentMonth})`);
  }

  /**
   * Get usage statistics for an API key
   * @param {string} apiKey - The API key
   * @returns {Promise<Object>} Usage statistics
   */
  async getUsageStats(apiKey) {
    const keyData = this.apiKeys.get(apiKey);
    if (!keyData) {
      return {
        valid: false,
        error: 'API key not found'
      };
    }

    const usage = this.usageTracking.get(apiKey);
    if (!usage) {
      return {
        valid: false,
        error: 'Usage data not found'
      };
    }

    // Calculate reset date (next month)
    const now = new Date();
    const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    return {
      valid: true,
      currentMonth: usage.currentMonth,
      limit: keyData.monthlyLimit,
      remaining: Math.max(0, keyData.monthlyLimit - usage.currentMonth),
      tier: keyData.tier,
      resetDate: resetDate.toISOString(),
      totalRequests: usage.totalRequests,
      totalNumbers: usage.totalNumbers
    };
  }

  /**
   * Generate a new API key for a user
   * @param {string} email - User email
   * @param {string} name - User name
   * @param {string} tier - 'free' or 'pro'
   * @returns {string} New API key
   */
  generateNewApiKey(email, name, tier = 'free') {
    const prefix = tier === 'pro' ? 'qrng_pro_' : 'qrng_free_';
    const key = prefix + uuidv4().replace(/-/g, '');
    
    this.createApiKey(key, tier, name, email);
    
    console.log(`🔑 New API key generated for ${email}: ${key.substring(0, 12)}...`);
    return key;
  }

  /**
   * List all API keys (for admin/debugging)
   */
  listAllKeys() {
    const keys = [];
    for (const [key, data] of this.apiKeys.entries()) {
      const usage = this.usageTracking.get(key);
      keys.push({
        key: key.substring(0, 12) + '...',
        tier: data.tier,
        name: data.name,
        email: data.email,
        currentUsage: usage?.currentMonth || 0,
        limit: data.monthlyLimit,
        active: data.active
      });
    }
    return keys;
  }
}

module.exports = new AuthService();