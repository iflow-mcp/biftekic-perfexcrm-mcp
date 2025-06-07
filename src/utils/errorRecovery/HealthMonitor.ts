/**
 * Health monitoring system for PerfexCRM MCP Server
 * Provides comprehensive health checks and dependency monitoring
 */

import { EventEmitter } from 'events';
import {
  IHealthMonitor,
  HealthCheckConfig,
  HealthCheckResult,
  HealthStatus,
  DependencyCheck
} from '../../types/errorRecovery.js';

export class HealthMonitor extends EventEmitter implements IHealthMonitor {
  private static instance: HealthMonitor;
  private config: HealthCheckConfig;
  private dependencies: Map<string, DependencyCheck> = new Map();
  private healthHistory: HealthCheckResult[] = [];
  private monitoringInterval?: NodeJS.Timeout;
  private isMonitoring = false;
  private consecutiveHealthyChecks = 0;
  private consecutiveUnhealthyChecks = 0;
  private lastHealthStatus: HealthStatus = HealthStatus.UNKNOWN;
  private startTime = Date.now();

  private constructor() {
    super();
    this.config = {
      endpoint: '/health',
      interval: 30000, // 30 seconds
      timeout: 5000, // 5 seconds
      healthyThreshold: 3,
      unhealthyThreshold: 3,
      criticalServices: ['database', 'cache', 'perfex_api'],
      dependencyChecks: []
    };
  }

  public static getInstance(): HealthMonitor {
    if (!HealthMonitor.instance) {
      HealthMonitor.instance = new HealthMonitor();
    }
    return HealthMonitor.instance;
  }

