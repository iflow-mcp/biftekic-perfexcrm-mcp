# Performance Tools Documentation

The Performance Tools provide comprehensive monitoring, optimization, and analysis capabilities for PerfexCRM operations. These tools enable system administrators and developers to monitor performance metrics, identify bottlenecks, and optimize system efficiency.

## Overview

Performance monitoring and optimization are crucial for maintaining a responsive CRM system, providing:

- Real-time performance monitoring and alerting
- Database query optimization and analysis
- API response time tracking and optimization
- Resource utilization monitoring (CPU, memory, disk)
- User experience metrics and session analysis
- Automated performance tuning recommendations

---

## Available Tools (15 total)

### 1. `perfex_get_performance_metrics`

**Description**: Retrieve comprehensive system performance metrics including response times, resource usage, and throughput.

**Parameters**:
- `time_range` (optional): Time range for metrics ('1h', '24h', '7d', '30d') (default: '1h')
- `metrics` (optional): Array of specific metrics to retrieve
- `granularity` (optional): Data granularity ('minute', 'hour', 'day') (default: 'minute')

**Example Usage**:
```
"Get performance metrics for the last 24 hours"
"Show CPU and memory usage for the last week"
"Get detailed performance metrics with minute granularity"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "time_range": "24h",
    "granularity": "hour",
    "metrics": {
      "system": {
        "cpu_usage_percent": {
          "current": 45.2,
          "average": 38.7,
          "peak": 78.3,
          "data_points": [
            {"timestamp": "2024-01-25 14:00:00", "value": 42.1},
            {"timestamp": "2024-01-25 15:00:00", "value": 45.2}
          ]
        },
        "memory_usage_percent": {
          "current": 67.8,
          "average": 65.2,
          "peak": 82.1,
          "data_points": [
            {"timestamp": "2024-01-25 14:00:00", "value": 65.4},
            {"timestamp": "2024-01-25 15:00:00", "value": 67.8}
          ]
        },
        "disk_io_mbps": {
          "current": 12.5,
          "average": 8.9,
          "peak": 45.2
        }
      },
      "application": {
        "api_response_time_ms": {
          "current": 185,
          "average": 145,
          "p95": 320,
          "p99": 850
        },
        "requests_per_second": {
          "current": 12.3,
          "average": 15.7,
          "peak": 34.2
        },
        "active_connections": {
          "current": 45,
          "average": 38,
          "peak": 76
        }
      },
      "database": {
        "query_time_ms": {
          "average": 23.4,
          "slow_queries": 12,
          "total_queries": 15420
        },
        "connection_pool": {
          "active": 8,
          "idle": 12,
          "max": 50
        }
      }
    },
    "generated_at": "2024-01-25 15:30:00"
  }
}
```

---

### 2. `perfex_analyze_query_performance`

**Description**: Analyze database query performance and identify optimization opportunities.

**Parameters**:
- `time_range` (optional): Time range for analysis (default: '1h')
- `slow_query_threshold` (optional): Threshold for slow queries in ms (default: 1000)
- `include_query_plans` (optional): Include execution plans (default: false)
- `limit` (optional): Maximum number of queries to analyze (default: 50)

**Example Usage**:
```
"Analyze slow database queries from the last hour"
"Show query performance with execution plans"
"Find queries slower than 500ms"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "analysis_period": "1h",
    "total_queries": 15420,
    "slow_queries": 23,
    "summary": {
      "average_query_time": 23.4,
      "median_query_time": 18.2,
      "p95_query_time": 78.5,
      "p99_query_time": 245.8
    },
    "slow_queries": [
      {
        "query_hash": "abc123def456",
        "query_type": "SELECT",
        "table": "tbl_projects",
        "execution_time_ms": 1250,
        "execution_count": 15,
        "cpu_time_ms": 890,
        "logical_reads": 12500,
        "physical_reads": 245,
        "query_text": "SELECT * FROM tbl_projects WHERE...",
        "optimization_suggestions": [
          "Add index on (customer_id, status)",
          "Consider query rewrite to avoid table scan",
          "Update table statistics"
        ],
        "execution_plan": "nested_loops_join",
        "last_executed": "2024-01-25 15:25:00"
      }
    ],
    "recommendations": [
      {
        "priority": "high",
        "type": "missing_index",
        "table": "tbl_projects", 
        "columns": ["customer_id", "status"],
        "estimated_improvement": "65% faster"
      }
    ]
  }
}
```

