# Error Recovery and Resilience System

The PerfexCRM MCP Server includes a comprehensive error recovery and resilience system designed to handle failures gracefully and maintain service availability.

## Overview

The error recovery system consists of several components that work together to provide fault tolerance:

- **Circuit Breaker Pattern**: Prevents cascading failures by failing fast when services are unavailable
- **Retry Mechanisms**: Intelligent retry with exponential backoff and jitter
- **Health Monitoring**: Continuous monitoring of system dependencies
- **Fallback Strategies**: Alternative responses when primary operations fail
- **Graceful Degradation**: Reduced functionality during system stress
- **Error Correlation**: Root cause analysis for cascading failures

## Components

### 1. Error Recovery Manager

The `ErrorRecoveryManager` is the central orchestrator for all error recovery mechanisms.

```typescript
import { ErrorRecoveryManager } from './utils/errorRecovery/ErrorRecoveryManager.js';

// Get singleton instance
const recoveryManager = ErrorRecoveryManager.getInstance();

// Handle an error with automatic recovery
try {
  await someOperation();
} catch (error) {
  const result = await recoveryManager.handleError(error, {
    operation: 'api_call',
    timestamp: Date.now(),
    errorType: error.name,
    errorMessage: error.message,
    severity: ErrorSeverity.HIGH,
    category: ErrorCategory.NETWORK
  });
  
  if (result.success) {
    console.log('Error recovered successfully');
  }
}
```

### 2. Circuit Breaker

Circuit breakers prevent cascading failures by "opening" when failure rates exceed thresholds.

```typescript
import { CircuitBreakerFactory } from './utils/errorRecovery/CircuitBreaker.js';

// Create circuit breaker
const factory = CircuitBreakerFactory.getInstance();
const circuitBreaker = factory.createCircuitBreaker('api-service', {
  failureThreshold: 5,      // Open after 5 failures
  recoveryTimeout: 60000,   // Try recovery after 60 seconds
  successThreshold: 3,      // Close after 3 successes
  monitoringWindow: 300000  // 5-minute monitoring window
});

// Execute operation with circuit breaker protection
try {
  const result = await circuitBreaker.execute(
    () => apiCall(),
    () => fallbackResponse() // Optional fallback
  );
} catch (error) {
  console.log('Circuit breaker is open, using fallback');
}
```

### 3. Retry Manager

The retry manager provides intelligent retry mechanisms with exponential backoff.

```typescript
import { RetryManager, RetryUtils } from './utils/errorRecovery/RetryManager.js';

const retryManager = RetryManager.getInstance();

// Use preset configuration
const config = RetryUtils.createRobustRetry();

// Or create custom configuration
const customConfig = RetryUtils.createCustomRetry({
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
  jitter: true,
  retryableErrors: [ErrorCategory.NETWORK, ErrorCategory.TIMEOUT],
  nonRetryableErrors: [ErrorCategory.AUTHENTICATION]
});

// Execute with retry
const result = await retryManager.executeWithRetry(
  () => unreliableOperation(),
  config,
  context
);
```

### 4. Health Monitor

Continuous monitoring of system dependencies and health status.

```typescript
import { HealthMonitor, HealthCheckUtils } from './utils/errorRecovery/HealthMonitor.js';

const healthMonitor = HealthMonitor.getInstance();

// Add database dependency check
const dbCheck = HealthCheckUtils.createDatabaseCheck({
  name: 'postgres',
  connectionTest: async () => {
    // Test database connection
    return await db.ping();
  },
  timeout: 5000,
  critical: true
});

healthMonitor.addDependency(dbCheck);

// Start monitoring
healthMonitor.startMonitoring();

// Get health status
const health = await healthMonitor.checkHealth();
console.log('System status:', health.status);
console.log('Recommendations:', health.recommendations);
```

## Error Categories

The system categorizes errors to determine appropriate recovery strategies:

