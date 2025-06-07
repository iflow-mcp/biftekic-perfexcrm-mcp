# PerfexMCP Caching System

The PerfexMCP caching system provides intelligent response caching to improve performance and reduce API calls to your PerfexCRM instance. The system features in-memory caching with TTL (Time-To-Live) support, automatic cache invalidation, and comprehensive management tools.

## Features

- **In-Memory Caching**: Fast, local caching with configurable size limits
- **TTL Support**: Automatic expiration of cache entries
- **Smart Invalidation**: Automatic cache invalidation on data mutations
- **LRU Eviction**: Least Recently Used eviction when cache is full
- **Compression**: Optional compression for large cache entries
- **Statistics & Monitoring**: Detailed cache performance metrics
- **Management Tools**: 10 MCP tools for cache management
- **Environment Configuration**: Flexible configuration via environment variables

## Quick Start

### Enable Caching

Set the following environment variable to enable caching:

```bash
PERFEX_CACHE_ENABLED=true
```

### Basic Configuration

Configure cache settings via environment variables:

```bash
# Enable/disable caching
PERFEX_CACHE_ENABLED=true

# Default TTL for cache entries (5 minutes)
PERFEX_CACHE_DEFAULT_TTL_MS=300000

# Maximum number of cache entries
PERFEX_CACHE_MAX_ENTRIES=1000

# Cleanup interval for expired entries (1 minute)
PERFEX_CACHE_CLEANUP_INTERVAL_MS=60000

# Enable compression for large entries
PERFEX_CACHE_COMPRESSION_ENABLED=true

# Compression threshold in bytes (10KB)
PERFEX_CACHE_COMPRESSION_THRESHOLD=10240
```

## Cache Policies

The system includes predefined cache policies for different PerfexCRM entities:

| Entity Type | TTL | Max Entries | Auto-Invalidate |
|------------|-----|-------------|-----------------|
| Customers | 5 minutes | 1000 | Yes |
| Projects | 3 minutes | 800 | Yes |
| Tasks | 2 minutes | 1500 | Yes |
| Milestones | 10 minutes | 500 | Yes |
| Contacts | 5 minutes | 1000 | Yes |
| Custom Fields | 15 minutes | 200 | Yes |

## Cache Keys

The system generates consistent cache keys using the following patterns:

### HTTP Response Cache
```
http:{method}:{normalized_endpoint}:{hash}
```

### Entity Cache
```
entity:{entity_type}:{entity_id}
```

### Search Cache
```
search:{entity_type}:{query_hash}
```

### Relationship Cache
```
rel:{parent_type}:{parent_id}:{related_type}
```

### Custom Field Cache
```
cf:{entity_type}:{entity_id}
```

## Cache Management Tools

The system provides 10 MCP tools for cache management:

### 1. Get Cache Statistics
```json
{
  "name": "perfex_get_cache_stats",
  "description": "Get comprehensive cache statistics"
}
```

Returns hit rate, entry count, memory usage, and performance metrics.

### 2. Clear Cache
```json
{
  "name": "perfex_clear_cache",
  "arguments": {
    "confirm": true
  }
}
```

Clears all cache entries. Requires confirmation flag.

### 3. Invalidate Cache Key
```json
{
  "name": "perfex_invalidate_cache_key",
  "arguments": {
    "cache_key": "http:get:customers:abc123"
  }
}
```

Invalidates a specific cache key.

### 4. Invalidate Cache Pattern
```json
{
  "name": "perfex_invalidate_cache_pattern",
  "arguments": {
    "pattern": "customers:",
    "strategy": "prefix",
    "reason": "Customer data updated"
  }
}
```

Invalidates cache entries matching a pattern.

### 5. Invalidate Entity Cache
```json
{
  "name": "perfex_invalidate_entity_cache",
  "arguments": {
    "entity_type": "customers",
    "entity_id": "123"
  }
}
```

Invalidates all cache entries related to a specific entity.

### 6. Configure Cache
```json
{
  "name": "perfex_configure_cache",
  "arguments": {
    "enabled": true,
    "default_ttl_ms": 600000,
    "max_entries": 2000
  }
}
```

Updates cache configuration at runtime.

### 7. Preload Cache
```json
{
  "name": "perfex_preload_cache",
  "arguments": {
    "entities": ["customers", "projects"],
    "limit": 100
  }
}
```

Preloads cache with common data for better performance.

### 8. Get Cache Config
```json
{
  "name": "perfex_get_cache_config"
}
```

Returns current cache configuration.

### 9. Refresh Cache Endpoint
```json
{
  "name": "perfex_refresh_cache_endpoint",
  "arguments": {
    "endpoint": "/api/customers",
    "params": {"limit": 10}
  }
}
```

