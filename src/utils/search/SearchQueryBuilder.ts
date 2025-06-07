/**
 * Fluent search query builder for constructing complex search queries
 * Provides an intuitive API for building search conditions
 */

import {
  SearchQuery,
  SearchCondition,
  SearchConditionGroup,
  SearchField,
  SearchOperator,
  LogicalOperator,
  SearchableEntity,
  SortDirection,
  SortField,
  ISearchQueryBuilder,
  SearchResponse
} from '../../types/search.js';
import { ISearchEngine } from '../../types/search.js';

export class SearchQueryBuilder implements ISearchQueryBuilder {
  private searchEngine?: ISearchEngine;
  private searchQuery: SearchQuery;
  private currentGroup: SearchConditionGroup;
  private groupStack: SearchConditionGroup[] = [];

  constructor(searchEngine?: ISearchEngine) {
    this.searchEngine = searchEngine;
    this.searchQuery = {
      entities: ['all'],
      filters: {
        operator: LogicalOperator.AND,
        conditions: []
      }
    };
    this.currentGroup = this.searchQuery.filters!;
  }

  /**
   * Specify entities to search
   */
  public entities(...entities: SearchableEntity[]): ISearchQueryBuilder {
    this.searchQuery.entities = entities;
    return this;
  }

  /**
   * Set full-text search query
   */
  public query(text: string): ISearchQueryBuilder {
    this.searchQuery.query = text;
    return this;
  }

