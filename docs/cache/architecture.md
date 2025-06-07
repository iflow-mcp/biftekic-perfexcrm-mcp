# Cache Architecture

This document describes the technical architecture of the PerfexMCP caching system, including component relationships, data flows, and design decisions.

## System Overview

```
┌─────────────────┐    ┌────────────────────┐    ┌─────────────────┐
│   MCP Tools     │───▶│  CachedHttpClient  │───▶│  PerfexHttpClient │
└─────────────────┘    └────────────────────┘    └─────────────────┘
         │                        │                        │
         │                        ▼                        ▼
         │              ┌────────────────────┐    ┌─────────────────┐
         │              │   CacheManager     │    │   PerfexCRM API │
         │              └────────────────────┘    └─────────────────┘
         │                        │
         │                        ▼
         │              ┌────────────────────┐
         └─────────────▶│   InMemoryCache    │
                        └────────────────────┘
                                 │
                                 ▼
                        ┌────────────────────┐
                        │ CacheKeyGenerator  │
                        └────────────────────┘
```

## Core Components

### 1. CacheManager

**Purpose**: Central coordinator for all caching operations

**Responsibilities**:
- Orchestrates cache operations between components
- Manages cache policies and configurations
- Handles cache invalidation strategies
- Provides event-driven cache notifications
- Manages cache statistics and monitoring

**Key Features**:
- Singleton pattern for global access
- Policy-based caching decisions
- Event system for cache operations
- Statistics aggregation

### 2. InMemoryCache

**Purpose**: Low-level cache storage implementation

**Responsibilities**:
- Store and retrieve cache entries
- Manage TTL (Time-To-Live) expiration
- Implement LRU (Least Recently Used) eviction
- Handle compression for large entries
- Provide cache statistics

**Key Features**:
- Map-based storage with metadata
- Automatic cleanup of expired entries
- Configurable size limits
- Optional compression support

### 3. CacheKeyGenerator

**Purpose**: Generate consistent, collision-resistant cache keys

**Responsibilities**:
- Create deterministic cache keys for different data types
- Normalize request parameters for consistency
- Extract entity information from API endpoints
- Handle different key patterns (HTTP, entity, search, etc.)

**Key Features**:
- SHA256-based hashing for consistency
- Parameter normalization
- Multiple key generation strategies
- Endpoint pattern recognition

### 4. CachedPerfexHttpClient

**Purpose**: HTTP client with integrated caching

**Responsibilities**:
- Intercept HTTP requests for caching
- Check cache before making API calls
- Store successful responses in cache
- Invalidate cache on mutations
- Provide cache management methods

**Key Features**:
- Transparent caching for GET requests
- Automatic invalidation on POST/PUT/DELETE
- Cache warming and preloading
- Cache refresh capabilities

### 5. Cache Management Tools

**Purpose**: MCP tools for cache administration

**Responsibilities**:
- Provide runtime cache management
- Enable cache monitoring and debugging
- Allow configuration updates
- Support cache invalidation operations

**Key Features**:
- 10 specialized cache management tools
- Real-time statistics and monitoring
- Pattern-based invalidation
- Configuration management

## Data Flow

### Cache Hit Flow

```
Request → CachedHttpClient → CacheManager → InMemoryCache
                                  ↓
                              Cache Hit
                                  ↓
Response ← CachedHttpClient ← CacheManager ← Cached Data
```

### Cache Miss Flow

```
Request → CachedHttpClient → CacheManager → InMemoryCache
                ↓                              ↓
           PerfexHttpClient                Cache Miss
                ↓                              ↓
           PerfexCRM API                   Return null
                ↓                              ↓
           API Response → Cache Storage → Return Response
```

### Cache Invalidation Flow

```
Mutation Request → CachedHttpClient → PerfexHttpClient → PerfexCRM API
                          ↓                                     ↓
                  Extract Entity Info                    API Response
                          ↓                                     ↓
                  CacheManager.invalidate()            Return Response
                          ↓
                  Pattern Matching
                          ↓
                  InMemoryCache.delete()
```

## Cache Policies

### Policy Structure

```typescript
interface CachePolicy {
  entityType: string;
  ttlMs: number;
  maxEntries: number;
  invalidateOnMutation: boolean;
  cacheConditions: {
    methods: string[];
    statusCodes: number[];
    responseSize?: {
      min?: number;
      max?: number;
    };
  };
}
```

### Policy Application

1. **Entity Detection**: Extract entity type from API endpoint
2. **Policy Lookup**: Find matching cache policy
3. **Condition Check**: Verify request meets caching conditions
4. **TTL Assignment**: Use entity-specific or default TTL
5. **Storage Decision**: Cache based on policy rules

## Key Generation Strategy

### HTTP Request Keys

```
Pattern: http:{method}:{normalized_endpoint}:{parameter_hash}
Example: http:get:/api/customers:a1b2c3d4
```

**Normalization Process**:
1. Convert method to lowercase
2. Remove leading/trailing slashes from endpoint
3. Sort query parameters alphabetically
4. Filter out non-content-affecting headers
5. Generate SHA256 hash of normalized parameters

### Entity Keys

