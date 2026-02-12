// @ts-nocheck
/**
 * Main search engine implementation for PerfexCRM
 * Provides full-text search, filtering, and cross-entity search capabilities
 */

import {
  ISearchEngine,
  SearchQuery,
  SearchResponse,
  SearchResult,
  SearchMatch,
  AutocompleteRequest,
  AutocompleteResponse,
  SearchSuggestion,
  SavedSearch,
  RelationshipSearchQuery,
  RelationshipSearchResult,
  SearchStats,
  SearchableEntity,
  SearchFacets,
  SearchFacet
} from '../../types/search.js';
import { SearchQueryParser } from './SearchQueryParser.js';
import { RateLimitedPerfexHttpClient } from '../../clients/RateLimitedPerfexHttpClient.js';
import { CacheManager } from '../cache/CacheManager.js';
import { ErrorHandler } from '../../errors/ErrorHandler.js';

export class SearchEngine implements ISearchEngine {
  private static instance: SearchEngine;
  private httpClient: RateLimitedPerfexHttpClient;
  private cacheManager: CacheManager;
  private savedSearches: Map<string, SavedSearch> = new Map();
  private searchStats: SearchStats = {
    totalSearches: 0,
    averageResponseTime: 0,
    popularQueries: [],
    popularFilters: [],
    searchesByEntity: {}
  };

  private constructor() {
    this.httpClient = RateLimitedPerfexHttpClient.getInstance();
    this.cacheManager = CacheManager.getInstance();
  }

  public static getInstance(): SearchEngine {
    if (!SearchEngine.instance) {
      SearchEngine.instance = new SearchEngine();
    }
    return SearchEngine.instance;
  }

  /**
   * Execute a search query across entities
   */
  public async search<T = any>(query: SearchQuery): Promise<SearchResponse<T>> {
    const startTime = Date.now();
    
    try {
      // Validate query
      const validation = SearchQueryParser.validate(query);
      if (!validation.valid) {
        throw new Error(`Invalid search query: ${validation.errors.join(', ')}`);
      }

      // Update statistics
      this.updateSearchStats(query);

      // Check cache for identical queries
      const cacheKey = this.generateCacheKey(query);
      const cachedResult = await this.cacheManager.get<SearchResponse<T>>(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }

      // Execute search across entities
      const results = await this.executeSearch<T>(query);

      // Calculate facets if requested
      if (query.facets && query.facets.length > 0) {
        results.facets = this.calculateFacets(results.results, query.facets);
      }

      // Add execution time
      results.executionTime = Date.now() - startTime;

      // Cache results
      await this.cacheManager.set(cacheKey, results, {
        ttl: 300, // 5 minutes
        tags: ['search', ...query.entities]
      });

      return results;
    } catch (error) {
      ErrorHandler.handle(error);
      throw error;
    }
  }

  /**
   * Get search suggestions and autocomplete
   */
  public async suggest(request: AutocompleteRequest): Promise<AutocompleteResponse> {
    const startTime = Date.now();
    
    try {
      const suggestions: SearchSuggestion[] = [];

      // Get query suggestions from popular searches
      const querySuggestions = this.getQuerySuggestions(request.query);
      suggestions.push(...querySuggestions);

      // Get field value suggestions if field is specified
      if (request.field && request.entity) {
        const fieldSuggestions = await this.getFieldValueSuggestions(
          request.entity,
          request.field,
          request.query
        );
        suggestions.push(...fieldSuggestions);
      }

      // Get entity suggestions
      const entitySuggestions = this.getEntitySuggestions(request.query);
      suggestions.push(...entitySuggestions);

      // Sort by score and limit
      const sortedSuggestions = suggestions
        .sort((a, b) => b.score - a.score)
        .slice(0, request.limit || 10);

      return {
        suggestions: sortedSuggestions,
        query: request.query,
        executionTime: Date.now() - startTime
      };
    } catch (error) {
      ErrorHandler.handle(error);
      throw error;
    }
  }

  /**
   * Save a search query for later use
   */
  public async saveSearch(search: Omit<SavedSearch, 'id' | 'createdAt' | 'updatedAt'>): Promise<SavedSearch> {
    const savedSearch: SavedSearch = {
      ...search,
      id: this.generateSearchId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      useCount: 0
    };

    this.savedSearches.set(savedSearch.id, savedSearch);
    
    // Persist to storage (could be database or file)
    await this.persistSavedSearches();

    return savedSearch;
  }