  /**
   * Add a WHERE condition
   */
  public where(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder {
    this.addCondition(field, operator, value);
    return this;
  }

  /**
   * Add an AND condition
   */
  public and(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder {
    return this.where(field, operator, value);
  }

  /**
   * Add an OR condition
   */
  public or(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder {
    // If current group is AND, we need to create an OR group
    if (this.currentGroup.operator === LogicalOperator.AND && this.currentGroup.conditions.length > 0) {
      const orGroup: SearchConditionGroup = {
        operator: LogicalOperator.OR,
        conditions: [
          ...this.currentGroup.conditions,
          this.createFieldCondition(field, operator, value)
        ]
      };
      this.currentGroup.conditions = [orGroup];
    } else {
      this.addCondition(field, operator, value);
    }
    return this;
  }

  /**
   * Add a NOT condition
   */
  public not(field: string, operator: SearchOperator, value: any): ISearchQueryBuilder {
    const notGroup: SearchConditionGroup = {
      operator: LogicalOperator.NOT,
      conditions: [this.createFieldCondition(field, operator, value)]
    };
    this.currentGroup.conditions.push(notGroup);
    return this;
  }

  /**
   * Start a nested WHERE group
   */
  public whereGroup(callback: (builder: ISearchQueryBuilder) => void): ISearchQueryBuilder {
    this.startGroup(LogicalOperator.AND);
    callback(this);
    this.endGroup();
    return this;
  }

  /**
   * Start a nested OR WHERE group
   */
  public orWhereGroup(callback: (builder: ISearchQueryBuilder) => void): ISearchQueryBuilder {
    const newGroup: SearchConditionGroup = {
      operator: LogicalOperator.AND,
      conditions: []
    };
    
    // Push current group to stack and switch to new group
    this.groupStack.push(this.currentGroup);
    this.currentGroup = newGroup;
    
    callback(this);
    
    // Restore previous group and add new group as OR condition
    const parentGroup = this.groupStack.pop()!;
    if (parentGroup.operator === LogicalOperator.AND && parentGroup.conditions.length > 0) {
      const orGroup: SearchConditionGroup = {
        operator: LogicalOperator.OR,
        conditions: [...parentGroup.conditions, newGroup]
      };
      parentGroup.conditions = [orGroup];
    } else {
      parentGroup.conditions.push(newGroup);
    }
    this.currentGroup = parentGroup;
    
    return this;
  }

  /**
   * Add sort field
   */
  public sortBy(field: string, direction: SortDirection = SortDirection.ASC): ISearchQueryBuilder {
    if (!this.searchQuery.sort) {
      this.searchQuery.sort = [];
    }
    this.searchQuery.sort.push({ field, direction });
    return this;
  }

  /**
   * Set result limit
   */
  public limit(limit: number): ISearchQueryBuilder {
    this.searchQuery.limit = limit;
    return this;
  }

  /**
   * Set result offset
   */
  public offset(offset: number): ISearchQueryBuilder {
    this.searchQuery.offset = offset;
    return this;
  }

  /**
   * Include related entities
   */
  public includeRelated(include: boolean = true): ISearchQueryBuilder {
    this.searchQuery.includeRelated = include;
    return this;
  }

  /**
   * Select specific fields
   */
  public select(...fields: string[]): ISearchQueryBuilder {
    this.searchQuery.fields = fields;
    return this;
  }

  /**
   * Enable result highlighting
   */
  public highlight(enable: boolean = true): ISearchQueryBuilder {
    this.searchQuery.highlight = enable;
    return this;
  }

  /**
   * Add facet fields
   */
  public facets(...fields: string[]): ISearchQueryBuilder {
    this.searchQuery.facets = fields;
    return this;
  }

  /**
   * Build the final query
   */
  public build(): SearchQuery {
    // Clean up empty condition groups
    this.cleanupEmptyGroups(this.searchQuery.filters!);
    return { ...this.searchQuery };
  }

  /**
   * Execute the query
   */
  public async execute<T = any>(): Promise<SearchResponse<T>> {
    if (!this.searchEngine) {
      throw new Error('Search engine not configured. Pass search engine to constructor.');
    }
    const query = this.build();
    return this.searchEngine.search<T>(query);
  }

  /**
   * Helper methods for common queries
   */

  /**
   * Search for active records only
   */
  public activeOnly(): ISearchQueryBuilder {
    return this.where('active', SearchOperator.EQUALS, '1');
  }

  /**
   * Search for records created after a date
   */
  public createdAfter(date: Date | string): ISearchQueryBuilder {
    const dateStr = typeof date === 'string' ? date : date.toISOString();
    return this.where('dateadded', SearchOperator.AFTER, dateStr);
  }

  /**
   * Search for records created before a date
   */
  public createdBefore(date: Date | string): ISearchQueryBuilder {
    const dateStr = typeof date === 'string' ? date : date.toISOString();
    return this.where('dateadded', SearchOperator.BEFORE, dateStr);
  }

  /**
   * Search for records created between dates
   */
  public createdBetween(startDate: Date | string, endDate: Date | string): ISearchQueryBuilder {
    const start = typeof startDate === 'string' ? startDate : startDate.toISOString();
    const end = typeof endDate === 'string' ? endDate : endDate.toISOString();
    return this.where('dateadded', SearchOperator.DATE_BETWEEN, [start, end]);
  }

  /**
   * Search by status
   */
  public withStatus(...statuses: (string | number)[]): ISearchQueryBuilder {
    if (statuses.length === 1) {
      return this.where('status', SearchOperator.EQUALS, statuses[0]);
    }
    return this.where('status', SearchOperator.IN, statuses);
  }

  /**
   * Search by priority
   */
  public withPriority(...priorities: (string | number)[]): ISearchQueryBuilder {
    if (priorities.length === 1) {
      return this.where('priority', SearchOperator.EQUALS, priorities[0]);
    }
    return this.where('priority', SearchOperator.IN, priorities);
  }

  /**
   * Search by name (partial match)
   */
  public withName(name: string): ISearchQueryBuilder {
    return this.where('name', SearchOperator.CONTAINS, name);
  }

  /**
   * Search by email
   */
  public withEmail(email: string): ISearchQueryBuilder {
    return this.where('email', SearchOperator.EQUALS, email);
  }

  /**
   * Search by phone
   */
  public withPhone(phone: string): ISearchQueryBuilder {
    return this.where('phonenumber', SearchOperator.CONTAINS, phone);
  }

  /**
   * Paginate results
   */
  public paginate(page: number, pageSize: number): ISearchQueryBuilder {
    return this.limit(pageSize).offset((page - 1) * pageSize);
  }

  /**
   * Private helper methods
   */

  private addCondition(field: string, operator: SearchOperator, value: any): void {
    const condition = this.createFieldCondition(field, operator, value);
    this.currentGroup.conditions.push(condition);
  }

  private createFieldCondition(field: string, operator: SearchOperator, value: any): SearchField {
    return {
      field,
      operator,
      value,
      dataType: this.inferDataType(field, value)
    };
  }

  private startGroup(operator: LogicalOperator): void {
    const newGroup: SearchConditionGroup = {
      operator,
      conditions: []
    };
    this.currentGroup.conditions.push(newGroup);
    this.groupStack.push(this.currentGroup);
    this.currentGroup = newGroup;
  }

  private endGroup(): void {
    if (this.groupStack.length > 0) {
      this.currentGroup = this.groupStack.pop()!;
    }
  }

  private cleanupEmptyGroups(group: SearchConditionGroup): void {
    group.conditions = group.conditions.filter(condition => {
      if (this.isConditionGroup(condition)) {
        const subGroup = condition as SearchConditionGroup;
        this.cleanupEmptyGroups(subGroup);
        return subGroup.conditions.length > 0;
      }
      return true;
    });
  }

  private isConditionGroup(condition: SearchCondition): boolean {
    return 'operator' in condition && 'conditions' in condition;
  }

  private inferDataType(field: string, value: any): 'string' | 'number' | 'boolean' | 'date' | 'array' {
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'number') return 'number';
    if (value instanceof Date) return 'date';
    
    // Check field name patterns
    const lowerField = field.toLowerCase();
    if (lowerField.includes('date') || lowerField.includes('time')) return 'date';
    if (lowerField === 'active' || lowerField.includes('is_')) return 'boolean';
    if (lowerField === 'id' || lowerField.includes('_id') || 
        lowerField === 'status' || lowerField === 'priority') return 'number';
    
    return 'string';
  }
}

/**
 * Factory function to create a new search query builder
 */
export function search(searchEngine?: ISearchEngine): ISearchQueryBuilder {
  return new SearchQueryBuilder(searchEngine);
}