# Cache Tools Documentation

The Cache Tools provide comprehensive caching management capabilities for PerfexCRM, enabling efficient data storage, retrieval, and cache optimization. These tools support multiple caching strategies and backends to improve system performance and reduce database load.

## Overview

Effective caching is essential for high-performance CRM systems, providing:

- Multi-tier caching strategy (memory, Redis, database)
- Intelligent cache invalidation and refresh mechanisms
- Cache performance monitoring and optimization
- Automated cache warming and preloading
- Cache partitioning and namespace management
- Real-time cache statistics and analytics

---

## Available Tools (10 total)

### 1. `perfex_cache_get`

**Description**: Retrieve cached data with support for multiple cache backends and fallback strategies.

**Parameters**:
- `key` (required): Cache key to retrieve
- `namespace` (optional): Cache namespace for organization (default: 'default')
- `fallback_to_db` (optional): Fallback to database if cache miss (default: true)
- `cache_type` (optional): Specific cache type ('memory', 'redis', 'file') (default: 'auto')

**Example Usage**:
```
"Get cached customer data for ID 123"
"Retrieve project cache with key 'project:456'"
"Get cache value with database fallback"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "key": "customer:123",
    "namespace": "customers",
    "value": {
      "id": "123",
      "company": "TechCorp Solutions",
      "email": "contact@techcorp.com",
      "cached_at": "2024-01-25 15:20:00"
    },
    "cache_info": {
      "hit": true,
      "cache_type": "redis",
      "ttl_remaining_seconds": 1800,
      "size_bytes": 1245,
      "last_accessed": "2024-01-25 15:25:00",
      "access_count": 15
    },
    "metadata": {
      "created_at": "2024-01-25 14:30:00",
      "expires_at": "2024-01-25 16:00:00",
      "version": "1.0",
      "tags": ["customer", "active"]
    }
  }
}
```

---

### 2. `perfex_cache_set`

**Description**: Store data in cache with configurable TTL, tags, and cache policies.

**Parameters**:
- `key` (required): Cache key to store data under
- `value` (required): Data to cache (object, array, or primitive)
- `ttl_seconds` (optional): Time to live in seconds (default: 3600)
- `namespace` (optional): Cache namespace (default: 'default')
- `tags` (optional): Array of tags for cache invalidation
- `cache_type` (optional): Preferred cache backend
- `compression` (optional): Enable compression for large values (default: true)

**Example Usage**:
```
"Cache customer ID 123 data for 2 hours"
"Store project search results with tags ['projects', 'search']"
"Cache API response with compression enabled"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "key": "customer:123",
    "namespace": "customers",
    "stored": true,
    "cache_type": "redis",
    "ttl_seconds": 7200,
    "size_bytes": 1245,
    "compressed": true,
    "compression_ratio": 0.68,
    "tags": ["customer", "active"],
    "stored_at": "2024-01-25 15:30:00",
    "expires_at": "2024-01-25 17:30:00",
    "metadata": {
      "version": "1.0",
      "checksum": "abc123def456"
    }
  },
  "message": "Data cached successfully"
}
```

---

### 3. `perfex_cache_delete`

**Description**: Delete specific cache entries or invalidate cache by tags and patterns.

**Parameters**:
- `key` (optional): Specific cache key to delete
- `pattern` (optional): Pattern to match multiple keys (e.g., 'customer:*')
- `tags` (optional): Array of tags to invalidate
- `namespace` (optional): Cache namespace to target
- `confirm_deletion` (optional): Require confirmation for bulk deletions (default: true)

**Example Usage**:
```
"Delete cache for customer ID 123"
"Invalidate all project caches"
"Clear cache entries tagged with 'expired'"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "deletion_type": "pattern",
    "pattern": "customer:*",
    "namespace": "customers",
    "deleted_keys": [
      "customer:123",
      "customer:124", 
      "customer:125"
    ],
    "total_deleted": 3,
    "size_freed_bytes": 3672,
    "deleted_at": "2024-01-25 15:30:00",
    "cache_stats": {
      "total_keys_before": 1250,
      "total_keys_after": 1247,
      "memory_freed_mb": 3.6
    }
  },
  "message": "Cache entries deleted successfully"
}
```

---

### 4. `perfex_cache_flush`

**Description**: Flush entire cache or specific namespaces with safety confirmations.