Forces refresh of cache for a specific endpoint.

### 10. List Cache Keys
```json
{
  "name": "perfex_list_cache_keys",
  "arguments": {
    "prefix_filter": "http:",
    "limit": 100
  }
}
```

Lists current cache keys with optional filtering.

## Cache Invalidation

### Automatic Invalidation

The system automatically invalidates related cache entries when mutations occur:

- **POST requests**: Invalidate entity lists and search results
- **PUT requests**: Invalidate specific entity and related caches
- **DELETE requests**: Remove all caches for the deleted entity

### Manual Invalidation

Use the invalidation tools to manually clear specific cache entries:

```typescript
// Invalidate specific entity
await client.invalidateEntityCache('customers', '123');

// Invalidate by pattern
await cacheManager.invalidate({
  pattern: 'customers:',
  strategy: 'prefix',
  reason: 'Bulk customer update'
});
```

## Performance Monitoring

### Cache Statistics

Monitor cache performance with detailed statistics:

```typescript
const stats = await cacheManager.getStats();
console.log(`Hit rate: ${stats.hitRate * 100}%`);
console.log(`Total entries: ${stats.totalEntries}`);
console.log(`Memory usage: ${stats.totalSizeBytes / 1024 / 1024} MB`);
```

### Hit Rate Optimization

Achieve optimal hit rates:

- **Good hit rate**: 70%+ for read-heavy workloads
- **Excellent hit rate**: 85%+ for stable data
- **Monitor patterns**: Use list cache keys to identify usage patterns

## Configuration Reference

### Environment Variables

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `PERFEX_CACHE_ENABLED` | boolean | `true` | Enable/disable caching |
| `PERFEX_CACHE_DEFAULT_TTL_MS` | integer | `300000` | Default TTL in milliseconds |
| `PERFEX_CACHE_MAX_ENTRIES` | integer | `1000` | Maximum cache entries |
| `PERFEX_CACHE_CLEANUP_INTERVAL_MS` | integer | `60000` | Cleanup interval in milliseconds |
| `PERFEX_CACHE_COMPRESSION_ENABLED` | boolean | `false` | Enable compression |
| `PERFEX_CACHE_COMPRESSION_THRESHOLD` | integer | `10240` | Compression threshold in bytes |

### Runtime Configuration

Update configuration programmatically:

```typescript
const cacheManager = CacheManager.getInstance();

cacheManager.configure({
  enabled: true,
  defaultTtlMs: 600000,
  maxEntries: 2000,
  cleanupIntervalMs: 120000
});
```

## Best Practices

### 1. TTL Configuration

- **Frequently changing data**: 1-2 minutes
- **Stable reference data**: 10-15 minutes
- **Configuration data**: 30+ minutes

### 2. Cache Size Management

- Monitor memory usage regularly
- Set appropriate max entries based on available memory
- Use compression for large cached responses

### 3. Invalidation Strategy

- Rely on automatic invalidation for mutations
- Use manual invalidation for bulk operations
- Clear cache after system-wide configuration changes

### 4. Performance Optimization

- Preload commonly accessed data
- Monitor hit rates and adjust TTL accordingly
- Use cache warming strategies for cold starts

## Troubleshooting

### Low Hit Rate

- Check TTL settings (too low causes frequent expiration)
- Verify cache policies for your use case
- Monitor cache eviction due to size limits

### High Memory Usage

- Reduce max entries or enable compression
- Lower TTL to expire entries sooner
- Monitor for memory leaks in large cached objects

### Cache Misses

- Verify cache is enabled
- Check if data is being invalidated too aggressively
- Monitor API response times vs cache response times

## Advanced Usage

### Custom Cache Policies

Define custom cache policies for specific endpoints:

```typescript
const customPolicy: CachePolicy = {
  entityType: 'reports',
  ttlMs: 15 * 60 * 1000, // 15 minutes
  maxEntries: 100,
  invalidateOnMutation: false,
  cacheConditions: {
    methods: ['GET'],
    statusCodes: [200],
    responseSize: { max: 50 * 1024 } // 50KB max
  }
};
```

### Event-Driven Cache Management

Listen to cache events for monitoring:

```typescript
cacheManager.addEventListener('set', (event) => {
  console.log(`Cached: ${event.key}`);
});

cacheManager.addEventListener('invalidate', (event) => {
  console.log(`Invalidated: ${event.pattern}`);
});
```

## See Also

- [Cache Architecture](./architecture.md)
- [Performance Tuning](./performance.md)
- [Cache Tool Reference](./tools.md)
- [Configuration Guide](./configuration.md)