| Category | Description | Default Strategy |
|----------|-------------|------------------|
| `NETWORK` | Network connectivity issues | Circuit Breaker |
| `TIMEOUT` | Operation timeouts | Circuit Breaker |
| `RATE_LIMIT` | API rate limiting | Retry with backoff |
| `AUTHENTICATION` | Auth failures | Fail fast |
| `AUTHORIZATION` | Permission errors | Fail fast |
| `VALIDATION` | Input validation errors | Fail fast |
| `SERVER_ERROR` | Internal server errors | Retry |
| `CLIENT_ERROR` | Client-side errors | Fail fast |
| `DEPENDENCY_FAILURE` | External service failures | Fallback |
| `RESOURCE_EXHAUSTION` | Resource limits exceeded | Graceful degradation |

## Recovery Strategies

### Retry Strategy

Best for transient failures like network timeouts or temporary service unavailability.

```typescript
// Automatic retry based on error category
const pattern = {
  id: 'api_timeout_retry',
  name: 'API Timeout Retry',
  pattern: {
    category: ErrorCategory.TIMEOUT,
    errorCode: 'TIMEOUT'
  },
  recoveryStrategy: RecoveryStrategy.RETRY,
  config: {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
    jitter: true
  }
};

recoveryManager.addErrorPattern(pattern);
```

### Circuit Breaker Strategy

Prevents cascading failures by failing fast when services are degraded.

```typescript
// Add circuit breaker for external API
recoveryManager.addCircuitBreaker('external-api', {
  failureThreshold: 10,
  recoveryTimeout: 120000,
  successThreshold: 5,
  monitoringWindow: 600000
});
```

### Fallback Strategy

Provides alternative responses when primary operations fail.

```typescript
// Configure fallback for user profile service
const fallbackConfig = {
  strategy: 'cache',
  cacheKey: 'user_profile_{userId}',
  timeout: 2000
};

// Or use custom fallback
const customFallback = {
  strategy: 'custom',
  customHandler: async (context) => {
    return {
      id: context.userId,
      name: 'Anonymous User',
      email: 'unknown@example.com',
      status: 'degraded'
    };
  },
  timeout: 1000
};
```

### Graceful Degradation

Reduces functionality during system stress or failures.

```typescript
// Automatic graceful degradation for resource exhaustion
// Returns simplified response with essential data only
const degradedResponse = {
  status: 'degraded',
  message: 'Service temporarily degraded',
  essentialData: basicUserInfo,
  timestamp: Date.now()
};
```

## Configuration

### Default Configuration

```typescript
const DEFAULT_RECOVERY_CONFIG = {
  enabled: true,
  globalTimeout: 30000,
  
  // Default retry configuration
  defaultRetry: {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 30000,
    backoffMultiplier: 2,
    jitter: true,
    retryableErrors: [
      ErrorCategory.NETWORK,
      ErrorCategory.TIMEOUT,
      ErrorCategory.SERVER_ERROR
    ],
    nonRetryableErrors: [
      ErrorCategory.AUTHENTICATION,
      ErrorCategory.AUTHORIZATION,
      ErrorCategory.VALIDATION
    ]
  },
  
  // Circuit breaker configurations
  circuitBreakers: {},
  
  // Fallback configurations
  fallbacks: {},
  
  // Error correlation settings
  correlation: {
    enabled: true,
    timeWindow: 300000,
    confidenceThreshold: 0.7
  },
  
  // Adaptive recovery settings
  adaptiveRecovery: {
    enabled: true,
    learningWindow: 3600000,
    adjustmentInterval: 300000
  }
};
```

### Custom Configuration

```typescript
const customConfig = {
  ...DEFAULT_RECOVERY_CONFIG,
  globalTimeout: 60000,
  defaultRetry: {
    maxAttempts: 5,
    baseDelay: 500,
    maxDelay: 60000,
    backoffMultiplier: 1.5,
    jitter: true
  }
};

const recoveryManager = ErrorRecoveryManager.getInstance(customConfig);
```

## Monitoring and Metrics

### Recovery Metrics

