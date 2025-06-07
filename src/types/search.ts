/**
 * Advanced search and filtering type definitions for PerfexCRM MCP Server
 * Provides comprehensive search capabilities across all entities
 */

// Entity types are inferred from the system - no need to import specific types here

/**
 * Supported entity types for search
 */
export type SearchableEntity = 
  | 'customers'
  | 'contacts'
  | 'projects'
  | 'tasks'
  | 'milestones'
  | 'custom_fields'
  | 'all';

/**
 * Search operators for different field types
 */
export enum SearchOperator {
  // Text operators
  EQUALS = 'eq',
  NOT_EQUALS = 'neq',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not_contains',
  STARTS_WITH = 'starts_with',
  ENDS_WITH = 'ends_with',
  MATCHES = 'matches', // regex
  
  // Numeric operators
  GREATER_THAN = 'gt',
  GREATER_THAN_OR_EQUAL = 'gte',
  LESS_THAN = 'lt',
  LESS_THAN_OR_EQUAL = 'lte',
  BETWEEN = 'between',
  
  // Array operators
  IN = 'in',
  NOT_IN = 'not_in',
  
  // Boolean operators
  IS_TRUE = 'is_true',
  IS_FALSE = 'is_false',
  
  // Date operators
  BEFORE = 'before',
  AFTER = 'after',
  DATE_BETWEEN = 'date_between',
  
  // Null operators
  IS_NULL = 'is_null',
  IS_NOT_NULL = 'is_not_null',
  
  // Special operators
  EXISTS = 'exists',
  NOT_EXISTS = 'not_exists'
}

/**
 * Logical operators for combining conditions
 */
export enum LogicalOperator {
  AND = 'and',
  OR = 'or',
  NOT = 'not'
}

/**
 * Search field definition
 */
export interface SearchField {
  field: string;
  operator: SearchOperator;
  value: any;
  caseSensitive?: boolean;
  dataType?: 'string' | 'number' | 'boolean' | 'date' | 'array';
}

/**
 * Search condition that can be a field or group
 */
export type SearchCondition = SearchField | SearchConditionGroup;

/**
 * Group of search conditions
 */
export interface SearchConditionGroup {
  operator: LogicalOperator;
  conditions: SearchCondition[];
}

/**
 * Sort direction
 */
export enum SortDirection {
  ASC = 'asc',
  DESC = 'desc'
}

/**
 * Sort field definition
 */
export interface SortField {
  field: string;
  direction: SortDirection;
  nullsFirst?: boolean;
}

/**
 * Search query structure
 */
export interface SearchQuery {
  entities: SearchableEntity[];
  query?: string; // Full-text search query
  filters?: SearchConditionGroup;
  sort?: SortField[];
  limit?: number;
  offset?: number;
  includeRelated?: boolean;
  fields?: string[]; // Specific fields to return
  highlight?: boolean; // Highlight matching terms
  facets?: string[]; // Fields to calculate facets for
}

/**
 * Search result match information
 */
export interface SearchMatch {
  field: string;
  value: string;
  matchedTerms: string[];
  score: number;
  highlight?: string; // HTML with highlighted terms
}

/**
 * Search result item
 */
export interface SearchResult<T = any> {
  entity: SearchableEntity;
  id: string | number;
  data: T;
  score: number;
  matches: SearchMatch[];
  related?: {
    [key: string]: any[];
  };
}

/**
 * Search response
 */
export interface SearchResponse<T = any> {
  results: SearchResult<T>[];
  total: number;
  page: number;
  pageSize: number;
  query: SearchQuery;
  executionTime: number;
  facets?: SearchFacets;
}

/**
 * Search facet information
 */
export interface SearchFacet {
  field: string;
  values: Array<{
    value: string | number;
    count: number;
    label?: string;
  }>;
}

/**
 * Collection of search facets
 */
export interface SearchFacets {
  [field: string]: SearchFacet;
}

/**
 * Saved search definition
 */
export interface SavedSearch {
  id: string;
  name: string;
  description?: string;
  query: SearchQuery;
  createdAt: Date;
  updatedAt: Date;
  lastUsed?: Date;
  useCount: number;
  isPublic: boolean;
  tags?: string[];
}

/**
 * Search suggestion
 */
export interface SearchSuggestion {
  text: string;
  type: 'query' | 'field' | 'value' | 'entity';
  entity?: SearchableEntity;
  field?: string;
  score: number;
  metadata?: any;
}

/**
 * Autocomplete request
 */
export interface AutocompleteRequest {
  query: string;
  entity?: SearchableEntity;
  field?: string;
  limit?: number;
  context?: any; // Additional context for suggestions
}

/**
 * Autocomplete response
 */
