/**
 * Cache key generation strategies for PerfexCRM API requests
 * Provides consistent and collision-resistant cache keys
 */

import { createHash } from 'crypto';
import {
  CacheKeyComponents,
  CACHE_KEY_PREFIXES
} from '../../types/cache.js';

export class CacheKeyGenerator {
  /**
   * Generate a cache key for HTTP requests
   */
  static generateHttpKey(components: CacheKeyComponents): string {
    const { method, endpoint, queryParams, headers, body } = components;
    
    // Normalize endpoint (remove leading/trailing slashes)
    const normalizedEndpoint = endpoint.replace(/^\/+|\/+$/g, '');
    
    // Sort query parameters for consistency
    const sortedParams = queryParams ? this.sortObject(queryParams) : {};
    
    // Include only relevant headers (exclude auth tokens, timestamps, etc.)
    const relevantHeaders = headers ? this.filterRelevantHeaders(headers) : {};
    
    // Create hash input
    const hashInput = {
      method: method.toUpperCase(),
      endpoint: normalizedEndpoint,
      params: sortedParams,
      headers: relevantHeaders,
      body: body ? this.normalizeBody(body) : null
    };
    
    const serialized = JSON.stringify(hashInput);
    const hash = createHash('sha256').update(serialized).digest('hex').substring(0, 16);
    
    return `${CACHE_KEY_PREFIXES.HTTP_RESPONSE}${method.toLowerCase()}:${normalizedEndpoint}:${hash}`;
  }

  /**
   * Generate a cache key for entity data
   */
  static generateEntityKey(entityType: string, entityId: string, operation?: string): string {
    const normalizedType = entityType.toLowerCase();
    const normalizedId = entityId.toString();
    const normalizedOp = operation ? `:${operation.toLowerCase()}` : '';
    
    return `${CACHE_KEY_PREFIXES.ENTITY}${normalizedType}:${normalizedId}${normalizedOp}`;
  }

  /**
   * Generate a cache key for search results
   */
  static generateSearchKey(entityType: string, searchTerm: string, filters?: Record<string, any>): string {
    const normalizedType = entityType.toLowerCase();
    const normalizedTerm = searchTerm.toLowerCase().trim();
    
    let keyComponents = `${normalizedType}:${normalizedTerm}`;
    
    if (filters && Object.keys(filters).length > 0) {
      const sortedFilters = this.sortObject(filters);
      const filtersHash = createHash('md5').update(JSON.stringify(sortedFilters)).digest('hex').substring(0, 8);
      keyComponents += `:${filtersHash}`;
    }
    
    return `${CACHE_KEY_PREFIXES.SEARCH}${keyComponents}`;
  }

  /**
   * Generate a cache key for relationship data
   */
  static generateRelationshipKey(
    sourceType: string, 
    sourceId: string, 
    relationshipType?: string,
    targetType?: string
  ): string {
    const normalizedSource = `${sourceType.toLowerCase()}:${sourceId}`;
    const relationshipPart = relationshipType ? `:${relationshipType.toLowerCase()}` : '';
    const targetPart = targetType ? `:${targetType.toLowerCase()}` : '';
    
    return `${CACHE_KEY_PREFIXES.RELATIONSHIP}${normalizedSource}${relationshipPart}${targetPart}`;
  }

  /**
   * Generate a cache key for custom field data
   */
  static generateCustomFieldKey(
    entityType: string, 
    entityId?: string, 
    fieldId?: string,
    operation: 'definitions' | 'values' = 'values'
  ): string {
    const normalizedType = entityType.toLowerCase();
    let keyComponents = `${normalizedType}:${operation}`;
    
    if (entityId) {
      keyComponents += `:${entityId}`;
    }
    
    if (fieldId) {
      keyComponents += `:${fieldId}`;
    }
    
    return `${CACHE_KEY_PREFIXES.CUSTOM_FIELD}${keyComponents}`;
  }

  /**
   * Generate a cache key for metadata
   */
  static generateMetadataKey(category: string, subcategory?: string): string {
    const normalizedCategory = category.toLowerCase();
    const subcategoryPart = subcategory ? `:${subcategory.toLowerCase()}` : '';
    
    return `${CACHE_KEY_PREFIXES.METADATA}${normalizedCategory}${subcategoryPart}`;
  }