**Parameters**:
- `namespace` (optional): Specific namespace to flush (if empty, flushes all)
- `cache_type` (optional): Specific cache backend to flush
- `confirm_flush` (required): Confirmation token for safety
- `preserve_system_cache` (optional): Keep system-level cache entries (default: true)

**Example Usage**:
```
"Flush all customer cache namespace"
"Clear entire Redis cache"
"Flush memory cache but preserve system data"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "flush_type": "namespace",
    "namespace": "customers",
    "cache_type": "redis",
    "keys_flushed": 456,
    "memory_freed_mb": 125.7,
    "preserved_keys": 23,
    "flush_duration_ms": 234,
    "flushed_at": "2024-01-25 15:30:00",
    "backup_created": true,
    "backup_location": "/cache/backups/flush_20240125_1530.backup"
  },
  "message": "Cache namespace flushed successfully"
}
```

---

### 5. `perfex_cache_stats`

**Description**: Get comprehensive cache statistics and performance metrics.

**Parameters**:
- `cache_type` (optional): Specific cache backend to analyze
- `namespace` (optional): Specific namespace statistics
- `include_keys` (optional): Include key-level statistics (default: false)
- `time_range` (optional): Time range for historical stats ('1h', '24h', '7d')

**Example Usage**:
```
"Get Redis cache statistics"
"Show cache performance metrics for last 24 hours"
"Get detailed key statistics for customers namespace"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "cache_type": "redis",
    "generated_at": "2024-01-25 15:30:00",
    "global_stats": {
      "total_keys": 12450,
      "memory_used_mb": 234.7,
      "memory_available_mb": 277.3,
      "memory_usage_percent": 45.9,
      "hit_rate_percent": 87.3,
      "miss_rate_percent": 12.7,
      "eviction_count": 145,
      "expiration_count": 2340
    },
    "performance_metrics": {
      "operations_per_second": 1234,
      "avg_get_time_ms": 0.8,
      "avg_set_time_ms": 1.2,
      "avg_delete_time_ms": 0.6,
      "network_latency_ms": 0.3
    },
    "namespace_breakdown": [
      {
        "namespace": "customers",
        "key_count": 4567,
        "memory_mb": 89.3,
        "hit_rate_percent": 92.1,
        "avg_ttl_hours": 2.5
      },
      {
        "namespace": "projects", 
        "key_count": 2341,
        "memory_mb": 45.2,
        "hit_rate_percent": 78.6,
        "avg_ttl_hours": 1.0
      }
    ],
    "top_keys": [
      {
        "key": "customer:123",
        "hit_count": 145,
        "size_kb": 12.5,
        "ttl_remaining_minutes": 45
      }
    ],
    "recommendations": [
      "Increase TTL for customer data",
      "Consider cache warming for project data",
      "Monitor memory usage approaching 50%"
    ]
  }
}
```

---

### 6. `perfex_cache_warm`

**Description**: Preload cache with frequently accessed data to improve performance.

**Parameters**:
- `data_types` (required): Array of data types to warm ('customers', 'projects', 'tasks', etc.)
- `priority` (optional): Warming priority ('high', 'normal', 'low') (default: 'normal')
- `batch_size` (optional): Number of records to process per batch (default: 100)
- `max_items` (optional): Maximum items to warm per data type (default: 1000)
- `background` (optional): Run warming in background (default: true)

**Example Usage**:
```
"Warm cache with active customers and projects"
"Preload high-priority customer data"
"Background cache warming for all data types"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "warming_job_id": "warm_456",
    "data_types": ["customers", "projects"],
    "priority": "high",
    "status": "in_progress",
    "started_at": "2024-01-25 15:30:00",
    "estimated_completion": "2024-01-25 15:45:00",
    "progress": {
      "customers": {
        "total_items": 1250,
        "processed": 456,
        "cached": 445,
        "failed": 11,
        "progress_percent": 36.5,
        "estimated_time_remaining_minutes": 8
      },
      "projects": {
        "total_items": 890,
        "processed": 123,
        "cached": 120,
        "failed": 3,
        "progress_percent": 13.8,
        "estimated_time_remaining_minutes": 12
      }
    },
    "cache_impact": {
      "memory_allocated_mb": 67.8,
      "keys_created": 579,
      "hit_rate_improvement_estimate_percent": 15.2
    },
    "background_job": true
  },
  "message": "Cache warming started successfully"
}
```

---