export interface AutocompleteResponse {
  suggestions: SearchSuggestion[];
  query: string;
  executionTime: number;
}

/**
 * Search statistics
 */
export interface SearchStats {
  totalSearches: number;
  averageResponseTime: number;
  popularQueries: Array<{
    query: string;
    count: number;
  }>;
  popularFilters: Array<{
    filter: string;
    count: number;
  }>;
  searchesByEntity: {
    [entity: string]: number;
  };
}

/**
 * Cross-entity relationship search
 */
export interface RelationshipSearchQuery {
  sourceEntity: SearchableEntity;
  sourceId?: string | number;
  targetEntity: SearchableEntity;
  relationshipType?: string;
  depth?: number; // How many levels to traverse
  filters?: SearchConditionGroup;
}

/**
 * Relationship search result
 */
export interface RelationshipSearchResult {
  source: {
    entity: SearchableEntity;
    id: string | number;
    data: any;
  };
  target: {
    entity: SearchableEntity;
    id: string | number;
    data: any;
  };
  relationship: {
    type: string;
    metadata?: any;
  };
  path?: RelationshipSearchResult[]; // For multi-hop relationships
}

/**
 * Search index configuration
 */
export interface SearchIndexConfig {
  entity: SearchableEntity;
  fields: Array<{
    name: string;
    type: 'text' | 'keyword' | 'number' | 'date' | 'boolean';
    searchable: boolean;
    sortable: boolean;
    facetable: boolean;
    boost?: number; // Relevance boost factor
  }>;
  relationships?: Array<{
    entity: SearchableEntity;
    field: string;
    includeInSearch: boolean;
  }>;
}

/**
 * Search engine interface
 */
export interface ISearchEngine {
  search<T = any>(query: SearchQuery): Promise<SearchResponse<T>>;
  suggest(request: AutocompleteRequest): Promise<AutocompleteResponse>;
  saveSearch(search: Omit<SavedSearch, 'id' | 'createdAt' | 'updatedAt'>): Promise<SavedSearch>;
  getSavedSearches(): Promise<SavedSearch[]>;
  deleteSavedSearch(id: string): Promise<void>;
  searchRelationships(query: RelationshipSearchQuery): Promise<RelationshipSearchResult[]>;
  getSearchStats(): Promise<SearchStats>;
  reindex(entity?: SearchableEntity): Promise<void>;
}

/**
 * Query builder interface for fluent API
 */
export interface ISearchQueryBuilder {
  entities(...entities: SearchableEntity[]): ISearchQueryBuilder;
  query(text: string): ISearchQueryBuilder;
  where(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder;
  and(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder;
  or(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder;
  not(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder;
  whereGroup(callback: (builder: ISearchQueryBuilder) => void): ISearchQueryBuilder;
  orWhereGroup(callback: (builder: ISearchQueryBuilder) => void): ISearchQueryBuilder;
  sortBy(field: string, direction?: SortDirection): ISearchQueryBuilder;
  limit(limit: number): ISearchQueryBuilder;
  offset(offset: number): ISearchQueryBuilder;
  includeRelated(include?: boolean): ISearchQueryBuilder;
  select(...fields: string[]): ISearchQueryBuilder;
  highlight(enable?: boolean): ISearchQueryBuilder;
  facets(...fields: string[]): ISearchQueryBuilder;
  paginate(page: number, pageSize: number): ISearchQueryBuilder;
  build(): SearchQuery;
  execute<T = any>(): Promise<SearchResponse<T>>;
}

/**
 * Filter preset for common search patterns
 */
export interface FilterPreset {
  name: string;
  description: string;
  filters: SearchConditionGroup;
  applicableEntities: SearchableEntity[];
}

/**
 * Common filter presets
 */
export const FILTER_PRESETS: FilterPreset[] = [
  {
    name: 'active_only',
    description: 'Only active records',
    filters: {
      operator: LogicalOperator.AND,
      conditions: [
        { field: 'active', operator: SearchOperator.EQUALS, value: '1' }
      ]
    },
    applicableEntities: ['customers', 'contacts', 'projects']
  },
  {
    name: 'recent',
    description: 'Created in last 30 days',
    filters: {
      operator: LogicalOperator.AND,
      conditions: [
        { 
          field: 'dateadded', 
          operator: SearchOperator.AFTER, 
          value: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() 
        }
      ]
    },
    applicableEntities: ['all']
  },
  {
    name: 'high_priority',
    description: 'High priority items',
    filters: {
      operator: LogicalOperator.AND,
      conditions: [
        { field: 'priority', operator: SearchOperator.IN, value: ['1', '2'] }
      ]
    },
    applicableEntities: ['tasks', 'projects']
  }
];