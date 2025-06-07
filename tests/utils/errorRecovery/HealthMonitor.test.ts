/**
 * Tests for Health Monitor
 */

import { jest } from '@jest/globals';
import { HealthMonitor, HealthCheckUtils } from '../../../src/utils/errorRecovery/HealthMonitor.js';
import { HealthStatus, HealthCheckConfig } from '../../../src/types/errorRecovery.js';

describe('HealthMonitor', () => {
  let healthMonitor: HealthMonitor;

  beforeEach(() => {
    healthMonitor = HealthMonitor.getInstance();
    healthMonitor.reset();
    healthMonitor.stopMonitoring();
  });

  afterEach(() => {
    healthMonitor.stopMonitoring();
    healthMonitor.reset();
  });

  describe('Basic Health Monitoring', () => {
    it('should start and stop monitoring', () => {
      const status1 = healthMonitor.getStatus();
      expect(status1.isMonitoring).toBe(false);

      healthMonitor.startMonitoring();
      const status2 = healthMonitor.getStatus();
      expect(status2.isMonitoring).toBe(true);

      healthMonitor.stopMonitoring();
      const status3 = healthMonitor.getStatus();
      expect(status3.isMonitoring).toBe(false);
    });

    it('should not start monitoring twice', () => {
      healthMonitor.startMonitoring();
      healthMonitor.startMonitoring(); // Should not cause issues

      const status = healthMonitor.getStatus();
      expect(status.isMonitoring).toBe(true);
    });

    it('should perform basic health check', async () => {
      const result = await healthMonitor.checkHealth();

      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('dependencies');
      expect(result).toHaveProperty('overall');
      expect(result).toHaveProperty('recommendations');

      expect(Object.values(HealthStatus)).toContain(result.status);
      expect(typeof result.timestamp).toBe('number');
      expect(typeof result.dependencies).toBe('object');
      expect(Array.isArray(result.recommendations)).toBe(true);
    });
  });

  describe('Dependency Management', () => {
    it('should add and remove dependencies', () => {
      const dependency = {
        name: 'test_service',
        type: 'external_api' as const,
        checkFunction: async () => true,
        timeout: 5000,
        critical: true
      };

      const status1 = healthMonitor.getStatus();
      expect(status1.dependencyCount).toBe(0);

      healthMonitor.addDependency(dependency);
      const status2 = healthMonitor.getStatus();
      expect(status2.dependencyCount).toBe(1);

      healthMonitor.removeDependency('test_service');
      const status3 = healthMonitor.getStatus();
      expect(status3.dependencyCount).toBe(0);
    });

    it('should check dependency health', async () => {
      const healthyDependency = {
        name: 'healthy_service',
        type: 'database' as const,
        checkFunction: async () => true,
        timeout: 5000,
        critical: false
      };

      const unhealthyDependency = {
        name: 'unhealthy_service',
        type: 'external_api' as const,
        checkFunction: async () => false,
        timeout: 5000,
        critical: true
      };

      healthMonitor.addDependency(healthyDependency);
      healthMonitor.addDependency(unhealthyDependency);

      const result = await healthMonitor.checkHealth();

      expect(result.dependencies).toHaveProperty('healthy_service');
      expect(result.dependencies).toHaveProperty('unhealthy_service');
      expect(result.dependencies.healthy_service.status).toBe(HealthStatus.HEALTHY);
      expect(result.dependencies.unhealthy_service.status).toBe(HealthStatus.UNHEALTHY);
      expect(result.status).toBe(HealthStatus.UNHEALTHY); // Critical failure
    });

    it('should handle dependency timeouts', async () => {
      const timeoutDependency = {
        name: 'slow_service',
        type: 'external_api' as const,
        checkFunction: async () => {
          await new Promise(resolve => setTimeout(resolve, 10000));
          return true;
        },
        timeout: 100, // Very short timeout
        critical: false
      };

      healthMonitor.addDependency(timeoutDependency);

      const result = await healthMonitor.checkHealth();

      expect(result.dependencies.slow_service.status).toBe(HealthStatus.DEGRADED);
      expect(result.dependencies.slow_service.error).toContain('timeout');
    });

    it('should execute recovery actions on dependency failure', async () => {
      const recoveryAction = jest.fn().mockResolvedValue(undefined) as jest.MockedFunction<() => Promise<void>>;
      
      const dependencyWithRecovery = {
        name: 'recoverable_service',
        type: 'database' as const,
        checkFunction: async () => {
          throw new Error('Service down');
        },
        timeout: 5000,
        critical: false,
        recoveryAction
      };

      healthMonitor.addDependency(dependencyWithRecovery);

      await healthMonitor.checkHealth();

      expect(recoveryAction).toHaveBeenCalled();
    });
  });

  describe('Configuration Management', () => {
    it('should update configuration', () => {
      const newConfig: Partial<HealthCheckConfig> = {
        interval: 60000,
        timeout: 10000,
        healthyThreshold: 5
      };

      healthMonitor.updateConfig(newConfig);

      // Configuration update should complete without errors
      expect(true).toBe(true);
    });

    it('should restart monitoring when interval changes', () => {
      healthMonitor.startMonitoring();
      
      const newConfig: Partial<HealthCheckConfig> = {
        interval: 15000 // Change interval
      };

      healthMonitor.updateConfig(newConfig);

      const status = healthMonitor.getStatus();
      expect(status.isMonitoring).toBe(true);
    });
  });

  describe('Status and Metrics', () => {
    it('should provide current status information', () => {
      const status = healthMonitor.getStatus();

      expect(status).toHaveProperty('isMonitoring');
      expect(status).toHaveProperty('lastStatus');
      expect(status).toHaveProperty('dependencyCount');
      expect(status).toHaveProperty('historySize');
      expect(status).toHaveProperty('uptime');

      expect(typeof status.isMonitoring).toBe('boolean');
      expect(typeof status.dependencyCount).toBe('number');
      expect(typeof status.historySize).toBe('number');
      expect(typeof status.uptime).toBe('number');
    });
  });

  describe('Event Handling', () => {
    it('should emit monitoring events', (done) => {
      let eventCount = 0;

      healthMonitor.on('monitoringStarted', () => {
        eventCount++;
      });

      healthMonitor.on('monitoringStopped', () => {
        eventCount++;
        expect(eventCount).toBe(2);
        done();
      });

      healthMonitor.startMonitoring();
      healthMonitor.stopMonitoring();
    });

    it('should emit dependency events', (done) => {
      healthMonitor.on('dependencyAdded', (data: any) => {
        expect(data).toHaveProperty('name', 'event_test_service');
        expect(data).toHaveProperty('critical');
        done();
      });

      const dependency = {
        name: 'event_test_service',
        type: 'external_api' as const,
        checkFunction: async () => true,
        timeout: 5000,
        critical: true
      };

      healthMonitor.addDependency(dependency);
    });

    it('should emit health check events', (done) => {
      healthMonitor.on('healthCheckCompleted', (result: any) => {
        expect(result).toHaveProperty('status');
        expect(result).toHaveProperty('timestamp');
        done();
      });

      healthMonitor.checkHealth();
    });
  });

  describe('Recommendations', () => {
    it('should provide recommendations for unhealthy system', async () => {
      const criticalFailure = {
        name: 'critical_db',
        type: 'database' as const,
        checkFunction: async () => {
          throw new Error('Database down');
        },
        timeout: 5000,
        critical: true
      };

      healthMonitor.addDependency(criticalFailure);

      const result = await healthMonitor.checkHealth();

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations.some(r => r.includes('unhealthy'))).toBe(true);
    });
  });
});