  /**
   * Get all saved searches
   */
  public async getSavedSearches(): Promise<SavedSearch[]> {
    return Array.from(this.savedSearches.values())
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  /**
   * Delete a saved search
   */
  public async deleteSavedSearch(id: string): Promise<void> {
    this.savedSearches.delete(id);
    await this.persistSavedSearches();
  }

  /**
   * Search for relationships between entities
   */
  public async searchRelationships(query: RelationshipSearchQuery): Promise<RelationshipSearchResult[]> {
    try {
      const results: RelationshipSearchResult[] = [];

      // Get source entities
      const sourceEntities = await this.getEntitiesForRelationshipSearch(
        query.sourceEntity,
        query.sourceId,
        query.filters
      );

      // For each source entity, find related targets
      for (const source of sourceEntities) {
        const relationships = await this.findRelatedEntities(
          source,
          query.targetEntity,
          query.relationshipType,
          query.depth || 1
        );
        
        results.push(...relationships);
      }

      return results;
    } catch (error) {
      ErrorHandler.handle(error);
      throw error;
    }
  }

  /**
   * Get search statistics
   */
  public async getSearchStats(): Promise<SearchStats> {
    return { ...this.searchStats };
  }

  /**
   * Reindex entities for search
   */
  public async reindex(entity?: SearchableEntity): Promise<void> {
    // In a real implementation, this would rebuild search indexes
    // For now, we'll just clear relevant caches
    if (entity) {
      await this.cacheManager.clear('tags', [entity]);
    } else {
      await this.cacheManager.clear('tags', ['search']);
    }
  }

  /**
   * Private helper methods
   */

  private async executeSearch<T>(query: SearchQuery): Promise<SearchResponse<T>> {
    const allResults: SearchResult<T>[] = [];
    const entityPromises: Promise<void>[] = [];

    // Search each entity type
    for (const entity of query.entities) {
      if (entity === 'all') {
        // Search all entity types
        const allEntities: SearchableEntity[] = ['customers', 'contacts', 'projects', 'tasks', 'milestones'];
        for (const e of allEntities) {
          entityPromises.push(this.searchEntity(e, query, allResults));
        }
      } else {
        entityPromises.push(this.searchEntity(entity, query, allResults));
      }
    }

    await Promise.all(entityPromises);

    // Sort results by relevance score
    allResults.sort((a, b) => b.score - a.score);

    // Apply pagination
    const offset = query.offset || 0;
    const limit = query.limit || 50;
    const paginatedResults = allResults.slice(offset, offset + limit);

    return {
      results: paginatedResults,
      total: allResults.length,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      query,
      executionTime: 0, // Will be set by caller
      facets: undefined // Will be calculated if requested
    };
  }

  private async searchEntity<T>(
    entity: SearchableEntity,
    query: SearchQuery,
    results: SearchResult<T>[]
  ): Promise<void> {
    try {
      // Build API request
      const apiFilter = SearchQueryParser.toApiFilter(query);
      
      // Get data from API
      const response = await this.httpClient.get(`/${entity}`, { params: apiFilter });
      
      if (response.status && Array.isArray(response.data)) {
        // Convert to search results
        const entityResults = response.data.map((item: any) => {
          const result: SearchResult<T> = {
            entity,
            id: item.id || item.userid || item.contactid || item.projectid,
            data: item as T,
            score: this.calculateRelevanceScore(item, query),
            matches: this.findMatches(item, query)
          };

          // Include related data if requested
          if (query.includeRelated) {
            result.related = this.extractRelatedData(item, entity);
          }

          return result;
        });

        results.push(...entityResults);
      }
    } catch (error) {
      console.error(`Error searching ${entity}:`, error);
      // Continue with other entities
    }
  }

  private calculateRelevanceScore(item: any, query: SearchQuery): number {
    let score = 0;

    // Full-text search relevance
    if (query.query) {
      const searchTerms = query.query.toLowerCase().split(/\s+/);
      const itemText = JSON.stringify(item).toLowerCase();
      
      for (const term of searchTerms) {
        const termCount = (itemText.match(new RegExp(term, 'g')) || []).length;
        score += termCount * 10;

        // Boost for exact matches in important fields
        if (item.name?.toLowerCase().includes(term)) score += 50;
        if (item.email?.toLowerCase().includes(term)) score += 30;
        if (item.company?.toLowerCase().includes(term)) score += 20;
      }
    }

    // Filter match bonus
    if (query.filters && query.filters.conditions.length > 0) {
      score += 100; // Bonus for matching filters
    }

    // Recency bonus
    const dateField = item.dateadded || item.datecreated || item.startdate;
    if (dateField) {
      const daysSinceCreated = (Date.now() - new Date(dateField).getTime()) / (1000 * 60 * 60 * 24);
      score += Math.max(0, 30 - daysSinceCreated); // Up to 30 points for recent items
    }

    return score;
  }

  private findMatches(item: any, query: SearchQuery): SearchMatch[] {
    const matches: SearchMatch[] = [];

    if (!query.query) return matches;

    const searchTerms = query.query.toLowerCase().split(/\s+/);
    
    // Check each field for matches
    for (const [field, value] of Object.entries(item)) {
      if (typeof value !== 'string') continue;
      
      const lowerValue = value.toLowerCase();
      const matchedTerms: string[] = [];
      
      for (const term of searchTerms) {
        if (lowerValue.includes(term)) {
          matchedTerms.push(term);
        }
      }
      
      if (matchedTerms.length > 0) {
        matches.push({
          field,
          value: value,
          matchedTerms,
          score: matchedTerms.length * 10,
          highlight: query.highlight ? this.highlightTerms(value, matchedTerms) : undefined
        });
      }
    }

    return matches;
  }

  private highlightTerms(text: string, terms: string[]): string {
    let highlighted = text;
    
    for (const term of terms) {
      const regex = new RegExp(`(${term})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    }
    
    return highlighted;
  }

  private extractRelatedData(item: any, entity: SearchableEntity): any {
    const related: any = {};

    // Extract based on entity type
    switch (entity) {
      case 'customers':
        if (item.contacts) related.contacts = item.contacts;
        if (item.projects) related.projects = item.projects;
        break;
      
      case 'projects':
        if (item.tasks) related.tasks = item.tasks;
        if (item.milestones) related.milestones = item.milestones;
        if (item.customer) related.customer = item.customer;
        break;
      
      case 'tasks':
        if (item.project) related.project = item.project;
        if (item.assignees) related.assignees = item.assignees;
        break;
    }

    return related;
  }

  private calculateFacets(results: SearchResult[], facetFields: string[]): SearchFacets {
    const facets: SearchFacets = {};

    for (const field of facetFields) {
      const valueCounts = new Map<string | number, number>();

      // Count occurrences of each value
      for (const result of results) {
        const value = this.getFieldValue(result.data, field);
        if (value !== undefined && value !== null) {
          const key = String(value);
          valueCounts.set(key, (valueCounts.get(key) || 0) + 1);
        }
      }

      // Convert to facet format
      facets[field] = {
        field,
        values: Array.from(valueCounts.entries())
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10) // Top 10 values
      };
    }

    return facets;
  }

  private getFieldValue(obj: any, field: string): any {
    // Support nested field access (e.g., "customer.name")
    const parts = field.split('.');
    let value = obj;
    
    for (const part of parts) {
      value = value?.[part];
      if (value === undefined) break;
    }
    
    return value;
  }

  private async getEntitiesForRelationshipSearch(
    entity: SearchableEntity,
    id?: string | number,
    filters?: any
  ): Promise<any[]> {
    if (id) {
      // Get specific entity
      const response = await this.httpClient.get(`/${entity}/${id}`);
      return response.status ? [response.data] : [];
    } else {
      // Search with filters
      const query: SearchQuery = {
        entities: [entity],
        filters: filters || { operator: LogicalOperator.AND, conditions: [] }
      };
      const results = await this.search(query);
      return results.results.map(r => r.data);
    }
  }

  private async findRelatedEntities(
    source: any,
    targetEntity: SearchableEntity,
    relationshipType?: string,
    depth: number = 1
  ): Promise<RelationshipSearchResult[]> {
    const results: RelationshipSearchResult[] = [];
    
    // Define relationship mappings
    const relationships = this.getRelationshipMappings(source.entity || 'customers', targetEntity);
    
    for (const rel of relationships) {
      if (relationshipType && rel.type !== relationshipType) continue;
      
      const relatedIds = source[rel.field];
      if (!relatedIds) continue;
      
      const ids = Array.isArray(relatedIds) ? relatedIds : [relatedIds];
      
      for (const id of ids) {
        const targetData = await this.getEntityById(targetEntity, id);
        if (targetData) {
          results.push({
            source: {
              entity: source.entity || 'customers',
              id: source.id,
              data: source
            },
            target: {
              entity: targetEntity,
              id: id,
              data: targetData
            },
            relationship: {
              type: rel.type,
              metadata: rel.metadata
            }
          });
        }
      }
    }
    
    return results;
  }

  private getRelationshipMappings(sourceEntity: string, targetEntity: string): any[] {
    const mappings: any = {
      customers: {
        contacts: [{ field: 'contacts', type: 'has_contact' }],
        projects: [{ field: 'projects', type: 'has_project' }]
      },
      projects: {
        tasks: [{ field: 'tasks', type: 'has_task' }],
        milestones: [{ field: 'milestones', type: 'has_milestone' }],
        customers: [{ field: 'clientid', type: 'belongs_to_customer' }]
      },
      tasks: {
        projects: [{ field: 'rel_id', type: 'belongs_to_project' }]
      }
    };
    
    return mappings[sourceEntity]?.[targetEntity] || [];
  }

  private async getEntityById(entity: SearchableEntity, id: string | number): Promise<any> {
    try {
      const response = await this.httpClient.get(`/${entity}/${id}`);
      return response.status ? response.data : null;
    } catch {
      return null;
    }
  }

  private generateCacheKey(query: SearchQuery): string {
    const key = {
      entities: query.entities.sort(),
      query: query.query,
      filters: query.filters,
      sort: query.sort,
      limit: query.limit,
      offset: query.offset
    };
    return `search:${JSON.stringify(key)}`;
  }

  private updateSearchStats(query: SearchQuery): void {
    this.searchStats.totalSearches++;
    
    // Update entity stats
    for (const entity of query.entities) {
      this.searchStats.searchesByEntity[entity] = 
        (this.searchStats.searchesByEntity[entity] || 0) + 1;
    }
    
    // Update popular queries
    if (query.query) {
      const existing = this.searchStats.popularQueries.find(q => q.query === query.query);
      if (existing) {
        existing.count++;
      } else {
        this.searchStats.popularQueries.push({ query: query.query, count: 1 });
      }
      
      // Keep top 20
      this.searchStats.popularQueries.sort((a, b) => b.count - a.count);
      this.searchStats.popularQueries = this.searchStats.popularQueries.slice(0, 20);
    }
  }

  private getQuerySuggestions(query: string): SearchSuggestion[] {
    return this.searchStats.popularQueries
      .filter(q => q.query.toLowerCase().includes(query.toLowerCase()))
      .map(q => ({
        text: q.query,
        type: 'query',
        score: q.count * 10 + this.calculateStringSimilarity(query, q.query)
      }));
  }

  private async getFieldValueSuggestions(
    entity: SearchableEntity,
    field: string,
    query: string
  ): Promise<SearchSuggestion[]> {
    // In a real implementation, this would query distinct values from the database
    // For now, return empty array
    return [];
  }

  private getEntitySuggestions(query: string): SearchSuggestion[] {
    const entities: SearchableEntity[] = ['customers', 'contacts', 'projects', 'tasks', 'milestones'];
    
    return entities
      .filter(e => e.includes(query.toLowerCase()))
      .map(e => ({
        text: e,
        type: 'entity',
        entity: e,
        score: this.calculateStringSimilarity(query, e) * 50
      }));
  }

  private calculateStringSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 100;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return ((longer.length - editDistance) / longer.length) * 100;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  private generateSearchId(): string {
    return `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async persistSavedSearches(): Promise<void> {
    // In a real implementation, this would save to database
    // For now, we just keep in memory
  }
}

// Re-export LogicalOperator for convenience
export { LogicalOperator } from '../../types/search.js';