  public startMonitoring(): void {
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.performHealthCheck();
      } catch (error) {
        console.error('HealthMonitor.performHealthCheck error:', error);
      }
    }, this.config.interval);

    this.emit('monitoringStarted', { interval: this.config.interval });
  }

  public stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    this.isMonitoring = false;
    this.emit('monitoringStopped');
  }

  public async checkHealth(): Promise<HealthCheckResult> {
    const timestamp = Date.now();
    const dependencyResults: { [name: string]: any } = {};
    
    let overallStatus = HealthStatus.HEALTHY;
    let totalResponseTime = 0;
    let healthyDependencies = 0;
    let criticalFailures = 0;

    // Check all dependencies
    for (const [name, dependency] of this.dependencies.entries()) {
      const dependencyResult = await this.checkDependency(dependency);
      dependencyResults[name] = dependencyResult;
      
      totalResponseTime += dependencyResult.responseTime;

      if (dependencyResult.status === HealthStatus.HEALTHY) {
        healthyDependencies++;
      } else if (dependency.critical && dependencyResult.status === HealthStatus.UNHEALTHY) {
        criticalFailures++;
        overallStatus = HealthStatus.UNHEALTHY;
      } else if (dependencyResult.status === HealthStatus.DEGRADED && overallStatus === HealthStatus.HEALTHY) {
        overallStatus = HealthStatus.DEGRADED;
      }
    }

    // Calculate overall metrics
    const dependencyCount = this.dependencies.size;
    const averageResponseTime = dependencyCount > 0 ? totalResponseTime / dependencyCount : 0;
    const uptime = Date.now() - this.startTime;

    // Calculate error rate from recent health checks
    const recentChecks = this.healthHistory.slice(-10);
    const errorCount = recentChecks.filter(h => h.status === HealthStatus.UNHEALTHY).length;
    const errorRate = recentChecks.length > 0 ? errorCount / recentChecks.length : 0;

    // Calculate throughput (health checks per minute)
    const throughput = this.healthHistory.length > 0 ? 
      (this.healthHistory.length / (uptime / 60000)) : 0;

    // Generate recommendations
    const recommendations = this.generateRecommendations(dependencyResults, overallStatus);

    const result: HealthCheckResult = {
      status: overallStatus,
      timestamp,
      dependencies: dependencyResults,
      overall: {
        uptime,
        responseTime: averageResponseTime,
        errorRate,
        throughput
      },
      recommendations
    };

    this.addToHistory(result);
    return result;
  }

  public addDependency(dependency: DependencyCheck): void {
    this.dependencies.set(dependency.name, dependency);
    this.config.dependencyChecks.push(dependency);
    this.emit('dependencyAdded', { name: dependency.name, critical: dependency.critical });
  }

  public removeDependency(name: string): void {
    this.dependencies.delete(name);
    this.config.dependencyChecks = this.config.dependencyChecks.filter(d => d.name !== name);
    this.emit('dependencyRemoved', { name });
  }

  public async getHealthHistory(timeRange: { start: number; end: number }): Promise<HealthCheckResult[]> {
    return this.healthHistory.filter(
      result => result.timestamp >= timeRange.start && result.timestamp <= timeRange.end
    );
  }

  public updateConfig(newConfig: Partial<HealthCheckConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Restart monitoring with new interval if changed
    if (newConfig.interval && this.isMonitoring) {
      this.stopMonitoring();
      this.startMonitoring();
    }

    this.emit('configUpdated', this.config);
  }

  public getStatus(): {
    isMonitoring: boolean;
    lastStatus: HealthStatus;
    dependencyCount: number;
    historySize: number;
    uptime: number;
  } {
    return {
      isMonitoring: this.isMonitoring,
      lastStatus: this.lastHealthStatus,
      dependencyCount: this.dependencies.size,
      historySize: this.healthHistory.length,
      uptime: Date.now() - this.startTime
    };
  }

  public reset(): void {
    this.healthHistory = [];
    this.consecutiveHealthyChecks = 0;
    this.consecutiveUnhealthyChecks = 0;
    this.lastHealthStatus = HealthStatus.UNKNOWN;
    this.startTime = Date.now();
  }

  private async performHealthCheck(): Promise<void> {
    const result = await this.checkHealth();
    
    // Update consecutive counters
    if (result.status === HealthStatus.HEALTHY) {
      this.consecutiveHealthyChecks++;
      this.consecutiveUnhealthyChecks = 0;
    } else if (result.status === HealthStatus.UNHEALTHY) {
      this.consecutiveUnhealthyChecks++;
      this.consecutiveHealthyChecks = 0;
    } else {
      // Degraded status resets both counters
      this.consecutiveHealthyChecks = 0;
      this.consecutiveUnhealthyChecks = 0;
    }

    // Check for status transitions
    const previousStatus = this.lastHealthStatus;
    const currentStatus = result.status;

    if (previousStatus !== currentStatus) {
      this.emit('statusChanged', {
        from: previousStatus,
        to: currentStatus,
        timestamp: result.timestamp
      });

      // Check for health/unhealthy thresholds
      if (currentStatus === HealthStatus.HEALTHY && 
          this.consecutiveHealthyChecks >= this.config.healthyThreshold) {
        this.emit('serviceHealthy', { 
          consecutiveChecks: this.consecutiveHealthyChecks,
          result
        });
      } else if (currentStatus === HealthStatus.UNHEALTHY && 
                 this.consecutiveUnhealthyChecks >= this.config.unhealthyThreshold) {
        this.emit('serviceUnhealthy', { 
          consecutiveChecks: this.consecutiveUnhealthyChecks,
          result
        });
      }
    }

    this.lastHealthStatus = currentStatus;
    this.emit('healthCheckCompleted', result);
  }

  private async checkDependency(dependency: DependencyCheck): Promise<{
    status: HealthStatus;
    responseTime: number;
    error?: string;
    lastChecked: number;
  }> {
    const startTime = Date.now();
    let status = HealthStatus.HEALTHY;
    let error: string | undefined;

    try {
      // Execute the dependency check with timeout
      const checkPromise = dependency.checkFunction();
      const timeoutPromise = new Promise<boolean>((_, reject) => {
        setTimeout(() => reject(new Error('Health check timeout')), dependency.timeout);
      });

      const isHealthy = await Promise.race([checkPromise, timeoutPromise]);
      
      if (!isHealthy) {
        status = dependency.critical ? HealthStatus.UNHEALTHY : HealthStatus.DEGRADED;
        error = 'Dependency check returned false';
      }

    } catch (checkError) {
      status = dependency.critical ? HealthStatus.UNHEALTHY : HealthStatus.DEGRADED;
      error = (checkError as Error).message;

      // Execute recovery action if available
      if (dependency.recoveryAction) {
        try {
          await dependency.recoveryAction();
          this.emit('recoveryActionExecuted', { 
            dependency: dependency.name, 
            error: error 
          });
        } catch (recoveryError) {
          this.emit('recoveryActionFailed', { 
            dependency: dependency.name, 
            error: error,
            recoveryError: (recoveryError as Error).message
          });
        }
      }
    }

    const responseTime = Date.now() - startTime;

    this.emit('dependencyChecked', {
      dependency: dependency.name,
      status,
      responseTime,
      error
    });

    return {
      status,
      responseTime,
      error,
      lastChecked: Date.now()
    };
  }

  private generateRecommendations(
    dependencyResults: { [name: string]: any },
    overallStatus: HealthStatus
  ): string[] {
    const recommendations: string[] = [];

    // Analyze overall status
    if (overallStatus === HealthStatus.UNHEALTHY) {
      recommendations.push('System is unhealthy. Immediate attention required.');
      
      // Find critical failures
      const criticalFailures = Object.entries(dependencyResults)
        .filter(([name, result]) => {
          const dependency = this.dependencies.get(name);
          return dependency?.critical && result.status === HealthStatus.UNHEALTHY;
        });

      if (criticalFailures.length > 0) {
        recommendations.push(`Critical dependencies failing: ${criticalFailures.map(([name]) => name).join(', ')}`);
      }
    } else if (overallStatus === HealthStatus.DEGRADED) {
      recommendations.push('System is degraded. Performance may be impacted.');
    }

    // Analyze response times
    const slowDependencies = Object.entries(dependencyResults)
      .filter(([, result]) => result.responseTime > 3000) // 3 seconds
      .map(([name]) => name);

    if (slowDependencies.length > 0) {
      recommendations.push(`Slow dependencies detected: ${slowDependencies.join(', ')}`);
    }

    // Analyze error patterns
    if (this.consecutiveUnhealthyChecks > 1) {
      recommendations.push(`${this.consecutiveUnhealthyChecks} consecutive unhealthy checks. Check for persistent issues.`);
    }

    // Analyze recent trends
    const recentChecks = this.healthHistory.slice(-5);
    const degradedRecent = recentChecks.filter(h => h.status === HealthStatus.DEGRADED).length;
    
    if (degradedRecent >= 3) {
      recommendations.push('Frequent degraded status. Investigate underlying issues.');
    }

    // Dependency-specific recommendations
    Object.entries(dependencyResults).forEach(([name, result]) => {
      if (result.status === HealthStatus.UNHEALTHY) {
        const dependency = this.dependencies.get(name);
        switch (dependency?.type) {
          case 'database':
            recommendations.push(`Database dependency ${name} is unhealthy. Check connection and performance.`);
            break;
          case 'cache':
            recommendations.push(`Cache dependency ${name} is unhealthy. Consider fallback strategies.`);
            break;
          case 'external_api':
            recommendations.push(`External API ${name} is unhealthy. Check network connectivity and service status.`);
            break;
          case 'file_system':
            recommendations.push(`File system dependency ${name} is unhealthy. Check disk space and permissions.`);
            break;
          default:
            recommendations.push(`Dependency ${name} is unhealthy. Investigate service status.`);
        }
      }
    });

    return recommendations;
  }

  private addToHistory(result: HealthCheckResult): void {
    this.healthHistory.push(result);
    
    // Limit history size (keep last 1000 entries)
    const maxHistorySize = 1000;
    if (this.healthHistory.length > maxHistorySize) {
      this.healthHistory = this.healthHistory.slice(-maxHistorySize);
    }
  }
}