```typescript
const metrics = await recoveryManager.getRecoveryMetrics();

console.log('Recovery Statistics:');
console.log('- Total attempts:', metrics.totalRecoveryAttempts);
console.log('- Success rate:', metrics.successfulRecoveries / metrics.totalRecoveryAttempts);
console.log('- Average recovery time:', metrics.averageRecoveryTime, 'ms');
console.log('- Circuit breaker trips:', metrics.circuitBreakerTrips);
console.log('- Fallbacks used:', metrics.fallbacksUsed);
```

### Health Status

```typescript
const health = await recoveryManager.getHealthStatus();

console.log('System Health:');
console.log('- Overall status:', health.status);
console.log('- Uptime:', health.overall.uptime, 'ms');
console.log('- Error rate:', health.overall.errorRate);
console.log('- Dependencies:', Object.keys(health.dependencies).length);

// Act on recommendations
health.recommendations.forEach(recommendation => {
  console.log('Recommendation:', recommendation);
});
```

### Error Correlation

```typescript
// Analyze error patterns and correlations
const correlations = await recoveryManager.correlateErrors(300000); // 5 minutes

correlations.forEach(correlation => {
  console.log('Error Correlation:', correlation.correlationId);
  console.log('Root Cause:', correlation.rootCause?.reasoning);
  console.log('Impact:', correlation.impact.businessImpact);
  console.log('Affected Operations:', correlation.impact.affectedOperations);
  
  correlation.recommendations.forEach(rec => {
    console.log('- Recommendation:', rec);
  });
});
```

## Events and Notifications

The error recovery system emits events for monitoring and alerting:

```typescript
// Listen for recovery events
recoveryManager.on('recoverySuccess', (data) => {
  console.log('Recovery successful:', data.context.operation);
});

recoveryManager.on('recoveryFailure', (data) => {
  console.log('Recovery failed:', data.context.operation);
  // Trigger alert
});

recoveryManager.on('adaptiveAdjustment', (data) => {
  console.log('Recovery strategies adapted:', data.timestamp);
});

// Circuit breaker events
circuitBreaker.on('circuitOpened', (data) => {
  console.log('Circuit breaker opened:', data.circuitBreaker);
  // Trigger alert for degraded service
});

circuitBreaker.on('circuitClosed', (data) => {
  console.log('Circuit breaker closed:', data.circuitBreaker);
  // Service recovered
});

// Health monitoring events
healthMonitor.on('serviceUnhealthy', (data) => {
  console.log('Service unhealthy:', data.result.status);
  // Trigger incident response
});

healthMonitor.on('serviceHealthy', (data) => {
  console.log('Service recovered:', data.result.status);
  // Clear alerts
});
```

## Best Practices

### 1. Circuit Breaker Configuration

- Set appropriate failure thresholds based on service SLA
- Use longer recovery timeouts for external services
- Configure health checks for proactive monitoring
- Implement meaningful fallbacks

### 2. Retry Strategy

- Use exponential backoff with jitter to avoid thundering herd
- Set maximum retry limits to prevent infinite loops
- Consider retry budgets for rate-limited APIs
- Don't retry on authentication or validation errors

### 3. Health Monitoring

- Monitor critical dependencies continuously
- Set appropriate timeouts for health checks
- Implement recovery actions for known failure modes
- Use health status in load balancing decisions

### 4. Error Handling

- Categorize errors correctly for appropriate recovery strategies
- Log error context for debugging and analysis
- Implement graceful degradation for non-critical features
- Monitor error rates and patterns

### 5. Testing

- Test circuit breaker behavior under load
- Verify retry mechanisms with controlled failures
- Test fallback responses for correctness
- Validate health check accuracy

## Troubleshooting

### Common Issues

#### High Error Rates

1. Check system health status
2. Review error correlations for patterns
3. Verify circuit breaker configurations
4. Analyze retry success rates

```typescript
const health = await recoveryManager.getHealthStatus();
const metrics = await recoveryManager.getRecoveryMetrics();

// Check for unhealthy dependencies
Object.entries(health.dependencies).forEach(([name, dep]) => {
  if (dep.status !== HealthStatus.HEALTHY) {
    console.log(`Unhealthy dependency: ${name} - ${dep.error}`);
  }
});

// Review error categories
Object.entries(metrics.errorsByCategory).forEach(([category, count]) => {
  console.log(`${category}: ${count} errors`);
});
```

