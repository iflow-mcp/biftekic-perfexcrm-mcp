import { ToolRegistry } from '../ToolRegistry.js';
import { CacheTools } from './cacheTools.js';

export function registerCacheTools(registry: ToolRegistry): void {
  const tools = CacheTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { CacheTools };
export * from '../../types/cache.js';
export * from '../../utils/cache/CacheManager.js';
export * from '../../utils/cache/InMemoryCache.js';
export * from '../../utils/cache/CacheKeyGenerator.js';
export * from '../../clients/CachedPerfexHttpClient.js';