---

### 3. `perfex_monitor_api_performance`

**Description**: Monitor API endpoint performance and identify bottlenecks.

**Parameters**:
- `endpoint` (optional): Specific API endpoint to monitor
- `time_range` (optional): Time range for monitoring (default: '1h')
- `include_errors` (optional): Include error rate analysis (default: true)
- `group_by` (optional): Group results by ('endpoint', 'user', 'customer')

**Example Usage**:
```
"Monitor API performance for the last 6 hours"
"Check performance of /api/projects endpoint"
"Show API error rates grouped by endpoint"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "time_range": "1h",
    "total_requests": 3420,
    "endpoints": [
      {
        "endpoint": "/api/projects",
        "method": "GET",
        "request_count": 856,
        "avg_response_time_ms": 145,
        "min_response_time_ms": 23,
        "max_response_time_ms": 2340,
        "p95_response_time_ms": 420,
        "p99_response_time_ms": 890,
        "error_rate_percent": 2.1,
        "success_rate_percent": 97.9,
        "throughput_rps": 14.3,
        "errors": {
          "4xx": 12,
          "5xx": 6
        },
        "slowest_requests": [
          {
            "timestamp": "2024-01-25 15:20:00",
            "response_time_ms": 2340,
            "user_id": "123",
            "query_params": {"limit": 1000, "include_tasks": true}
          }
        ]
      }
    ],
    "summary": {
      "overall_avg_response_time": 168,
      "overall_error_rate": 1.8,
      "slowest_endpoint": "/api/projects",
      "fastest_endpoint": "/api/ping"
    }
  }
}
```

---

### 4. `perfex_get_resource_usage`

**Description**: Get detailed system resource usage including CPU, memory, disk, and network.

**Parameters**:
- `resource_types` (optional): Array of resources to monitor ('cpu', 'memory', 'disk', 'network')
- `time_range` (optional): Time range for usage data (default: '1h')
- `include_processes` (optional): Include process-level details (default: false)

**Example Usage**:
```
"Get current system resource usage"
"Show memory usage breakdown for the last 4 hours"
"Monitor disk and network usage with process details"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-25 15:30:00",
    "cpu": {
      "usage_percent": 45.2,
      "cores": 8,
      "load_average": {
        "1min": 1.23,
        "5min": 1.45,
        "15min": 1.12
      },
      "top_processes": [
        {
          "pid": 1234,
          "name": "node",
          "cpu_percent": 12.5,
          "command": "/usr/bin/node /app/dist/index.js"
        }
      ]
    },
    "memory": {
      "total_gb": 16.0,
      "used_gb": 10.8,
      "free_gb": 5.2,
      "usage_percent": 67.5,
      "cache_gb": 2.1,
      "buffers_gb": 0.8,
      "swap": {
        "total_gb": 4.0,
        "used_gb": 0.2,
        "usage_percent": 5.0
      }
    },
    "disk": {
      "total_gb": 500.0,
      "used_gb": 342.5,
      "free_gb": 157.5,
      "usage_percent": 68.5,
      "read_iops": 125,
      "write_iops": 89,
      "read_mbps": 15.2,
      "write_mbps": 8.7
    },
    "network": {
      "bytes_received_per_sec": 125000,
      "bytes_sent_per_sec": 89000,
      "packets_received_per_sec": 450,
      "packets_sent_per_sec": 320,
      "active_connections": 45
    }
  }
}
```

---

### 5. `perfex_analyze_user_experience`

**Description**: Analyze user experience metrics including page load times and user interactions.

**Parameters**:
- `user_id` (optional): Specific user to analyze
- `time_range` (optional): Time range for analysis (default: '24h')
- `include_sessions` (optional): Include session details (default: true)
- `group_by` (optional): Group by ('user', 'page', 'customer')

