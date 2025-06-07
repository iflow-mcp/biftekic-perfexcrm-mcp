import { PerfexTool } from '../ToolRegistry.js';
import { CacheManager } from '../../utils/cache/CacheManager.js';
import { CachedPerfexHttpClient } from '../../clients/CachedPerfexHttpClient.js';
import { 
  InvalidationPattern,
  CacheEventType
} from '../../types/cache.js';

export class CacheTools {
  private static cacheManager = CacheManager.getInstance();
  private static httpClient = CachedPerfexHttpClient.getInstance();

  public static getTools(): PerfexTool[] {
    return [
      CacheTools.createGetCacheStatsTool(),
      CacheTools.createClearCacheTool(),
      CacheTools.createInvalidateCacheKeyTool(),
      CacheTools.createInvalidateCachePatternTool(),
      CacheTools.createInvalidateEntityCacheTool(),
      CacheTools.createConfigureCacheTool(),
      CacheTools.createPreloadCacheTool(),
      CacheTools.createGetCacheConfigTool(),
      CacheTools.createRefreshCacheEndpointTool(),
      CacheTools.createListCacheKeysTool(),
    ];
  }

  private static createGetCacheStatsTool(): PerfexTool {
    return {
      name: 'perfex_get_cache_stats',
      description: 'Get comprehensive cache statistics including hit rate, size, and performance metrics',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      handler: async () => {
        try {
          const stats = await CacheTools.cacheManager.getStats();
          
          return {
            status: true,
            data: {
              cache_enabled: CacheTools.cacheManager.isEnabled(),
              statistics: stats,
              performance: {
                hit_rate_percentage: Math.round(stats.hitRate * 100 * 100) / 100,
                total_requests: stats.totalHits + stats.totalMisses,
                cache_efficiency: stats.totalHits > 0 ? 'Good' : 'Poor',
                memory_usage_mb: Math.round(stats.totalSizeBytes / 1024 / 1024 * 100) / 100
              }
            },
            message: `Cache contains ${stats.totalEntries} entries with ${Math.round(stats.hitRate * 100)}% hit rate`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to get cache statistics',
            details: error
          };
        }
      },
    };
  }

  private static createClearCacheTool(): PerfexTool {
    return {
      name: 'perfex_clear_cache',
      description: 'Clear all cache entries',
      inputSchema: {
        type: 'object',
        properties: {
          confirm: {
            type: 'boolean',
            description: 'Confirmation flag to prevent accidental cache clearing',
            default: false
          }
        },
        required: ['confirm'],
        additionalProperties: false,
      },
      handler: async (args: { confirm: boolean }) => {
        try {
          if (!args.confirm) {
            return {
              status: false,
              error: 'Cache clear requires confirmation flag set to true',
              details: 'This operation will remove all cached data and cannot be undone'
            };
          }

          const statsBefore = await CacheTools.cacheManager.getStats();
          await CacheTools.cacheManager.clear();
          
          return {
            status: true,
            data: {
              entries_cleared: statsBefore.totalEntries,
              memory_freed_mb: Math.round(statsBefore.totalSizeBytes / 1024 / 1024 * 100) / 100
            },
            message: `Cleared ${statsBefore.totalEntries} cache entries`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to clear cache',
            details: error
          };
        }
      },
    };
  }

  private static createInvalidateCacheKeyTool(): PerfexTool {
    return {
      name: 'perfex_invalidate_cache_key',
      description: 'Invalidate a specific cache key',
      inputSchema: {
        type: 'object',
        properties: {
          cache_key: {
            type: 'string',
            description: 'The specific cache key to invalidate',
            minLength: 1
          }
        },
        required: ['cache_key'],
        additionalProperties: false,
      },
      handler: async (args: { cache_key: string }) => {
        try {
          const deleted = await CacheTools.cacheManager.delete(args.cache_key);
          
          return {
            status: true,
            data: {
              key: args.cache_key,
              was_cached: deleted,
              action: deleted ? 'removed' : 'not_found'
            },
            message: deleted ? 
              `Cache key '${args.cache_key}' was invalidated` :
              `Cache key '${args.cache_key}' was not found in cache`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to invalidate cache key',
            details: error
          };
        }
      },
    };
  }