### 7. `perfex_cache_optimize`

**Description**: Analyze and optimize cache configuration for better performance.

**Parameters**:
- `optimization_type` (optional): Type of optimization ('memory', 'performance', 'ttl', 'all')
- `dry_run` (optional): Analyze without making changes (default: true)
- `aggressive` (optional): Apply aggressive optimizations (default: false)

**Example Usage**:
```
"Optimize cache memory usage"
"Analyze cache performance optimizations"
"Apply all cache optimizations aggressively"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "optimization_type": "all",
    "dry_run": true,
    "analysis_date": "2024-01-25 15:30:00",
    "current_performance": {
      "hit_rate_percent": 87.3,
      "memory_usage_mb": 234.7,
      "avg_response_time_ms": 0.8,
      "eviction_rate_per_hour": 145
    },
    "optimizations": [
      {
        "category": "memory",
        "optimization": "Compress large customer objects",
        "current_size_mb": 89.3,
        "optimized_size_mb": 58.1,
        "memory_savings_mb": 31.2,
        "impact": "35% memory reduction for customer cache"
      },
      {
        "category": "ttl",
        "optimization": "Increase TTL for stable project data",
        "current_ttl_hours": 1.0,
        "recommended_ttl_hours": 6.0,
        "impact": "Reduce cache misses by 23%"
      },
      {
        "category": "performance",
        "optimization": "Implement cache partitioning",
        "impact": "15% faster cache operations",
        "implementation_effort": "medium"
      }
    ],
    "predicted_improvements": {
      "hit_rate_percent": 92.8,
      "memory_usage_mb": 189.4,
      "response_time_improvement_percent": 18.5,
      "eviction_reduction_percent": 67.2
    },
    "implementation_plan": [
      {
        "step": 1,
        "action": "Enable compression for customer objects",
        "estimated_time_minutes": 15,
        "risk_level": "low"
      },
      {
        "step": 2,
        "action": "Adjust TTL values based on analysis",
        "estimated_time_minutes": 30,
        "risk_level": "low"
      }
    ]
  }
}
```

---

### 8. `perfex_cache_backup`

**Description**: Create backups of cache data for recovery and migration purposes.

**Parameters**:
- `backup_type` (required): Type of backup ('full', 'incremental', 'namespace')
- `namespace` (optional): Specific namespace to backup
- `compression` (optional): Enable backup compression (default: true)
- `include_metadata` (optional): Include cache metadata (default: true)
- `storage_location` (optional): Backup storage location

**Example Usage**:
```
"Create full cache backup with compression"
"Backup customer namespace data"
"Incremental backup since last backup"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "backup_id": "backup_789",
    "backup_type": "full",
    "created_at": "2024-01-25 15:30:00",
    "backup_size": {
      "uncompressed_mb": 456.7,
      "compressed_mb": 142.3,
      "compression_ratio": 0.69
    },
    "backup_stats": {
      "total_keys": 12450,
      "namespaces_included": ["customers", "projects", "tasks"],
      "metadata_included": true,
      "checksum": "abc123def456789"
    },
    "storage": {
      "location": "/cache/backups/backup_789.tar.gz",
      "storage_type": "local",
      "retention_days": 30,
      "encryption": true
    },
    "duration_seconds": 45.2,
    "verification_status": "passed"
  },
  "message": "Cache backup created successfully"
}
```

---

### 9. `perfex_cache_restore`

**Description**: Restore cache data from backup files with validation and conflict resolution.

**Parameters**:
- `backup_id` (required): Backup ID to restore from
- `restore_type` (optional): Type of restore ('full', 'partial', 'merge')
- `namespace` (optional): Specific namespace to restore
- `conflict_resolution` (optional): How to handle conflicts ('overwrite', 'skip', 'merge')
- `verify_integrity` (optional): Verify backup integrity before restore (default: true)

**Example Usage**:
```
"Restore full cache from backup ID backup_789"
"Restore customer namespace with conflict merging"
"Partial restore with integrity verification"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "restore_id": "restore_890",
    "backup_id": "backup_789",
    "restore_type": "full",
    "started_at": "2024-01-25 16:00:00",
    "completed_at": "2024-01-25 16:05:00",
    "duration_seconds": 298,
    "integrity_check": {
      "passed": true,
      "checksum_verified": true,
      "corruption_detected": false
    },
    "restore_stats": {
      "keys_restored": 12450,
      "keys_skipped": 245,
      "keys_overwritten": 156,
      "conflicts_resolved": 89,
      "namespaces_restored": ["customers", "projects", "tasks"]
    },
    "cache_status": {
      "total_keys_after_restore": 12694,
      "memory_usage_mb": 289.4,
      "hit_rate_reset": true
    },
    "validation_results": {
      "data_integrity": "passed",
      "key_structure": "passed",
      "ttl_preservation": "passed"
    }
  },
  "message": "Cache restored successfully from backup"
}
```

