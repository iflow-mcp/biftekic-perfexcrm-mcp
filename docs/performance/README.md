# Performance Monitoring and Optimization

The PerfexCRM MCP Server includes comprehensive performance monitoring, optimization, and load testing capabilities to ensure optimal system performance and reliability.

## Overview

The performance system provides:

- **Real-time Performance Monitoring** - Track request metrics, response times, and system resources
- **Automated Alerting** - Get notified when performance thresholds are exceeded
- **Performance Analysis** - Analyze trends and identify bottlenecks
- **Automatic Optimization** - Optimize cache, rate limiting, and connection pools
- **Load Testing** - Stress test your system to validate performance under load
- **Profiling** - Deep dive into performance bottlenecks with detailed profiling
- **Comprehensive Reporting** - Generate detailed performance reports and recommendations

## Quick Start

### Basic Performance Monitoring

```typescript
// Record a request manually
{
  "method": "GET",
  "endpoint": "/api/customers",
  "duration": 245,
  "success": true,
  "statusCode": 200,
  "cacheHit": true
}
```

### Generate Performance Report

```typescript
{
  "timeRange": {
    "start": 1704067200000, // Last hour
    "end": 1704070800000
  },
  "includeRecommendations": true
}
```

### Run Load Test

```typescript
{
  "name": "Customer API Load Test",
  "target": {
    "baseUrl": "https://api.perfexcrm.com",
    "endpoints": [
      { "path": "/api/customers", "method": "GET", "weight": 60 },
      { "path": "/api/projects", "method": "GET", "weight": 40 }
    ]
  },
  "load": {
    "users": 50,
    "duration": 300,
    "rampUpTime": 60,
    "thinkTime": 2
  }
}
```

## Performance Tools

### generate_performance_report

Generate comprehensive performance report for a time period.

**Parameters:**
- `timeRange` (object): Time range with start/end timestamps
- `includeRecommendations` (boolean, optional): Include optimization recommendations

**Example:**
```json
{
  "timeRange": {
    "start": 1704067200000,
    "end": 1704070800000
  },
  "includeRecommendations": true
}
```

**Response:**
```json
{
  "period": {
    "start": 1704067200000,
    "end": 1704070800000,
    "duration": 3600000
  },
  "requests": {
    "total": 1250,
    "successful": 1198,
    "failed": 52,
    "errorRate": 4.16,
    "throughput": 0.347
  },
  "responseTime": {
    "p50": 145,
    "p95": 892,
    "p99": 1450,
    "mean": 234,
    "min": 23,
    "max": 2100
  },
  "errors": {
    "total": 52,
    "byType": {
      "VALIDATION_ERROR": 30,
      "DATABASE_ERROR": 15,
      "TIMEOUT_ERROR": 7
    }
  },
  "recommendations": [...]
}
```

### record_request_metrics

Manually record request performance metrics.

**Parameters:**
- `method` (string): HTTP method
- `endpoint` (string): API endpoint
- `duration` (number): Request duration in milliseconds
- `success` (boolean): Whether request was successful
- `statusCode` (number, optional): HTTP status code
- `errorType` (string, optional): Error type if failed
- `cacheHit` (boolean, optional): Whether this was a cache hit
- `rateLimited` (boolean, optional): Whether request was rate limited
- `tags` (object, optional): Additional tags

### query_metrics

Query performance metrics with aggregation and filtering.

**Parameters:**
- `metric` (string): Metric name (`response_time`, `error_rate`)
- `aggregation` (string): Aggregation function (`avg`, `sum`, `min`, `max`, `count`, `percentile`)
- `timeRange` (object): Time range for query
- `groupBy` (array, optional): Fields to group by
- `filters` (object, optional): Filters to apply
- `interval` (number, optional): Time series interval in seconds

**Example:**
```json
{
  "metric": "response_time",
  "aggregation": "percentile",
  "percentile": 95,
  "timeRange": {
    "start": 1704067200000,
    "end": 1704070800000
  },
  "groupBy": ["endpoint"],
  "interval": 300
}
```

### start_profiling / stop_profiling

Start and stop performance profiling sessions.

**Start Parameters:**
- `name` (string): Profiling session name
- `duration` (number, optional): Auto-stop duration in milliseconds

**Stop Parameters:**
- `id` (string): Profiling session ID