#### Circuit Breakers Not Working

1. Verify failure thresholds are appropriate
2. Check monitoring window configuration
3. Ensure proper error categorization
4. Review circuit breaker state

```typescript
const state = recoveryManager.getCircuitBreakerState('service-name');
console.log('Circuit breaker state:', state);

if (state?.state === CircuitBreakerState.OPEN) {
  console.log('Next attempt time:', new Date(state.nextAttemptTime || 0));
  console.log('Failure count:', state.failureCount);
}
```

#### Ineffective Retries

1. Check retry configuration appropriateness
2. Verify error categorization
3. Review retry statistics
4. Optimize retry parameters

```typescript
const retryStats = retryManager.getRetryStatistics();
console.log('Retry success rate:', retryStats.successRate);

// Get optimized configuration
const optimizedConfig = retryManager.optimizeRetryConfig('operation-name');
if (optimizedConfig) {
  console.log('Recommended max attempts:', optimizedConfig.maxAttempts);
  console.log('Recommended base delay:', optimizedConfig.baseDelay);
}
```

### Debugging Tools

#### Enable Debug Logging

```typescript
// Enable detailed logging for error recovery
process.env.ERROR_RECOVERY_DEBUG = 'true';
```

#### Manual Circuit Breaker Control

```typescript
// Force circuit breaker state for testing
circuitBreaker.forceOpen();  // Force open state
circuitBreaker.forceClose(); // Force closed state
circuitBreaker.reset();      // Reset to initial state
```

#### Health Check Testing

```typescript
// Test individual dependencies
const dependency = healthMonitor.getDependency('service-name');
if (dependency) {
  const result = await dependency.checkFunction();
  console.log('Dependency health:', result);
}
```

## Performance Considerations

- Circuit breakers add minimal overhead (~1-2ms per operation)
- Retry mechanisms can increase operation latency significantly
- Health monitoring has periodic CPU impact
- Error correlation requires memory for recent error storage
- Adaptive learning improves over time but requires computational resources

## Security Considerations

- Don't log sensitive data in error contexts
- Ensure fallback responses don't expose internal information
- Rate limit retry attempts to prevent abuse
- Secure health check endpoints appropriately
- Monitor for patterns that might indicate attacks

## Integration Examples

### Express.js Middleware

```typescript
import express from 'express';
import { ErrorRecoveryManager } from './utils/errorRecovery/ErrorRecoveryManager.js';

const app = express();
const recoveryManager = ErrorRecoveryManager.getInstance();

app.use(async (req, res, next) => {
  try {
    await next();
  } catch (error) {
    try {
      const result = await recoveryManager.handleError(error, {
        operation: `${req.method} ${req.path}`,
        timestamp: Date.now(),
        errorType: error.name,
        errorMessage: error.message,
        requestId: req.headers['x-request-id'],
        userId: req.user?.id,
        endpoint: req.path,
        method: req.method
      });
      
      if (result.success) {
        res.json(result.recoveryData);
      } else {
        throw result.finalError;
      }
    } catch (recoveryError) {
      res.status(500).json({ error: 'Service temporarily unavailable' });
    }
  }
});
```

### Database Connection Pool

```typescript
import { Pool } from 'pg';
import { CircuitBreakerFactory } from './utils/errorRecovery/CircuitBreaker.js';

const pool = new Pool(/* config */);
const factory = CircuitBreakerFactory.getInstance();

const dbCircuitBreaker = factory.createCircuitBreaker('database', {
  failureThreshold: 3,
  recoveryTimeout: 30000,
  successThreshold: 2
});

export async function query(text: string, params?: any[]) {
  return await dbCircuitBreaker.execute(
    () => pool.query(text, params),
    () => ({ rows: [], error: 'Database temporarily unavailable' })
  );
}
```

This comprehensive error recovery system ensures high availability and resilience for the PerfexCRM MCP Server while providing detailed monitoring and adaptive capabilities.