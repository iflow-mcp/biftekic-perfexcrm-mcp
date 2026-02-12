// @ts-nocheck
/**
 * Performance monitoring implementation for PerfexCRM MCP Server
 * Provides comprehensive performance tracking, metrics collection, and alerting
 */

import { EventEmitter } from 'events';
import {
  IPerformanceMonitor,
  PerformanceMetric,
  RequestMetrics,
  ResourceMetrics,
  PerformanceReport,
  PerformanceAlert,
  ProfilerEntry,
  MetricQuery,
  MetricQueryResult,
  PerformanceConfig,
  PerformanceThresholds,
  ResponseTimePercentiles,
  MetricType,
  TimeUnit,
  AlertLevel,
  DEFAULT_PERFORMANCE_CONFIG
} from '../../types/performance.js';
import { ErrorHandler } from '../../errors/ErrorHandler.js';

export class PerformanceMonitor extends EventEmitter implements IPerformanceMonitor {
  private static instance: PerformanceMonitor;
  private config: PerformanceConfig;
  private requestMetrics: Map<string, RequestMetrics[]> = new Map();
  private resourceMetrics: ResourceMetrics[] = [];
  private profilerEntries: Map<string, ProfilerEntry> = new Map();
  private activeProfilers: Map<string, ProfilerEntry> = new Map();
  private alertsTriggered: PerformanceAlert[] = [];
  private cleanupInterval?: NodeJS.Timeout;
  private metricsInterval?: NodeJS.Timeout;
  private alertsInterval?: NodeJS.Timeout;
  
  private constructor(config: PerformanceConfig = DEFAULT_PERFORMANCE_CONFIG) {
    super();
    this.config = { ...config };
    this.initialize();
  }