**Example Usage**:
```
"Analyze user experience for the last 24 hours"
"Get session details for user ID 123"
"Show page load times grouped by page type"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "time_range": "24h",
    "total_sessions": 156,
    "total_users": 89,
    "summary": {
      "avg_session_duration_minutes": 23.5,
      "avg_page_load_time_ms": 1250,
      "bounce_rate_percent": 12.5,
      "pages_per_session": 8.3
    },
    "page_performance": [
      {
        "page": "/projects",
        "avg_load_time_ms": 1450,
        "p95_load_time_ms": 3200,
        "visits": 245,
        "bounce_rate_percent": 8.2,
        "time_on_page_seconds": 125
      }
    ],
    "user_sessions": [
      {
        "session_id": "sess_abc123",
        "user_id": "123",
        "duration_minutes": 45,
        "pages_visited": 12,
        "start_time": "2024-01-25 14:00:00",
        "end_time": "2024-01-25 14:45:00",
        "device": "desktop",
        "browser": "Chrome 120",
        "performance_issues": [
          {
            "page": "/projects",
            "issue": "slow_load_time",
            "value_ms": 3500,
            "threshold_ms": 2000
          }
        ]
      }
    ],
    "recommendations": [
      {
        "type": "optimize_page",
        "page": "/projects",
        "issue": "slow_load_time",
        "suggestion": "Optimize database queries and add caching"
      }
    ]
  }
}
```

---

### 6. `perfex_get_performance_alerts`

**Description**: Retrieve active performance alerts and thresholds.

**Parameters**:
- `severity` (optional): Filter by alert severity ('low', 'medium', 'high', 'critical')
- `status` (optional): Filter by alert status ('active', 'resolved', 'acknowledged')
- `time_range` (optional): Time range for alerts (default: '24h')

**Example Usage**:
```
"Show all critical performance alerts"
"Get active alerts from the last 6 hours"
"List resolved high-severity alerts"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "active_alerts": [
      {
        "id": "alert_123",
        "name": "High API Response Time",
        "severity": "high",
        "status": "active",
        "metric": "api_response_time",
        "current_value": 2340,
        "threshold": 2000,
        "triggered_at": "2024-01-25 15:20:00",
        "description": "API response time exceeded 2000ms threshold",
        "affected_endpoints": ["/api/projects", "/api/customers"],
        "recommended_actions": [
          "Check database performance",
          "Review recent deployments",
          "Scale application instances"
        ]
      }
    ],
    "resolved_alerts": [
      {
        "id": "alert_122",
        "name": "High Memory Usage",
        "severity": "medium",
        "status": "resolved",
        "resolved_at": "2024-01-25 14:30:00",
        "duration_minutes": 15
      }
    ],
    "alert_summary": {
      "total_active": 3,
      "critical": 0,
      "high": 1,
      "medium": 2,
      "low": 0
    }
  }
}
```

---

### 7. `perfex_optimize_performance`

**Description**: Get automated performance optimization recommendations based on current metrics.

**Parameters**:
- `optimization_type` (optional): Type of optimization ('database', 'api', 'caching', 'all')
- `severity_threshold` (optional): Minimum severity for recommendations
- `include_impact_analysis` (optional): Include impact analysis (default: true)

