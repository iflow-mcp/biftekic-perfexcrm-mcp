import { CacheKeyGenerator } from '../../../src/utils/cache/CacheKeyGenerator.js';

describe('CacheKeyGenerator', () => {
  describe('HTTP Cache Keys', () => {
    it('should generate consistent keys for same parameters', () => {
      const components = {
        method: 'GET',
        endpoint: '/api/customers',
        params: { limit: 10, page: 1 },
        headers: { 'Content-Type': 'application/json' }
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components);
      const key2 = CacheKeyGenerator.generateHttpKey(components);

      expect(key1).toBe(key2);
      expect(key1).toMatch(/^http:get:\/api\/customers:/);
    });

    it('should generate different keys for different parameters', () => {
      const components1 = {
        method: 'GET',
        endpoint: '/api/customers',
        params: { limit: 10 }
      };

      const components2 = {
        method: 'GET',
        endpoint: '/api/customers',
        params: { limit: 20 }
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components1);
      const key2 = CacheKeyGenerator.generateHttpKey(components2);

      expect(key1).not.toBe(key2);
    });

    it('should handle missing optional parameters', () => {
      const components = {
        method: 'GET',
        endpoint: '/api/customers'
      };

      const key = CacheKeyGenerator.generateHttpKey(components);

      expect(key).toMatch(/^http:get:\/api\/customers:/);
      expect(key).toBeDefined();
    });

    it('should normalize method case', () => {
      const components1 = {
        method: 'get',
        endpoint: '/api/customers'
      };

      const components2 = {
        method: 'GET',
        endpoint: '/api/customers'
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components1);
      const key2 = CacheKeyGenerator.generateHttpKey(components2);

      expect(key1).toBe(key2);
    });

    it('should normalize endpoint slashes', () => {
      const components1 = {
        method: 'GET',
        endpoint: '/api/customers/'
      };

      const components2 = {
        method: 'GET',
        endpoint: 'api/customers'
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components1);
      const key2 = CacheKeyGenerator.generateHttpKey(components2);

      expect(key1).toBe(key2);
    });

    it('should sort query parameters for consistency', () => {
      const components1 = {
        method: 'GET',
        endpoint: '/api/customers',
        params: { limit: 10, page: 1, sort: 'name' }
      };

      const components2 = {
        method: 'GET',
        endpoint: '/api/customers',
        params: { sort: 'name', page: 1, limit: 10 }
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components1);
      const key2 = CacheKeyGenerator.generateHttpKey(components2);

      expect(key1).toBe(key2);
    });

    it('should ignore certain headers for consistency', () => {
      const components1 = {
        method: 'GET',
        endpoint: '/api/customers',
        headers: { 'User-Agent': 'test1', 'Authorization': 'Bearer token' }
      };

      const components2 = {
        method: 'GET',
        endpoint: '/api/customers',
        headers: { 'User-Agent': 'test2', 'Authorization': 'Bearer token' }
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components1);
      const key2 = CacheKeyGenerator.generateHttpKey(components2);

      expect(key1).toBe(key2);
    });

    it('should include content-affecting headers', () => {
      const components1 = {
        method: 'GET',
        endpoint: '/api/customers',
        headers: { 'Accept': 'application/json' }
      };

      const components2 = {
        method: 'GET',
        endpoint: '/api/customers',
        headers: { 'Accept': 'application/xml' }
      };

      const key1 = CacheKeyGenerator.generateHttpKey(components1);
      const key2 = CacheKeyGenerator.generateHttpKey(components2);

      expect(key1).not.toBe(key2);
    });
  });

  describe('Entity Cache Keys', () => {
    it('should generate entity cache key', () => {
      const key = CacheKeyGenerator.generateEntityKey('customers', '123');
      expect(key).toBe('entity:customers:123');
    });

    it('should handle different entity types', () => {
      const customerKey = CacheKeyGenerator.generateEntityKey('customers', '123');
      const projectKey = CacheKeyGenerator.generateEntityKey('projects', '456');

      expect(customerKey).toBe('entity:customers:123');
      expect(projectKey).toBe('entity:projects:456');
      expect(customerKey).not.toBe(projectKey);
    });

    it('should normalize entity type case', () => {
      const key1 = CacheKeyGenerator.generateEntityKey('Customers', '123');
      const key2 = CacheKeyGenerator.generateEntityKey('customers', '123');

      expect(key1).toBe(key2);
    });
  });

  describe('Search Cache Keys', () => {
    it('should generate search cache key', () => {
      const filters = { active: true };
      const key = CacheKeyGenerator.generateSearchKey('customers', 'john', filters);
      
      expect(key).toMatch(/^search:customers:/);
    });

    it('should generate consistent keys for same search parameters', () => {
      const filters = { active: true };
      
      const key1 = CacheKeyGenerator.generateSearchKey('customers', 'john', filters);
      const key2 = CacheKeyGenerator.generateSearchKey('customers', 'john', filters);

      expect(key1).toBe(key2);
    });

    it('should generate different keys for different searches', () => {
      const key1 = CacheKeyGenerator.generateSearchKey('customers', 'john');
      const key2 = CacheKeyGenerator.generateSearchKey('customers', 'jane');

      expect(key1).not.toBe(key2);
    });
  });

  describe('Relationship Cache Keys', () => {
    it('should generate relationship cache key', () => {
      const key = CacheKeyGenerator.generateRelationshipKey('customers', '123', 'projects');
      expect(key).toBe('rel:customers:123:projects');
    });

    it('should handle bidirectional relationships', () => {
      const key1 = CacheKeyGenerator.generateRelationshipKey('customers', '123', 'projects');
      const key2 = CacheKeyGenerator.generateRelationshipKey('projects', '456', 'customers');

      expect(key1).not.toBe(key2);
      expect(key1).toMatch(/^rel:customers:123:projects$/);
      expect(key2).toMatch(/^rel:projects:456:customers$/);
    });
  });

  describe('Custom Field Cache Keys', () => {
    it('should generate custom field cache key', () => {
      const key = CacheKeyGenerator.generateCustomFieldKey('customers', '123');
      expect(key).toBe('cf:customers:123');
    });

    it('should handle different entity types for custom fields', () => {
      const customerKey = CacheKeyGenerator.generateCustomFieldKey('customers', '123');
      const projectKey = CacheKeyGenerator.generateCustomFieldKey('projects', '456');

      expect(customerKey).toBe('cf:customers:123');
      expect(projectKey).toBe('cf:projects:456');
      expect(customerKey).not.toBe(projectKey);
    });
  });

  describe('Entity Type Extraction', () => {
    it('should extract entity type from standard endpoints', () => {
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/customers')).toBe('customers');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/projects')).toBe('projects');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/tasks')).toBe('tasks');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/milestones')).toBe('milestones');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/contacts')).toBe('contacts');
    });

    it('should extract entity type from endpoints with IDs', () => {
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/customers/123')).toBe('customers');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/projects/456/tasks')).toBe('projects');
    });

    it('should handle endpoints with query parameters', () => {
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/customers?limit=10')).toBe('customers');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/projects/123?include=tasks')).toBe('projects');
    });

    it('should handle endpoints without /api prefix', () => {
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/customers')).toBe('customers');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('customers/123')).toBe('customers');
    });

    it('should return null for unrecognized endpoints', () => {
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/unknown')).toBeNull();
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/invalid/path')).toBeNull();
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('')).toBeNull();
    });

    it('should handle custom field endpoints', () => {
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/custom_fields')).toBe('custom_fields');
      expect(CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/custom_fields/123')).toBe('custom_fields');
    });
  });

  describe('Hash Generation', () => {
    it('should generate consistent hashes for same input', () => {
      const data = { param1: 'value1', param2: 'value2' };
      
      const hash1 = (CacheKeyGenerator as any).generateHash(JSON.stringify(data));
      const hash2 = (CacheKeyGenerator as any).generateHash(JSON.stringify(data));

      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(16); // SHA256 truncated to 16 characters
    });

    it('should generate different hashes for different input', () => {
      const data1 = { param: 'value1' };
      const data2 = { param: 'value2' };
      
      const hash1 = (CacheKeyGenerator as any).generateHash(JSON.stringify(data1));
      const hash2 = (CacheKeyGenerator as any).generateHash(JSON.stringify(data2));

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty parameters', () => {
      const components = {
        method: 'GET',
        endpoint: '/api/customers',
        params: {},
        headers: {}
      };

      const key = CacheKeyGenerator.generateHttpKey(components);
      expect(key).toBeDefined();
      expect(key).toMatch(/^http:get:\/api\/customers:/);
    });

    it('should handle nested parameters', () => {
      const components = {
        method: 'GET',
        endpoint: '/api/customers',
        params: {
          filter: {
            status: 'active',
            type: 'individual'
          },
          sort: ['name', 'created_at']
        }
      };

      const key = CacheKeyGenerator.generateHttpKey(components);
      expect(key).toBeDefined();
    });

    it('should handle special characters in parameters', () => {
      const components = {
        method: 'GET',
        endpoint: '/api/customers',
        params: {
          search: 'John & Jane Doe',
          email: 'test@example.com'
        }
      };

      const key = CacheKeyGenerator.generateHttpKey(components);
      expect(key).toBeDefined();
    });

    it('should handle null and undefined values', () => {
      const components = {
        method: 'GET',
        endpoint: '/api/customers',
        params: {
          filter: null,
          sort: undefined,
          limit: 10
        }
      };

      const key = CacheKeyGenerator.generateHttpKey(components);
      expect(key).toBeDefined();
    });
  });
});