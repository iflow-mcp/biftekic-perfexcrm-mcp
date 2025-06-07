/**
 * Token bucket rate limiter implementation
 * Provides smooth rate limiting with burst capability
 */

import { EventEmitter } from 'events';
import { 
  IRateLimiter, 
  RateLimitConfig, 
  RateLimitResult, 
  RateLimitStats, 
  QueuedRequest, 
  RequestPriority,
  ViolationType,
  DEFAULT_RATE_LIMIT_CONFIG
} from '../../types/rateLimit.js';

export class TokenBucketRateLimiter extends EventEmitter implements IRateLimiter {
  private config: RateLimitConfig;
  private tokens: number;
  private lastRefill: number;
  private requestQueue: QueuedRequest[] = [];
  private stats: RateLimitStats;
  private processingQueue = false;
  
  // Time windows for tracking requests
  private requestTimestamps: {
    second: number[];
    minute: number[];
    hour: number[];
  } = {
    second: [],
    minute: [],
    hour: []
  };

  constructor(config: Partial<RateLimitConfig> = {}) {
    super();
    this.config = { ...DEFAULT_RATE_LIMIT_CONFIG, ...config };
    this.tokens = this.config.burstLimit;
    this.lastRefill = Date.now();
    
    this.stats = {
      totalRequests: 0,
      rejectedRequests: 0,
      queuedRequests: 0,
      averageWaitTime: 0,
      currentQueueSize: 0,
      requestsInLastSecond: 0,
      requestsInLastMinute: 0,
      requestsInLastHour: 0,
      resetTime: new Date(Date.now() + 3600000) // Next hour
    };

    // Start token refill timer
    this.startTokenRefill();
    
    // Start queue processing
    this.processQueue();
  }

  /**
   * Check if request is allowed under rate limits
   */
  public async checkLimit(_request: { 
    method: string; 
    url: string; 
    priority?: RequestPriority 
  }): Promise<RateLimitResult> {
    if (!this.config.enabled) {
      return { allowed: true };
    }

    this.cleanupOldTimestamps();
    
    // Check various rate limits
    const violations = this.checkRateLimitViolations();
    
    if (violations.length > 0) {
      const retryAfter = Math.max(...violations.map(v => v.retryAfter));
      
      // Emit limit exceeded events
      violations.forEach(violation => {
        this.emit('limit_exceeded', violation);
      });
      
      return {
        allowed: false,
        retryAfter,
        estimatedWaitTime: retryAfter
      };
    }

    // Check if we have tokens available
    if (this.tokens > 0) {
      return { allowed: true };
    }

    // No tokens available, check queue capacity
    if (this.requestQueue.length >= this.config.queueSize) {
      this.stats.rejectedRequests++;
      this.emit('queue_full', { 
        queueSize: this.requestQueue.length,
        timestamp: Date.now()
      });
      
      return {
        allowed: false,
        retryAfter: this.calculateRetryAfter(),
        estimatedWaitTime: this.estimateQueueWaitTime()
      };
    }

    // Can be queued
    return {
      allowed: false,
      queuePosition: this.requestQueue.length + 1,
      estimatedWaitTime: this.estimateQueueWaitTime()
    };
  }

  /**
   * Execute request with rate limiting
   */
  public async executeWithLimit<T>(
    requestFn: () => Promise<T>,
    options: { priority?: RequestPriority; timeout?: number } = {}
  ): Promise<T> {
    // If rate limiting is disabled, execute immediately
    if (!this.config.enabled) {
      return requestFn();
    }

    const requestId = this.generateRequestId();
    const priority = options.priority || RequestPriority.NORMAL;
    const timeout = options.timeout || this.config.timeoutMs;

    return new Promise<T>((resolve, reject) => {
      const queuedRequest: QueuedRequest = {
        id: requestId,
        method: 'EXECUTE',
        url: 'rate-limited-request',
        timestamp: Date.now(),
        priority: this.mapPriorityToString(priority),
        resolve: async (_value) => {
          try {
            const result = await requestFn();
            resolve(result);
          } catch (error) {
            reject(error);
          }
        },
        reject
      };

      // Set timeout
      if (timeout > 0) {
        queuedRequest.timeoutId = setTimeout(() => {
          this.removeFromQueue(requestId);
          reject(new Error(`Request timeout after ${timeout}ms`));
        }, timeout);
      }

      // Check for rate limit violations first
      this.cleanupOldTimestamps();
      const violations = this.checkRateLimitViolations();
      
      if (violations.length > 0) {
        // Emit limit exceeded events
        violations.forEach(violation => {
          this.emit('limit_exceeded', violation);
        });
      }

      // Try immediate execution if tokens available
      if (this.tokens > 0 && this.requestQueue.length === 0) {
        this.consumeToken();
        this.recordRequest();
        this.clearTimeout(queuedRequest.timeoutId);
        queuedRequest.resolve(undefined);
        return;
      }

      // Add to queue
      this.addToQueue(queuedRequest);
      this.stats.queuedRequests++;
      
      this.emit('request_queued', {
        requestId,
        queuePosition: this.requestQueue.length,
        estimatedWaitTime: this.estimateQueueWaitTime()
      });
    });
  }

