/**
 * Connection pool implementation for optimizing HTTP requests
 * Manages connection reuse and limits concurrent connections
 */

import { Agent } from 'http';
import { Agent as HttpsAgent } from 'https';
import { EventEmitter } from 'events';
import { 
  IConnectionPool, 
  ConnectionPoolConfig, 
  DEFAULT_CONNECTION_POOL_CONFIG 
} from '../../types/rateLimit.js';

interface PoolStats {
  totalConnections: number;
  activeConnections: number;
  idleConnections: number;
  queuedRequests: number;
}

interface ConnectionInfo {
  id: string;
  createdAt: number;
  lastUsed: number;
  isActive: boolean;
  host: string;
  protocol: 'http' | 'https';
}

export class ConnectionPool extends EventEmitter implements IConnectionPool {
  private config: ConnectionPoolConfig;
  private httpAgent!: Agent;
  private httpsAgent!: HttpsAgent;
  private connections: Map<string, ConnectionInfo> = new Map();
  private queuedRequests: number = 0;
  private connectionCounter = 0;

  constructor(config: Partial<ConnectionPoolConfig> = {}) {
    super();
    this.config = { ...DEFAULT_CONNECTION_POOL_CONFIG, ...config };
    
    if (this.config.enabled) {
      this.initializeAgents();
      this.startConnectionCleanup();
    }
  }

  /**
   * Initialize HTTP and HTTPS agents with connection pooling
   */
  private initializeAgents(): void {
    // Ensure minimum values to prevent errors
    const maxSockets = Math.max(1, this.config.maxConnectionsPerHost);
    const maxTotalSockets = Math.max(1, this.config.maxConnections);
    
    const commonOptions = {
      keepAlive: this.config.keepAlive,
      keepAliveMsecs: this.config.keepAliveTimeout,
      timeout: this.config.timeout,
      maxSockets,
      maxTotalSockets,
      scheduling: 'fifo' as const
    };

    this.httpAgent = new Agent(commonOptions);
    this.httpsAgent = new HttpsAgent({
      ...commonOptions,
      // Additional HTTPS-specific options
      rejectUnauthorized: true
    });

    // Monitor agent events
    this.setupAgentEventListeners(this.httpAgent, 'http');
    this.setupAgentEventListeners(this.httpsAgent, 'https');
  }

  /**
   * Set up event listeners for agent monitoring
   */
  private setupAgentEventListeners(agent: Agent, protocol: string): void {
    agent.on('connect', (req, socket, _head) => {
      const connectionId = this.generateConnectionId();
      const host = req.getHeader('host') as string || 'unknown';
      
      const connection: ConnectionInfo = {
        id: connectionId,
        createdAt: Date.now(),
        lastUsed: Date.now(),
        isActive: true,
        host,
        protocol: protocol as 'http' | 'https'
      };
      
      this.connections.set(connectionId, connection);
      
      this.emit('connection_created', {
        connectionId,
        host,
        protocol,
        totalConnections: this.connections.size
      });

      socket.on('close', () => {
        this.connections.delete(connectionId);
        this.emit('connection_closed', {
          connectionId,
          host,
          protocol,
          totalConnections: this.connections.size
        });
      });

      socket.on('error', (error: Error) => {
        this.connections.delete(connectionId);
        this.emit('connection_error', {
          connectionId,
          host,
          protocol,
          error: error.message
        });
      });
    });
  }

  /**
   * Get HTTP agent for requests
   */
  public getHttpAgent(): Agent {
    if (!this.config.enabled) {
      // Return default agent if pooling is disabled
      return require('http').globalAgent;
    }
    return this.httpAgent;
  }

  /**
   * Get HTTPS agent for requests
   */
  public getHttpsAgent(): HttpsAgent {
    if (!this.config.enabled) {
      // Return default agent if pooling is disabled
      return require('https').globalAgent;
    }
    return this.httpsAgent;
  }

  /**
   * Get available connection count
   */
  public getAvailableConnections(): number {
    if (!this.config.enabled) {
      return Infinity; // No limit when pooling is disabled
    }
    
    const totalActive = Array.from(this.connections.values())
      .filter(conn => conn.isActive).length;
    
    return Math.max(0, this.config.maxConnections - totalActive);
  }

  /**
   * Get pool statistics
   */
  public getPoolStats(): PoolStats {
    const activeConnections = Array.from(this.connections.values())
      .filter(conn => conn.isActive).length;
    
    const idleConnections = this.connections.size - activeConnections;

    return {
      totalConnections: this.connections.size,
      activeConnections,
      idleConnections,
      queuedRequests: this.queuedRequests
    };
  }