**Example Usage**:
```
"Get database optimization recommendations"
"Show all performance optimization suggestions"
"Analyze optimization impact for API performance"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "optimization_type": "all",
    "analysis_date": "2024-01-25 15:30:00",
    "recommendations": [
      {
        "id": "opt_001",
        "category": "database",
        "priority": "high",
        "title": "Add Missing Database Index",
        "description": "Add composite index on tbl_projects (customer_id, status) to improve query performance",
        "current_performance": {
          "avg_query_time_ms": 1250,
          "queries_per_hour": 150
        },
        "expected_improvement": {
          "avg_query_time_ms": 145,
          "performance_gain_percent": 88
        },
        "implementation": {
          "effort": "low",
          "risk": "low",
          "sql": "CREATE INDEX idx_projects_customer_status ON tbl_projects (customer_id, status)",
          "estimated_time_minutes": 5
        },
        "impact_analysis": {
          "affected_queries": 15,
          "users_impacted": 45,
          "estimated_savings_per_day": "2.5 seconds per user"
        }
      },
      {
        "id": "opt_002",
        "category": "caching",
        "priority": "medium",
        "title": "Implement Customer Data Caching",
        "description": "Cache frequently accessed customer data to reduce database load",
        "current_performance": {
          "cache_hit_rate_percent": 45,
          "db_queries_per_minute": 89
        },
        "expected_improvement": {
          "cache_hit_rate_percent": 85,
          "db_queries_per_minute": 34
        },
        "implementation": {
          "effort": "medium",
          "risk": "low",
          "technologies": ["Redis", "Memcached"],
          "estimated_time_hours": 8
        }
      }
    ],
    "performance_score": {
      "overall": 78,
      "database": 72,
      "api": 85,
      "caching": 65,
      "user_experience": 82
    },
    "quick_wins": [
      "Enable gzip compression",
      "Optimize image sizes",
      "Implement CDN for static assets"
    ]
  }
}
```

---

### 8. `perfex_track_performance_trends`

**Description**: Track performance trends over time and identify patterns.

**Parameters**:
- `metrics` (required): Array of metrics to track
- `time_range` (optional): Time range for trend analysis (default: '7d')
- `granularity` (optional): Data granularity ('hour', 'day') (default: 'hour')
- `include_forecasting` (optional): Include trend forecasting (default: false)

**Example Usage**:
```
"Track API response time trends for the last week"
"Show database performance trends with daily granularity"
"Analyze memory usage trends with forecasting"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "time_range": "7d",
    "granularity": "hour",
    "trends": {
      "api_response_time": {
        "metric": "api_response_time_ms",
        "data_points": [
          {"timestamp": "2024-01-19 00:00:00", "value": 145},
          {"timestamp": "2024-01-19 01:00:00", "value": 152}
        ],
        "trend_analysis": {
          "direction": "increasing",
          "slope": 2.3,
          "correlation": 0.85,
          "volatility": "medium"
        },
        "statistics": {
          "min": 98,
          "max": 320,
          "average": 168,
          "std_deviation": 45.2
        }
      }
    },
    "patterns": [
      {
        "type": "daily_peak",
        "metric": "api_response_time",
        "description": "API response times peak between 2-4 PM daily",
        "confidence": 0.92
      },
      {
        "type": "weekly_cycle",
        "metric": "memory_usage",
        "description": "Memory usage increases throughout the week, resets on weekends",
        "confidence": 0.78
      }
    ],
    "forecasting": {
      "api_response_time": {
        "next_24h_predicted": 185,
        "next_week_trend": "stable",
        "confidence_interval": [165, 205]
      }
    },
    "anomalies": [
      {
        "timestamp": "2024-01-23 14:30:00",
        "metric": "api_response_time",
        "value": 2500,
        "expected_value": 180,
        "severity": "high",
        "possible_causes": ["database lock", "memory leak", "traffic spike"]
      }
    ]
  }
}
```

---

### 9. `perfex_benchmark_operations`

**Description**: Run performance benchmarks on key system operations.

**Parameters**:
- `operations` (optional): Array of operations to benchmark ('crud', 'search', 'reports', 'api')
- `iterations` (optional): Number of benchmark iterations (default: 100)
- `concurrent_users` (optional): Number of concurrent users to simulate (default: 10)
- `data_size` (optional): Size of test data ('small', 'medium', 'large')

