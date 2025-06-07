/**
 * Performance monitoring and optimization type definitions for PerfexCRM MCP Server
 * Provides comprehensive performance tracking, metrics collection, and optimization tools
 */

/**
 * Performance metric types
 */
export enum MetricType {
  COUNTER = 'counter',
  GAUGE = 'gauge',
  HISTOGRAM = 'histogram',
  TIMER = 'timer'
}

/**
 * Time units for metrics
 */
export enum TimeUnit {
  NANOSECONDS = 'ns',
  MICROSECONDS = 'us',
  MILLISECONDS = 'ms',
  SECONDS = 's',
  MINUTES = 'm',
  HOURS = 'h'
}

/**
 * Performance metric definition
 */
export interface PerformanceMetric {
  name: string;
  type: MetricType;
  description: string;
  unit: TimeUnit | string;
  value: number;
  timestamp: number;
  tags?: Record<string, string>;
  metadata?: Record<string, any>;
}

/**
 * Request performance metrics
 */
export interface RequestMetrics {
  id: string;
  method: string;
  endpoint: string;
  startTime: number;
  endTime: number;
  duration: number;
  statusCode?: number;
  success: boolean;
  errorType?: string;
  errorMessage?: string;
  requestSize?: number;
  responseSize?: number;
  cacheHit?: boolean;
  rateLimited?: boolean;
  queueTime?: number;
  processingTime?: number;
  tags?: Record<string, string>;
}

/**
 * Response time percentiles
 */
export interface ResponseTimePercentiles {
  p50: number;
  p75: number;
  p90: number;
  p95: number;
  p99: number;
  p999: number;
  min: number;
  max: number;
  mean: number;
  count: number;
}

/**
 * Resource usage metrics
 */
export interface ResourceMetrics {
  timestamp: number;
  memory: {
    used: number;
    free: number;
    total: number;
    heapUsed: number;
    heapTotal: number;
    external: number;
    arrayBuffers: number;
  };
  cpu: {
    usage: number;
    loadAverage: number[];
    uptime: number;
  };
  cache: {
    hits: number;
    misses: number;
    hitRate: number;
    totalSize: number;
    entryCount: number;
  };
  rateLimit: {
    totalRequests: number;
    rejectedRequests: number;
    queuedRequests: number;
    averageWaitTime: number;
  };
  connections: {
    active: number;
    idle: number;
    total: number;
  };
}

/**
 * Performance alert levels
 */
