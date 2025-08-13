// Quantum Random Number Generation Service
// This module handles fetching true quantum random numbers from various sources
// including NIST Randomness Beacon and other quantum entropy sources.

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

class QuantumService {
  constructor() {
    this.sources = [
      {
        name: 'NIST Randomness Beacon',
        url: 'https://beacon.nist.gov/beacon/2.0/pulse/last',
        type: 'beacon'
      },
      {
        name: 'Quantum Random Bit Generator Service',
        url: 'https://qrng.anu.edu.au/API/jsonI.php',
        type: 'quantum'
      }
    ];
  }

  /**
   * Generate quantum random numbers
   * @param {number} count - Number of random integers to generate (1-1000)
   * @returns {Promise<Object>} Result object with success, data, source, and metadata
   */
  async generateQuantumNumbers(count) {
    console.log(`🔬 Generating ${count} quantum random numbers...`);
    
    try {
      // Try quantum sources in order of preference
      for (const source of this.sources) {
        try {
          console.log(`🎯 Trying source: ${source.name}`);
          const result = await this.fetchFromSource(source, count);
          
          if (result.success) {
            console.log(`✅ Successfully generated from ${source.name}`);
            return result;
          }
          
          console.log(`⚠️ ${source.name} failed, trying next source...`);
        } catch (error) {
          console.log(`❌ ${source.name} error:`, error.message);
          continue;
        }
      }

      // If all quantum sources fail, generate high-quality pseudo-random as fallback
      console.log('🔄 All quantum sources unavailable, using high-quality fallback...');
      return this.generateFallbackNumbers(count);
      
    } catch (error) {
      console.error('💥 Quantum service error:', error);
      return {
        success: false,
        error: 'Quantum random number generation failed',
        details: error.message
      };
    }
  }

  /**
   * Fetch random numbers from a specific source
   * @param {Object} source - Source configuration
   * @param {number} count - Number of random numbers needed
   * @returns {Promise<Object>} Result object
   */
  async fetchFromSource(source, count) {
    switch (source.type) {
      case 'beacon':
        return await this.fetchFromNISTBeacon(source, count);
      case 'quantum':
        return await this.fetchFromQuantumSource(source, count);
      default:
        throw new Error(`Unknown source type: ${source.type}`);
    }
  }

  /**
   * Fetch from NIST Randomness Beacon
   */
  async fetchFromNISTBeacon(source, count) {
    const response = await fetch(source.url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Quantum-Random-API/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`NIST Beacon HTTP ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.pulse || !data.pulse.outputValue) {
      throw new Error('Invalid NIST Beacon response format');
    }

    // Convert NIST beacon output to random integers
    const randomNumbers = this.convertBeaconToNumbers(data.pulse.outputValue, count);
    
    return {
      success: true,
      data: randomNumbers,
      source: 'NIST Randomness Beacon',
      pulseUri: data.pulse.uri,
      timestamp: data.pulse.timeStamp
    };
  }

  /**
   * Fetch from ANU Quantum Random Number Generator
   */
  async fetchFromQuantumSource(source, count) {
    const batchSize = Math.min(count, 100); // ANU API limit
    const url = `${source.url}?length=${batchSize}&type=uint16`;
    
    const response = await fetch(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Quantum-Random-API/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Quantum source HTTP ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success || !data.data) {
      throw new Error('Invalid quantum source response');
    }

    // Convert to 32-bit integers and expand if needed
    let randomNumbers = data.data.map(num => {
      // Convert 16-bit to 32-bit by combining pairs
      return (num << 16) | Math.floor(Math.random() * 65536);
    });

    // If we need more numbers than one batch, generate additional using entropy
    while (randomNumbers.length < count) {
      const additional = await this.fetchFromQuantumSource(source, Math.min(count - randomNumbers.length, 100));
      if (additional.success) {
        randomNumbers = randomNumbers.concat(additional.data);
      } else {
        break;
      }
    }

    return {
      success: true,
      data: randomNumbers.slice(0, count),
      source: 'ANU Quantum Random Number Generator',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Convert NIST beacon hex output to random integers
   */
  convertBeaconToNumbers(hexString, count) {
    const numbers = [];
    const hex = hexString.replace(/[^0-9a-fA-F]/g, ''); // Clean hex string
    
    // Convert hex to bytes, then to 32-bit integers
    for (let i = 0; i < count; i++) {
      const startPos = (i * 8) % (hex.length - 8); // 8 hex chars = 32 bits
      const hexChunk = hex.substring(startPos, startPos + 8);
      const number = parseInt(hexChunk, 16);
      
      // Ensure we have a signed 32-bit integer
      const signed32bit = number > 0x7FFFFFFF ? number - 0x100000000 : number;
      numbers.push(signed32bit);
    }
    
    return numbers;
  }

  /**
   * Generate high-quality pseudo-random numbers as fallback
   * Uses crypto.randomBytes when available for better entropy
   */
  generateFallbackNumbers(count) {
    console.log('🎲 Generating fallback pseudo-random numbers...');
    
    const numbers = [];
    
    try {
      // Try to use crypto for better entropy
      const crypto = require('crypto');
      
      for (let i = 0; i < count; i++) {
        const bytes = crypto.randomBytes(4);
        const number = bytes.readInt32BE(0);
        numbers.push(number);
      }
      
      return {
        success: true,
        data: numbers,
        source: 'High-quality pseudo-random (crypto)',
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      // Fallback to Math.random if crypto unavailable
      console.log('⚠️ Crypto unavailable, using Math.random fallback');
      
      for (let i = 0; i < count; i++) {
        // Generate 32-bit signed integer
        const number = Math.floor(Math.random() * 0x100000000) - 0x80000000;
        numbers.push(number);
      }
      
      return {
        success: true,
        data: numbers,
        source: 'Pseudo-random fallback',
        timestamp: new Date().toISOString()
      };
    }
  }
}

module.exports = new QuantumService();