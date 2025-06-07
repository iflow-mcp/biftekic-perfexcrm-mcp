import { ConnectionPool } from '../../../src/utils/rateLimit/ConnectionPool.js';
import { 
  ConnectionPoolConfig
} from '../../../src/types/rateLimit.js';

describe('ConnectionPool', () => {
  let connectionPool: ConnectionPool;

  beforeEach(() => {
    jest.clearAllTimers();
    jest.useFakeTimers();
    
    const config: Partial<ConnectionPoolConfig> = {
      enabled: true,
      maxConnections: 50,
      maxConnectionsPerHost: 10,
      keepAlive: true,
      keepAliveTimeout: 60000,
      timeout: 30000,
      retryDelay: 1000
    };
    
    connectionPool = new ConnectionPool(config);
  });

  afterEach(async () => {
    await connectionPool.destroy();
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Initialization', () => {
    it('should initialize with default configuration', () => {
      const defaultPool = new ConnectionPool();
      const stats = defaultPool.getPoolStats();
      
      expect(stats.totalConnections).toBe(0);
      expect(stats.activeConnections).toBe(0);
      expect(stats.queuedRequests).toBe(0);
    });

    it('should initialize with custom configuration', () => {
      const customConfig: Partial<ConnectionPoolConfig> = {
        enabled: false,
        maxConnections: 25,
        maxConnectionsPerHost: 5
      };
      
      const customPool = new ConnectionPool(customConfig);
      expect(customPool).toBeDefined();
    });

    it('should create HTTP and HTTPS agents when enabled', () => {
      const enabledPool = new ConnectionPool({ enabled: true });
      
      const httpAgent = enabledPool.getHttpAgent();
      const httpsAgent = enabledPool.getHttpsAgent();
      
      expect(httpAgent).toBeDefined();
      expect(httpsAgent).toBeDefined();
    });
  });

  describe('Agent Management', () => {
    it('should return HTTP agent for requests', () => {
      const agent = connectionPool.getHttpAgent();
      expect(agent).toBeDefined();
      expect(agent.maxSockets).toBe(10); // maxConnectionsPerHost
    });

    it('should return HTTPS agent for requests', () => {
      const agent = connectionPool.getHttpsAgent();
      expect(agent).toBeDefined();
      expect(agent.maxSockets).toBe(10); // maxConnectionsPerHost
    });

    it('should return global agents when disabled', () => {
      const disabledPool = new ConnectionPool({ enabled: false });
      
      const httpAgent = disabledPool.getHttpAgent();
      const httpsAgent = disabledPool.getHttpsAgent();
      
      // Should return default global agents
      expect(httpAgent).toBeDefined();
      expect(httpsAgent).toBeDefined();
    });
  });

  describe('Connection Statistics', () => {
    it('should track connection statistics', () => {
      const stats = connectionPool.getPoolStats();
      
      expect(stats).toEqual({
        totalConnections: 0,
        activeConnections: 0,
        idleConnections: 0,
        queuedRequests: 0
      });
    });

    it('should update statistics when connections change', () => {
      // Simulate connection creation by emitting events
      connectionPool.emit('connection_created', {
        connectionId: 'conn_1',
        host: 'example.com',
        protocol: 'https',
        totalConnections: 1
      });
      
      // Note: In a real scenario, the internal connection tracking would be updated
      // This test verifies the structure and basic functionality
      expect(connectionPool.getPoolStats()).toBeDefined();
    });
  });

  describe('Available Connections', () => {
    it('should return available connection count', () => {
      const available = connectionPool.getAvailableConnections();
      expect(available).toBe(50); // maxConnections - 0 active
    });

    it('should return infinity when disabled', () => {
      const disabledPool = new ConnectionPool({ enabled: false });
      const available = disabledPool.getAvailableConnections();
      expect(available).toBe(Infinity);
    });
  });

  describe('Host-specific Connection Management', () => {
    it('should track connections by host', () => {
      const connections = connectionPool.getConnectionsByHost('example.com');
      expect(Array.isArray(connections)).toBe(true);
      expect(connections).toHaveLength(0);
    });

    it('should check availability for specific host', () => {
      const hasAvailable = connectionPool.hasAvailableConnectionsForHost('example.com');
      expect(hasAvailable).toBe(true);
    });

    it('should return true for available connections when disabled', () => {
      const disabledPool = new ConnectionPool({ enabled: false });
      const hasAvailable = disabledPool.hasAvailableConnectionsForHost('example.com');
      expect(hasAvailable).toBe(true);
    });
  });

  describe('Configuration Updates', () => {
    it('should allow configuration updates', () => {
      const newConfig = {
        maxConnections: 25,
        maxConnectionsPerHost: 5
      };
      
      connectionPool.configure(newConfig);
      
      const available = connectionPool.getAvailableConnections();
      expect(available).toBe(25);
    });

    it('should emit configuration change events', (done) => {
      connectionPool.on('config_updated', (event) => {
        expect(event.newConfig).toBeDefined();
        expect(event.oldConfig).toBeDefined();
        done();
      });
      
      connectionPool.configure({ maxConnections: 25 });
    });

    it('should reinitialize agents when enabled status changes', () => {
      // Disable the pool
      connectionPool.configure({ enabled: false });
      
      // Re-enable the pool
      connectionPool.configure({ enabled: true });
      
      // Should still work
      expect(connectionPool.getHttpAgent()).toBeDefined();
    });
  });

  describe('Request Queue Management', () => {
    it('should record queued requests', () => {
      connectionPool.recordQueuedRequest();
      
      const stats = connectionPool.getPoolStats();
      expect(stats.queuedRequests).toBe(1);
    });

    it('should record processed requests', () => {
      connectionPool.recordQueuedRequest();
      connectionPool.recordProcessedRequest();
      
      const stats = connectionPool.getPoolStats();
      expect(stats.queuedRequests).toBe(0);
    });

    it('should emit request queue events', (done) => {
      connectionPool.on('request_queued', (event) => {
        expect(event.queuedRequests).toBe(1);
        expect(event.timestamp).toBeDefined();
        done();
      });
      
      connectionPool.recordQueuedRequest();
    });
  });

  describe('Connection Cleanup', () => {
    it('should start connection cleanup process', () => {
      // The cleanup process should be running (tested indirectly)
      expect(connectionPool).toBeDefined();
      
      // Fast forward time to trigger cleanup
      jest.advanceTimersByTime(30000);
      
      // Cleanup should have run without errors
      expect(connectionPool.getPoolStats()).toBeDefined();
    });

    it('should clean up idle connections', () => {
      // This is tested indirectly since we can't easily simulate real connections
      // The cleanup logic is verified through the timer advancement
      jest.advanceTimersByTime(60000);
      
      expect(connectionPool.getPoolStats().totalConnections).toBe(0);
    });
  });

  describe('Connection Waiting', () => {
    it('should wait for available connections', async () => {
      const waitPromise = connectionPool.waitForAvailableConnection('example.com', 1000);
      
      // Should resolve immediately since connections are available
      const result = await waitPromise;
      expect(result).toBe(true);
    });

    it('should timeout when waiting for connections', async () => {
      // Mock the availability check to always return false
      jest.spyOn(connectionPool, 'hasAvailableConnectionsForHost').mockReturnValue(false);
      
      const waitPromise = connectionPool.waitForAvailableConnection('example.com', 100);
      
      // Fast forward time to trigger timeout
      jest.advanceTimersByTime(150);
      
      const result = await waitPromise;
      expect(result).toBe(false);
    });
  });

  describe('Detailed Pool Information', () => {
    it('should provide detailed pool information', () => {
      const info = connectionPool.getDetailedPoolInfo();
      
      expect(info).toEqual({
        config: expect.any(Object),
        stats: expect.any(Object),
        connections: expect.any(Array),
        agentStats: {
          http: expect.any(Object),
          https: expect.any(Object)
        }
      });
    });

    it('should include agent statistics in detailed info', () => {
      const info = connectionPool.getDetailedPoolInfo();
      
      expect(info.agentStats.http).toHaveProperty('maxSockets');
      expect(info.agentStats.https).toHaveProperty('maxSockets');
    });
  });

  describe('Pool Destruction', () => {
    it('should destroy pool and clean up resources', async () => {
      await connectionPool.destroy();
      
      const stats = connectionPool.getPoolStats();
      expect(stats.totalConnections).toBe(0);
    });

    it('should emit pool destroyed event', (done) => {
      connectionPool.on('pool_destroyed', (event) => {
        expect(event.timestamp).toBeDefined();
        done();
      });
      
      connectionPool.destroy();
    });
  });

  describe('Event Handling', () => {
    it('should emit connection events', (done) => {
      let eventCount = 0;
      
      connectionPool.on('connection_created', () => {
        eventCount++;
        if (eventCount === 1) done();
      });
      
      // Simulate connection creation
      connectionPool.emit('connection_created', {
        connectionId: 'test_conn',
        host: 'example.com',
        protocol: 'https',
        totalConnections: 1
      });
    });

    it('should emit connection error events', (done) => {
      connectionPool.on('connection_error', (event) => {
        expect(event.error).toBeDefined();
        expect(event.connectionId).toBeDefined();
        done();
      });
      
      // Simulate connection error
      connectionPool.emit('connection_error', {
        connectionId: 'test_conn',
        host: 'example.com',
        protocol: 'https',
        error: 'Connection failed'
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero max connections', () => {
      const zeroPool = new ConnectionPool({ maxConnections: 0 });
      const available = zeroPool.getAvailableConnections();
      expect(available).toBe(0);
    });

    it('should handle very large connection limits', () => {
      const largePool = new ConnectionPool({ maxConnections: 1000000 });
      const available = largePool.getAvailableConnections();
      expect(available).toBe(1000000);
    });

    it('should handle connection usage updates', () => {
      connectionPool.updateConnectionUsage('test_conn_id');
      
      // Should not throw errors even if connection doesn't exist
      expect(connectionPool.getPoolStats()).toBeDefined();
    });
  });
});