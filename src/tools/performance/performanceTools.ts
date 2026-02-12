// @ts-nocheck
/**
 * Performance monitoring tools for PerfexCRM MCP Server
 * Provides comprehensive performance monitoring, optimization, and load testing capabilities
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { PerformanceMonitor } from '../../utils/performance/PerformanceMonitor.js';
import { PerformanceOptimizer } from '../../utils/performance/PerformanceOptimizer.js';
import { 
  DEFAULT_PERFORMANCE_CONFIG,
  AlertLevel,
  MetricType,
  TimeUnit
} from '../../types/performance.js';
import { ErrorHandler } from '../../errors/ErrorHandler.js';

// Schema definitions
const timeRangeSchema = z.object({
  start: z.number().describe('Start timestamp (Unix timestamp in milliseconds)'),
  end: z.number().describe('End timestamp (Unix timestamp in milliseconds)')
});

const performanceReportSchema = z.object({
  timeRange: timeRangeSchema.describe('Time range for the report'),
  includeRecommendations: z.boolean().optional().describe('Include performance recommendations')
});

const recordRequestSchema = z.object({
  method: z.string().describe('HTTP method'),
  endpoint: z.string().describe('API endpoint'),
  duration: z.number().describe('Request duration in milliseconds'),
  success: z.boolean().describe('Whether the request was successful'),
  statusCode: z.number().optional().describe('HTTP status code'),
  errorType: z.string().optional().describe('Error type if request failed'),
  errorMessage: z.string().optional().describe('Error message if request failed'),
  requestSize: z.number().optional().describe('Request size in bytes'),
  responseSize: z.number().optional().describe('Response size in bytes'),
  cacheHit: z.boolean().optional().describe('Whether this was a cache hit'),
  rateLimited: z.boolean().optional().describe('Whether this request was rate limited'),
  queueTime: z.number().optional().describe('Time spent in queue (milliseconds)'),
  processingTime: z.number().optional().describe('Actual processing time (milliseconds)'),
  tags: z.record(z.string()).optional().describe('Additional tags for the request')
});

const metricQuerySchema = z.object({
  metric: z.string().describe('Metric name to query'),
  aggregation: z.enum(['sum', 'avg', 'min', 'max', 'count', 'percentile']).describe('Aggregation function'),
  percentile: z.number().min(0).max(100).optional().describe('Percentile value (for percentile aggregation)'),
  timeRange: timeRangeSchema.describe('Time range for the query'),
  groupBy: z.array(z.string()).optional().describe('Fields to group by'),
  filters: z.record(z.union([z.string(), z.array(z.string())])).optional().describe('Filters to apply'),
  interval: z.number().optional().describe('Interval in seconds for time-series data')
});

const profilingSchema = z.object({
  name: z.string().describe('Profiling session name'),
  duration: z.number().optional().describe('Duration in milliseconds (for auto-stop)')
});

const alertConfigSchema = z.object({
  name: z.string().describe('Alert name'),
  description: z.string().describe('Alert description'),
  level: z.enum(['info', 'warning', 'error', 'critical']).describe('Alert level'),
  metric: z.string().describe('Metric to monitor'),
  threshold: z.number().describe('Threshold value'),
  operator: z.enum(['gt', 'lt', 'eq', 'gte', 'lte']).describe('Comparison operator'),
  duration: z.number().describe('Duration condition must persist (milliseconds)'),
  enabled: z.boolean().optional().describe('Whether alert is enabled')
});

const loadTestConfigSchema = z.object({
  name: z.string().describe('Load test name'),
  description: z.string().optional().describe('Load test description'),
  target: z.object({
    baseUrl: z.string().describe('Base URL for the load test'),
    endpoints: z.array(z.object({
      path: z.string().describe('Endpoint path'),
      method: z.string().describe('HTTP method'),
      weight: z.number().describe('Percentage of requests for this endpoint'),
      headers: z.record(z.string()).optional().describe('Custom headers'),
      body: z.any().optional().describe('Request body')
    })).describe('Endpoints to test')
  }).describe('Target configuration'),
  load: z.object({
    users: z.number().min(1).describe('Number of concurrent users'),
    duration: z.number().min(1).describe('Test duration in seconds'),
    rampUpTime: z.number().min(0).describe('Ramp-up time in seconds'),
    thinkTime: z.number().min(0).describe('Think time between requests in seconds')
  }).describe('Load configuration'),
  assertions: z.array(z.object({
    metric: z.string().describe('Metric to assert'),
    operator: z.enum(['lt', 'gt', 'eq']).describe('Comparison operator'),
    value: z.number().describe('Expected value')
  })).optional().describe('Performance assertions')
});

const optimizationSchema = z.object({
  strategy: z.enum(['size', 'hitRate', 'ttl']).describe('Optimization strategy')
});

const rateLimitOptimizationSchema = z.object({
  strategy: z.enum(['throughput', 'latency', 'fairness']).describe('Rate limit optimization strategy')
});

// Tool implementations
async function generatePerformanceReport(args: z.infer<typeof performanceReportSchema>) {
  const monitor = PerformanceMonitor.getInstance();
  const optimizer = PerformanceOptimizer.getInstance();
  
  const report = await monitor.generateReport(args.timeRange);
  
  if (args.includeRecommendations) {
    const recommendations = await optimizer.analyzePerformance(args.timeRange);
    (report as any).recommendations = recommendations;
  }
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(report, null, 2)
      }
    ]
  };
}

async function recordRequestMetrics(args: z.infer<typeof recordRequestSchema>) {
  const monitor = PerformanceMonitor.getInstance();
  
  const metrics = {
    id: `manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    startTime: Date.now() - args.duration,
    endTime: Date.now(),
    ...args
  };
  
  monitor.recordRequest(metrics);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: `Request metrics recorded successfully for ${args.method} ${args.endpoint}`
      }
    ]
  };
}

async function queryMetrics(args: z.infer<typeof metricQuerySchema>) {
  const monitor = PerformanceMonitor.getInstance();
  
  const result = await monitor.queryMetrics(args);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(result, null, 2)
      }
    ]
  };
}

async function getResourceMetrics(args: z.infer<typeof timeRangeSchema>) {
  const monitor = PerformanceMonitor.getInstance();
  
  const metrics = await monitor.getResourceMetrics(args);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(metrics, null, 2)
      }
    ]
  };
}

async function startProfiling(args: z.infer<typeof profilingSchema>) {
  const monitor = PerformanceMonitor.getInstance();
  
  const profilerId = monitor.startProfiling(args.name);
  
  // Auto-stop after duration if specified
  if (args.duration) {
    setTimeout(() => {
      try {
        monitor.stopProfiling(profilerId);
      } catch (error) {
        // Profiler might already be stopped
      }
    }, args.duration);
  }
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({ profilerId, name: args.name, autoStop: !!args.duration })
      }
    ]
  };
}

async function stopProfiling(args: { id: string }) {
  const monitor = PerformanceMonitor.getInstance();
  
  const result = monitor.stopProfiling(args.id);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(result, null, 2)
      }
    ]
  };
}

async function getProfilingData(args: z.infer<typeof timeRangeSchema>) {
  const monitor = PerformanceMonitor.getInstance();
  
  const data = await monitor.getProfilerData(args);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2)
      }
    ]
  };
}

async function checkAlerts() {
  const monitor = PerformanceMonitor.getInstance();
  
  const alerts = await monitor.checkAlerts();
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(alerts, null, 2)
      }
    ]
  };
}

async function getPerformanceConfig() {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(DEFAULT_PERFORMANCE_CONFIG, null, 2)
      }
    ]
  };
}

async function analyzePerformance(args: z.infer<typeof timeRangeSchema>) {
  const optimizer = PerformanceOptimizer.getInstance();
  
  const recommendations = await optimizer.analyzePerformance(args);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(recommendations, null, 2)
      }
    ]
  };
}

async function optimizeCache(args: z.infer<typeof optimizationSchema>) {
  const optimizer = PerformanceOptimizer.getInstance();
  
  await optimizer.optimizeCache(args.strategy);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: `Cache optimization completed with strategy: ${args.strategy}`
      }
    ]
  };
}

async function optimizeRateLimit(args: z.infer<typeof rateLimitOptimizationSchema>) {
  const optimizer = PerformanceOptimizer.getInstance();
  
  await optimizer.optimizeRateLimit(args.strategy);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: `Rate limit optimization completed with strategy: ${args.strategy}`
      }
    ]
  };
}

async function optimizeConnections() {
  const optimizer = PerformanceOptimizer.getInstance();
  
  await optimizer.optimizeConnections();
  
  return {
    content: [
      {
        type: 'text' as const,
        text: 'Connection pool optimization completed'
      }
    ]
  };
}

async function runLoadTest(args: z.infer<typeof loadTestConfigSchema>) {
  const optimizer = PerformanceOptimizer.getInstance();
  
  const config = {
    ...args,
    assertions: args.assertions || []
  };
  
  const result = await optimizer.runLoadTest(config);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(result, null, 2)
      }
    ]
  };
}

async function cleanupMetrics(args: { olderThanDays: number }) {
  const monitor = PerformanceMonitor.getInstance();
  
  const olderThan = args.olderThanDays * 24 * 60 * 60 * 1000; // Convert days to milliseconds
  await monitor.cleanup(olderThan);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: `Cleanup completed for metrics older than ${args.olderThanDays} days`
      }
    ]
  };
}

// Export performance tools
export const performanceTools: Tool[] = [
  {
    name: 'generate_performance_report',
    description: 'Generate comprehensive performance report for a time period',
    inputSchema: performanceReportSchema
  },
  {
    name: 'record_request_metrics',
    description: 'Manually record request performance metrics',
    inputSchema: recordRequestSchema
  },
  {
    name: 'query_metrics',
    description: 'Query performance metrics with aggregation and filtering',
    inputSchema: metricQuerySchema
  },
  {
    name: 'get_resource_metrics',
    description: 'Get resource usage metrics (memory, CPU, etc.) for a time range',
    inputSchema: timeRangeSchema
  },
  {
    name: 'start_profiling',
    description: 'Start a performance profiling session',
    inputSchema: profilingSchema
  },
  {
    name: 'stop_profiling',
    description: 'Stop a performance profiling session',
    inputSchema: z.object({
      id: z.string().describe('Profiling session ID')
    })
  },
  {
    name: 'get_profiling_data',
    description: 'Get profiling data for a time range',
    inputSchema: timeRangeSchema
  },
  {
    name: 'check_alerts',
    description: 'Check for triggered performance alerts',
    inputSchema: z.object({})
  },
  {
    name: 'get_performance_config',
    description: 'Get current performance monitoring configuration',
    inputSchema: z.object({})
  },
  {
    name: 'analyze_performance',
    description: 'Analyze performance and get optimization recommendations',
    inputSchema: timeRangeSchema
  },
  {
    name: 'optimize_cache',
    description: 'Optimize cache configuration and strategy',
    inputSchema: optimizationSchema
  },
  {
    name: 'optimize_rate_limit',
    description: 'Optimize rate limiting configuration',
    inputSchema: rateLimitOptimizationSchema
  },
  {
    name: 'optimize_connections',
    description: 'Optimize connection pool settings',
    inputSchema: z.object({})
  },
  {
    name: 'run_load_test',
    description: 'Run load test to evaluate system performance under load',
    inputSchema: loadTestConfigSchema
  },
  {
    name: 'cleanup_metrics',
    description: 'Clean up old performance metrics data',
    inputSchema: z.object({
      olderThanDays: z.number().min(1).describe('Delete metrics older than this many days')
    })
  }
];

// Tool handlers
export async function handlePerformanceTool(name: string, args: any) {
  try {
    switch (name) {
      case 'generate_performance_report':
        return await generatePerformanceReport(args);
      
      case 'record_request_metrics':
        return await recordRequestMetrics(args);
      
      case 'query_metrics':
        return await queryMetrics(args);
      
      case 'get_resource_metrics':
        return await getResourceMetrics(args);
      
      case 'start_profiling':
        return await startProfiling(args);
      
      case 'stop_profiling':
        return await stopProfiling(args);
      
      case 'get_profiling_data':
        return await getProfilingData(args);
      
      case 'check_alerts':
        return await checkAlerts();
      
      case 'get_performance_config':
        return await getPerformanceConfig();
      
      case 'analyze_performance':
        return await analyzePerformance(args);
      
      case 'optimize_cache':
        return await optimizeCache(args);
      
      case 'optimize_rate_limit':
        return await optimizeRateLimit(args);
      
      case 'optimize_connections':
        return await optimizeConnections();
      
      case 'run_load_test':
        return await runLoadTest(args);
      
      case 'cleanup_metrics':
        return await cleanupMetrics(args);
      
      default:
        throw new Error(`Unknown performance tool: ${name}`);
    }
  } catch (error) {
    return ErrorHandler.handleToolError(error);
  }
}

// Example usage documentation
export const performanceExamples = {
  // Generate performance report
  generateReport: {
    timeRange: {
      start: Date.now() - 60 * 60 * 1000, // Last hour
      end: Date.now()
    },
    includeRecommendations: true
  },
  
  // Record request metrics
  recordRequest: {
    method: "GET",
    endpoint: "/api/customers",
    duration: 245,
    success: true,
    statusCode: 200,
    cacheHit: true,
    tags: { "user_type": "admin" }
  },
  
  // Query metrics
  queryResponseTime: {
    metric: "response_time",
    aggregation: "percentile",
    percentile: 95,
    timeRange: {
      start: Date.now() - 24 * 60 * 60 * 1000, // Last 24 hours
      end: Date.now()
    },
    groupBy: ["endpoint"],
    interval: 3600 // 1 hour intervals
  },
  
  // Start profiling
  startProfilingSession: {
    name: "database_query_analysis",
    duration: 30000 // Auto-stop after 30 seconds
  },
  
  // Load test configuration
  loadTest: {
    name: "Customer API Load Test",
    target: {
      baseUrl: "https://api.perfexcrm.com",
      endpoints: [
        { path: "/api/customers", method: "GET", weight: 60 },
        { path: "/api/projects", method: "GET", weight: 30 },
        { path: "/api/tasks", method: "POST", weight: 10 }
      ]
    },
    load: {
      users: 50,
      duration: 300, // 5 minutes
      rampUpTime: 60, // 1 minute ramp-up
      thinkTime: 2 // 2 seconds between requests
    },
    assertions: [
      { metric: "response_time_p95", operator: "lt", value: 2000 },
      { metric: "error_rate", operator: "lt", value: 5 }
    ]
  },
  
  // Optimization
  optimizeCache: {
    strategy: "hitRate"
  },
  
  // Time range helpers
  timeRanges: {
    lastHour: {
      start: Date.now() - 60 * 60 * 1000,
      end: Date.now()
    },
    last24Hours: {
      start: Date.now() - 24 * 60 * 60 * 1000,
      end: Date.now()
    },
    lastWeek: {
      start: Date.now() - 7 * 24 * 60 * 60 * 1000,
      end: Date.now()
    }
  }
};