**Example Usage**:
```
"Run CRUD operation benchmarks"
"Benchmark search operations with 50 concurrent users"
"Test API performance with large dataset"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "benchmark_id": "bench_456",
    "started_at": "2024-01-25 15:00:00",
    "completed_at": "2024-01-25 15:15:00",
    "duration_minutes": 15,
    "configuration": {
      "iterations": 100,
      "concurrent_users": 10,
      "data_size": "medium"
    },
    "results": {
      "crud_operations": {
        "create": {
          "avg_time_ms": 145,
          "min_time_ms": 89,
          "max_time_ms": 320,
          "p95_time_ms": 245,
          "operations_per_second": 68.9,
          "success_rate_percent": 99.2
        },
        "read": {
          "avg_time_ms": 23,
          "operations_per_second": 434.8,
          "success_rate_percent": 100
        },
        "update": {
          "avg_time_ms": 89,
          "operations_per_second": 112.4,
          "success_rate_percent": 98.5
        },
        "delete": {
          "avg_time_ms": 67,
          "operations_per_second": 149.3,
          "success_rate_percent": 100
        }
      },
      "search_operations": {
        "simple_search": {
          "avg_time_ms": 234,
          "operations_per_second": 42.7
        },
        "complex_search": {
          "avg_time_ms": 567,
          "operations_per_second": 17.6
        },
        "global_search": {
          "avg_time_ms": 890,
          "operations_per_second": 11.2
        }
      }
    },
    "performance_score": {
      "overall": 82,
      "crud": 88,
      "search": 76,
      "concurrency": 79
    },
    "recommendations": [
      "Consider indexing optimization for search operations",
      "CRUD performance is excellent",
      "Monitor memory usage under high concurrency"
    ]
  }
}
```

---

### 10. `perfex_monitor_background_jobs`

**Description**: Monitor background job performance and queue health.

**Parameters**:
- `job_types` (optional): Array of job types to monitor
- `time_range` (optional): Time range for monitoring (default: '1h')
- `include_failed` (optional): Include failed jobs (default: true)

**Example Usage**:
```
"Monitor email job performance"
"Show background job queue status"
"Check failed jobs from the last 24 hours"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "queue_status": {
      "total_jobs": 1250,
      "pending": 45,
      "running": 8,
      "completed": 1187,
      "failed": 10
    },
    "job_types": [
      {
        "type": "email_sending",
        "total_jobs": 450,
        "avg_processing_time_ms": 2340,
        "success_rate_percent": 98.2,
        "throughput_per_hour": 89,
        "current_queue_size": 12,
        "longest_waiting_time_minutes": 2.5
      },
      {
        "type": "report_generation",
        "total_jobs": 125,
        "avg_processing_time_ms": 15600,
        "success_rate_percent": 96.8,
        "throughput_per_hour": 8,
        "current_queue_size": 3
      }
    ],
    "failed_jobs": [
      {
        "id": "job_789",
        "type": "email_sending",
        "failed_at": "2024-01-25 14:30:00",
        "error": "SMTP connection timeout",
        "retry_count": 3,
        "next_retry": "2024-01-25 15:00:00",
        "payload": {"to": "user@domain.com", "subject": "Invoice #INV-001"}
      }
    ],
    "performance_metrics": {
      "avg_wait_time_ms": 1250,
      "avg_processing_time_ms": 4560,
      "queue_throughput_per_minute": 15.7,
      "worker_utilization_percent": 78.5
    },
    "recommendations": [
      "Increase workers for email_sending jobs",
      "Investigate SMTP connection issues",
      "Consider job priority optimization"
    ]
  }
}
```

---

### 11. `perfex_analyze_cache_performance`

**Description**: Analyze caching system performance and hit rates.

**Parameters**:
- `cache_types` (optional): Array of cache types to analyze ('memory', 'redis', 'file')
- `time_range` (optional): Time range for analysis (default: '1h')
- `include_keys` (optional): Include key-level statistics (default: false)