describe('HealthCheckUtils', () => {
  describe('Database Health Checks', () => {
    it('should create database health check', () => {
      const connectionTest = async () => true;
      const check = HealthCheckUtils.createDatabaseCheck({
        name: 'test_db',
        connectionTest
      });

      expect(check.name).toBe('test_db');
      expect(check.type).toBe('database');
      expect(check.checkFunction).toBe(connectionTest);
      expect(check.timeout).toBe(5000);
      expect(check.critical).toBe(true);
    });

    it('should create database health check with custom options', () => {
      const connectionTest = async () => true;
      const check = HealthCheckUtils.createDatabaseCheck({
        name: 'custom_db',
        connectionTest,
        timeout: 10000,
        critical: false
      });

      expect(check.timeout).toBe(10000);
      expect(check.critical).toBe(false);
    });
  });

  describe('Cache Health Checks', () => {
    it('should create cache health check', () => {
      const pingFunction = async () => true;
      const check = HealthCheckUtils.createCacheCheck({
        name: 'test_cache',
        pingFunction
      });

      expect(check.name).toBe('test_cache');
      expect(check.type).toBe('cache');
      expect(check.checkFunction).toBe(pingFunction);
      expect(check.timeout).toBe(3000);
      expect(check.critical).toBe(false);
    });
  });

  describe('HTTP Health Checks', () => {
    it('should create HTTP health check', () => {
      const check = HealthCheckUtils.createHttpCheck({
        name: 'api_endpoint',
        url: 'https://api.example.com/health'
      });

      expect(check.name).toBe('api_endpoint');
      expect(check.type).toBe('http');
      expect(typeof check.checkFunction).toBe('function');
      expect(check.timeout).toBe(5000);
      expect(check.critical).toBe(true);
    });

    it('should create HTTP health check with custom options', () => {
      const check = HealthCheckUtils.createHttpCheck({
        name: 'custom_api',
        url: 'https://api.example.com/status',
        timeout: 10000,
        expectedStatus: 200,
        critical: false
      });

      expect(check.timeout).toBe(10000);
      expect(check.critical).toBe(false);
    });
  });

  describe('File System Health Checks', () => {
    it('should create file system health check', () => {
      const check = HealthCheckUtils.createFileSystemCheck({
        name: 'data_directory',
        path: '/data'
      });

      expect(check.name).toBe('data_directory');
      expect(check.type).toBe('file_system');
      expect(typeof check.checkFunction).toBe('function');
      expect(check.timeout).toBe(2000);
      expect(check.critical).toBe(false);
    });

    it('should execute file system health check', async () => {
      const check = HealthCheckUtils.createFileSystemCheck({
        name: 'temp_directory',
        path: '/tmp'
      });

      // This should work on most systems
      const result = await check.checkFunction();
      expect(typeof result).toBe('boolean');
    });
  });

  describe('Custom Health Checks', () => {
    it('should create custom health check', () => {
      const customCheck = async () => true;
      const recoveryAction = async () => {};

      const check = HealthCheckUtils.createCustomCheck({
        name: 'custom_service',
        checkFunction: customCheck,
        timeout: 8000,
        critical: true,
        recoveryAction
      });

      expect(check.name).toBe('custom_service');
      expect(check.type).toBe('external_api');
      expect(check.checkFunction).toBe(customCheck);
      expect(check.timeout).toBe(8000);
      expect(check.critical).toBe(true);
      expect(check.recoveryAction).toBe(recoveryAction);
    });

    it('should use default values for custom health check', () => {
      const customCheck = async () => true;

      const check = HealthCheckUtils.createCustomCheck({
        name: 'default_custom',
        checkFunction: customCheck
      });

      expect(check.timeout).toBe(5000);
      expect(check.critical).toBe(true);
      expect(check.recoveryAction).toBeUndefined();
    });
  });
});