**Example:**
```json
{
  "name": "database_query_analysis",
  "duration": 30000
}
```

### analyze_performance

Analyze performance and get optimization recommendations.

**Parameters:**
- `start` (number): Start timestamp
- `end` (number): End timestamp

**Response:**
```json
[
  {
    "type": "query",
    "priority": "high",
    "title": "High Average Response Time",
    "description": "Average response time is 2340ms",
    "impact": "Poor user experience and potential timeouts",
    "implementation": "Optimize database queries, add indexes, implement caching",
    "estimatedImprovement": 40,
    "effort": "medium"
  }
]
```

### optimize_cache

Optimize cache configuration and strategy.

**Parameters:**
- `strategy` (string): Optimization strategy (`size`, `hitRate`, `ttl`)

### optimize_rate_limit

Optimize rate limiting configuration.

**Parameters:**
- `strategy` (string): Optimization strategy (`throughput`, `latency`, `fairness`)

### optimize_connections

Optimize connection pool settings. No parameters required.

### run_load_test

Run load test to evaluate system performance under load.

**Parameters:**
- `name` (string): Load test name
- `description` (string, optional): Load test description
- `target` (object): Target configuration
  - `baseUrl` (string): Base URL for testing
  - `endpoints` (array): Endpoints to test with weights
- `load` (object): Load configuration
  - `users` (number): Concurrent users
  - `duration` (number): Test duration in seconds
  - `rampUpTime` (number): Ramp-up time in seconds
  - `thinkTime` (number): Think time between requests
- `assertions` (array, optional): Performance assertions

**Example:**
```json
{
  "name": "API Stress Test",
  "target": {
    "baseUrl": "https://api.perfexcrm.com",
    "endpoints": [
      { "path": "/api/customers", "method": "GET", "weight": 50 },
      { "path": "/api/projects", "method": "GET", "weight": 30 },
      { "path": "/api/tasks", "method": "POST", "weight": 20 }
    ]
  },
  "load": {
    "users": 100,
    "duration": 600,
    "rampUpTime": 120,
    "thinkTime": 1
  },
  "assertions": [
    { "metric": "response_time_p95", "operator": "lt", "value": 2000 },
    { "metric": "error_rate", "operator": "lt", "value": 5 }
  ]
}
```

**Response:**
```json
{
  "config": { /* Original config */ },
  "execution": {
    "startTime": 1704067200000,
    "endTime": 1704067800000,
    "duration": 600000,
    "status": "completed"
  },
  "metrics": {
    "requests": {
      "total": 5420,
      "successful": 5299,
      "failed": 121,
      "rps": 9.03
    },
    "responseTime": {
      "p95": 1850,
      "mean": 445
    },
    "errors": {
      "TIMEOUT_ERROR": 89,
      "DATABASE_ERROR": 32
    }
  },
  "assertions": [
    {
      "name": "response_time_p95 lt 2000",
      "passed": true,
      "actual": 1850,
      "expected": 2000
    }
  ]
}
```

### cleanup_metrics

Clean up old performance metrics data.

**Parameters:**
- `olderThanDays` (number): Delete metrics older than this many days

## Performance Configuration

### Default Configuration

```typescript
{
  enabled: true,
  collectRequestMetrics: true,
  collectResourceMetrics: true,
  collectCacheMetrics: true,
  enableProfiling: false,
  enableAlerts: true,
  metricsRetentionDays: 7,
  reportInterval: 300, // 5 minutes
  sampleRate: 100, // 100% sampling
  thresholds: {
    responseTime: {
      warning: 1000, // 1 second
      error: 5000 // 5 seconds
    },
    errorRate: {
      warning: 5, // 5%
      error: 10 // 10%
    },
    memoryUsage: {
      warning: 80, // 80%
      error: 95 // 95%
    },
    cacheHitRate: {
      warning: 70, // 70% minimum
      error: 50 // 50% minimum
    },
    queueSize: {
      warning: 50,
      error: 100
    }
  }
}
```

### Alert Configuration

```typescript
{
  id: "high_response_time",
  name: "High Response Time Alert",
  description: "Average response time exceeds threshold",
  level: "warning", // info, warning, error, critical
  metric: "response_time",
  threshold: 2000, // 2 seconds
  operator: "gt", // gt, lt, eq, gte, lte
  duration: 300000, // 5 minutes
  enabled: true,
  triggers: [
    { type: "console", config: {} },
    { type: "webhook", config: { url: "https://alerts.company.com" } }
  ]
}
```