**Example Usage**:
```
"Analyze Redis cache performance"
"Show cache hit rates for the last 6 hours"
"Get detailed cache key statistics"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "cache_systems": [
      {
        "type": "redis",
        "status": "healthy",
        "hit_rate_percent": 85.4,
        "miss_rate_percent": 14.6,
        "total_requests": 15420,
        "hits": 13168,
        "misses": 2252,
        "evictions": 45,
        "memory_usage": {
          "used_mb": 156.7,
          "max_mb": 512.0,
          "usage_percent": 30.6
        },
        "performance": {
          "avg_get_time_ms": 0.8,
          "avg_set_time_ms": 1.2,
          "operations_per_second": 2340
        }
      }
    ],
    "cache_effectiveness": [
      {
        "cache_key_pattern": "customer:*",
        "hit_rate_percent": 92.1,
        "total_requests": 4560,
        "avg_ttl_hours": 2.5,
        "memory_usage_mb": 45.2,
        "recommendation": "Excellent hit rate, consider increasing TTL"
      },
      {
        "cache_key_pattern": "project:*",
        "hit_rate_percent": 67.8,
        "total_requests": 2340,
        "avg_ttl_hours": 1.0,
        "memory_usage_mb": 23.1,
        "recommendation": "Low hit rate, review caching strategy"
      }
    ],
    "top_cached_data": [
      {
        "key": "customer:123",
        "hit_count": 145,
        "size_kb": 12.5,
        "ttl_remaining_minutes": 45,
        "last_accessed": "2024-01-25 15:25:00"
      }
    ],
    "recommendations": [
      "Increase cache TTL for customer data",
      "Implement cache warming for frequently accessed projects",
      "Consider cache partitioning for better memory distribution"
    ]
  }
}
```

---

### 12. `perfex_profile_memory_usage`

**Description**: Profile application memory usage and identify memory leaks.

**Parameters**:
- `include_heap` (optional): Include heap analysis (default: true)
- `time_range` (optional): Time range for profiling (default: '1h')
- `threshold_mb` (optional): Memory threshold for alerts (default: 1024)

**Example Usage**:
```
"Profile memory usage with heap analysis"
"Check for memory leaks over the last 4 hours"
"Set memory alert threshold to 2GB"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "current_memory": {
      "total_mb": 1245.7,
      "heap_used_mb": 890.3,
      "heap_total_mb": 1024.0,
      "external_mb": 125.4,
      "rss_mb": 1245.7
    },
    "memory_trends": [
      {
        "timestamp": "2024-01-25 14:00:00",
        "heap_used_mb": 845.2,
        "rss_mb": 1189.4
      },
      {
        "timestamp": "2024-01-25 15:00:00", 
        "heap_used_mb": 890.3,
        "rss_mb": 1245.7
      }
    ],
    "heap_analysis": {
      "objects": [
        {
          "type": "String",
          "count": 125000,
          "size_mb": 45.2,
          "percent_of_heap": 5.1
        },
        {
          "type": "Array",
          "count": 23400,
          "size_mb": 234.7,
          "percent_of_heap": 26.4
        }
      ],
      "largest_objects": [
        {
          "type": "Buffer",
          "size_mb": 123.4,
          "description": "Large data buffer in cache"
        }
      ]
    },
    "garbage_collection": {
      "gc_runs_last_hour": 45,
      "avg_gc_duration_ms": 12.5,
      "max_gc_duration_ms": 89.2,
      "gc_overhead_percent": 2.1
    },
    "memory_leaks": [
      {
        "type": "potential_leak",
        "object_type": "EventEmitter",
        "growth_rate_mb_per_hour": 5.2,
        "confidence": 0.75,
        "recommendation": "Check for unclosed event listeners"
      }
    ],
    "recommendations": [
      "Monitor Buffer object growth",
      "Review EventEmitter usage for potential leaks",
      "Consider implementing object pooling for frequent allocations"
    ]
  }
}
```

---

### 13. `perfex_test_load_capacity`

**Description**: Test system load capacity and identify breaking points.

**Parameters**:
- `test_type` (required): Type of load test ('stress', 'volume', 'spike', 'endurance')
- `max_users` (optional): Maximum concurrent users (default: 100)
- `duration_minutes` (optional): Test duration (default: 10)
- `ramp_up_minutes` (optional): Ramp-up time (default: 2)

