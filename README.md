# Quantum Random API - Production Backend

A production-ready SaaS API that provides true quantum random numbers for Unity games and applications.

## 🚀 Live Service

- **API Base URL**: `https://quantum-random-api.onrender.com`
- **Unity SDK**: [Download from GitHub](https://github.com/nickinper/quantum-rng-unity-sdk)
- **Website**: [Get API Key](https://nickinper.github.io/quantum-random-api/)
- **Documentation**: [Unity SDK Docs](https://github.com/nickinper/quantum-rng-unity-sdk)

## 🎯 Features

### Quantum Random Number Generation
- **NIST Randomness Beacon**: Certified quantum entropy source
- **ANU Quantum RNG**: Australian National University quantum generator
- **High-Quality Fallback**: Cryptographic pseudo-random when quantum sources unavailable
- **Multiple Formats**: 32-bit signed integers, custom ranges, floats

### Production Ready
- **API Key Authentication**: Secure access control
- **Usage Tracking**: Per-key monthly limits (1K free, 100K pro)
- **Rate Limiting**: DDoS protection and fair usage
- **Error Handling**: Graceful fallbacks and detailed error messages
- **Health Monitoring**: Status endpoints for uptime monitoring

### Unity Integration
- **3-Line Integration**: Simple coroutine-based API
- **Complete SDK**: Professional Unity package with examples
- **Cross-Platform**: Works on all Unity-supported platforms
- **Error Recovery**: Automatic retries and fallback handling

## 🛠️ API Endpoints

### `GET /api/v1/random`
Generate quantum random numbers.

**Parameters:**
- `count` (query): Number of integers (1-1000, default: 1)
- `x-api-key` (header): Your API key

**Example:**
```bash
curl -H "x-api-key: your_api_key_here" \\
  "https://quantum-random-api.onrender.com/api/v1/random?count=10"
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "data": [1234567890, -987654321, ...],
  "proof": {
    "source": "NIST Randomness Beacon",
    "timestamp": "2025-01-13T...",
    "pulseUri": "https://beacon.nist.gov/..."
  }
}
```

### `GET /api/v1/health`
Service health check.

### `GET /api/v1/usage`
Get API key usage statistics.

### `GET /`
API information and documentation.

## 🔑 API Keys

### Free Tier
- **1,000 quantum numbers/month**
- Unity SDK included
- Community support
- All quantum sources

### Pro Tier
- **100,000 quantum numbers/month**
- Priority support
- Advanced analytics
- Commercial license

Get your API key at: [https://nickinper.github.io/quantum-random-api/](https://nickinper.github.io/quantum-random-api/)

## 🎮 Unity Quick Start

1. **Download SDK**: [GitHub Releases](https://github.com/nickinper/quantum-rng-unity-sdk/releases)
2. **Import Package**: Drag `QuantumRNG.unitypackage` into Unity
3. **Get API Key**: [Sign up here](https://nickinper.github.io/quantum-random-api/)
4. **Use in Code**:

```csharp
using QuantumRNG;

// Initialize once
QuantumRandom.Initialize("your_api_key_here");

// Generate quantum random numbers
StartCoroutine(QuantumRandom.GetIntegers(10,
    (numbers) => {
        // Use quantum random numbers in your game
        GenerateLoot(numbers[0]);
        CalculateCritical(numbers[1]);
    },
    (error) => Debug.LogError(error)
));
```

## 🏗️ Local Development

### Setup
```bash
git clone https://github.com/nickinper/quantum-random-api.git
cd quantum-random-api
npm install
cp .env.example .env
```

### Run Server
```bash
npm start          # Production
npm run dev        # Development with auto-reload
npm test          # Run test suite
```

### Test API
```bash
# Health check
curl http://localhost:3000/api/v1/health

# Generate quantum numbers
curl -H "x-api-key: your_api_key_here" \\
  "http://localhost:3000/api/v1/random?count=5"
```

## 🚀 Deployment

### Render (Recommended)
1. Connect GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy automatically on git push

### Environment Variables
```bash
NODE_ENV=production
PORT=3000
```

## 🔬 Quantum Sources

### Primary: NIST Randomness Beacon
- **Certification**: NIST-certified quantum entropy
- **Update Rate**: Every 60 seconds
- **Entropy**: True quantum mechanical randomness
- **Verification**: Publicly auditable pulse chain

### Secondary: ANU Quantum RNG
- **Technology**: Quantum vacuum fluctuations
- **Real-time**: Live quantum measurements
- **Source**: Australian National University
- **Quality**: Research-grade quantum entropy

### Fallback: Cryptographic PRNG
- **Algorithm**: Node.js crypto.randomBytes()
- **Quality**: Cryptographically secure
- **Use Case**: When quantum sources unavailable
- **Transparency**: Clearly labeled in response

## 📊 Technical Specifications

- **Language**: Node.js 18+
- **Framework**: Express.js
- **Rate Limiting**: 1000 requests/15min per IP
- **Timeout**: 10 seconds per quantum source
- **Max Numbers**: 1000 per request
- **Response Time**: <200ms average
- **Uptime**: 99.9% target

## 🛡️ Security

- **API Key Authentication**: Required for all generation endpoints
- **Rate Limiting**: DDoS protection
- **CORS**: Configured for Unity and web applications
- **Input Validation**: All parameters sanitized
- **Error Handling**: No sensitive data in error messages

## 📈 Monitoring

- **Health Endpoint**: `/api/v1/health`
- **Usage Tracking**: Per-key statistics
- **Error Logging**: Detailed server logs
- **Performance Metrics**: Response times and source reliability

## 📞 Support

- **Documentation**: [Unity SDK GitHub](https://github.com/nickinper/quantum-rng-unity-sdk)
- **Issues**: [Report bugs here](https://github.com/nickinper/quantum-rng-unity-sdk/issues)
- **Email**: Support available for Pro tier users

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🎯 Built For

- **Unity Game Developers**: True randomness for fair gameplay
- **Blockchain Applications**: Verifiable random number generation
- **Scientific Applications**: Research-quality quantum entropy
- **Educational Projects**: Teaching quantum mechanics and probability

---

*Built by [Nicolas K. Perkins](https://github.com/nickinper) • Powered by quantum mechanics*