---

### 10. `perfex_cache_monitor`

**Description**: Set up real-time cache monitoring with alerts and performance tracking.

**Parameters**:
- `monitoring_type` (required): Type of monitoring ('performance', 'health', 'usage', 'all')
- `alert_thresholds` (optional): Custom alert thresholds
- `monitoring_interval_seconds` (optional): Monitoring frequency (default: 60)
- `include_predictions` (optional): Include predictive analytics (default: false)

**Example Usage**:
```
"Monitor cache performance with custom alerts"
"Set up health monitoring for Redis cache"
"Enable predictive cache monitoring"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "monitor_id": "monitor_123",
    "monitoring_type": "all",
    "started_at": "2024-01-25 15:30:00",
    "monitoring_interval_seconds": 60,
    "alert_thresholds": {
      "hit_rate_below_percent": 80,
      "memory_usage_above_percent": 85,
      "response_time_above_ms": 5,
      "error_rate_above_percent": 1
    },
    "current_status": {
      "overall_health": "healthy",
      "hit_rate_percent": 87.3,
      "memory_usage_percent": 45.9,
      "avg_response_time_ms": 0.8,
      "error_rate_percent": 0.2
    },
    "active_alerts": [],
    "recent_metrics": [
      {
        "timestamp": "2024-01-25 15:30:00",
        "hit_rate_percent": 87.3,
        "memory_usage_mb": 234.7,
        "operations_per_second": 1234
      }
    ],
    "predictions": {
      "memory_usage_trend": "stable",
      "hit_rate_trend": "improving",
      "predicted_memory_in_1h_mb": 238.2,
      "predicted_hit_rate_in_1h_percent": 88.1
    },
    "notification_settings": {
      "email_alerts": true,
      "webhook_url": "https://api.company.com/cache-alerts",
      "alert_frequency": "immediate"
    }
  },
  "message": "Cache monitoring activated successfully"
}
```

---

## Common Use Cases

### 1. **Basic Cache Operations**
```
1. "Get cached customer data for ID 123"
2. "Cache project search results for 2 hours"
3. "Delete cache for updated customer ID 456"
4. "Check cache statistics for performance review"
```

### 2. **Cache Optimization**
```
1. "Warm cache with active customers and projects"
2. "Optimize cache memory usage and TTL settings"
3. "Analyze cache performance bottlenecks"
4. "Implement cache partitioning strategy"
```

### 3. **Cache Management**
```
1. "Flush expired cache entries"
2. "Create full cache backup before maintenance"
3. "Monitor cache health with custom alerts"
4. "Restore cache from backup after system recovery"
```

### 4. **Performance Tuning**
```
1. "Analyze cache hit rates by namespace"
2. "Identify and optimize slow cache operations"
3. "Set up predictive cache monitoring"
4. "Implement cache compression for large objects"
```

---

## Best Practices

### Cache Strategy
- **Multi-Tier Caching**: Implement memory, Redis, and database caching layers
- **Appropriate TTL**: Set TTL based on data volatility and access patterns
- **Cache Keys**: Use consistent, descriptive cache key naming conventions
- **Namespace Organization**: Organize cache data into logical namespaces

### Performance Optimization
- **Hit Rate Monitoring**: Maintain cache hit rates above 85%
- **Memory Management**: Monitor memory usage and implement compression for large objects
- **Cache Warming**: Preload frequently accessed data during low-traffic periods
- **Eviction Policies**: Use appropriate eviction policies (LRU, LFU) based on access patterns

### Data Consistency
- **Cache Invalidation**: Implement proper cache invalidation strategies
- **Tag-Based Invalidation**: Use tags for efficient bulk invalidation
- **Version Control**: Implement cache versioning for schema changes
- **Atomic Operations**: Ensure cache operations are atomic when possible