  /**
   * Configure connection pool
   */
  public configure(config: Partial<ConnectionPoolConfig>): void {
    const oldConfig = { ...this.config };
    this.config = { ...this.config, ...config };

    // Reinitialize agents if enabled status changed
    if (oldConfig.enabled !== this.config.enabled) {
      if (this.config.enabled) {
        this.initializeAgents();
        this.startConnectionCleanup();
      } else {
        this.destroy();
      }
    } else if (this.config.enabled) {
      // Update existing agents
      this.updateAgentConfiguration();
    }

    this.emit('config_updated', { oldConfig, newConfig: this.config });
  }

  /**
   * Update agent configuration
   */
  private updateAgentConfiguration(): void {
    // Destroy existing agents
    this.httpAgent.destroy();
    this.httpsAgent.destroy();
    
    // Create new agents with updated config
    this.initializeAgents();
  }

  /**
   * Destroy pool and close all connections
   */
  public async destroy(): Promise<void> {
    if (this.httpAgent) {
      this.httpAgent.destroy();
    }
    
    if (this.httpsAgent) {
      this.httpsAgent.destroy();
    }

    // Clear connection tracking
    this.connections.clear();
    
    this.emit('pool_destroyed', {
      timestamp: Date.now()
    });
  }

  /**
   * Start connection cleanup process
   */
  private startConnectionCleanup(): void {
    setInterval(() => {
      this.cleanupIdleConnections();
    }, this.config.keepAliveTimeout / 2); // Run cleanup twice per keep-alive timeout
  }

  /**
   * Clean up idle connections that exceed keep-alive timeout
   */
  private cleanupIdleConnections(): void {
    const now = Date.now();
    const connectionsToRemove: string[] = [];

    for (const [connectionId, connection] of this.connections) {
      if (!connection.isActive && 
          (now - connection.lastUsed) > this.config.keepAliveTimeout) {
        connectionsToRemove.push(connectionId);
      }
    }

    connectionsToRemove.forEach(connectionId => {
      const connection = this.connections.get(connectionId);
      this.connections.delete(connectionId);
      
      this.emit('connection_cleaned_up', {
        connectionId,
        host: connection?.host,
        idleTime: now - (connection?.lastUsed || 0)
      });
    });
  }

  /**
   * Record queued request
   */
  public recordQueuedRequest(): void {
    this.queuedRequests++;
    this.emit('request_queued', {
      queuedRequests: this.queuedRequests,
      timestamp: Date.now()
    });
  }

  /**
   * Record processed request
   */
  public recordProcessedRequest(): void {
    if (this.queuedRequests > 0) {
      this.queuedRequests--;
    }
    
    this.emit('request_processed', {
      queuedRequests: this.queuedRequests,
      timestamp: Date.now()
    });
  }

  /**
   * Update connection last used time
   */
  public updateConnectionUsage(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (connection) {
      connection.lastUsed = Date.now();
      connection.isActive = false; // Mark as idle after use
    }
  }

  /**
   * Get connection details by host
   */
  public getConnectionsByHost(host: string): ConnectionInfo[] {
    return Array.from(this.connections.values())
      .filter(conn => conn.host === host);
  }

  /**
   * Check if host has available connections
   */
  public hasAvailableConnectionsForHost(host: string): boolean {
    if (!this.config.enabled) {
      return true;
    }

    const hostConnections = this.getConnectionsByHost(host)
      .filter(conn => conn.isActive);
    
    return hostConnections.length < this.config.maxConnectionsPerHost;
  }

  /**
   * Wait for available connection
   */
  public async waitForAvailableConnection(host: string, timeout = 5000): Promise<boolean> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      
      const checkAvailability = () => {
        if (this.hasAvailableConnectionsForHost(host)) {
          resolve(true);
          return;
        }
        
        if (Date.now() - startTime >= timeout) {
          resolve(false);
          return;
        }
        
        setTimeout(checkAvailability, 100);
      };
      
      checkAvailability();
    });
  }

  /**
   * Generate unique connection ID
   */
  private generateConnectionId(): string {
    return `conn_${++this.connectionCounter}_${Date.now()}`;
  }

  /**
   * Get detailed pool information for debugging
   */
  public getDetailedPoolInfo(): {
    config: ConnectionPoolConfig;
    stats: PoolStats;
    connections: ConnectionInfo[];
    agentStats: {
      http: any;
      https: any;
    };
  } {
    return {
      config: this.config,
      stats: this.getPoolStats(),
      connections: Array.from(this.connections.values()),
      agentStats: {
        http: {
          maxSockets: this.httpAgent?.maxSockets,
          totalSocketCount: (this.httpAgent as any)?.totalSocketCount || 0,
          requestsCount: (this.httpAgent as any)?.requestsCount || 0
        },
        https: {
          maxSockets: this.httpsAgent?.maxSockets,
          totalSocketCount: (this.httpsAgent as any)?.totalSocketCount || 0,
          requestsCount: (this.httpsAgent as any)?.requestsCount || 0
        }
      }
    };
  }
}