**Example Usage**:
```
"Run stress test with 200 concurrent users"
"Test spike load capacity for 5 minutes"
"Perform endurance test for 2 hours"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "test_id": "load_test_789",
    "test_type": "stress",
    "configuration": {
      "max_users": 200,
      "duration_minutes": 10,
      "ramp_up_minutes": 2
    },
    "started_at": "2024-01-25 15:00:00",
    "completed_at": "2024-01-25 15:10:00",
    "results": {
      "peak_concurrent_users": 200,
      "total_requests": 12450,
      "successful_requests": 11876,
      "failed_requests": 574,
      "success_rate_percent": 95.4,
      "avg_response_time_ms": 245,
      "p95_response_time_ms": 890,
      "p99_response_time_ms": 2340,
      "throughput_rps": 20.8,
      "errors": {
        "timeout": 234,
        "connection_refused": 189,
        "500_errors": 151
      }
    },
    "breaking_points": [
      {
        "concurrent_users": 175,
        "issue": "response_time_degradation",
        "threshold_exceeded": "response_time > 1000ms",
        "first_occurred": "2024-01-25 15:07:00"
      },
      {
        "concurrent_users": 190,
        "issue": "error_rate_spike",
        "threshold_exceeded": "error_rate > 5%",
        "first_occurred": "2024-01-25 15:08:30"
      }
    ],
    "resource_impact": {
      "peak_cpu_percent": 89.4,
      "peak_memory_mb": 1890.3,
      "peak_db_connections": 45,
      "peak_disk_io_mbps": 67.8
    },
    "recommendations": [
      "System can handle up to 175 concurrent users comfortably",
      "Consider scaling at 150 concurrent users for safety margin",
      "Database connection pool may need tuning",
      "Monitor memory usage under sustained load"
    ]
  }
}
```

---

### 14. `perfex_monitor_third_party_integrations`

**Description**: Monitor performance of third-party API integrations and external services.

**Parameters**:
- `services` (optional): Array of services to monitor
- `time_range` (optional): Time range for monitoring (default: '1h')
- `include_failures` (optional): Include failure analysis (default: true)

**Example Usage**:
```
"Monitor payment gateway performance"
"Check email service integration health"
"Show third-party API response times"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "integrations": [
      {
        "service": "stripe_payments",
        "status": "healthy",
        "total_requests": 234,
        "success_rate_percent": 99.1,
        "avg_response_time_ms": 456,
        "p95_response_time_ms": 890,
        "timeout_rate_percent": 0.4,
        "rate_limit_hits": 0,
        "last_successful_request": "2024-01-25 15:28:00",
        "endpoint_performance": [
          {
            "endpoint": "/v1/charges",
            "requests": 156,
            "avg_response_time_ms": 445,
            "success_rate_percent": 99.4
          }
        ]
      },
      {
        "service": "sendgrid_email",
        "status": "degraded",
        "total_requests": 567,
        "success_rate_percent": 94.2,
        "avg_response_time_ms": 1250,
        "timeout_rate_percent": 3.2,
        "rate_limit_hits": 12,
        "issues": [
          {
            "type": "high_response_time",
            "threshold_ms": 1000,
            "current_ms": 1250,
            "started_at": "2024-01-25 14:45:00"
          }
        ]
      }
    ],
    "overall_health": {
      "healthy_services": 3,
      "degraded_services": 1,
      "failed_services": 0,
      "avg_response_time_ms": 678,
      "overall_success_rate_percent": 96.8
    },
    "service_dependencies": [
      {
        "service": "stripe_payments",
        "affects": ["invoice_processing", "subscription_billing"],
        "criticality": "high"
      }
    ],
    "recommendations": [
      "Investigate SendGrid response time issues",
      "Consider implementing retry logic for email failures",
      "Monitor Stripe rate limits during peak hours"
    ]
  }
}
```

---

### 15. `perfex_generate_performance_report`

**Description**: Generate comprehensive performance reports for specified time periods.

**Parameters**:
- `report_type` (required): Type of report ('summary', 'detailed', 'executive', 'technical')
- `time_range` (required): Time range for report ('daily', 'weekly', 'monthly')
- `include_recommendations` (optional): Include optimization recommendations (default: true)
- `format` (optional): Report format ('json', 'pdf', 'html') (default: 'json')