### Monitoring and Alerting
- **Real-Time Monitoring**: Implement continuous cache performance monitoring
- **Alert Thresholds**: Set appropriate alert thresholds for key metrics
- **Performance Tracking**: Track performance trends over time
- **Capacity Planning**: Monitor cache growth and plan for scaling

---

## Advanced Features

### Cache Warming Strategy
```typescript
// Example: Intelligent cache warming based on usage patterns
const intelligentCacheWarm = async () => {
  // Analyze access patterns
  const stats = await perfex_cache_stats({
    time_range: '7d',
    include_keys: true
  });
  
  // Identify frequently accessed data
  const frequentlyAccessed = stats.data.top_keys
    .filter(key => key.hit_count > 100)
    .map(key => ({
      type: key.key.split(':')[0],
      id: key.key.split(':')[1]
    }));
  
  // Warm cache with high-priority data
  await perfex_cache_warm({
    data_types: ['customers', 'projects'],
    priority: 'high',
    max_items: 500
  });
};
```

### Cache Partitioning
```typescript
// Example: Implement cache partitioning for better performance
const partitionCache = async (dataType: string, id: string) => {
  const partitionKey = `${dataType}:partition_${id % 10}:${id}`;
  
  const cachedData = await perfex_cache_get({
    key: partitionKey,
    namespace: dataType
  });
  
  if (!cachedData.data.cache_info.hit) {
    // Load data and cache with partitioned key
    const data = await loadDataFromDatabase(dataType, id);
    
    await perfex_cache_set({
      key: partitionKey,
      value: data,
      ttl_seconds: 3600,
      namespace: dataType,
      tags: [dataType, 'partitioned']
    });
  }
  
  return cachedData.data.value;
};
```

### Predictive Cache Management
```typescript
// Example: Predictive cache warming based on usage patterns
const predictiveCacheManagement = async () => {
  const monitor = await perfex_cache_monitor({
    monitoring_type: 'all',
    include_predictions: true
  });
  
  // If predictions show increased usage, warm cache proactively
  if (monitor.data.predictions.predicted_hit_rate_in_1h_percent < 80) {
    await perfex_cache_warm({
      data_types: ['customers', 'projects'],
      priority: 'normal',
      background: true
    });
  }
  
  // If memory usage will be high, trigger optimization
  if (monitor.data.predictions.predicted_memory_in_1h_mb > 400) {
    await perfex_cache_optimize({
      optimization_type: 'memory',
      dry_run: false
    });
  }
};
```

---

## Error Handling

### Common Errors

**Cache Miss**
```json
{
  "success": true,
  "data": {
    "key": "customer:999",
    "cache_info": {
      "hit": false,
      "fallback_used": true,
      "fallback_source": "database"
    },
    "value": null
  }
}
```

**Cache Backend Unavailable**
```json
{
  "success": false,
  "error": "Cache backend unavailable",
  "error_code": "CACHE_BACKEND_ERROR",
  "details": "Redis connection timeout after 5 seconds"
}
```

**Invalid Cache Key**
```json
{
  "success": false,
  "error": "Invalid cache key format",
  "error_code": "INVALID_CACHE_KEY",
  "details": "Cache keys cannot contain spaces or special characters"
}
```

**Memory Limit Exceeded**
```json
{
  "success": false,
  "error": "Cache memory limit exceeded",
  "error_code": "MEMORY_LIMIT_EXCEEDED",
  "details": "Cannot cache data: memory usage would exceed 512MB limit"
}
```

---

## Security Considerations

### Access Control
- **Key Isolation**: Ensure proper key isolation between tenants/users
- **Namespace Permissions**: Implement namespace-level access control
- **Sensitive Data**: Encrypt sensitive data before caching
- **Audit Logging**: Log all cache access and modifications

### Data Protection
- **Encryption**: Encrypt cache data at rest and in transit
- **TTL Enforcement**: Enforce appropriate TTL for sensitive data
- **Backup Security**: Secure cache backups with encryption
- **Key Management**: Implement secure cache key management

### Performance Security
- **Rate Limiting**: Implement rate limiting for cache operations
- **Resource Limits**: Set resource limits to prevent abuse
- **Monitoring**: Monitor for unusual cache access patterns
- **DDoS Protection**: Protect cache systems from denial-of-service attacks

---

This comprehensive caching system provides all the tools needed for efficient data caching, performance optimization, and cache management in PerfexCRM, ensuring fast response times and reduced database load.