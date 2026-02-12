// @ts-nocheck
/**
 * Advanced error recovery type definitions for PerfexCRM MCP Server
 * Provides comprehensive error recovery, circuit breaker, and resilience patterns
 */

/**
 * Error recovery strategy types
 */
export enum RecoveryStrategy {
  RETRY = 'retry',
  FALLBACK = 'fallback',
  CIRCUIT_BREAKER = 'circuit_breaker',
  GRACEFUL_DEGRADATION = 'graceful_degradation',
  FAIL_FAST = 'fail_fast',
  COMPENSATING_ACTION = 'compensating_action'
}

/**
 * Error severity levels for recovery decisions
 */
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

/**
 * Error categories for pattern matching
 */
export enum ErrorCategory {
  NETWORK = 'network',
  TIMEOUT = 'timeout',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  VALIDATION = 'validation',
  RATE_LIMIT = 'rate_limit',
  SERVER_ERROR = 'server_error',
  CLIENT_ERROR = 'client_error',
  RESOURCE_EXHAUSTION = 'resource_exhaustion',
  DEPENDENCY_FAILURE = 'dependency_failure',
  DATA_CORRUPTION = 'data_corruption',
  CONFIGURATION_ERROR = 'configuration_error'
}

/**
 * Circuit breaker states
 */
export enum CircuitBreakerState {
  CLOSED = 'closed',
  OPEN = 'open',
  HALF_OPEN = 'half_open'
}

/**
 * Health check status
 */
export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
  UNKNOWN = 'unknown'
}

/**
 * Recovery action result
 */
export interface RecoveryActionResult {
  success: boolean;
  strategy: RecoveryStrategy;
  attemptCount: number;
  totalDuration: number;
  finalError?: Error;
  recoveryData?: any;
  fallbackUsed: boolean;
}

/**
 * Error context for recovery decisions
 */
export interface ErrorContext {
  operation: string;
  timestamp: number;
  errorType: string;
  errorMessage: string;
  errorCode?: string;
  severity: ErrorSeverity;
  category: ErrorCategory;
  metadata?: Record<string, any>;
  stackTrace?: string;
  requestId?: string;
  userId?: string;
  endpoint?: string;
  method?: string;
  retryAttempt?: number;
  correlationId?: string;
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number; // milliseconds
  maxDelay: number; // milliseconds
  backoffMultiplier: number;
  jitter: boolean;
  retryableErrors: ErrorCategory[];
  nonRetryableErrors: ErrorCategory[];
  retryCondition?: (error: ErrorContext) => boolean;
}

/**
 * Circuit breaker configuration
 */
export interface CircuitBreakerConfig {
  failureThreshold: number; // Number of failures to open circuit
  recoveryTimeout: number; // Time to wait before trying half-open
  successThreshold: number; // Successes needed to close from half-open
  monitoringWindow: number; // Time window for failure counting
  fallbackFunction?: (error: ErrorContext) => Promise<any>;
  healthCheckFunction?: () => Promise<boolean>;
}

/**
 * Circuit breaker state information
 */
export interface CircuitBreakerStateInfo {
  state: CircuitBreakerState;
  failureCount: number;
  successCount: number;
  lastFailureTime?: number;
  lastSuccessTime?: number;
  nextAttemptTime?: number;
  isHealthy: boolean;
}

/**
 * Fallback strategy configuration
 */
export interface FallbackConfig {
  strategy: 'cache' | 'default_value' | 'alternative_service' | 'degraded_response' | 'custom';
  cacheKey?: string;
  defaultValue?: any;
  alternativeEndpoint?: string;
  degradedFields?: string[];
  customHandler?: (error: ErrorContext) => Promise<any>;
  timeout: number;
}

/**
 * Health check configuration
 */
export interface HealthCheckConfig {
  endpoint: string;
  interval: number; // milliseconds
  timeout: number; // milliseconds
  healthyThreshold: number; // consecutive successes
  unhealthyThreshold: number; // consecutive failures
  criticalServices: string[];
  dependencyChecks: DependencyCheck[];
}

/**
 * Dependency health check
 */
export interface DependencyCheck {
  name: string;
  type: 'http' | 'database' | 'cache' | 'external_api' | 'file_system';
  checkFunction: () => Promise<boolean>;
  timeout: number;
  critical: boolean;
  recoveryAction?: () => Promise<void>;
}

/**
 * Health check result
 */
