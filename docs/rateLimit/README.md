# PerfexMCP Rate Limiting and Connection Pooling

The PerfexMCP server includes sophisticated rate limiting and connection pooling capabilities to prevent API abuse, optimize resource usage, and ensure reliable communication with PerfexCRM instances.

## Features

- **Token Bucket Rate Limiting**: Smooth rate limiting with burst capability
- **Connection Pooling**: HTTP/HTTPS connection reuse and management
- **Request Prioritization**: Different priority levels for various request types
- **Queue Management**: Intelligent request queuing with timeout handling
- **Statistics & Monitoring**: Detailed performance metrics and monitoring
- **Configuration**: Flexible configuration via environment variables
- **Event-Driven**: Real-time monitoring through event emission

## Quick Start

### Enable Rate Limiting

Rate limiting is enabled by default but can be configured:

```bash
PERFEX_RATE_LIMIT_ENABLED=true
PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND=10
PERFEX_RATE_LIMIT_BURST_LIMIT=20
```

### Enable Connection Pooling

Connection pooling is also enabled by default:

```bash
PERFEX_CONNECTION_POOL_ENABLED=true
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS=50
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST=10
```

## Rate Limiting

### Token Bucket Algorithm

The system uses a token bucket algorithm that provides:

- **Smooth rate limiting** with configurable requests per second
- **Burst capability** allowing temporary spikes in traffic
- **Multiple time windows** (per second, minute, hour)
- **Graceful degradation** with request queuing

### Configuration Options

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `PERFEX_RATE_LIMIT_ENABLED` | `true` | Enable/disable rate limiting |
| `PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND` | `10` | Maximum requests per second |
| `PERFEX_RATE_LIMIT_REQUESTS_PER_MINUTE` | `200` | Maximum requests per minute |
| `PERFEX_RATE_LIMIT_REQUESTS_PER_HOUR` | `2000` | Maximum requests per hour |
| `PERFEX_RATE_LIMIT_BURST_LIMIT` | `20` | Maximum burst requests |
| `PERFEX_RATE_LIMIT_QUEUE_SIZE` | `100` | Maximum queued requests |
| `PERFEX_RATE_LIMIT_TIMEOUT_MS` | `30000` | Request timeout in milliseconds |

### Request Priorities

The system supports three priority levels:

```typescript
enum RequestPriority {
  LOW = 0,     // Background tasks, cache preloading
  NORMAL = 1,  // Regular GET requests
  HIGH = 2     // Mutations (POST, PUT, DELETE)
}
```

**Automatic Priority Assignment:**
- GET requests: `NORMAL` priority
- POST/PUT/DELETE requests: `HIGH` priority
- Cache preloading: `LOW` priority

### Usage Examples

#### Basic Usage

```typescript
import { RateLimitedPerfexHttpClient } from './clients/RateLimitedPerfexHttpClient.js';

const client = RateLimitedPerfexHttpClient.getInstance();

// Automatic rate limiting
const customers = await client.get('/customers');
const newCustomer = await client.post('/customers', customerData);
```

#### Custom Priority

```typescript
// Low priority request
await client.request({
  method: 'GET',
  url: '/customers',
  priority: RequestPriority.LOW
});

// High priority request
await client.request({
  method: 'POST',
  url: '/customers',
  data: customerData,
  priority: RequestPriority.HIGH
});
```

#### Bulk Operations

```typescript
const operations = [
  () => client.get('/customers/1'),
  () => client.get('/customers/2'),
  () => client.get('/customers/3')
];

const results = await client.executeBulkOperations(operations, {
  batchSize: 5,
  priority: RequestPriority.LOW,
  delayBetweenBatches: 100
});
```

## Connection Pooling

### HTTP Agent Management

The system manages HTTP and HTTPS connections through:

- **Connection reuse** with Keep-Alive
- **Per-host connection limits** to prevent overwhelming servers
- **Global connection limits** for resource management
- **Automatic cleanup** of idle connections