**Example Usage**:
```
"Generate weekly performance summary report"
"Create detailed technical performance report for last month"
"Generate executive performance report with recommendations"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "report_id": "perf_report_456",
    "report_type": "summary",
    "time_range": "weekly",
    "generated_at": "2024-01-25 15:30:00",
    "period": {
      "start_date": "2024-01-18 00:00:00",
      "end_date": "2024-01-25 00:00:00"
    },
    "executive_summary": {
      "overall_health_score": 82,
      "performance_trend": "stable",
      "critical_issues": 0,
      "high_priority_issues": 2,
      "key_metrics": {
        "avg_response_time_ms": 168,
        "uptime_percent": 99.8,
        "error_rate_percent": 1.2,
        "user_satisfaction_score": 4.3
      }
    },
    "detailed_metrics": {
      "api_performance": {
        "total_requests": 125000,
        "avg_response_time_ms": 168,
        "p95_response_time_ms": 456,
        "error_rate_percent": 1.2,
        "slowest_endpoints": [
          "/api/reports/advanced",
          "/api/projects/search"
        ]
      },
      "database_performance": {
        "avg_query_time_ms": 23.4,
        "slow_queries": 145,
        "connection_efficiency": 87.2,
        "index_usage_percent": 78.9
      },
      "system_resources": {
        "avg_cpu_percent": 45.2,
        "peak_cpu_percent": 89.1,
        "avg_memory_percent": 67.8,
        "disk_usage_percent": 68.5
      }
    },
    "issues_identified": [
      {
        "priority": "high",
        "category": "database",
        "issue": "Missing index on projects table",
        "impact": "Slow project searches affecting 200+ users daily",
        "estimated_fix_time": "30 minutes"
      }
    ],
    "recommendations": [
      {
        "priority": "high",
        "category": "optimization",
        "title": "Database Index Optimization",
        "description": "Add missing indexes to improve query performance",
        "expected_improvement": "65% faster project searches",
        "implementation_effort": "low"
      }
    ],
    "trends": [
      {
        "metric": "response_time",
        "trend": "increasing",
        "change_percent": 12.5,
        "significance": "medium"
      }
    ],
    "download_links": {
      "pdf": "/reports/perf_report_456.pdf",
      "html": "/reports/perf_report_456.html",
      "csv": "/reports/perf_report_456.csv"
    }
  }
}
```

---

## Common Use Cases

### 1. **System Health Monitoring**
```
1. "Get current performance metrics for all systems"
2. "Show active performance alerts"
3. "Monitor API response times for the last hour"
4. "Check system resource usage"
```

### 2. **Performance Optimization**
```
1. "Analyze slow database queries"
2. "Get performance optimization recommendations"
3. "Check cache hit rates and effectiveness"
4. "Profile memory usage for potential leaks"
```

### 3. **Capacity Planning**
```
1. "Run load test with 200 concurrent users"
2. "Track performance trends for the last month"
3. "Test system breaking points"
4. "Generate capacity planning report"
```

### 4. **User Experience Analysis**
```
1. "Analyze user experience metrics"
2. "Monitor page load times"
3. "Check session performance patterns"
4. "Identify user experience bottlenecks"
```

---

## Best Practices

### Monitoring Strategy
- **Continuous Monitoring**: Implement real-time performance monitoring
- **Alert Thresholds**: Set appropriate alert thresholds based on business requirements
- **Trend Analysis**: Regularly analyze performance trends to identify issues early
- **Baseline Establishment**: Establish performance baselines for comparison

### Optimization Approach
- **Data-Driven Decisions**: Use performance data to guide optimization efforts
- **Incremental Improvements**: Implement optimizations incrementally and measure impact
- **Resource Balance**: Balance optimization efforts based on impact and implementation cost
- **Regular Reviews**: Conduct regular performance reviews and optimization cycles

### Capacity Planning
- **Load Testing**: Regularly conduct load tests to understand system limits
- **Growth Planning**: Plan for growth based on usage trends and business projections
- **Resource Scaling**: Implement appropriate scaling strategies based on load patterns
- **Performance Budgets**: Establish performance budgets for new features

### Alert Management
- **Severity Levels**: Use appropriate severity levels for different types of issues
- **Escalation Procedures**: Implement clear escalation procedures for critical issues
- **False Positive Reduction**: Fine-tune alerts to reduce false positives
- **Response Procedures**: Document and practice incident response procedures

---

This comprehensive performance monitoring and optimization system provides all the tools needed to maintain a high-performing PerfexCRM system, ensuring optimal user experience and efficient resource utilization.