export enum AlertLevel {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

/**
 * Performance alert definition
 */
export interface PerformanceAlert {
  id: string;
  name: string;
  description: string;
  level: AlertLevel;
  metric: string;
  threshold: number;
  operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
  duration: number; // How long condition must persist
  enabled: boolean;
  triggers: AlertTrigger[];
  lastTriggered?: number;
  triggerCount: number;
}

/**
 * Alert trigger configuration
 */
export interface AlertTrigger {
  type: 'log' | 'webhook' | 'email' | 'console';
  config: Record<string, any>;
}

/**
 * Performance threshold configuration
 */
export interface PerformanceThresholds {
  responseTime: {
    warning: number; // ms
    error: number; // ms
  };
  errorRate: {
    warning: number; // percentage
    error: number; // percentage
  };
  memoryUsage: {
    warning: number; // percentage
    error: number; // percentage
  };
  cacheHitRate: {
    warning: number; // percentage (minimum)
    error: number; // percentage (minimum)
  };
  queueSize: {
    warning: number; // count
    error: number; // count
  };
}

/**
 * Performance report summary
 */
export interface PerformanceReport {
  period: {
    start: number;
    end: number;
    duration: number;
  };
  requests: {
    total: number;
    successful: number;
    failed: number;
    errorRate: number;
    throughput: number; // requests per second
  };
  responseTime: ResponseTimePercentiles;
  errors: {
    total: number;
    byType: Record<string, number>;
    byEndpoint: Record<string, number>;
  };
  cache: {
    hitRate: number;
    totalHits: number;
    totalMisses: number;
    avgSize: number;
  };
  rateLimit: {
    rejectedRequests: number;
    averageQueueTime: number;
    maxQueueSize: number;
  };
  resource: {
    avgMemoryUsage: number;
    maxMemoryUsage: number;
    avgCpuUsage: number;
    maxCpuUsage: number;
  };
  alerts: {
    triggered: PerformanceAlert[];
    count: number;
  };
  recommendations: PerformanceRecommendation[];
}

/**
 * Performance optimization recommendation
 */
export interface PerformanceRecommendation {
  type: 'cache' | 'rateLimit' | 'query' | 'memory' | 'connection';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  impact: string;
  implementation: string;
  estimatedImprovement: number; // percentage
  effort: 'low' | 'medium' | 'high';
}

/**
 * Performance profiler entry
 */
export interface ProfilerEntry {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  parent?: string;
  children: string[];
  metadata?: Record<string, any>;
  stackTrace?: string[];
}

/**
 * Performance monitoring configuration
 */
export interface PerformanceConfig {
  enabled: boolean;
  collectRequestMetrics: boolean;
  collectResourceMetrics: boolean;
  collectCacheMetrics: boolean;
  enableProfiling: boolean;
  enableAlerts: boolean;
  metricsRetentionDays: number;
  reportInterval: number; // seconds
  sampleRate: number; // percentage of requests to sample
  thresholds: PerformanceThresholds;
  alerts: PerformanceAlert[];
}

/**
 * Metric aggregation functions
 */
export type AggregationFunction = 'sum' | 'avg' | 'min' | 'max' | 'count' | 'percentile';

/**
 * Metric query for dashboard/reporting
 */
export interface MetricQuery {
  metric: string;
  aggregation: AggregationFunction;
  percentile?: number; // for percentile aggregation
  timeRange: {
    start: number;
    end: number;
  };
  groupBy?: string[];
  filters?: Record<string, string | string[]>;
  interval?: number; // seconds for time-series data
}

/**
 * Metric query result
 */
export interface MetricQueryResult {
  query: MetricQuery;
  data: Array<{
    timestamp: number;
    value: number;
    tags?: Record<string, string>;
  }>;
  summary: {
    min: number;
    max: number;
    avg: number;
    count: number;
  };
}

/**
 * Performance dashboard widget
 */
export interface DashboardWidget {
  id: string;
  type: 'line' | 'bar' | 'gauge' | 'counter' | 'table' | 'heatmap';
  title: string;
  description?: string;
  query: MetricQuery;
  config: {
    width?: number;
    height?: number;
    refreshInterval?: number; // seconds
    thresholds?: Array<{
      value: number;
      color: string;
      label?: string;
    }>;
  };
}

/**
 * Performance dashboard
 */
export interface PerformanceDashboard {
  id: string;
  name: string;
  description?: string;
  widgets: DashboardWidget[];
  layout: Array<{
    widgetId: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
  refreshInterval: number; // seconds
  isPublic: boolean;
  createdAt: number;
  updatedAt: number;
}

/**
 * Load test configuration
 */
export interface LoadTestConfig {
  name: string;
  description?: string;
  target: {
    baseUrl: string;
    endpoints: Array<{
      path: string;
      method: string;
      weight: number; // percentage of requests
      headers?: Record<string, string>;
      body?: any;
    }>;
  };
  load: {
    users: number;
    duration: number; // seconds
    rampUpTime: number; // seconds
    thinkTime: number; // seconds between requests
  };
  assertions: Array<{
    metric: string;
    operator: 'lt' | 'gt' | 'eq';
    value: number;
  }>;
}

/**
 * Load test result
 */
export interface LoadTestResult {
  config: LoadTestConfig;
  execution: {
    startTime: number;
    endTime: number;
    duration: number;
    status: 'running' | 'completed' | 'failed' | 'cancelled';
  };
  metrics: {
    requests: {
      total: number;
      successful: number;
      failed: number;
      rps: number; // requests per second
    };
    responseTime: ResponseTimePercentiles;
    errors: Record<string, number>;
    throughput: number; // bytes per second
  };
  assertions: Array<{
    name: string;
    passed: boolean;
    actual: number;
    expected: number;
    operator: string;
  }>;
  timeline: Array<{
    timestamp: number;
    activeUsers: number;
    rps: number;
    avgResponseTime: number;
    errorRate: number;
  }>;
}

/**
 * Performance monitor interface
 */
export interface IPerformanceMonitor {
  recordRequest(metrics: RequestMetrics): void;
  recordMetric(metric: PerformanceMetric): void;
  getRequestMetrics(timeRange: { start: number; end: number }): Promise<RequestMetrics[]>;
  getResourceMetrics(timeRange: { start: number; end: number }): Promise<ResourceMetrics[]>;
  generateReport(timeRange: { start: number; end: number }): Promise<PerformanceReport>;
  queryMetrics(query: MetricQuery): Promise<MetricQueryResult>;
  checkAlerts(): Promise<PerformanceAlert[]>;
  startProfiling(name: string): string; // returns profiler ID
  stopProfiling(id: string): ProfilerEntry;
  getProfilerData(timeRange: { start: number; end: number }): Promise<ProfilerEntry[]>;
  cleanup(olderThan: number): Promise<void>;
}

/**
 * Performance optimizer interface
 */
export interface IPerformanceOptimizer {
  analyzePerformance(timeRange: { start: number; end: number }): Promise<PerformanceRecommendation[]>;
  optimizeCache(strategy: 'size' | 'hitRate' | 'ttl'): Promise<void>;
  optimizeRateLimit(strategy: 'throughput' | 'latency' | 'fairness'): Promise<void>;
  optimizeConnections(): Promise<void>;
  runLoadTest(config: LoadTestConfig): Promise<LoadTestResult>;
}

/**
 * Default performance configuration
 */
export const DEFAULT_PERFORMANCE_CONFIG: PerformanceConfig = {
  enabled: true,
  collectRequestMetrics: true,
  collectResourceMetrics: true,
  collectCacheMetrics: true,
  enableProfiling: false,
  enableAlerts: true,
  metricsRetentionDays: 7,
  reportInterval: 300, // 5 minutes
  sampleRate: 100, // 100% sampling by default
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
      warning: 70, // 70%
      error: 50 // 50%
    },
    queueSize: {
      warning: 50,
      error: 100
    }
  },
  alerts: []
};