export interface HealthCheckResult {
  status: HealthStatus;
  timestamp: number;
  dependencies: {
    [name: string]: {
      status: HealthStatus;
      responseTime: number;
      error?: string;
      lastChecked: number;
    };
  };
  overall: {
    uptime: number;
    responseTime: number;
    errorRate: number;
    throughput: number;
  };
  recommendations: string[];
}

/**
 * Error pattern for adaptive recovery
 */
export interface ErrorPattern {
  id: string;
  name: string;
  pattern: {
    category?: ErrorCategory;
    errorCode?: string;
    errorMessageRegex?: string;
    frequency?: number;
    timeWindow?: number;
  };
  recoveryStrategy: RecoveryStrategy;
  config: RetryConfig | CircuitBreakerConfig | FallbackConfig;
  priority: number;
  enabled: boolean;
  successRate: number;
  lastUsed?: number;
  adaptiveThresholds?: {
    successRateThreshold: number;
    usageCountThreshold: number;
    adaptationAction: 'disable' | 'modify_config' | 'change_strategy';
  };
}

/**
 * Error correlation data
 */
export interface ErrorCorrelation {
  correlationId: string;
  relatedErrors: ErrorContext[];
  rootCause?: {
    error: ErrorContext;
    confidence: number;
    reasoning: string;
  };
  patterns: {
    temporal: boolean; // Errors happening at similar times
    spatial: boolean; // Errors in related components
    causal: boolean; // Errors causing other errors
  };
  impact: {
    affectedOperations: string[];
    affectedUsers: number;
    businessImpact: 'low' | 'medium' | 'high' | 'critical';
  };
  recommendations: string[];
}

/**
 * Recovery metrics
 */
export interface RecoveryMetrics {
  totalRecoveryAttempts: number;
  successfulRecoveries: number;
  failedRecoveries: number;
  averageRecoveryTime: number;
  strategiesUsed: {
    [strategy: string]: {
      attempts: number;
      successes: number;
      averageTime: number;
    };
  };
  errorsByCategory: {
    [category: string]: number;
  };
  circuitBreakerTrips: number;
  fallbacksUsed: number;
  adaptiveAdjustments: number;
}

/**
 * Recovery configuration
 */
export interface RecoveryConfig {
  enabled: boolean;
  globalTimeout: number;
  defaultRetry: RetryConfig;
  circuitBreakers: {
    [service: string]: CircuitBreakerConfig;
  };
  fallbacks: {
    [operation: string]: FallbackConfig;
  };
  healthChecks: HealthCheckConfig;
  errorPatterns: ErrorPattern[];
  adaptiveRecovery: {
    enabled: boolean;
    learningWindow: number; // Time window for learning
    adaptationThreshold: number; // Success rate threshold for adaptation
    maxPatterns: number;
  };
  correlation: {
    enabled: boolean;
    timeWindow: number; // Time window for correlating errors
    maxCorrelationDepth: number;
    confidenceThreshold: number;
  };
  monitoring: {
    metricsRetention: number; // Days
    alertThresholds: {
      errorRate: number;
      recoveryFailureRate: number;
      circuitBreakerTrips: number;
    };
  };
}

/**
 * Error recovery manager interface
 */
export interface IErrorRecoveryManager {
  handleError(error: Error, context: ErrorContext): Promise<RecoveryActionResult>;
  addCircuitBreaker(name: string, config: CircuitBreakerConfig): void;
  getCircuitBreakerState(name: string): CircuitBreakerState | undefined;
  addErrorPattern(pattern: ErrorPattern): void;
  removeErrorPattern(id: string): void;
  getHealthStatus(): Promise<HealthCheckResult>;
  correlateErrors(timeWindow?: number): Promise<ErrorCorrelation[]>;
  getRecoveryMetrics(): Promise<RecoveryMetrics>;
  adaptRecoveryStrategies(): Promise<void>;
  reset(): void;
}

/**
 * Circuit breaker interface
 */
export interface ICircuitBreaker {
  execute<T>(operation: () => Promise<T>, fallback?: () => Promise<T>): Promise<T>;
  getState(): CircuitBreakerStateInfo;
  reset(): void;
  forceOpen(): void;
  forceClose(): void;
}

/**
 * Health monitor interface
 */
export interface IHealthMonitor {
  startMonitoring(): void;
  stopMonitoring(): void;
  checkHealth(): Promise<HealthCheckResult>;
  addDependency(dependency: DependencyCheck): void;
  removeDependency(name: string): void;
  getHealthHistory(timeRange: { start: number; end: number }): Promise<HealthCheckResult[]>;
}

