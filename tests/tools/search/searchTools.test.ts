/**
 * Tests for search tools
 */

import { handleSearchTool, searchTools } from '../../../src/tools/search/searchTools.js';
import { SearchEngine } from '../../../src/utils/search/SearchEngine.js';
import { SearchOperator, LogicalOperator } from '../../../src/types/search.js';

// Mock SearchEngine
jest.mock('../../../src/utils/search/SearchEngine.js', () => ({
  SearchEngine: {
    getInstance: jest.fn().mockReturnValue({
      search: jest.fn(),
      suggest: jest.fn(),
      saveSearch: jest.fn(),
      getSavedSearches: jest.fn(),
      searchRelationships: jest.fn(),
      getSearchStats: jest.fn()
    })
  }
}));

// Mock ErrorHandler
jest.mock('../../../src/errors/ErrorHandler.js', () => ({
  ErrorHandler: {
    handleToolError: jest.fn().mockReturnValue({
      content: [{ type: 'text', text: 'Error handled' }]
    })
  }
}));

describe('Search Tools', () => {
  let mockSearchEngine: any;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchEngine = SearchEngine.getInstance();
  });

  describe('Tool Registration', () => {
    it('should export all search tools', () => {
      expect(searchTools).toHaveLength(9);
      
      const toolNames = searchTools.map(tool => tool.name);
      expect(toolNames).toContain('search_entities');
      expect(toolNames).toContain('search_natural_language');
      expect(toolNames).toContain('save_search');
      expect(toolNames).toContain('get_saved_searches');
      expect(toolNames).toContain('execute_saved_search');
      expect(toolNames).toContain('search_relationships');
      expect(toolNames).toContain('get_search_suggestions');
      expect(toolNames).toContain('get_search_stats');
      expect(toolNames).toContain('get_filter_presets');
    });

    it('should have valid input schemas for all tools', () => {
      for (const tool of searchTools) {
        expect(tool.inputSchema).toBeDefined();
        expect(tool.description).toBeDefined();
        expect(typeof tool.description).toBe('string');
      }
    });
  });

  describe('search_entities tool', () => {
    it('should execute advanced search', async () => {
      const mockResult = {
        results: [
          {
            entity: 'customers',
            id: 1,
            data: { name: 'John Doe', email: 'john@example.com' },
            score: 100,
            matches: []
          }
        ],
        total: 1,
        page: 1,
        pageSize: 50,
        query: {},
        executionTime: 25
      };

      mockSearchEngine.search.mockResolvedValue(mockResult);

      const args = {
        query: 'john',
        entities: ['customers'],
        limit: 50
      };

      const result = await handleSearchTool('search_entities', args);

      expect(mockSearchEngine.search).toHaveBeenCalledWith({
        entities: ['customers'],
        query: 'john',
        filters: undefined,
        sort: undefined,
        limit: 50,
        offset: 0,
        includeRelated: undefined,
        highlight: undefined,
        facets: undefined
      });

      expect(result.content[0].type).toBe('text');
      expect(JSON.parse(result.content[0].text)).toEqual(mockResult);
    });

    it('should handle complex filters', async () => {
      const mockResult = { results: [], total: 0 };
      mockSearchEngine.search.mockResolvedValue(mockResult);

      const args = {
        entities: ['customers'],
        filters: {
          operator: 'and',
          conditions: [
            { field: 'status', operator: 'eq', value: '1' },
            { field: 'country', operator: 'in', value: ['US', 'CA'] }
          ]
        },
        sort: [
          { field: 'name', direction: 'asc' },
          { field: 'dateadded', direction: 'desc' }
        ]
      };

      await handleSearchTool('search_entities', args);

      const expectedQuery = expect.objectContaining({
        entities: ['customers'],
        filters: expect.objectContaining({
          operator: LogicalOperator.AND,
          conditions: expect.arrayContaining([
            expect.objectContaining({
              field: 'status',
              operator: 'eq',
              value: '1'
            })
          ])
        }),
        sort: expect.arrayContaining([
          { field: 'name', direction: 'asc' },
          { field: 'dateadded', direction: 'desc' }
        ])
      });

      expect(mockSearchEngine.search).toHaveBeenCalledWith(expectedQuery);
    });

    it('should use default values when not provided', async () => {
      mockSearchEngine.search.mockResolvedValue({ results: [], total: 0 });

      const args = {
        query: 'test'
      };

      await handleSearchTool('search_entities', args);

      expect(mockSearchEngine.search).toHaveBeenCalledWith(
        expect.objectContaining({
          entities: ['all'],
          limit: 50,
          offset: 0
        })
      );
    });
  });

  describe('search_natural_language tool', () => {
    it('should parse and execute natural language query', async () => {
      const mockResult = { results: [], total: 0 };
      mockSearchEngine.search.mockResolvedValue(mockResult);

      const args = {
        query: 'active customers in California created last month',
        limit: 25
      };

      const result = await handleSearchTool('search_natural_language', args);

      expect(mockSearchEngine.search).toHaveBeenCalled();
      expect(result.content[0].type).toBe('text');
      
      const response = JSON.parse(result.content[0].text);
      expect(response.query).toBeDefined();
      expect(response.results).toBeDefined();
    });
  });

  describe('save_search tool', () => {
    it('should save search query', async () => {
      const mockSavedSearch = {
        id: 'search_123',
        name: 'Active Customers',
        description: 'All active customers',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockSearchEngine.saveSearch.mockResolvedValue(mockSavedSearch);

      const args = {
        name: 'Active Customers',
        description: 'All active customers',
        query: {
          entities: ['customers'],
          filters: {
            operator: 'and',
            conditions: [
              { field: 'active', operator: 'eq', value: '1' }
            ]
          }
        },
        isPublic: false,
        tags: ['customers']
      };

      const result = await handleSearchTool('save_search', args);

      expect(mockSearchEngine.saveSearch).toHaveBeenCalledWith({
        name: 'Active Customers',
        description: 'All active customers',
        query: args.query,
        isPublic: false,
        tags: ['customers'],
        useCount: 0
      });

      expect(result.content[0].text).toContain('search_123');
    });
  });

  describe('get_saved_searches tool', () => {
    it('should retrieve saved searches', async () => {
      const mockSavedSearches = [
        {
          id: 'search_1',
          name: 'Search 1',
          query: {},
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'search_2',
          name: 'Search 2',
          query: {},
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockSearchEngine.getSavedSearches.mockResolvedValue(mockSavedSearches);

      const result = await handleSearchTool('get_saved_searches', {});

      expect(mockSearchEngine.getSavedSearches).toHaveBeenCalled();
      
      const searches = JSON.parse(result.content[0].text);
      expect(searches).toHaveLength(2);
      expect(searches[0].name).toBe('Search 1');
    });
  });

  describe('execute_saved_search tool', () => {
    it('should execute saved search by ID', async () => {
      const mockSavedSearches = [
        {
          id: 'search_123',
          name: 'Test Search',
          query: {
            entities: ['customers'],
            query: 'test'
          }
        }
      ];

      const mockSearchResult = {
        results: [],
        total: 0
      };

      mockSearchEngine.getSavedSearches.mockResolvedValue(mockSavedSearches);
      mockSearchEngine.search.mockResolvedValue(mockSearchResult);

      const args = { id: 'search_123' };

      const result = await handleSearchTool('execute_saved_search', args);

      expect(mockSearchEngine.getSavedSearches).toHaveBeenCalled();
      expect(mockSearchEngine.search).toHaveBeenCalledWith(mockSavedSearches[0].query);
      
      const searchResult = JSON.parse(result.content[0].text);
      expect(searchResult.total).toBe(0);
    });

    it('should throw error for non-existent saved search', async () => {
      mockSearchEngine.getSavedSearches.mockResolvedValue([]);

      const args = { id: 'non_existent' };

      await expect(handleSearchTool('execute_saved_search', args))
        .rejects.toThrow('Saved search not found: non_existent');
    });
  });

  describe('search_relationships tool', () => {
    it('should search entity relationships', async () => {
      const mockRelationships = [
        {
          source: {
            entity: 'customers',
            id: 1,
            data: { name: 'Customer 1' }
          },
          target: {
            entity: 'projects',
            id: 101,
            data: { name: 'Project 1' }
          },
          relationship: {
            type: 'has_project'
          }
        }
      ];

      mockSearchEngine.searchRelationships.mockResolvedValue(mockRelationships);

      const args = {
        sourceEntity: 'customers',
        sourceId: '1',
        targetEntity: 'projects',
        relationshipType: 'has_project'
      };

      const result = await handleSearchTool('search_relationships', args);

      expect(mockSearchEngine.searchRelationships).toHaveBeenCalledWith({
        sourceEntity: 'customers',
        sourceId: '1',
        targetEntity: 'projects',
        relationshipType: 'has_project',
        depth: 1
      });

      const relationships = JSON.parse(result.content[0].text);
      expect(relationships).toHaveLength(1);
      expect(relationships[0].source.entity).toBe('customers');
    });
  });

  describe('get_search_suggestions tool', () => {
    it('should get autocomplete suggestions', async () => {
      const mockSuggestions = {
        suggestions: [
          {
            text: 'software company',
            type: 'query',
            score: 100
          },
          {
            text: 'customers',
            type: 'entity',
            entity: 'customers',
            score: 50
          }
        ],
        query: 'soft',
        executionTime: 5
      };

      mockSearchEngine.suggest.mockResolvedValue(mockSuggestions);

      const args = {
        query: 'soft',
        limit: 10
      };

      const result = await handleSearchTool('get_search_suggestions', args);

      expect(mockSearchEngine.suggest).toHaveBeenCalledWith({
        query: 'soft',
        entity: undefined,
        field: undefined,
        limit: 10
      });

      const suggestions = JSON.parse(result.content[0].text);
      expect(suggestions.suggestions).toHaveLength(2);
      expect(suggestions.query).toBe('soft');
    });
  });

  describe('get_search_stats tool', () => {
    it('should get search statistics', async () => {
      const mockStats = {
        totalSearches: 100,
        averageResponseTime: 25,
        popularQueries: [
          { query: 'software', count: 10 },
          { query: 'customer', count: 8 }
        ],
        popularFilters: [
          { filter: 'status:active', count: 15 }
        ],
        searchesByEntity: {
          customers: 50,
          contacts: 30,
          projects: 20
        }
      };

      mockSearchEngine.getSearchStats.mockResolvedValue(mockStats);

      const result = await handleSearchTool('get_search_stats', {});

      expect(mockSearchEngine.getSearchStats).toHaveBeenCalled();
      
      const stats = JSON.parse(result.content[0].text);
      expect(stats.totalSearches).toBe(100);
      expect(stats.popularQueries).toHaveLength(2);
    });
  });

  describe('get_filter_presets tool', () => {
    it('should return filter presets', async () => {
      const result = await handleSearchTool('get_filter_presets', {});

      const presets = JSON.parse(result.content[0].text);
      expect(Array.isArray(presets)).toBe(true);
      expect(presets.length).toBeGreaterThan(0);
      
      // Check structure of first preset
      expect(presets[0]).toHaveProperty('name');
      expect(presets[0]).toHaveProperty('description');
      expect(presets[0]).toHaveProperty('filters');
      expect(presets[0]).toHaveProperty('applicableEntities');
    });
  });

  describe('Error handling', () => {
    it('should handle unknown tool names', async () => {
      const result = await handleSearchTool('unknown_tool', {});

      expect(result.content[0].text).toBe('Error handled');
    });

    it('should handle search engine errors', async () => {
      mockSearchEngine.search.mockRejectedValue(new Error('Search failed'));

      const result = await handleSearchTool('search_entities', {
        query: 'test'
      });

      expect(result.content[0].text).toBe('Error handled');
    });
  });

  describe('Input validation', () => {
    it('should validate search_entities input schema', () => {
      const tool = searchTools.find(t => t.name === 'search_entities');
      expect(tool?.inputSchema).toBeDefined();
      
      // The schema should be a Zod object that validates the expected properties
      const schema = tool!.inputSchema as any;
      expect(schema._def).toBeDefined();
    });

    it('should validate natural language search input', () => {
      const tool = searchTools.find(t => t.name === 'search_natural_language');
      expect(tool?.inputSchema).toBeDefined();
    });

    it('should validate save search input', () => {
      const tool = searchTools.find(t => t.name === 'save_search');
      expect(tool?.inputSchema).toBeDefined();
    });

    it('should validate relationship search input', () => {
      const tool = searchTools.find(t => t.name === 'search_relationships');
      expect(tool?.inputSchema).toBeDefined();
    });

    it('should validate autocomplete input', () => {
      const tool = searchTools.find(t => t.name === 'get_search_suggestions');
      expect(tool?.inputSchema).toBeDefined();
    });
  });
});