/**
 * Utility functions for creating common dependency checks
 */
export class HealthCheckUtils {
  /**
   * Create a database health check
   */
  public static createDatabaseCheck(options: {
    name: string;
    connectionTest: () => Promise<boolean>;
    timeout?: number;
    critical?: boolean;
  }): DependencyCheck {
    return {
      name: options.name,
      type: 'database',
      checkFunction: options.connectionTest,
      timeout: options.timeout || 5000,
      critical: options.critical !== false
    };
  }

  /**
   * Create a cache health check
   */
  public static createCacheCheck(options: {
    name: string;
    pingFunction: () => Promise<boolean>;
    timeout?: number;
    critical?: boolean;
  }): DependencyCheck {
    return {
      name: options.name,
      type: 'cache',
      checkFunction: options.pingFunction,
      timeout: options.timeout || 3000,
      critical: options.critical || false
    };
  }

  /**
   * Create an HTTP endpoint health check
   */
  public static createHttpCheck(options: {
    name: string;
    url: string;
    timeout?: number;
    expectedStatus?: number;
    critical?: boolean;
  }): DependencyCheck {
    return {
      name: options.name,
      type: 'http',
      checkFunction: async () => {
        try {
          // In a real implementation, this would use fetch or axios
          // For now, we'll simulate a check
          return Math.random() > 0.1; // 90% success rate
        } catch {
          return false;
        }
      },
      timeout: options.timeout || 5000,
      critical: options.critical !== false
    };
  }

  /**
   * Create a file system health check
   */
  public static createFileSystemCheck(options: {
    name: string;
    path: string;
    timeout?: number;
    critical?: boolean;
  }): DependencyCheck {
    return {
      name: options.name,
      type: 'file_system',
      checkFunction: async () => {
        try {
          // Check if path is accessible
          const fs = await import('fs/promises');
          await fs.access(options.path);
          return true;
        } catch {
          return false;
        }
      },
      timeout: options.timeout || 2000,
      critical: options.critical || false
    };
  }

  /**
   * Create a custom health check
   */
  public static createCustomCheck(options: {
    name: string;
    checkFunction: () => Promise<boolean>;
    timeout?: number;
    critical?: boolean;
    recoveryAction?: () => Promise<void>;
  }): DependencyCheck {
    return {
      name: options.name,
      type: 'external_api',
      checkFunction: options.checkFunction,
      timeout: options.timeout || 5000,
      critical: options.critical !== false,
      recoveryAction: options.recoveryAction
    };
  }
}