  private static createInvalidateCachePatternTool(): PerfexTool {
    return {
      name: 'perfex_invalidate_cache_pattern',
      description: 'Invalidate cache entries matching a pattern',
      inputSchema: {
        type: 'object',
        properties: {
          pattern: {
            type: 'string',
            description: 'Pattern to match cache keys',
            minLength: 1
          },
          strategy: {
            type: 'string',
            description: 'Pattern matching strategy',
            enum: ['exact', 'prefix', 'regex'],
            default: 'prefix'
          },
          reason: {
            type: 'string',
            description: 'Reason for invalidation',
            default: 'Manual pattern invalidation'
          }
        },
        required: ['pattern'],
        additionalProperties: false,
      },
      handler: async (args: { 
        pattern: string; 
        strategy?: 'exact' | 'prefix' | 'regex';
        reason?: string;
      }) => {
        try {
          const invalidationPattern: InvalidationPattern = {
            pattern: args.pattern,
            strategy: args.strategy || 'prefix',
            reason: args.reason || 'Manual pattern invalidation'
          };

          const invalidatedCount = await CacheTools.cacheManager.invalidate(invalidationPattern);
          
          return {
            status: true,
            data: {
              pattern: args.pattern,
              strategy: invalidationPattern.strategy,
              invalidated_count: invalidatedCount,
              reason: invalidationPattern.reason
            },
            message: `Invalidated ${invalidatedCount} cache entries matching pattern '${args.pattern}'`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to invalidate cache pattern',
            details: error
          };
        }
      },
    };
  }

  private static createInvalidateEntityCacheTool(): PerfexTool {
    return {
      name: 'perfex_invalidate_entity_cache',
      description: 'Invalidate all cache entries related to a specific entity',
      inputSchema: {
        type: 'object',
        properties: {
          entity_type: {
            type: 'string',
            description: 'Type of entity (customer, project, task, etc.)',
            minLength: 1
          },
          entity_id: {
            type: 'string',
            description: 'ID of the specific entity to invalidate',
            minLength: 1
          }
        },
        required: ['entity_type', 'entity_id'],
        additionalProperties: false,
      },
      handler: async (args: { entity_type: string; entity_id: string }) => {
        try {
          const invalidatedCount = await CacheTools.httpClient.invalidateEntityCache(
            args.entity_type,
            args.entity_id
          );
          
          return {
            status: true,
            data: {
              entity_type: args.entity_type,
              entity_id: args.entity_id,
              invalidated_count: invalidatedCount
            },
            message: `Invalidated ${invalidatedCount} cache entries for ${args.entity_type}:${args.entity_id}`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to invalidate entity cache',
            details: error
          };
        }
      },
    };
  }

  private static createConfigureCacheTool(): PerfexTool {
    return {
      name: 'perfex_configure_cache',
      description: 'Update cache configuration settings',
      inputSchema: {
        type: 'object',
        properties: {
          enabled: {
            type: 'boolean',
            description: 'Enable or disable caching'
          },
          default_ttl_ms: {
            type: 'number',
            description: 'Default TTL in milliseconds',
            minimum: 1000,
            maximum: 3600000
          },
          max_entries: {
            type: 'number',
            description: 'Maximum number of cache entries',
            minimum: 10,
            maximum: 100000
          },
          cleanup_interval_ms: {
            type: 'number',
            description: 'Cleanup interval in milliseconds',
            minimum: 1000,
            maximum: 300000
          }
        },
        additionalProperties: false,
      },
      handler: async (args: {
        enabled?: boolean;
        default_ttl_ms?: number;
        max_entries?: number;
        cleanup_interval_ms?: number;
      }) => {
        try {
          const oldConfig = CacheTools.cacheManager.getConfig();
          
          CacheTools.cacheManager.configure({
            enabled: args.enabled,
            defaultTtlMs: args.default_ttl_ms,
            maxEntries: args.max_entries,
            cleanupIntervalMs: args.cleanup_interval_ms
          });

          const newConfig = CacheTools.cacheManager.getConfig();
          
          return {
            status: true,
            data: {
              old_config: oldConfig,
              new_config: newConfig,
              changes_applied: Object.keys(args).length
            },
            message: 'Cache configuration updated successfully'
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to configure cache',
            details: error
          };
        }
      },
    };
  }