### Configuration Options

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `PERFEX_CONNECTION_POOL_ENABLED` | `true` | Enable/disable connection pooling |
| `PERFEX_CONNECTION_POOL_MAX_CONNECTIONS` | `50` | Maximum total connections |
| `PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST` | `10` | Maximum connections per host |
| `PERFEX_CONNECTION_POOL_KEEP_ALIVE` | `true` | Enable Keep-Alive |
| `PERFEX_CONNECTION_POOL_KEEP_ALIVE_TIMEOUT` | `60000` | Keep-Alive timeout (ms) |
| `PERFEX_CONNECTION_POOL_TIMEOUT` | `30000` | Connection timeout (ms) |
| `PERFEX_CONNECTION_POOL_RETRY_DELAY` | `1000` | Retry delay (ms) |

### Usage Examples

#### Basic Configuration

```typescript
const client = RateLimitedPerfexHttpClient.getInstance();

// Configure connection pool
client.configureConnectionPool({
  maxConnections: 25,
  maxConnectionsPerHost: 5
});
```

#### Custom Instance

```typescript
const client = RateLimitedPerfexHttpClient.createWithConfig({
  connectionPool: {
    enabled: true,
    maxConnections: 100,
    keepAlive: true
  }
});
```

## Monitoring and Statistics

### Rate Limit Statistics

```typescript
const client = RateLimitedPerfexHttpClient.getInstance();
const stats = client.getStats();

console.log('Rate Limit Stats:', stats.rateLimit);
// {
//   totalRequests: 150,
//   rejectedRequests: 5,
//   queuedRequests: 2,
//   averageWaitTime: 120,
//   currentQueueSize: 2,
//   requestsInLastSecond: 8,
//   requestsInLastMinute: 145,
//   requestsInLastHour: 150,
//   resetTime: Date
// }
```

### Connection Pool Statistics

```typescript
console.log('Connection Pool Stats:', stats.connectionPool);
// {
//   totalConnections: 15,
//   activeConnections: 8,
//   idleConnections: 7,
//   queuedRequests: 0
// }
```

### Performance Information

```typescript
const perfInfo = client.getPerformanceInfo();

console.log('Detailed Performance:', perfInfo);
// {
//   rateLimit: { /* rate limit stats */ },
//   connectionPool: { /* detailed pool info */ },
//   cache: { /* cache statistics */ }
// }
```

## Event Monitoring

### Rate Limit Events

```typescript
const rateLimiter = client.getRateLimiter();

rateLimiter.on('request_queued', (event) => {
  console.log(`Request queued: ${event.requestId}, position: ${event.queuePosition}`);
});

rateLimiter.on('request_rejected', (event) => {
  console.log(`Request rejected: ${event.requestId}`);
});

rateLimiter.on('queue_full', (event) => {
  console.log(`Queue is full: ${event.queueSize} requests`);
});
```

### Connection Pool Events

```typescript
const connectionPool = client.getConnectionPool();

connectionPool.on('connection_created', (event) => {
  console.log(`Connection created: ${event.connectionId} for ${event.host}`);
});

connectionPool.on('connection_error', (event) => {
  console.log(`Connection error: ${event.error}`);
});
```

## Best Practices

### 1. Rate Limit Configuration

**Conservative Settings** (for shared PerfexCRM instances):
```bash
PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND=5
PERFEX_RATE_LIMIT_REQUESTS_PER_MINUTE=100
PERFEX_RATE_LIMIT_BURST_LIMIT=10
```

**Aggressive Settings** (for dedicated instances):
```bash
PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND=20
PERFEX_RATE_LIMIT_REQUESTS_PER_MINUTE=500
PERFEX_RATE_LIMIT_BURST_LIMIT=50
```

### 2. Connection Pool Optimization

**High-Volume Scenarios**:
```bash
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS=100
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST=20
PERFEX_CONNECTION_POOL_KEEP_ALIVE_TIMEOUT=120000
```