  /**
   * Get current rate limit statistics
   */
  public getStats(): RateLimitStats {
    this.cleanupOldTimestamps();
    
    return {
      ...this.stats,
      currentQueueSize: this.requestQueue.length,
      requestsInLastSecond: this.requestTimestamps.second.length,
      requestsInLastMinute: this.requestTimestamps.minute.length,
      requestsInLastHour: this.requestTimestamps.hour.length
    };
  }

  /**
   * Reset rate limiter state
   */
  public reset(): void {
    this.tokens = this.config.burstLimit;
    this.lastRefill = Date.now();
    this.requestQueue = [];
    this.requestTimestamps = { second: [], minute: [], hour: [] };
    
    this.stats = {
      totalRequests: 0,
      rejectedRequests: 0,
      queuedRequests: 0,
      averageWaitTime: 0,
      currentQueueSize: 0,
      requestsInLastSecond: 0,
      requestsInLastMinute: 0,
      requestsInLastHour: 0,
      resetTime: new Date(Date.now() + 3600000)
    };
  }

  /**
   * Configure rate limiter
   */
  public configure(config: Partial<RateLimitConfig>): void {
    const oldConfig = { ...this.config };
    this.config = { ...this.config, ...config };
    
    // Adjust tokens if burst limit changed
    if (config.burstLimit && config.burstLimit !== oldConfig.burstLimit) {
      this.tokens = Math.min(this.tokens, config.burstLimit);
    }

    this.emit('config_updated', { oldConfig, newConfig: this.config });
  }

  /**
   * Start token refill process
   */
  private startTokenRefill(): void {
    setInterval(() => {
      this.refillTokens();
    }, 100); // Refill every 100ms for smooth rate limiting
  }

