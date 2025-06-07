/**
 * Search query parser for parsing and validating search queries
 * Supports natural language queries and structured filter syntax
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
  SortField
} from '../../types/search.js';

export class SearchQueryParser {
  private static readonly OPERATOR_ALIASES: Record<string, SearchOperator> = {
    '=': SearchOperator.EQUALS,
    '==': SearchOperator.EQUALS,
    '!=': SearchOperator.NOT_EQUALS,
    '<>': SearchOperator.NOT_EQUALS,
    '>': SearchOperator.GREATER_THAN,
    '>=': SearchOperator.GREATER_THAN_OR_EQUAL,
    '<': SearchOperator.LESS_THAN,
    '<=': SearchOperator.LESS_THAN_OR_EQUAL,
    '~': SearchOperator.CONTAINS,
    '!~': SearchOperator.NOT_CONTAINS,
    '^': SearchOperator.STARTS_WITH,
    '$': SearchOperator.ENDS_WITH,
    'in': SearchOperator.IN,
    'not in': SearchOperator.NOT_IN,
    'between': SearchOperator.BETWEEN,
    'is null': SearchOperator.IS_NULL,
    'is not null': SearchOperator.IS_NOT_NULL,
    'exists': SearchOperator.EXISTS,
    'not exists': SearchOperator.NOT_EXISTS
  };

  private static readonly FIELD_TYPE_MAP: Record<string, string> = {
    // Common field mappings
    id: 'number',
    name: 'string',
    email: 'string',
    phone: 'string',
    active: 'boolean',
    dateadded: 'date',
    datecreated: 'date',
    datemodified: 'date',
    datefinished: 'date',
    startdate: 'date',
    deadline: 'date',
    priority: 'number',
    status: 'number',
    value: 'number',
    rate: 'number',
    hourly_rate: 'number'
  };

  /**
   * Parse a search query string into a structured query
   */
  public static parse(queryString: string): SearchQuery {
    const query: SearchQuery = {
      entities: ['all'],
      filters: {
        operator: LogicalOperator.AND,
        conditions: []
      }
    };

    // Extract entity specification (e.g., "in:customers,contacts")
    const entityMatch = queryString.match(/\bin:(\S+)/i);
    if (entityMatch) {
      query.entities = entityMatch[1].split(',') as SearchableEntity[];
      queryString = queryString.replace(entityMatch[0], '').trim();
    }

    // Extract sort specification (e.g., "sort:name,dateadded:desc")
    const sortMatch = queryString.match(/\bsort:(\S+)/i);
    if (sortMatch) {
      query.sort = this.parseSortFields(sortMatch[1]);
      queryString = queryString.replace(sortMatch[0], '').trim();
    }

    // Extract limit (e.g., "limit:50")
    const limitMatch = queryString.match(/\blimit:(\d+)/i);
    if (limitMatch) {
      query.limit = parseInt(limitMatch[1], 10);
      queryString = queryString.replace(limitMatch[0], '').trim();
    }

    // Extract field filters (e.g., "status:active", "priority>2")
    const filterRegex = /(\w+)\s*([=!<>~\^$]+|(?:not\s+)?in|between|is\s+(?:not\s+)?null|(?:not\s+)?exists)\s*(?:"([^"]+)"|'([^']+)'|(\S+))/gi;
    let filterMatch;
    const filters: SearchCondition[] = [];

    while ((filterMatch = filterRegex.exec(queryString)) !== null) {
      const field = filterMatch[1];
      const operatorStr = filterMatch[2].toLowerCase();
      const value = filterMatch[3] || filterMatch[4] || filterMatch[5];

      const operator = this.OPERATOR_ALIASES[operatorStr] || SearchOperator.EQUALS;
      const parsedValue = this.parseValue(value, field);

      filters.push({
        field,
        operator,
        value: parsedValue,
        dataType: this.inferDataType(field, parsedValue)
      });

      queryString = queryString.replace(filterMatch[0], '').trim();
    }

    // Add filters to query
    if (filters.length > 0) {
      query.filters!.conditions = filters;
    }

    // Remaining text is the full-text search query
    if (queryString.trim()) {
      query.query = queryString.trim();
    }

    return query;
  }

  /**
   * Parse a JSON filter object into a search condition group
   */
  public static parseFilters(filters: any): SearchConditionGroup {
    if (this.isConditionGroup(filters)) {
      return {
        operator: filters.operator || LogicalOperator.AND,
        conditions: filters.conditions.map((c: any) => this.parseCondition(c))
      };
    }

    // Single condition - wrap in AND group
    return {
      operator: LogicalOperator.AND,
      conditions: [this.parseCondition(filters)]
    };
  }

  /**
   * Parse a single condition
   */
  private static parseCondition(condition: any): SearchCondition {
    if (this.isConditionGroup(condition)) {
      return this.parseFilters(condition);
    }

    // Parse as field condition
    const field: SearchField = {
      field: condition.field,
      operator: condition.operator || SearchOperator.EQUALS,
      value: condition.value,
      caseSensitive: condition.caseSensitive,
      dataType: condition.dataType || this.inferDataType(condition.field, condition.value)
    };

    return field;
  }

  /**
   * Check if object is a condition group
   */
  private static isConditionGroup(obj: any): boolean {
    return obj && 
           (obj.operator === 'and' || obj.operator === 'or' || obj.operator === 'not') &&
           Array.isArray(obj.conditions);
  }

  /**
   * Parse sort fields string
   */
  private static parseSortFields(sortStr: string): SortField[] {
    return sortStr.split(',').map(field => {
      const parts = field.split(':');
      return {
        field: parts[0],
        direction: (parts[1]?.toLowerCase() === 'desc' ? SortDirection.DESC : SortDirection.ASC)
      };
    });
  }

  /**
   * Parse value based on content
   */
  private static parseValue(value: string, field?: string): any {
    // Handle null
    if (value.toLowerCase() === 'null') {
      return null;
    }

    // Handle boolean
    if (value.toLowerCase() === 'true' || value.toLowerCase() === 'false') {
      return value.toLowerCase() === 'true';
    }

    // Handle array (comma-separated)
    if (value.includes(',')) {
      return value.split(',').map(v => this.parseValue(v.trim()));
    }

    // Handle number
    if (/^\d+$/.test(value)) {
      return parseInt(value, 10);
    }
    if (/^\d*\.\d+$/.test(value)) {
      return parseFloat(value);
    }

    // Handle date
    if (this.isDateField(field) && this.isValidDate(value)) {
      return new Date(value).toISOString();
    }

    // Default to string
    return value;
  }

  /**
   * Infer data type from field name and value
   */
  private static inferDataType(field: string, value: any): 'string' | 'number' | 'boolean' | 'date' | 'array' {
    // Check if array
    if (Array.isArray(value)) {
      return 'array';
    }

    // Check field type map
    const mappedType = this.FIELD_TYPE_MAP[field.toLowerCase()];
    if (mappedType) {
      return mappedType as any;
    }

    // Infer from value
    if (typeof value === 'boolean') {
      return 'boolean';
    }
    if (typeof value === 'number') {
      return 'number';
    }
    if (value instanceof Date || this.isValidDate(value)) {
      return 'date';
    }

    return 'string';
  }

  /**
   * Check if field is a date field
   */
  private static isDateField(field?: string): boolean {
    if (!field) return false;
    const lowerField = field.toLowerCase();
    return lowerField.includes('date') || 
           lowerField.includes('time') ||
           lowerField === 'deadline' ||
           lowerField === 'created_at' ||
           lowerField === 'updated_at';
  }

  /**
   * Check if value is a valid date
   */
  private static isValidDate(value: any): boolean {
    if (!value) return false;
    const date = new Date(value);
    return !isNaN(date.getTime());
  }

  /**
   * Validate a search query
   */
  public static validate(query: SearchQuery): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate entities
    if (!query.entities || query.entities.length === 0) {
      errors.push('At least one entity must be specified');
    }

    // Validate limit
    if (query.limit !== undefined && (query.limit < 1 || query.limit > 1000)) {
      errors.push('Limit must be between 1 and 1000');
    }

    // Validate offset
    if (query.offset !== undefined && query.offset < 0) {
      errors.push('Offset must be non-negative');
    }

    // Validate filters
    if (query.filters) {
      this.validateConditionGroup(query.filters, errors);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate a condition group
   */
  private static validateConditionGroup(group: SearchConditionGroup, errors: string[]): void {
    if (!group.conditions || group.conditions.length === 0) {
      errors.push('Condition group must have at least one condition');
      return;
    }

    for (const condition of group.conditions) {
      if (this.isConditionGroup(condition)) {
        this.validateConditionGroup(condition as SearchConditionGroup, errors);
      } else {
        this.validateField(condition as SearchField, errors);
      }
    }
  }

  /**
   * Validate a field condition
   */
  private static validateField(field: SearchField, errors: string[]): void {
    if (!field.field) {
      errors.push('Field name is required');
    }

    if (!field.operator) {
      errors.push('Operator is required');
    }

    // Validate value based on operator
    switch (field.operator) {
      case SearchOperator.IS_NULL:
      case SearchOperator.IS_NOT_NULL:
      case SearchOperator.EXISTS:
      case SearchOperator.NOT_EXISTS:
        // These operators don't require a value
        break;
      
      case SearchOperator.BETWEEN:
      case SearchOperator.DATE_BETWEEN:
        if (!Array.isArray(field.value) || field.value.length !== 2) {
          errors.push(`${field.field}: BETWEEN operator requires an array of two values`);
        }
        break;
      
      case SearchOperator.IN:
      case SearchOperator.NOT_IN:
        if (!Array.isArray(field.value)) {
          errors.push(`${field.field}: IN/NOT_IN operator requires an array value`);
        }
        break;
      
      default:
        if (field.value === undefined || field.value === null) {
          errors.push(`${field.field}: Value is required for operator ${field.operator}`);
        }
    }
  }

  /**
   * Convert query to API filter format
   */
  public static toApiFilter(query: SearchQuery): any {
    const apiFilter: any = {};

    // Add search query
    if (query.query) {
      apiFilter.search = query.query;
    }

    // Add filters
    if (query.filters && query.filters.conditions.length > 0) {
      apiFilter.filters = this.conditionGroupToApi(query.filters);
    }

    // Add pagination
    if (query.limit) {
      apiFilter.limit = query.limit;
    }
    if (query.offset) {
      apiFilter.offset = query.offset;
    }

    // Add sort
    if (query.sort && query.sort.length > 0) {
      apiFilter.sort = query.sort.map(s => ({
        field: s.field,
        order: s.direction.toUpperCase()
      }));
    }

    return apiFilter;
  }

  /**
   * Convert condition group to API format
   */
  private static conditionGroupToApi(group: SearchConditionGroup): any {
    if (group.conditions.length === 1 && !this.isConditionGroup(group.conditions[0])) {
      // Single condition - return directly
      return this.fieldToApi(group.conditions[0] as SearchField);
    }

    // Multiple conditions or nested groups
    const result: any = {};
    const key = group.operator === LogicalOperator.OR ? '$or' : '$and';
    
    result[key] = group.conditions.map(condition => {
      if (this.isConditionGroup(condition)) {
        return this.conditionGroupToApi(condition as SearchConditionGroup);
      }
      return this.fieldToApi(condition as SearchField);
    });

    return result;
  }

  /**
   * Convert field condition to API format
   */
  private static fieldToApi(field: SearchField): any {
    const result: any = {};

    switch (field.operator) {
      case SearchOperator.EQUALS:
        result[field.field] = field.value;
        break;
      
      case SearchOperator.NOT_EQUALS:
        result[field.field] = { $ne: field.value };
        break;
      
      case SearchOperator.GREATER_THAN:
        result[field.field] = { $gt: field.value };
        break;
      
      case SearchOperator.GREATER_THAN_OR_EQUAL:
        result[field.field] = { $gte: field.value };
        break;
      
      case SearchOperator.LESS_THAN:
        result[field.field] = { $lt: field.value };
        break;
      
      case SearchOperator.LESS_THAN_OR_EQUAL:
        result[field.field] = { $lte: field.value };
        break;
      
      case SearchOperator.IN:
        result[field.field] = { $in: field.value };
        break;
      
      case SearchOperator.NOT_IN:
        result[field.field] = { $nin: field.value };
        break;
      
      case SearchOperator.CONTAINS:
        result[field.field] = { $like: `%${field.value}%` };
        break;
      
      case SearchOperator.STARTS_WITH:
        result[field.field] = { $like: `${field.value}%` };
        break;
      
      case SearchOperator.ENDS_WITH:
        result[field.field] = { $like: `%${field.value}` };
        break;
      
      case SearchOperator.IS_NULL:
        result[field.field] = null;
        break;
      
      case SearchOperator.IS_NOT_NULL:
        result[field.field] = { $ne: null };
        break;
      
      case SearchOperator.BETWEEN:
        result[field.field] = { 
          $gte: field.value[0], 
          $lte: field.value[1] 
        };
        break;
      
      default:
        result[field.field] = field.value;
    }

    return result;
  }
}