  /**
   * Extract entity type from endpoint
   */
  static extractEntityTypeFromEndpoint(endpoint: string): string | null {
    // Remove /api/ prefix and extract first path segment
    const cleanEndpoint = endpoint.replace(/^\/api\//, '');
    const segments = cleanEndpoint.split('/');
    
    if (segments.length === 0) {
      return null;
    }
    
    // Handle common patterns
    const firstSegment = segments[0].toLowerCase();
    
    // Map plural forms to singular
    const entityMap: Record<string, string> = {
      'customers': 'customer',
      'projects': 'project',
      'tasks': 'task',
      'milestones': 'milestone',
      'contacts': 'contact',
      'custom_fields': 'custom_field'
    };
    
    return entityMap[firstSegment] || firstSegment;
  }

  /**
   * Check if a key matches a pattern
   */
  static matchesPattern(key: string, pattern: string, strategy: 'exact' | 'prefix' | 'regex'): boolean {
    switch (strategy) {
      case 'exact':
        return key === pattern;
      
      case 'prefix':
        return key.startsWith(pattern);
      
      case 'regex':
        try {
          const regex = new RegExp(pattern);
          return regex.test(key);
        } catch {
          return false;
        }
      
      default:
        return false;
    }
  }

  /**
   * Generate invalidation patterns for entity mutations
   */
  static generateInvalidationPatterns(entityType: string, entityId: string): string[] {
    const patterns: string[] = [];
    
    // Invalidate specific entity
    patterns.push(`${CACHE_KEY_PREFIXES.ENTITY}${entityType.toLowerCase()}:${entityId}`);
    
    // Invalidate entity lists
    patterns.push(`${CACHE_KEY_PREFIXES.HTTP_RESPONSE}get:${entityType.toLowerCase()}`);
    
    // Invalidate search results for this entity type
    patterns.push(`${CACHE_KEY_PREFIXES.SEARCH}${entityType.toLowerCase()}:`);
    
    // Invalidate relationships involving this entity
    patterns.push(`${CACHE_KEY_PREFIXES.RELATIONSHIP}${entityType.toLowerCase()}:${entityId}`);
    patterns.push(`${CACHE_KEY_PREFIXES.RELATIONSHIP}.*:${entityType.toLowerCase()}:${entityId}`);
    
    return patterns;
  }

  /**
   * Sort object keys for consistent serialization
   */
  private static sortObject(obj: Record<string, any>): Record<string, any> {
    const sorted: Record<string, any> = {};
    const keys = Object.keys(obj).sort();
    
    for (const key of keys) {
      const value = obj[key];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        sorted[key] = this.sortObject(value);
      } else {
        sorted[key] = value;
      }
    }
    
    return sorted;
  }

  /**
   * Filter headers to include only cache-relevant ones
   */
  private static filterRelevantHeaders(headers: Record<string, string>): Record<string, string> {
    const relevantHeaders: Record<string, string> = {};
    const includedHeaders = ['content-type', 'accept', 'accept-language'];
    
    for (const [key, value] of Object.entries(headers)) {
      const lowerKey = key.toLowerCase();
      if (includedHeaders.includes(lowerKey)) {
        relevantHeaders[lowerKey] = value.toLowerCase();
      }
    }
    
    return relevantHeaders;
  }

  /**
   * Normalize request body for consistent hashing
   */
  private static normalizeBody(body: any): any {
    if (typeof body === 'string') {
      try {
        return JSON.parse(body);
      } catch {
        return body;
      }
    }
    
    if (body && typeof body === 'object') {
      return this.sortObject(body);
    }
    
    return body;
  }

  /**
   * Validate cache key format
   */
  static validateKey(key: string): boolean {
    // Check if key starts with a valid prefix
    const validPrefixes = Object.values(CACHE_KEY_PREFIXES);
    const hasValidPrefix = validPrefixes.some(prefix => key.startsWith(prefix));
    
    if (!hasValidPrefix) {
      return false;
    }
    
    // Check key length (reasonable limits)
    if (key.length < 5 || key.length > 250) {
      return false;
    }
    
    // Check for invalid characters
    const invalidChars = /[<>:"|?*\x00-\x1f]/;
    if (invalidChars.test(key)) {
      return false;
    }
    
    return true;
  }

  /**
   * Parse cache key to extract components
   */
  static parseKey(key: string): {
    prefix: string;
    type: string;
    components: string[];
  } | null {
    // Find matching prefix
    let prefix = '';
    let remainingKey = key;
    
    for (const [, prefixValue] of Object.entries(CACHE_KEY_PREFIXES)) {
      if (key.startsWith(prefixValue)) {
        prefix = prefixValue;
        remainingKey = key.substring(prefixValue.length);
        break;
      }
    }
    
    if (!prefix) {
      return null;
    }
    
    const components = remainingKey.split(':');
    const type = components[0] || '';
    
    return {
      prefix,
      type,
      components
    };
  }
}