  private static createPreloadCacheTool(): PerfexTool {
    return {
      name: 'perfex_preload_cache',
      description: 'Preload cache with common data to improve performance',
      inputSchema: {
        type: 'object',
        properties: {
          entities: {
            type: 'array',
            description: 'List of entities to preload',
            items: {
              type: 'string',
              enum: ['customers', 'projects', 'tasks', 'milestones', 'contacts', 'custom_fields']
            },
            default: ['customers', 'projects']
          },
          limit: {
            type: 'number',
            description: 'Limit number of entities to preload per type',
            minimum: 1,
            maximum: 1000,
            default: 100
          }
        },
        additionalProperties: false,
      },
      handler: async (args: { entities?: string[]; limit?: number }) => {
        try {
          const entities = args.entities || ['customers', 'projects'];
          const limit = args.limit || 100;
          
          const preloadTasks = entities.map(entityType => ({
            type: entityType,
            endpoint: `/api/${entityType}`,
            params: { limit }
          }));

          await CacheTools.httpClient.preloadCache(preloadTasks);
          
          return {
            status: true,
            data: {
              preloaded_entities: entities,
              limit_per_entity: limit,
              total_endpoints: preloadTasks.length
            },
            message: `Preloaded cache for ${entities.length} entity types`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to preload cache',
            details: error
          };
        }
      },
    };
  }

  private static createGetCacheConfigTool(): PerfexTool {
    return {
      name: 'perfex_get_cache_config',
      description: 'Get current cache configuration',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      handler: async () => {
        try {
          const config = CacheTools.cacheManager.getConfig();
          
          return {
            status: true,
            data: {
              configuration: config,
              status: {
                enabled: config.enabled,
                performance_mode: config.defaultTtlMs < 60000 ? 'aggressive' : 'conservative',
                memory_limit: `${Math.round(config.maxEntries * 1024 / 1024)} MB (estimated)`
              }
            },
            message: `Cache is ${config.enabled ? 'enabled' : 'disabled'}`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to get cache configuration',
            details: error
          };
        }
      },
    };
  }

  private static createRefreshCacheEndpointTool(): PerfexTool {
    return {
      name: 'perfex_refresh_cache_endpoint',
      description: 'Force refresh cache for a specific API endpoint',
      inputSchema: {
        type: 'object',
        properties: {
          endpoint: {
            type: 'string',
            description: 'API endpoint to refresh (e.g., /api/customers)',
            minLength: 1
          },
          params: {
            type: 'object',
            description: 'Query parameters for the endpoint',
            additionalProperties: true
          }
        },
        required: ['endpoint'],
        additionalProperties: false,
      },
      handler: async (args: { endpoint: string; params?: any }) => {
        try {
          const response = await CacheTools.httpClient.refreshCache(
            args.endpoint,
            { params: args.params }
          );
          
          return {
            status: true,
            data: {
              endpoint: args.endpoint,
              params: args.params,
              refreshed: true,
              response_size: JSON.stringify(response).length
            },
            message: `Cache refreshed for endpoint '${args.endpoint}'`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to refresh cache endpoint',
            details: error
          };
        }
      },
    };
  }

  private static createListCacheKeysTool(): PerfexTool {
    return {
      name: 'perfex_list_cache_keys',
      description: 'List all current cache keys with optional filtering',
      inputSchema: {
        type: 'object',
        properties: {
          prefix_filter: {
            type: 'string',
            description: 'Filter keys by prefix (e.g., "http:", "entity:")'
          },
          limit: {
            type: 'number',
            description: 'Maximum number of keys to return',
            minimum: 1,
            maximum: 1000,
            default: 100
          }
        },
        additionalProperties: false,
      },
      handler: async (args: { prefix_filter?: string; limit?: number }) => {
        try {
          const storage = CacheTools.cacheManager.getStorage();
          let keys = await storage.keys();
          
          // Apply prefix filter if specified
          if (args.prefix_filter) {
            keys = keys.filter(key => key.startsWith(args.prefix_filter!));
          }
          
          // Apply limit
          const limit = args.limit || 100;
          const limitedKeys = keys.slice(0, limit);
          
          // Categorize keys
          const categorized = {
            http_cache: keys.filter(k => k.startsWith('http:')).length,
            entity_cache: keys.filter(k => k.startsWith('entity:')).length,
            search_cache: keys.filter(k => k.startsWith('search:')).length,
            relationship_cache: keys.filter(k => k.startsWith('rel:')).length,
            custom_field_cache: keys.filter(k => k.startsWith('cf:')).length,
            other: keys.filter(k => !k.match(/^(http|entity|search|rel|cf):/)).length
          };
          
          return {
            status: true,
            data: {
              total_keys: keys.length,
              displayed_keys: limitedKeys.length,
              prefix_filter: args.prefix_filter,
              categorized_counts: categorized,
              keys: limitedKeys
            },
            message: `Found ${keys.length} cache keys${args.prefix_filter ? ` with prefix '${args.prefix_filter}'` : ''}`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to list cache keys',
            details: error
          };
        }
      },
    };
  }
}