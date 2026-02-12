// @ts-nocheck
/**
 * Search tools for PerfexCRM MCP Server
 * Provides advanced search and filtering capabilities across all entities
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { SearchEngine } from '../../utils/search/SearchEngine.js';
import { search } from '../../utils/search/SearchQueryBuilder.js';
import { SearchQueryParser } from '../../utils/search/SearchQueryParser.js';
import { 
  SearchOperator,
  SortDirection,
  FILTER_PRESETS
} from '../../types/search.js';
import { ErrorHandler } from '../../errors/ErrorHandler.js';

// Schema definitions
const searchQuerySchema = z.object({
  query: z.string().optional().describe('Full-text search query'),
  entities: z.array(z.enum(['customers', 'contacts', 'projects', 'tasks', 'milestones', 'all']))
    .optional()
    .describe('Entity types to search (defaults to all)'),
  filters: z.any().optional().describe('Filter conditions as JSON object'),
  sort: z.array(z.object({
    field: z.string(),
    direction: z.enum(['asc', 'desc']).optional()
  })).optional().describe('Sort fields'),
  limit: z.number().min(1).max(1000).optional().describe('Maximum results to return'),
  offset: z.number().min(0).optional().describe('Results offset for pagination'),
  includeRelated: z.boolean().optional().describe('Include related entity data'),
  highlight: z.boolean().optional().describe('Highlight matching terms in results'),
  facets: z.array(z.string()).optional().describe('Fields to calculate facets for')
});

const naturalLanguageSearchSchema = z.object({
  query: z.string().describe('Natural language search query (e.g., "active customers in New York created last month")'),
  limit: z.number().min(1).max(100).optional().describe('Maximum results to return')
});

const savedSearchSchema = z.object({
  name: z.string().describe('Name for the saved search'),
  description: z.string().optional().describe('Description of what this search finds'),
  query: searchQuerySchema.describe('The search query to save'),
  isPublic: z.boolean().optional().describe('Whether this search is public'),
  tags: z.array(z.string()).optional().describe('Tags for categorizing the search')
});

const relationshipSearchSchema = z.object({
  sourceEntity: z.enum(['customers', 'contacts', 'projects', 'tasks', 'milestones'])
    .describe('Source entity type'),
  sourceId: z.string().optional().describe('Specific source entity ID'),
  targetEntity: z.enum(['customers', 'contacts', 'projects', 'tasks', 'milestones'])
    .describe('Target entity type to find relationships with'),
  relationshipType: z.string().optional().describe('Specific relationship type to filter by'),
  depth: z.number().min(1).max(3).optional().describe('How many relationship levels to traverse')
});

const autocompleteSchema = z.object({
  query: z.string().describe('Partial query to get suggestions for'),
  entity: z.enum(['customers', 'contacts', 'projects', 'tasks', 'milestones'])
    .optional()
    .describe('Entity type for context'),
  field: z.string().optional().describe('Field name for value suggestions'),
  limit: z.number().min(1).max(20).optional().describe('Maximum suggestions to return')
});

// Tool implementations
async function executeSearch(args: z.infer<typeof searchQuerySchema>) {
  const searchEngine = SearchEngine.getInstance();
  
  // Build search query
  const query = {
    entities: args.entities || ['all'],
    query: args.query,
    filters: args.filters ? SearchQueryParser.parseFilters(args.filters) : undefined,
    sort: args.sort?.map(s => ({
      field: s.field,
      direction: (s.direction || 'asc') as SortDirection
    })),
    limit: args.limit || 50,
    offset: args.offset || 0,
    includeRelated: args.includeRelated,
    highlight: args.highlight,
    facets: args.facets
  };

  const results = await searchEngine.search(query);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(results, null, 2)
      }
    ]
  };
}

async function searchNaturalLanguage(args: z.infer<typeof naturalLanguageSearchSchema>) {
  const searchEngine = SearchEngine.getInstance();
  
  // Parse natural language query
  const parsedQuery = SearchQueryParser.parse(args.query);
  parsedQuery.limit = args.limit || 50;
  
  const results = await searchEngine.search(parsedQuery);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({
          query: parsedQuery,
          results: results
        }, null, 2)
      }
    ]
  };
}


async function saveSearchQuery(args: z.infer<typeof savedSearchSchema>) {
  const searchEngine = SearchEngine.getInstance();
  
  const savedSearch = await searchEngine.saveSearch({
    name: args.name,
    description: args.description,
    query: args.query as any,
    isPublic: args.isPublic || false,
    tags: args.tags || [],
    useCount: 0
  });
  
  return {
    content: [
      {
        type: 'text' as const,
        text: `Search saved successfully with ID: ${savedSearch.id}`
      }
    ]
  };
}

async function getSavedSearches() {
  const searchEngine = SearchEngine.getInstance();
  const savedSearches = await searchEngine.getSavedSearches();
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(savedSearches, null, 2)
      }
    ]
  };
}

async function executeSavedSearch(args: { id: string }) {
  const searchEngine = SearchEngine.getInstance();
  const savedSearches = await searchEngine.getSavedSearches();
  const savedSearch = savedSearches.find(s => s.id === args.id);
  
  if (!savedSearch) {
    throw new Error(`Saved search not found: ${args.id}`);
  }
  
  const results = await searchEngine.search(savedSearch.query);
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(results, null, 2)
      }
    ]
  };
}

async function searchRelationships(args: z.infer<typeof relationshipSearchSchema>) {
  const searchEngine = SearchEngine.getInstance();
  
  const results = await searchEngine.searchRelationships({
    sourceEntity: args.sourceEntity,
    sourceId: args.sourceId,
    targetEntity: args.targetEntity,
    relationshipType: args.relationshipType,
    depth: args.depth || 1
  });
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(results, null, 2)
      }
    ]
  };
}

async function getSearchSuggestions(args: z.infer<typeof autocompleteSchema>) {
  const searchEngine = SearchEngine.getInstance();
  
  const suggestions = await searchEngine.suggest({
    query: args.query,
    entity: args.entity,
    field: args.field,
    limit: args.limit || 10
  });
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(suggestions, null, 2)
      }
    ]
  };
}

async function getSearchStats() {
  const searchEngine = SearchEngine.getInstance();
  const stats = await searchEngine.getSearchStats();
  
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(stats, null, 2)
      }
    ]
  };
}

async function getFilterPresets() {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(FILTER_PRESETS, null, 2)
      }
    ]
  };
}

// Export search tools
export const searchTools: Tool[] = [
  {
    name: 'search_entities',
    description: 'Advanced search across PerfexCRM entities with filters, sorting, and facets',
    inputSchema: searchQuerySchema
  },
  {
    name: 'search_natural_language',
    description: 'Search using natural language queries (e.g., "active customers in California")',
    inputSchema: naturalLanguageSearchSchema
  },
  {
    name: 'save_search',
    description: 'Save a search query for later use',
    inputSchema: savedSearchSchema
  },
  {
    name: 'get_saved_searches',
    description: 'Get all saved search queries',
    inputSchema: z.object({})
  },
  {
    name: 'execute_saved_search',
    description: 'Execute a previously saved search by ID',
    inputSchema: z.object({
      id: z.string().describe('Saved search ID')
    })
  },
  {
    name: 'search_relationships',
    description: 'Find relationships between entities',
    inputSchema: relationshipSearchSchema
  },
  {
    name: 'get_search_suggestions',
    description: 'Get autocomplete suggestions for search queries',
    inputSchema: autocompleteSchema
  },
  {
    name: 'get_search_stats',
    description: 'Get search usage statistics',
    inputSchema: z.object({})
  },
  {
    name: 'get_filter_presets',
    description: 'Get available filter presets for common search patterns',
    inputSchema: z.object({})
  }
];

// Tool handlers
export async function handleSearchTool(name: string, args: any) {
  try {
    switch (name) {
      case 'search_entities':
        return await executeSearch(args);
      
      case 'search_natural_language':
        return await searchNaturalLanguage(args);
      
      case 'save_search':
        return await saveSearchQuery(args);
      
      case 'get_saved_searches':
        return await getSavedSearches();
      
      case 'execute_saved_search':
        return await executeSavedSearch(args);
      
      case 'search_relationships':
        return await searchRelationships(args);
      
      case 'get_search_suggestions':
        return await getSearchSuggestions(args);
      
      case 'get_search_stats':
        return await getSearchStats();
      
      case 'get_filter_presets':
        return await getFilterPresets();
      
      default:
        throw new Error(`Unknown search tool: ${name}`);
    }
  } catch (error) {
    return ErrorHandler.handleToolError(error);
  }
}

// Example usage documentation
export const searchExamples = {
  // Basic search
  basicSearch: {
    query: "john",
    entities: ["customers", "contacts"],
    limit: 20
  },
  
  // Advanced filtered search
  filteredSearch: {
    entities: ["projects"],
    filters: {
      operator: "and",
      conditions: [
        { field: "status", operator: "eq", value: "1" },
        { field: "value", operator: "gt", value: 10000 },
        { field: "startdate", operator: "after", value: "2024-01-01" }
      ]
    },
    sort: [{ field: "value", direction: "desc" }],
    limit: 50
  },
  
  // Natural language search
  naturalSearch: {
    query: "active customers in New York created last month with value > 5000"
  },
  
  // Relationship search
  relationshipSearch: {
    sourceEntity: "customers",
    targetEntity: "projects",
    relationshipType: "has_project"
  },
  
  // Search with facets
  facetedSearch: {
    query: "software",
    entities: ["customers"],
    facets: ["country", "industry", "status"],
    highlight: true
  }
};