/**
 * Tests for SearchEngine
 */

import { SearchEngine } from '../../../src/utils/search/SearchEngine.js';
import { 
  SearchQuery,
  SearchOperator,
  LogicalOperator,
  SortDirection 
} from '../../../src/types/search.js';

// Mock dependencies
jest.mock('../../../src/clients/RateLimitedPerfexHttpClient.js', () => ({
  RateLimitedPerfexHttpClient: {
    getInstance: jest.fn().mockReturnValue({
      get: jest.fn()
    })
  }
}));

jest.mock('../../../src/utils/cache/CacheManager.js', () => ({
  CacheManager: {
    getInstance: jest.fn().mockReturnValue({
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(true),
      clear: jest.fn().mockResolvedValue(true)
    })
  }
}));

jest.mock('../../../src/errors/ErrorHandler.js', () => ({
  ErrorHandler: {
    handle: jest.fn()
  }
}));

describe('SearchEngine', () => {
  let searchEngine: SearchEngine;
  let mockHttpClient: any;
  let mockCacheManager: any;

  beforeEach(() => {
    jest.clearAllMocks();
    searchEngine = SearchEngine.getInstance();
    
    // Access private properties for testing
    mockHttpClient = (searchEngine as any).httpClient;
    mockCacheManager = (searchEngine as any).cacheManager;
  });

  afterEach(() => {
    // Reset singleton instance
    (SearchEngine as any).instance = undefined;
  });

  describe('Singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = SearchEngine.getInstance();
      const instance2 = SearchEngine.getInstance();
      
      expect(instance1).toBe(instance2);
    });
  });

  describe('search', () => {
    it('should execute basic search query', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: 1, name: 'John Doe', email: 'john@example.com', active: '1' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', active: '1' }
        ]
      };
      
      mockHttpClient.get.mockResolvedValue(mockResponse);
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'john',
        limit: 10
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.query).toEqual(query);
      expect(result.executionTime).toBeGreaterThan(0);
    });

    it('should search multiple entities', async () => {
      const customerResponse = {
        status: true,
        data: [{ id: 1, name: 'Customer 1' }]
      };
      const contactResponse = {
        status: true,
        data: [{ id: 1, name: 'Contact 1' }]
      };
      
      mockHttpClient.get
        .mockResolvedValueOnce(customerResponse)
        .mockResolvedValueOnce(contactResponse);
      
      const query: SearchQuery = {
        entities: ['customers', 'contacts'],
        query: 'test'
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results).toHaveLength(2);
      expect(result.results[0].entity).toBe('customers');
      expect(result.results[1].entity).toBe('contacts');
      expect(mockHttpClient.get).toHaveBeenCalledTimes(2);
    });

    it('should apply filters to API request', async () => {
      mockHttpClient.get.mockResolvedValue({ status: true, data: [] });
      
      const query: SearchQuery = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'status', operator: SearchOperator.EQUALS, value: '1' },
            { field: 'value', operator: SearchOperator.GREATER_THAN, value: 1000 }
          ]
        }
      };
      
      await searchEngine.search(query);
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('/customers', {
        params: expect.objectContaining({
          filters: expect.any(Object)
        })
      });
    });

    it('should calculate relevance scores', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: 1, name: 'John Doe Software', email: 'john@software.com', dateadded: '2024-01-01' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', dateadded: '2023-01-01' }
        ]
      };
      
      mockHttpClient.get.mockResolvedValue(mockResponse);
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'software'
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results[0].score).toBeGreaterThan(result.results[1].score);
    });

    it('should find search matches', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: 1, name: 'John Doe', email: 'john@example.com' }
        ]
      };
      
      mockHttpClient.get.mockResolvedValue(mockResponse);
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'john'
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results[0].matches).toHaveLength(2); // name and email fields
      expect(result.results[0].matches[0].field).toBe('name');
      expect(result.results[0].matches[0].matchedTerms).toContain('john');
    });

    it('should highlight matching terms', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: 1, name: 'John Doe', email: 'john@example.com' }
        ]
      };
      
      mockHttpClient.get.mockResolvedValue(mockResponse);
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'john',
        highlight: true
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results[0].matches[0].highlight).toContain('<mark>');
    });

    it('should include related data when requested', async () => {
      const mockResponse = {
        status: true,
        data: [
          { 
            id: 1, 
            name: 'Customer 1',
            projects: [{ id: 1, name: 'Project 1' }],
            contacts: [{ id: 1, name: 'Contact 1' }]
          }
        ]
      };
      
      mockHttpClient.get.mockResolvedValue(mockResponse);
      
      const query: SearchQuery = {
        entities: ['customers'],
        includeRelated: true
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results[0].related).toBeDefined();
      expect(result.results[0].related?.projects).toHaveLength(1);
      expect(result.results[0].related?.contacts).toHaveLength(1);
    });

    it('should calculate facets when requested', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: 1, country: 'US', status: '1' },
          { id: 2, country: 'US', status: '2' },
          { id: 3, country: 'CA', status: '1' }
        ]
      };
      
      mockHttpClient.get.mockResolvedValue(mockResponse);
      
      const query: SearchQuery = {
        entities: ['customers'],
        facets: ['country', 'status']
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.facets).toBeDefined();
      expect(result.facets?.country.values).toHaveLength(2);
      expect(result.facets?.country.values[0]).toEqual({ value: 'US', count: 2 });
      expect(result.facets?.status.values).toHaveLength(2);
    });

    it('should handle pagination', async () => {
      const mockData = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));
      mockHttpClient.get.mockResolvedValue({ status: true, data: mockData });
      
      const query: SearchQuery = {
        entities: ['customers'],
        limit: 25,
        offset: 50
      };
      
      const result = await searchEngine.search(query);
      
      expect(result.results).toHaveLength(25);
      expect(result.total).toBe(100);
      expect(result.page).toBe(3); // (50 / 25) + 1
      expect(result.pageSize).toBe(25);
    });

    it('should use cache when available', async () => {
      const cachedResult = {
        results: [{ entity: 'customers', id: 1, data: { name: 'Cached' }, score: 100, matches: [] }],
        total: 1,
        page: 1,
        pageSize: 50,
        query: {},
        executionTime: 5
      };
      
      mockCacheManager.get.mockResolvedValue(cachedResult);
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'test'
      };
      
      const result = await searchEngine.search(query);
      
      expect(result).toEqual(cachedResult);
      expect(mockHttpClient.get).not.toHaveBeenCalled();
    });

    it('should cache search results', async () => {
      mockHttpClient.get.mockResolvedValue({ status: true, data: [] });
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'test'
      };
      
      await searchEngine.search(query);
      
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          ttl: 300,
          tags: expect.arrayContaining(['search', 'customers'])
        })
      );
    });

    it('should handle search errors gracefully', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API Error'));
      
      const query: SearchQuery = {
        entities: ['customers'],
        query: 'test'
      };
      
      // Should not throw, but continue with empty results
      const result = await searchEngine.search(query);
      
      expect(result.results).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('should validate query before execution', async () => {
      const invalidQuery: SearchQuery = {
        entities: [], // Invalid - empty entities
        query: 'test'
      };
      
      await expect(searchEngine.search(invalidQuery))
        .rejects.toThrow('Invalid search query');
    });
  });

  describe('suggest', () => {
    it('should return query suggestions', async () => {
      // Setup popular queries
      const searchStats = (searchEngine as any).searchStats;
      searchStats.popularQueries = [
        { query: 'software company', count: 10 },
        { query: 'software developer', count: 5 }
      ];
      
      const result = await searchEngine.suggest({
        query: 'soft',
        limit: 5
      });
      
      expect(result.suggestions).toHaveLength(2);
      expect(result.suggestions[0].text).toBe('software company');
      expect(result.suggestions[0].type).toBe('query');
      expect(result.suggestions[0].score).toBeGreaterThan(result.suggestions[1].score);
    });

    it('should return entity suggestions', async () => {
      const result = await searchEngine.suggest({
        query: 'cust',
        limit: 5
      });
      
      const entitySuggestions = result.suggestions.filter(s => s.type === 'entity');
      expect(entitySuggestions).toHaveLength(1);
      expect(entitySuggestions[0].text).toBe('customers');
      expect(entitySuggestions[0].entity).toBe('customers');
    });

    it('should sort suggestions by score', async () => {
      const searchStats = (searchEngine as any).searchStats;
      searchStats.popularQueries = [
        { query: 'test query', count: 5 },
        { query: 'another test', count: 10 }
      ];
      
      const result = await searchEngine.suggest({
        query: 'test',
        limit: 10
      });
      
      // Should be sorted by score (descending)
      for (let i = 1; i < result.suggestions.length; i++) {
        expect(result.suggestions[i-1].score).toBeGreaterThanOrEqual(result.suggestions[i].score);
      }
    });
  });

  describe('saveSearch', () => {
    it('should save search query', async () => {
      const searchData = {
        name: 'Active Customers',
        description: 'All active customers',
        query: {
          entities: ['customers'],
          filters: {
            operator: LogicalOperator.AND,
            conditions: [
              { field: 'active', operator: SearchOperator.EQUALS, value: '1' }
            ]
          }
        },
        isPublic: false,
        tags: ['customers', 'active']
      };
      
      const savedSearch = await searchEngine.saveSearch(searchData);
      
      expect(savedSearch.id).toBeDefined();
      expect(savedSearch.name).toBe(searchData.name);
      expect(savedSearch.createdAt).toBeInstanceOf(Date);
      expect(savedSearch.updatedAt).toBeInstanceOf(Date);
      expect(savedSearch.useCount).toBe(0);
    });
  });

  describe('getSavedSearches', () => {
    it('should return saved searches sorted by update time', async () => {
      // Save multiple searches
      await searchEngine.saveSearch({
        name: 'Search 1',
        query: { entities: ['customers'] },
        isPublic: false
      });
      
      await new Promise(resolve => setTimeout(resolve, 10)); // Small delay
      
      await searchEngine.saveSearch({
        name: 'Search 2',
        query: { entities: ['contacts'] },
        isPublic: false
      });
      
      const searches = await searchEngine.getSavedSearches();
      
      expect(searches).toHaveLength(2);
      expect(searches[0].name).toBe('Search 2'); // Most recent first
      expect(searches[1].name).toBe('Search 1');
    });
  });

  describe('deleteSavedSearch', () => {
    it('should delete saved search', async () => {
      const saved = await searchEngine.saveSearch({
        name: 'Test Search',
        query: { entities: ['customers'] },
        isPublic: false
      });
      
      await searchEngine.deleteSavedSearch(saved.id);
      
      const searches = await searchEngine.getSavedSearches();
      expect(searches).toHaveLength(0);
    });
  });

  describe('searchRelationships', () => {
    it('should find relationships between entities', async () => {
      const sourceResponse = {
        status: true,
        data: { id: 1, name: 'Customer 1', entity: 'customers', projects: [101, 102] }
      };
      const targetResponse = {
        status: true,
        data: { id: 101, name: 'Project 1' }
      };
      
      mockHttpClient.get
        .mockResolvedValueOnce(sourceResponse)
        .mockResolvedValueOnce(targetResponse);
      
      const query = {
        sourceEntity: 'customers' as const,
        sourceId: '1',
        targetEntity: 'projects' as const
      };
      
      const result = await searchEngine.searchRelationships(query);
      
      expect(result).toHaveLength(1);
      expect(result[0].source.entity).toBe('customers');
      expect(result[0].target.entity).toBe('projects');
      expect(result[0].relationship.type).toBe('has_project');
    });
  });

  describe('getSearchStats', () => {
    it('should return search statistics', async () => {
      // Perform some searches to generate stats
      mockHttpClient.get.mockResolvedValue({ status: true, data: [] });
      
      await searchEngine.search({
        entities: ['customers'],
        query: 'test query'
      });
      
      await searchEngine.search({
        entities: ['contacts'],
        query: 'another query'
      });
      
      const stats = await searchEngine.getSearchStats();
      
      expect(stats.totalSearches).toBe(2);
      expect(stats.searchesByEntity.customers).toBe(1);
      expect(stats.searchesByEntity.contacts).toBe(1);
      expect(stats.popularQueries).toHaveLength(2);
    });
  });

  describe('reindex', () => {
    it('should clear cache for specific entity', async () => {
      await searchEngine.reindex('customers');
      
      expect(mockCacheManager.clear).toHaveBeenCalledWith('tags', ['customers']);
    });

    it('should clear all search cache when no entity specified', async () => {
      await searchEngine.reindex();
      
      expect(mockCacheManager.clear).toHaveBeenCalledWith('tags', ['search']);
    });
  });
});