  /**
   * Refill tokens based on configured rate
   */
  private refillTokens(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const tokensToAdd = (timePassed / 1000) * this.config.requestsPerSecond;
    
    this.tokens = Math.min(this.config.burstLimit, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }

  /**
   * Consume a token
   */
  private consumeToken(): void {
    if (this.tokens > 0) {
      this.tokens -= 1;
    }
  }

  /**
   * Record request for rate limit tracking
   */
  private recordRequest(): void {
    const now = Date.now();
    this.requestTimestamps.second.push(now);
    this.requestTimestamps.minute.push(now);
    this.requestTimestamps.hour.push(now);
    this.stats.totalRequests++;
  }

  /**
   * Process request queue
   */
  private async processQueue(): Promise<void> {
    if (this.processingQueue) return;
    this.processingQueue = true;

    setInterval(() => {
      if (this.requestQueue.length === 0 || this.tokens <= 0) {
        return;
      }

      // Sort queue by priority and timestamp
      this.requestQueue.sort((a, b) => {
        const priorityDiff = this.getPriorityValue(b.priority) - this.getPriorityValue(a.priority);
        if (priorityDiff !== 0) return priorityDiff;
        return a.timestamp - b.timestamp;
      });

      const request = this.requestQueue.shift();
      if (request) {
        this.consumeToken();
        this.recordRequest();
        this.stats.currentQueueSize = this.requestQueue.length;
        
        // Calculate wait time
        const waitTime = Date.now() - request.timestamp;
        this.updateAverageWaitTime(waitTime);
        
        this.clearTimeout(request.timeoutId);
        
        this.emit('request_executed', {
          requestId: request.id,
          waitTime,
          queueSize: this.requestQueue.length
        });
        
        request.resolve(undefined);
      }
    }, 10); // Check queue every 10ms
  }

  /**
   * Add request to queue with priority sorting
   */
  private addToQueue(request: QueuedRequest): void {
    // Check if queue is full
    if (this.requestQueue.length >= this.config.queueSize) {
      this.clearTimeout(request.timeoutId);
      request.reject(new Error('Rate limit queue is full'));
      return;
    }

    this.requestQueue.push(request);
    this.stats.currentQueueSize = this.requestQueue.length;
  }

  /**
   * Remove request from queue
   */
  private removeFromQueue(requestId: string): void {
    const index = this.requestQueue.findIndex(req => req.id === requestId);
    if (index !== -1) {
      const request = this.requestQueue.splice(index, 1)[0];
      this.clearTimeout(request.timeoutId);
      this.stats.currentQueueSize = this.requestQueue.length;
    }
  }

  /**
   * Check for rate limit violations
   */
  private checkRateLimitViolations() {
    const violations = [];
    const now = Date.now();

    // Check requests per second
    if (this.requestTimestamps.second.length >= this.config.requestsPerSecond) {
      violations.push({
        type: ViolationType.REQUESTS_PER_SECOND,
        limit: this.config.requestsPerSecond,
        current: this.requestTimestamps.second.length,
        timestamp: now,
        retryAfter: 1000 // Wait 1 second
      });
    }

    // Check requests per minute
    if (this.requestTimestamps.minute.length >= this.config.requestsPerMinute) {
      violations.push({
        type: ViolationType.REQUESTS_PER_MINUTE,
        limit: this.config.requestsPerMinute,
        current: this.requestTimestamps.minute.length,
        timestamp: now,
        retryAfter: 60000 // Wait 1 minute
      });
    }

    // Check requests per hour
    if (this.requestTimestamps.hour.length >= this.config.requestsPerHour) {
      violations.push({
        type: ViolationType.REQUESTS_PER_HOUR,
        limit: this.config.requestsPerHour,
        current: this.requestTimestamps.hour.length,
        timestamp: now,
        retryAfter: 3600000 // Wait 1 hour
      });
    }

    return violations;
  }

  /**
   * Clean up old timestamps outside time windows
   */
  private cleanupOldTimestamps(): void {
    const now = Date.now();
    
    // Remove timestamps older than 1 second
    this.requestTimestamps.second = this.requestTimestamps.second.filter(
      timestamp => now - timestamp < 1000
    );
    
    // Remove timestamps older than 1 minute
    this.requestTimestamps.minute = this.requestTimestamps.minute.filter(
      timestamp => now - timestamp < 60000
    );
    
    // Remove timestamps older than 1 hour
    this.requestTimestamps.hour = this.requestTimestamps.hour.filter(
      timestamp => now - timestamp < 3600000
    );
  }

  /**
   * Calculate retry after time
   */
  private calculateRetryAfter(): number {
    if (this.tokens <= 0) {
      return Math.ceil((1 / this.config.requestsPerSecond) * 1000);
    }
    return 0;
  }

  /**
   * Estimate queue wait time
   */
  private estimateQueueWaitTime(): number {
    if (this.requestQueue.length === 0) return 0;
    
    const tokensPerSecond = this.config.requestsPerSecond;
    const estimatedSeconds = this.requestQueue.length / tokensPerSecond;
    return estimatedSeconds * 1000;
  }

  /**
   * Update average wait time
   */
  private updateAverageWaitTime(waitTime: number): void {
    const alpha = 0.1; // Exponential moving average factor
    this.stats.averageWaitTime = 
      this.stats.averageWaitTime * (1 - alpha) + waitTime * alpha;
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Map priority enum to string
   */
  private mapPriorityToString(priority: RequestPriority): 'low' | 'normal' | 'high' {
    switch (priority) {
      case RequestPriority.LOW: return 'low';
      case RequestPriority.HIGH: return 'high';
      default: return 'normal';
    }
  }

  /**
   * Get numeric priority value for sorting
   */
  private getPriorityValue(priority: 'low' | 'normal' | 'high'): number {
    switch (priority) {
      case 'high': return 2;
      case 'normal': return 1;
      case 'low': return 0;
      default: return 1;
    }
  }

  /**
   * Clear timeout safely
   */
  private clearTimeout(timeoutId?: NodeJS.Timeout): void {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}