  public static getInstance(config?: PerformanceConfig): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor(config);
    }
    return PerformanceMonitor.instance;
  }

  private initialize(): void {
    if (!this.config.enabled) {
      return;
    }

    // Start metrics collection
    if (this.config.collectResourceMetrics) {
      this.startResourceMetricsCollection();
    }

    // Start alert checking
    if (this.config.enableAlerts) {
      this.startAlertMonitoring();
    }

    // Start cleanup process
    this.startCleanupProcess();

    this.emit('initialized', { config: this.config });
  }

  public recordRequest(metrics: RequestMetrics): void {
    if (!this.config.enabled || !this.config.collectRequestMetrics) {
      return;
    }

    // Apply sampling rate
    if (Math.random() * 100 > this.config.sampleRate) {
      return;
    }

    const endpoint = metrics.endpoint;
    if (!this.requestMetrics.has(endpoint)) {
      this.requestMetrics.set(endpoint, []);
    }

    const endpointMetrics = this.requestMetrics.get(endpoint)!;
    endpointMetrics.push(metrics);

    // Emit event for real-time monitoring
    this.emit('requestRecorded', metrics);

    // Check thresholds immediately for critical alerts
    this.checkRequestThresholds(metrics);
  }

  public recordMetric(metric: PerformanceMetric): void {
    if (!this.config.enabled) {
      return;
    }

    // Emit metric event
    this.emit('metricRecorded', metric);

    // Store metric based on type
    this.storeMetric(metric);
  }

  public async getRequestMetrics(timeRange: { start: number; end: number }): Promise<RequestMetrics[]> {
    const allMetrics: RequestMetrics[] = [];
    
    for (const endpointMetrics of this.requestMetrics.values()) {
      const filteredMetrics = endpointMetrics.filter(
        m => m.startTime >= timeRange.start && m.startTime <= timeRange.end
      );
      allMetrics.push(...filteredMetrics);
    }

    return allMetrics.sort((a, b) => a.startTime - b.startTime);
  }

  public async getResourceMetrics(timeRange: { start: number; end: number }): Promise<ResourceMetrics[]> {
    return this.resourceMetrics.filter(
      m => m.timestamp >= timeRange.start && m.timestamp <= timeRange.end
    );
  }

  public async generateReport(timeRange: { start: number; end: number }): Promise<PerformanceReport> {
    const requestMetrics = await this.getRequestMetrics(timeRange);
    const resourceMetrics = await this.getResourceMetrics(timeRange);

    // Calculate request statistics
    const totalRequests = requestMetrics.length;
    const successfulRequests = requestMetrics.filter(m => m.success).length;
    const failedRequests = totalRequests - successfulRequests;
    const errorRate = totalRequests > 0 ? (failedRequests / totalRequests) * 100 : 0;
    const duration = timeRange.end - timeRange.start;
    const throughput = totalRequests / (duration / 1000);

    // Calculate response time percentiles
    const responseTimes = requestMetrics.map(m => m.duration).sort((a, b) => a - b);
    const responseTimePercentiles = this.calculatePercentiles(responseTimes);

    // Calculate error statistics
    const errorsByType: Record<string, number> = {};
    const errorsByEndpoint: Record<string, number> = {};
    
    requestMetrics.filter(m => !m.success).forEach(m => {
      if (m.errorType) {
        errorsByType[m.errorType] = (errorsByType[m.errorType] || 0) + 1;
      }
      errorsByEndpoint[m.endpoint] = (errorsByEndpoint[m.endpoint] || 0) + 1;
    });

    // Calculate cache statistics
    const cacheMetrics = requestMetrics.filter(m => m.cacheHit !== undefined);
    const cacheHits = cacheMetrics.filter(m => m.cacheHit).length;
    const cacheMisses = cacheMetrics.length - cacheHits;
    const cacheHitRate = cacheMetrics.length > 0 ? (cacheHits / cacheMetrics.length) * 100 : 0;

    // Calculate rate limit statistics
    const rateLimitedRequests = requestMetrics.filter(m => m.rateLimited).length;
    const queueTimes = requestMetrics.filter(m => m.queueTime).map(m => m.queueTime!);
    const avgQueueTime = queueTimes.length > 0 ? queueTimes.reduce((a, b) => a + b, 0) / queueTimes.length : 0;

    // Calculate resource statistics
    const memoryUsages = resourceMetrics.map(m => (m.memory.used / m.memory.total) * 100);
    const cpuUsages = resourceMetrics.map(m => m.cpu.usage);
    
    const avgMemoryUsage = memoryUsages.length > 0 ? memoryUsages.reduce((a, b) => a + b, 0) / memoryUsages.length : 0;
    const maxMemoryUsage = memoryUsages.length > 0 ? Math.max(...memoryUsages) : 0;
    const avgCpuUsage = cpuUsages.length > 0 ? cpuUsages.reduce((a, b) => a + b, 0) / cpuUsages.length : 0;
    const maxCpuUsage = cpuUsages.length > 0 ? Math.max(...cpuUsages) : 0;

    // Get triggered alerts
    const triggeredAlerts = this.alertsTriggered.filter(
      alert => alert.lastTriggered && alert.lastTriggered >= timeRange.start && alert.lastTriggered <= timeRange.end
    );

    // Generate recommendations
    const recommendations = this.generateRecommendations(requestMetrics, resourceMetrics);

    return {
      period: {
        start: timeRange.start,
        end: timeRange.end,
        duration
      },
      requests: {
        total: totalRequests,
        successful: successfulRequests,
        failed: failedRequests,
        errorRate,
        throughput
      },
      responseTime: responseTimePercentiles,
      errors: {
        total: failedRequests,
        byType: errorsByType,
        byEndpoint: errorsByEndpoint
      },
      cache: {
        hitRate: cacheHitRate,
        totalHits: cacheHits,
        totalMisses: cacheMisses,
        avgSize: 0 // TODO: Implement average cache entry size
      },
      rateLimit: {
        rejectedRequests: rateLimitedRequests,
        averageQueueTime: avgQueueTime,
        maxQueueSize: Math.max(...queueTimes, 0)
      },
      resource: {
        avgMemoryUsage,
        maxMemoryUsage,
        avgCpuUsage,
        maxCpuUsage
      },
      alerts: {
        triggered: triggeredAlerts,
        count: triggeredAlerts.length
      },
      recommendations
    };
  }

  public async queryMetrics(query: MetricQuery): Promise<MetricQueryResult> {
    // This is a simplified implementation
    // In a production system, this would query a time-series database
    
    const requestMetrics = await this.getRequestMetrics(query.timeRange);
    const data: Array<{ timestamp: number; value: number; tags?: Record<string, string> }> = [];

    // Extract values based on metric name and aggregation
    switch (query.metric) {
      case 'response_time':
        requestMetrics.forEach(m => {
          data.push({
            timestamp: m.startTime,
            value: m.duration,
            tags: { endpoint: m.endpoint, method: m.method }
          });
        });
        break;
      
      case 'error_rate':
        // Calculate error rate in time windows
        const windowSize = query.interval || 60000; // 1 minute default
        const windows = new Map<number, { total: number; errors: number }>();
        
        requestMetrics.forEach(m => {
          const windowStart = Math.floor(m.startTime / windowSize) * windowSize;
          if (!windows.has(windowStart)) {
            windows.set(windowStart, { total: 0, errors: 0 });
          }
          const window = windows.get(windowStart)!;
          window.total++;
          if (!m.success) window.errors++;
        });

        windows.forEach((window, timestamp) => {
          const errorRate = window.total > 0 ? (window.errors / window.total) * 100 : 0;
          data.push({ timestamp, value: errorRate });
        });
        break;

      default:
        throw new Error(`Unsupported metric: ${query.metric}`);
    }

    // Apply aggregation and calculate summary
    const values = data.map(d => d.value);
    const summary = {
      min: values.length > 0 ? Math.min(...values) : 0,
      max: values.length > 0 ? Math.max(...values) : 0,
      avg: values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0,
      count: values.length
    };

    return {
      query,
      data,
      summary
    };
  }

  public async checkAlerts(): Promise<PerformanceAlert[]> {
    if (!this.config.enableAlerts) {
      return [];
    }

    const triggeredAlerts: PerformanceAlert[] = [];
    const now = Date.now();

    for (const alert of this.config.alerts) {
      if (!alert.enabled) continue;

      const isTriggered = await this.evaluateAlert(alert);
      
      if (isTriggered) {
        // Check if alert should be triggered (duration requirement)
        const lastTriggered = alert.lastTriggered || 0;
        const timeSinceLastTrigger = now - lastTriggered;
        
        if (timeSinceLastTrigger >= alert.duration) {
          alert.lastTriggered = now;
          alert.triggerCount++;
          triggeredAlerts.push(alert);
          
          // Execute alert triggers
          this.executeAlertTriggers(alert);
          
          this.emit('alertTriggered', alert);
        }
      }
    }

    return triggeredAlerts;
  }

  public startProfiling(name: string): string {
    if (!this.config.enableProfiling) {
      throw new Error('Profiling is disabled');
    }

    const id = `${name}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const entry: ProfilerEntry = {
      id,
      name,
      startTime: performance.now(),
      children: [],
      metadata: {}
    };

    this.activeProfilers.set(id, entry);
    this.emit('profilingStarted', { id, name });
    
    return id;
  }

  public stopProfiling(id: string): ProfilerEntry {
    const entry = this.activeProfilers.get(id);
    if (!entry) {
      throw new Error(`Profiler not found: ${id}`);
    }

    entry.endTime = performance.now();
    entry.duration = entry.endTime - entry.startTime;

    this.activeProfilers.delete(id);
    this.profilerEntries.set(id, entry);

    this.emit('profilingStopped', entry);
    
    return entry;
  }

  public async getProfilerData(timeRange: { start: number; end: number }): Promise<ProfilerEntry[]> {
    const entries: ProfilerEntry[] = [];
    
    for (const entry of this.profilerEntries.values()) {
      if (entry.startTime >= timeRange.start && (entry.endTime || entry.startTime) <= timeRange.end) {
        entries.push(entry);
      }
    }

    return entries.sort((a, b) => a.startTime - b.startTime);
  }

  public async cleanup(olderThan: number): Promise<void> {
    const cutoffTime = Date.now() - olderThan;

    // Clean up request metrics
    for (const [endpoint, metrics] of this.requestMetrics.entries()) {
      const filteredMetrics = metrics.filter(m => m.startTime > cutoffTime);
      if (filteredMetrics.length === 0) {
        this.requestMetrics.delete(endpoint);
      } else {
        this.requestMetrics.set(endpoint, filteredMetrics);
      }
    }

    // Clean up resource metrics
    this.resourceMetrics = this.resourceMetrics.filter(m => m.timestamp > cutoffTime);

    // Clean up profiler entries
    for (const [id, entry] of this.profilerEntries.entries()) {
      if (entry.startTime < cutoffTime) {
        this.profilerEntries.delete(id);
      }
    }

    // Clean up triggered alerts
    this.alertsTriggered = this.alertsTriggered.filter(
      alert => (alert.lastTriggered || 0) > cutoffTime
    );

    this.emit('cleanupCompleted', { cutoffTime, remaining: this.getTotalMetricsCount() });
  }

  private startResourceMetricsCollection(): void {
    const interval = this.config.reportInterval * 1000; // Convert to milliseconds
    
    this.metricsInterval = setInterval(() => {
      this.collectResourceMetrics();
    }, interval);
  }

  private collectResourceMetrics(): void {
    try {
      const memUsage = process.memoryUsage();
      const cpuUsage = process.cpuUsage();
      const uptime = process.uptime();

      // Get load average (Unix-like systems only)
      const loadAverage = process.platform !== 'win32' ? require('os').loadavg() : [0, 0, 0];

      const metrics: ResourceMetrics = {
        timestamp: Date.now(),
        memory: {
          used: memUsage.heapUsed,
          free: memUsage.heapTotal - memUsage.heapUsed,
          total: memUsage.heapTotal,
          heapUsed: memUsage.heapUsed,
          heapTotal: memUsage.heapTotal,
          external: memUsage.external,
          arrayBuffers: memUsage.arrayBuffers
        },
        cpu: {
          usage: (cpuUsage.user + cpuUsage.system) / 1000000, // Convert microseconds to seconds
          loadAverage,
          uptime
        },
        cache: {
          hits: 0, // TODO: Integrate with cache system
          misses: 0,
          hitRate: 0,
          totalSize: 0,
          entryCount: 0
        },
        rateLimit: {
          totalRequests: 0, // TODO: Integrate with rate limiter
          rejectedRequests: 0,
          queuedRequests: 0,
          averageWaitTime: 0
        },
        connections: {
          active: 0, // TODO: Integrate with connection pool
          idle: 0,
          total: 0
        }
      };

      this.resourceMetrics.push(metrics);
      this.emit('resourceMetricsCollected', metrics);

    } catch (error) {
      ErrorHandler.handleError(error, 'PerformanceMonitor.collectResourceMetrics');
    }
  }

  private startAlertMonitoring(): void {
    const interval = 30000; // Check alerts every 30 seconds
    
    this.alertsInterval = setInterval(async () => {
      try {
        await this.checkAlerts();
      } catch (error) {
        ErrorHandler.handleError(error, 'PerformanceMonitor.checkAlerts');
      }
    }, interval);
  }

  private startCleanupProcess(): void {
    const interval = 60 * 60 * 1000; // Run cleanup every hour
    
    this.cleanupInterval = setInterval(async () => {
      try {
        const retentionTime = this.config.metricsRetentionDays * 24 * 60 * 60 * 1000;
        await this.cleanup(retentionTime);
      } catch (error) {
        ErrorHandler.handleError(error, 'PerformanceMonitor.cleanup');
      }
    }, interval);
  }

  private checkRequestThresholds(metrics: RequestMetrics): void {
    const thresholds = this.config.thresholds;

    // Check response time thresholds
    if (metrics.duration >= thresholds.responseTime.error) {
      this.emit('thresholdExceeded', {
        type: 'response_time',
        level: 'error',
        value: metrics.duration,
        threshold: thresholds.responseTime.error,
        metrics
      });
    } else if (metrics.duration >= thresholds.responseTime.warning) {
      this.emit('thresholdExceeded', {
        type: 'response_time',
        level: 'warning',
        value: metrics.duration,
        threshold: thresholds.responseTime.warning,
        metrics
      });
    }
  }

  private async evaluateAlert(alert: PerformanceAlert): Promise<boolean> {
    // This is a simplified implementation
    // In production, this would query the actual metric data
    
    try {
      switch (alert.metric) {
        case 'response_time':
          return this.evaluateResponseTimeAlert(alert);
        case 'error_rate':
          return this.evaluateErrorRateAlert(alert);
        case 'memory_usage':
          return this.evaluateMemoryAlert(alert);
        default:
          return false;
      }
    } catch (error) {
      ErrorHandler.handleError(error, 'PerformanceMonitor.evaluateAlert');
      return false;
    }
  }

  private evaluateResponseTimeAlert(alert: PerformanceAlert): boolean {
    const recentMetrics = this.getRecentRequestMetrics(alert.duration);
    if (recentMetrics.length === 0) return false;

    const avgResponseTime = recentMetrics.reduce((sum, m) => sum + m.duration, 0) / recentMetrics.length;
    
    switch (alert.operator) {
      case 'gt': return avgResponseTime > alert.threshold;
      case 'gte': return avgResponseTime >= alert.threshold;
      case 'lt': return avgResponseTime < alert.threshold;
      case 'lte': return avgResponseTime <= alert.threshold;
      case 'eq': return avgResponseTime === alert.threshold;
      default: return false;
    }
  }

  private evaluateErrorRateAlert(alert: PerformanceAlert): boolean {
    const recentMetrics = this.getRecentRequestMetrics(alert.duration);
    if (recentMetrics.length === 0) return false;

    const errorRate = (recentMetrics.filter(m => !m.success).length / recentMetrics.length) * 100;
    
    switch (alert.operator) {
      case 'gt': return errorRate > alert.threshold;
      case 'gte': return errorRate >= alert.threshold;
      case 'lt': return errorRate < alert.threshold;
      case 'lte': return errorRate <= alert.threshold;
      case 'eq': return errorRate === alert.threshold;
      default: return false;
    }
  }

  private evaluateMemoryAlert(alert: PerformanceAlert): boolean {
    if (this.resourceMetrics.length === 0) return false;

    const latestMetrics = this.resourceMetrics[this.resourceMetrics.length - 1];
    const memoryUsage = (latestMetrics.memory.used / latestMetrics.memory.total) * 100;
    
    switch (alert.operator) {
      case 'gt': return memoryUsage > alert.threshold;
      case 'gte': return memoryUsage >= alert.threshold;
      case 'lt': return memoryUsage < alert.threshold;
      case 'lte': return memoryUsage <= alert.threshold;
      case 'eq': return memoryUsage === alert.threshold;
      default: return false;
    }
  }

  private executeAlertTriggers(alert: PerformanceAlert): void {
    for (const trigger of alert.triggers) {
      try {
        switch (trigger.type) {
          case 'console':
            console.warn(`PERFORMANCE ALERT: ${alert.name} - ${alert.description}`);
            break;
          case 'log':
            // TODO: Integrate with logging system
            break;
          case 'webhook':
            // TODO: Implement webhook notifications
            break;
          case 'email':
            // TODO: Implement email notifications
            break;
        }
      } catch (error) {
        ErrorHandler.handleError(error, 'PerformanceMonitor.executeAlertTriggers');
      }
    }
  }

  private calculatePercentiles(values: number[]): ResponseTimePercentiles {
    if (values.length === 0) {
      return { p50: 0, p75: 0, p90: 0, p95: 0, p99: 0, p999: 0, min: 0, max: 0, mean: 0, count: 0 };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const count = sorted.length;
    
    const percentile = (p: number) => {
      const index = Math.ceil((p / 100) * count) - 1;
      return sorted[Math.max(0, Math.min(index, count - 1))];
    };

    const sum = sorted.reduce((a, b) => a + b, 0);
    
    return {
      p50: percentile(50),
      p75: percentile(75),
      p90: percentile(90),
      p95: percentile(95),
      p99: percentile(99),
      p999: percentile(99.9),
      min: sorted[0],
      max: sorted[count - 1],
      mean: sum / count,
      count
    };
  }

  private getRecentRequestMetrics(durationMs: number): RequestMetrics[] {
    const cutoffTime = Date.now() - durationMs;
    const allMetrics: RequestMetrics[] = [];
    
    for (const endpointMetrics of this.requestMetrics.values()) {
      const recentMetrics = endpointMetrics.filter(m => m.startTime >= cutoffTime);
      allMetrics.push(...recentMetrics);
    }
    
    return allMetrics;
  }

  private storeMetric(metric: PerformanceMetric): void {
    // TODO: Implement metric storage system
    // This could store metrics in a time-series database
  }

  private generateRecommendations(requestMetrics: RequestMetrics[], resourceMetrics: ResourceMetrics[]) {
    const recommendations: any[] = [];

    // Check for high response times
    const avgResponseTime = requestMetrics.length > 0 
      ? requestMetrics.reduce((sum, m) => sum + m.duration, 0) / requestMetrics.length 
      : 0;

    if (avgResponseTime > 2000) {
      recommendations.push({
        type: 'query',
        priority: 'high',
        title: 'High Response Times Detected',
        description: 'Average response time is above 2 seconds',
        impact: 'Poor user experience and potential timeouts',
        implementation: 'Optimize database queries, add caching, or scale infrastructure',
        estimatedImprovement: 50,
        effort: 'medium'
      });
    }

    // Check for high error rates
    const errorRate = requestMetrics.length > 0
      ? (requestMetrics.filter(m => !m.success).length / requestMetrics.length) * 100
      : 0;

    if (errorRate > 5) {
      recommendations.push({
        type: 'query',
        priority: 'critical',
        title: 'High Error Rate',
        description: `Error rate is ${errorRate.toFixed(1)}%`,
        impact: 'Service degradation and user frustration',
        implementation: 'Review error logs, fix bugs, improve error handling',
        estimatedImprovement: 80,
        effort: 'high'
      });
    }

    // Check memory usage
    const latestResourceMetrics = resourceMetrics[resourceMetrics.length - 1];
    if (latestResourceMetrics) {
      const memoryUsage = (latestResourceMetrics.memory.used / latestResourceMetrics.memory.total) * 100;
      
      if (memoryUsage > 80) {
        recommendations.push({
          type: 'memory',
          priority: 'high',
          title: 'High Memory Usage',
          description: `Memory usage is at ${memoryUsage.toFixed(1)}%`,
          impact: 'Risk of out-of-memory errors and performance degradation',
          implementation: 'Optimize memory usage, add garbage collection tuning, or increase memory',
          estimatedImprovement: 30,
          effort: 'medium'
        });
      }
    }

    return recommendations;
  }

  private getTotalMetricsCount(): number {
    let count = 0;
    for (const metrics of this.requestMetrics.values()) {
      count += metrics.length;
    }
    count += this.resourceMetrics.length;
    count += this.profilerEntries.size;
    return count;
  }

  public destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
    }
    if (this.alertsInterval) {
      clearInterval(this.alertsInterval);
    }
    
    this.removeAllListeners();
    this.requestMetrics.clear();
    this.resourceMetrics = [];
    this.profilerEntries.clear();
    this.activeProfilers.clear();
    this.alertsTriggered = [];
    
    PerformanceMonitor.instance = null as any;
  }
}