```
Pattern: entity:{entity_type}:{entity_id}
Example: entity:customers:123
```

### Search Keys

```
Pattern: search:{entity_type}:{query_hash}
Example: search:customers:x1y2z3a4
```

### Relationship Keys

```
Pattern: rel:{parent_type}:{parent_id}:{related_type}
Example: rel:customers:123:projects
```

## Memory Management

### LRU Eviction Algorithm

```typescript
class LRUEviction {
  private accessOrder = new Map<string, number>();
  
  updateAccess(key: string): void {
    this.accessOrder.set(key, Date.now());
  }
  
  findLeastRecentlyUsed(): string {
    let oldestKey = '';
    let oldestTime = Infinity;
    
    for (const [key, time] of this.accessOrder) {
      if (time < oldestTime) {
        oldestTime = time;
        oldestKey = key;
      }
    }
    
    return oldestKey;
  }
}
```

### Compression Strategy

```typescript
interface CompressionStrategy {
  shouldCompress(data: any, threshold: number): boolean;
  compress(data: string): Buffer;
  decompress(data: Buffer): string;
}
```

**Compression Triggers**:
- Entry size exceeds threshold (default: 10KB)
- Compression is enabled in configuration
- Entry is not already compressed

## Statistics and Monitoring

### Metrics Collection

```typescript
interface CacheStats {
  totalEntries: number;
  totalHits: number;
  totalMisses: number;
  hitRate: number;
  totalSizeBytes: number;
  averageEntrySize: number;
  oldestEntry: Date;
  newestEntry: Date;
}
```

### Performance Indicators

- **Hit Rate**: Percentage of requests served from cache
- **Memory Efficiency**: Bytes per cache entry
- **Eviction Rate**: Frequency of LRU evictions
- **TTL Effectiveness**: Percentage of entries expiring vs evicted

## Configuration Architecture

### Environment-Based Configuration

```typescript
interface CacheConfig {
  enabled: boolean;
  defaultTtlMs: number;
  maxEntries: number;
  cleanupIntervalMs: number;
  compressionEnabled: boolean;
  compressionThreshold: number;
}
```

### Runtime Configuration Updates

```typescript
class ConfigurationManager {
  updateCacheConfig(updates: Partial<CacheConfig>): void {
    this.config.cache = { ...this.config.cache, ...updates };
    this.notifyConfigChange();
  }
}
```

## Event System

### Event Types

```typescript
type CacheEventType = 
  | 'set'
  | 'get'
  | 'delete'
  | 'clear'
  | 'invalidate'
  | 'expire'
  | 'evict';
```

### Event Flow

```
Cache Operation → Event Emission → Registered Listeners → Side Effects
```

### Use Cases

- **Monitoring**: Track cache operations for debugging
- **Metrics**: Collect performance statistics
- **Logging**: Audit cache activities
- **Alerting**: Notify on cache issues

## Security Considerations

### Data Isolation

- Cache entries are scoped by API token
- No cross-tenant data leakage
- Secure key generation prevents collisions

### Sensitive Data Handling

- No caching of authentication responses
- Automatic expiration of cached data
- Memory-only storage (no disk persistence)

### Cache Poisoning Prevention

- Deterministic key generation
- Validation of cached data integrity
- Automatic invalidation on errors

## Performance Optimizations

### Cache Warming

```typescript
interface CacheWarmingStrategy {
  preloadEntities: string[];
  batchSize: number;
  warmingSchedule: 'startup' | 'lazy' | 'scheduled';
}
```

### Batch Operations

- Bulk invalidation for related entities
- Batch preloading for common data
- Grouped statistics collection

### Memory Optimization

- Lazy loading of cache metadata
- Efficient serialization/deserialization
- Automatic cleanup of expired entries

## Extension Points

### Custom Cache Policies

```typescript
interface PolicyExtension {
  registerPolicy(entityType: string, policy: CachePolicy): void;
  updatePolicy(entityType: string, updates: Partial<CachePolicy>): void;
}
```

### Storage Backends

```typescript
interface CacheStorage {
  get(key: string): Promise<any>;
  set(key: string, value: any, ttlMs?: number): Promise<void>;
  delete(key: string): Promise<boolean>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
  getStats(): Promise<CacheStats>;
}
```

### Event Handlers

```typescript
interface CacheEventHandler {
  handleCacheEvent(event: CacheEvent): void;
}
```

## Future Enhancements

### Planned Features

1. **Distributed Caching**: Redis/Memcached backends
2. **Cache Partitioning**: Separate caches by entity type
3. **Advanced Eviction**: Multiple eviction strategies
4. **Cache Replication**: Master-slave cache configurations
5. **Intelligent Prefetching**: ML-based cache warming

### Scalability Considerations

- **Horizontal Scaling**: Distributed cache implementations
- **Vertical Scaling**: Memory-efficient data structures
- **Load Balancing**: Cache affinity and routing
- **High Availability**: Fault-tolerant cache designs

## See Also

- [Cache Configuration Guide](./configuration.md)
- [Performance Tuning](./performance.md)
- [Cache Management Tools](./tools.md)
- [Troubleshooting Guide](./troubleshooting.md)