/**
 * Default recovery configuration
 */
export const DEFAULT_RECOVERY_CONFIG: RecoveryConfig = {
  enabled: true,
  globalTimeout: 30000, // 30 seconds
  defaultRetry: {
    maxAttempts: 3,
    baseDelay: 1000, // 1 second
    maxDelay: 10000, // 10 seconds
    backoffMultiplier: 2,
    jitter: true,
    retryableErrors: [
      ErrorCategory.NETWORK,
      ErrorCategory.TIMEOUT,
      ErrorCategory.RATE_LIMIT,
      ErrorCategory.SERVER_ERROR
    ],
    nonRetryableErrors: [
      ErrorCategory.AUTHENTICATION,
      ErrorCategory.AUTHORIZATION,
      ErrorCategory.VALIDATION,
      ErrorCategory.CLIENT_ERROR
    ]
  },
  circuitBreakers: {},
  fallbacks: {},
  healthChecks: {
    endpoint: '/health',
    interval: 30000, // 30 seconds
    timeout: 5000, // 5 seconds
    healthyThreshold: 3,
    unhealthyThreshold: 3,
    criticalServices: ['database', 'cache', 'perfex_api'],
    dependencyChecks: []
  },
  errorPatterns: [],
  adaptiveRecovery: {
    enabled: true,
    learningWindow: 3600000, // 1 hour
    adaptationThreshold: 0.8, // 80% success rate
    maxPatterns: 100
  },
  correlation: {
    enabled: true,
    timeWindow: 300000, // 5 minutes
    maxCorrelationDepth: 5,
    confidenceThreshold: 0.7
  },
  monitoring: {
    metricsRetention: 7, // 7 days
    alertThresholds: {
      errorRate: 0.05, // 5%
      recoveryFailureRate: 0.1, // 10%
      circuitBreakerTrips: 5
    }
  }
};

/**
 * Common error patterns
 */
export const COMMON_ERROR_PATTERNS: ErrorPattern[] = [
  {
    id: 'network_timeout',
    name: 'Network Timeout Recovery',
    pattern: {
      category: ErrorCategory.TIMEOUT,
      frequency: 3,
      timeWindow: 60000
    },
    recoveryStrategy: RecoveryStrategy.RETRY,
    config: {
      maxAttempts: 3,
      baseDelay: 2000,
      maxDelay: 8000,
      backoffMultiplier: 2,
      jitter: true,
      retryableErrors: [ErrorCategory.TIMEOUT],
      nonRetryableErrors: []
    } as RetryConfig,
    priority: 1,
    enabled: true,
    successRate: 0.85
  },
  {
    id: 'rate_limit_backoff',
    name: 'Rate Limit Exponential Backoff',
    pattern: {
      category: ErrorCategory.RATE_LIMIT,
      errorCode: '429'
    },
    recoveryStrategy: RecoveryStrategy.RETRY,
    config: {
      maxAttempts: 5,
      baseDelay: 5000,
      maxDelay: 60000,
      backoffMultiplier: 2.5,
      jitter: true,
      retryableErrors: [ErrorCategory.RATE_LIMIT],
      nonRetryableErrors: []
    } as RetryConfig,
    priority: 1,
    enabled: true,
    successRate: 0.92
  },
  {
    id: 'server_error_circuit_breaker',
    name: 'Server Error Circuit Breaker',
    pattern: {
      category: ErrorCategory.SERVER_ERROR,
      frequency: 5,
      timeWindow: 120000
    },
    recoveryStrategy: RecoveryStrategy.CIRCUIT_BREAKER,
    config: {
      failureThreshold: 5,
      recoveryTimeout: 60000,
      successThreshold: 3,
      monitoringWindow: 300000
    } as CircuitBreakerConfig,
    priority: 2,
    enabled: true,
    successRate: 0.78
  },
  {
    id: 'cache_fallback',
    name: 'Cache Fallback Strategy',
    pattern: {
      category: ErrorCategory.DEPENDENCY_FAILURE,
      errorMessageRegex: '.*cache.*'
    },
    recoveryStrategy: RecoveryStrategy.FALLBACK,
    config: {
      strategy: 'cache',
      timeout: 5000
    } as FallbackConfig,
    priority: 3,
    enabled: true,
    successRate: 0.95
  }
];