**Resource-Constrained Environments**:
```bash
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS=25
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST=5
```

### 3. Priority Management

- Use `HIGH` priority only for critical mutations
- Batch background operations with `LOW` priority
- Monitor queue sizes to prevent resource exhaustion

### 4. Error Handling

```typescript
try {
  const result = await client.get('/customers');
} catch (error) {
  if (error.message.includes('Rate limit')) {
    // Wait and retry
    await new Promise(resolve => setTimeout(resolve, 1000));
    const result = await client.get('/customers');
  }
}
```

## Troubleshooting

### High Queue Sizes

**Symptoms**: Requests taking too long, high `currentQueueSize`

**Solutions**:
- Increase `requestsPerSecond` rate limit
- Increase `burstLimit` for temporary spikes
- Optimize request patterns to reduce API calls
- Use caching to avoid redundant requests

### Connection Pool Exhaustion

**Symptoms**: "No available connections" errors

**Solutions**:
- Increase `maxConnections` pool size
- Increase `maxConnectionsPerHost` if hitting per-host limits
- Check for connection leaks in application code
- Reduce `keepAliveTimeout` to free connections faster

### Rate Limit Rejections

**Symptoms**: High `rejectedRequests` count

**Solutions**:
- Increase `queueSize` to handle more requests
- Implement exponential backoff in application
- Batch operations to reduce request frequency
- Use request priorities effectively

### Poor Performance

**Symptoms**: Slow response times, high latency

**Solutions**:
- Enable connection pooling if disabled
- Optimize rate limits for your use case
- Monitor cache hit rates
- Check network connectivity to PerfexCRM

## Advanced Configuration

### Runtime Configuration Updates

```typescript
const client = RateLimitedPerfexHttpClient.getInstance();

// Update rate limiting
client.configureRateLimit({
  requestsPerSecond: 15,
  burstLimit: 30
});

// Update connection pooling
client.configureConnectionPool({
  maxConnections: 75,
  keepAlive: true
});
```

### Custom Rate Limiter

```typescript
import { TokenBucketRateLimiter } from './utils/rateLimit/TokenBucketRateLimiter.js';

const customLimiter = new TokenBucketRateLimiter({
  enabled: true,
  requestsPerSecond: 5,
  burstLimit: 15,
  queueSize: 50
});

// Use with custom configuration
const result = await customLimiter.executeWithLimit(async () => {
  return await fetch('/api/endpoint');
});
```

### Environment-Specific Configurations

#### Development Environment
```bash
# More permissive for testing
PERFEX_RATE_LIMIT_ENABLED=false
PERFEX_CONNECTION_POOL_ENABLED=true
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS=10
```

#### Production Environment
```bash
# Conservative and reliable
PERFEX_RATE_LIMIT_ENABLED=true
PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND=10
PERFEX_RATE_LIMIT_BURST_LIMIT=20
PERFEX_CONNECTION_POOL_ENABLED=true
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS=50
```

#### High-Performance Environment
```bash
# Optimized for speed
PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND=25
PERFEX_RATE_LIMIT_BURST_LIMIT=50
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS=100
PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST=20
```

## Integration Examples

### With Caching System

```typescript
// Preload cache with rate limiting
await client.preloadCacheWithRateLimit([
  { type: 'customers', endpoint: '/customers', params: { limit: 100 } },
  { type: 'projects', endpoint: '/projects', params: { limit: 100 } }
]);

// Cache will be populated respecting rate limits
```

### With Error Recovery

```typescript
async function robustRequest(url: string, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await client.get(url);
    } catch (error) {
      if (error.message.includes('Rate limit') && attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}
```

## See Also

- [Caching System Documentation](../cache/README.md)
- [Configuration Reference](../setup/configuration.md)
- [Performance Tuning Guide](../performance/README.md)
- [Troubleshooting Guide](../troubleshooting/README.md)