## Metrics and Measurements

### Request Metrics

- **Duration** - Total request processing time
- **Success Rate** - Percentage of successful requests
- **Error Rate** - Percentage of failed requests
- **Throughput** - Requests per second
- **Queue Time** - Time spent in rate limiting queue
- **Cache Hit Rate** - Percentage of cache hits

### Resource Metrics

- **Memory Usage** - Heap and total memory utilization
- **CPU Usage** - Processor utilization percentage
- **Connection Pool** - Active, idle, and total connections
- **Load Average** - System load (Unix-like systems)

### Response Time Percentiles

- **P50 (Median)** - 50% of requests complete faster
- **P75** - 75% of requests complete faster
- **P90** - 90% of requests complete faster
- **P95** - 95% of requests complete faster
- **P99** - 99% of requests complete faster
- **P99.9** - 99.9% of requests complete faster

## Performance Analysis

### Automated Recommendations

The system automatically analyzes performance data and provides recommendations:

**Response Time Analysis:**
- Identifies slow endpoints and operations
- Suggests query optimization strategies
- Recommends caching improvements
- Proposes infrastructure scaling

**Error Rate Analysis:**
- Categorizes error types and frequencies
- Identifies problematic endpoints
- Suggests error handling improvements
- Recommends validation enhancements

**Resource Usage Analysis:**
- Monitors memory and CPU utilization
- Identifies memory leaks and inefficiencies
- Suggests resource optimization strategies
- Recommends capacity planning

**Cache Performance Analysis:**
- Evaluates cache hit rates
- Identifies cache misses patterns
- Suggests cache strategy improvements
- Recommends TTL optimization

### Recommendation Priorities

- **Critical** - Immediate action required (system at risk)
- **High** - Significant performance impact
- **Medium** - Noticeable performance issues
- **Low** - Minor optimizations

## Load Testing

### Test Configuration

**Load Patterns:**
- **Constant Load** - Fixed number of users
- **Ramp-Up** - Gradual increase in users
- **Spike Testing** - Sudden load increases
- **Stress Testing** - Beyond normal capacity

**Endpoint Configuration:**
- **Weight Distribution** - Percentage of requests per endpoint
- **Custom Headers** - Authentication, content-type, etc.
- **Request Bodies** - For POST/PUT requests
- **Think Time** - Delay between user requests

### Performance Assertions

```typescript
{
  metric: "response_time_p95",
  operator: "lt",
  value: 2000 // Must be less than 2 seconds
}

{
  metric: "error_rate",
  operator: "lt", 
  value: 5 // Must be less than 5%
}

{
  metric: "rps",
  operator: "gt",
  value: 10 // Must achieve more than 10 RPS
}
```

### Load Test Results

Results include:
- **Request Statistics** - Total, successful, failed, RPS
- **Response Time Analysis** - Percentiles and distribution
- **Error Analysis** - Error types and frequencies
- **Timeline Data** - Performance over time
- **Assertion Results** - Pass/fail status

## Profiling

### Profiling Sessions

Start profiling to analyze specific operations:

```typescript
// Start profiling
const profilerId = startProfiling("database_operations");

// Your code here
await performDatabaseOperations();

// Stop profiling
const results = stopProfiling(profilerId);
```

### Profiling Data

```typescript
{
  id: "db_ops_123",
  name: "database_operations",
  startTime: 1704067200000,
  endTime: 1704067201500,
  duration: 1500,
  children: ["query_1", "query_2"],
  metadata: {
    queryCount: 5,
    recordsProcessed: 1250
  }
}
```

## Real-time Monitoring

### Event-Driven Architecture

The performance monitor emits events for real-time monitoring:

```typescript
monitor.on('requestRecorded', (metrics) => {
  console.log(`Request ${metrics.endpoint}: ${metrics.duration}ms`);
});

monitor.on('alertTriggered', (alert) => {
  console.log(`ALERT: ${alert.name} - ${alert.description}`);
});

monitor.on('thresholdExceeded', (event) => {
  console.log(`Threshold exceeded: ${event.type} = ${event.value}`);
});
```

## Best Practices

### Performance Monitoring

1. **Enable Comprehensive Monitoring**
   - Collect request, resource, and cache metrics
   - Set appropriate sampling rates for high-traffic systems
   - Configure meaningful alert thresholds

2. **Regular Analysis**
   - Generate daily/weekly performance reports
   - Review trending data and patterns
   - Act on optimization recommendations

3. **Proactive Alerting**
   - Set up alerts for critical metrics
   - Use escalating alert levels
   - Include context in alert notifications

### Load Testing

1. **Test Planning**
   - Define realistic load scenarios
   - Test individual endpoints and full workflows
   - Include ramp-up periods for realistic conditions

2. **Environment Consistency**
   - Test in production-like environments
   - Use realistic data volumes
   - Account for network latency

3. **Continuous Testing**
   - Integrate load tests into CI/CD pipelines
   - Run tests before major deployments
   - Establish performance baselines

### Optimization

1. **Data-Driven Decisions**
   - Base optimizations on actual performance data
   - Measure impact of changes
   - Prioritize high-impact optimizations

2. **Gradual Implementation**
   - Make incremental improvements
   - Test changes in staging environments
   - Monitor impact after deployment

3. **Comprehensive Testing**
   - Validate optimizations with load tests
   - Ensure no regression in functionality
   - Document optimization strategies

## Integration Examples

### Basic Monitoring Setup

```typescript
// Start monitoring
const monitor = PerformanceMonitor.getInstance({
  enabled: true,
  collectRequestMetrics: true,
  enableAlerts: true,
  thresholds: {
    responseTime: { warning: 1000, error: 3000 },
    errorRate: { warning: 2, error: 5 }
  }
});

// Record requests automatically in middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    monitor.recordRequest({
      id: req.id,
      method: req.method,
      endpoint: req.path,
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      success: res.statusCode < 400,
      statusCode: res.statusCode
    });
  });
  
  next();
});
```

### Performance Analysis Workflow

```typescript
// 1. Generate comprehensive report
const report = await generatePerformanceReport({
  timeRange: { start: Date.now() - 24*60*60*1000, end: Date.now() },
  includeRecommendations: true
});

// 2. Analyze specific issues
const recommendations = await analyzePerformance({
  start: Date.now() - 60*60*1000,
  end: Date.now()
});

// 3. Implement optimizations
if (recommendations.some(r => r.type === 'cache')) {
  await optimizeCache('hitRate');
}

// 4. Validate with load testing
const loadTestResult = await runLoadTest({
  name: "Post-Optimization Test",
  target: { baseUrl: "https://api.example.com", endpoints: [...] },
  load: { users: 50, duration: 300, rampUpTime: 60, thinkTime: 2 },
  assertions: [
    { metric: "response_time_p95", operator: "lt", value: 1500 },
    { metric: "error_rate", operator: "lt", value: 3 }
  ]
});
```

### Custom Profiling

```typescript
async function analyzeSlowOperation() {
  const profilerId = monitor.startProfiling("slow_operation_analysis");
  
  try {
    // Your slow operation here
    await performComplexQuery();
    await processLargeDataset();
    
  } finally {
    const profile = monitor.stopProfiling(profilerId);
    console.log(`Operation took ${profile.duration}ms`);
    
    if (profile.duration > 5000) {
      console.warn("Operation is slower than expected");
    }
  }
}
```

## Troubleshooting

### Common Issues

1. **High Response Times**
   - Check database query performance
   - Review cache hit rates
   - Analyze resource utilization
   - Consider connection pool sizing

2. **High Error Rates**
   - Review error logs and types
   - Check input validation
   - Verify external service dependencies
   - Monitor rate limiting impacts

3. **Memory Issues**
   - Look for memory leaks
   - Review object lifecycle management
   - Optimize data structures
   - Consider garbage collection tuning

4. **Cache Performance**
   - Analyze cache hit/miss patterns
   - Review TTL settings
   - Check cache size limits
   - Optimize cache key strategies

### Debugging Performance

1. **Use Profiling**
   - Profile slow operations
   - Identify bottlenecks
   - Measure optimization impact

2. **Analyze Metrics**
   - Review response time percentiles
   - Check error distributions
   - Monitor resource trends

3. **Load Testing**
   - Reproduce issues under load
   - Test optimization effectiveness
   - Validate system limits

This comprehensive performance monitoring and optimization system provides everything needed to maintain optimal system performance, from real-time monitoring to detailed analysis and automated optimization recommendations.