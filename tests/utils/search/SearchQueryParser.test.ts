/**
 * Tests for SearchQueryParser
 */

import { SearchQueryParser } from '../../../src/utils/search/SearchQueryParser.js';
import { 
  SearchOperator, 
  LogicalOperator,
  SortDirection 
} from '../../../src/types/search.js';

describe('SearchQueryParser', () => {
  describe('parse', () => {
    it('should parse simple text query', () => {
      const result = SearchQueryParser.parse('john doe');
      
      expect(result.query).toBe('john doe');
      expect(result.entities).toEqual(['all']);
      expect(result.filters?.conditions).toHaveLength(0);
    });

    it('should parse entity specification', () => {
      const result = SearchQueryParser.parse('in:customers,contacts john');
      
      expect(result.entities).toEqual(['customers', 'contacts']);
      expect(result.query).toBe('john');
    });

    it('should parse sort specification', () => {
      const result = SearchQueryParser.parse('sort:name,dateadded:desc active customers');
      
      expect(result.sort).toEqual([
        { field: 'name', direction: SortDirection.ASC },
        { field: 'dateadded', direction: SortDirection.DESC }
      ]);
      expect(result.query).toBe('active customers');
    });

    it('should parse limit specification', () => {
      const result = SearchQueryParser.parse('limit:50 recent projects');
      
      expect(result.limit).toBe(50);
      expect(result.query).toBe('recent projects');
    });

    it('should parse field filters with operators', () => {
      const result = SearchQueryParser.parse('status:active priority>2 name~john');
      
      expect(result.filters?.conditions).toHaveLength(3);
      expect(result.filters?.conditions[0]).toEqual({
        field: 'status',
        operator: SearchOperator.EQUALS,
        value: 'active',
        dataType: 'string'
      });
      expect(result.filters?.conditions[1]).toEqual({
        field: 'priority',
        operator: SearchOperator.GREATER_THAN,
        value: 2,
        dataType: 'number'
      });
      expect(result.filters?.conditions[2]).toEqual({
        field: 'name',
        operator: SearchOperator.CONTAINS,
        value: 'john',
        dataType: 'string'
      });
    });

    it('should parse quoted values', () => {
      const result = SearchQueryParser.parse('company:"Acme Corporation" city:"New York"');
      
      expect(result.filters?.conditions).toHaveLength(2);
      expect(result.filters?.conditions[0]).toEqual({
        field: 'company',
        operator: SearchOperator.EQUALS,
        value: 'Acme Corporation',
        dataType: 'string'
      });
    });

    it('should parse date values', () => {
      const result = SearchQueryParser.parse('dateadded>2024-01-01');
      
      expect(result.filters?.conditions[0]).toEqual({
        field: 'dateadded',
        operator: SearchOperator.GREATER_THAN,
        value: '2024-01-01T00:00:00.000Z',
        dataType: 'date'
      });
    });

    it('should parse array values', () => {
      const result = SearchQueryParser.parse('status:1,2,3');
      
      expect(result.filters?.conditions[0]).toEqual({
        field: 'status',
        operator: SearchOperator.EQUALS,
        value: [1, 2, 3],
        dataType: 'array'
      });
    });

    it('should parse boolean values', () => {
      const result = SearchQueryParser.parse('active:true vip:false');
      
      expect(result.filters?.conditions).toHaveLength(2);
      expect(result.filters?.conditions[0].value).toBe(true);
      expect(result.filters?.conditions[1].value).toBe(false);
    });

    it('should parse null values', () => {
      const result = SearchQueryParser.parse('phone:null');
      
      expect(result.filters?.conditions[0].value).toBe(null);
    });

    it('should parse complex query with all components', () => {
      const result = SearchQueryParser.parse(
        'in:customers,contacts sort:name:asc,value:desc limit:25 status:active city:"San Francisco" software company'
      );
      
      expect(result.entities).toEqual(['customers', 'contacts']);
      expect(result.sort).toHaveLength(2);
      expect(result.limit).toBe(25);
      expect(result.filters?.conditions).toHaveLength(2);
      expect(result.query).toBe('software company');
    });
  });

  describe('parseFilters', () => {
    it('should parse simple filter object', () => {
      const filters = {
        field: 'status',
        operator: 'eq',
        value: 'active'
      };
      
      const result = SearchQueryParser.parseFilters(filters);
      
      expect(result.operator).toBe(LogicalOperator.AND);
      expect(result.conditions).toHaveLength(1);
      expect(result.conditions[0]).toEqual({
        field: 'status',
        operator: 'eq',
        value: 'active',
        dataType: 'string'
      });
    });

    it('should parse condition group', () => {
      const filters = {
        operator: 'or',
        conditions: [
          { field: 'status', operator: 'eq', value: '1' },
          { field: 'status', operator: 'eq', value: '2' }
        ]
      };
      
      const result = SearchQueryParser.parseFilters(filters);
      
      expect(result.operator).toBe(LogicalOperator.OR);
      expect(result.conditions).toHaveLength(2);
    });

    it('should parse nested condition groups', () => {
      const filters = {
        operator: 'and',
        conditions: [
          { field: 'active', operator: 'eq', value: true },
          {
            operator: 'or',
            conditions: [
              { field: 'country', operator: 'eq', value: 'US' },
              { field: 'country', operator: 'eq', value: 'CA' }
            ]
          }
        ]
      };
      
      const result = SearchQueryParser.parseFilters(filters);
      
      expect(result.operator).toBe(LogicalOperator.AND);
      expect(result.conditions).toHaveLength(2);
      expect(result.conditions[1]).toHaveProperty('operator', LogicalOperator.OR);
    });
  });

  describe('validate', () => {
    it('should validate valid query', () => {
      const query = {
        entities: ['customers'],
        query: 'test',
        limit: 50,
        offset: 0,
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'status', operator: SearchOperator.EQUALS, value: '1' }
          ]
        }
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate missing entities', () => {
      const query = {
        entities: [],
        query: 'test'
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one entity must be specified');
    });

    it('should validate invalid limit', () => {
      const query = {
        entities: ['customers'],
        limit: 2000
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Limit must be between 1 and 1000');
    });

    it('should validate invalid offset', () => {
      const query = {
        entities: ['customers'],
        offset: -1
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Offset must be non-negative');
    });

    it('should validate empty condition group', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: []
        }
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Condition group must have at least one condition');
    });

    it('should validate missing field name', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: '', operator: SearchOperator.EQUALS, value: 'test' }
          ]
        }
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Field name is required');
    });

    it('should validate BETWEEN operator', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'value', operator: SearchOperator.BETWEEN, value: [100] }
          ]
        }
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('BETWEEN operator requires an array of two values');
    });

    it('should validate IN operator', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'status', operator: SearchOperator.IN, value: '1' }
          ]
        }
      };
      
      const result = SearchQueryParser.validate(query);
      
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('IN/NOT_IN operator requires an array value');
    });
  });

  describe('toApiFilter', () => {
    it('should convert simple query to API format', () => {
      const query = {
        entities: ['customers'],
        query: 'john',
        limit: 25,
        offset: 0,
        sort: [{ field: 'name', direction: SortDirection.ASC }]
      };
      
      const result = SearchQueryParser.toApiFilter(query);
      
      expect(result).toEqual({
        search: 'john',
        limit: 25,
        offset: 0,
        sort: [{ field: 'name', order: 'ASC' }]
      });
    });

    it('should convert filters to API format', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'status', operator: SearchOperator.EQUALS, value: '1' },
            { field: 'value', operator: SearchOperator.GREATER_THAN, value: 1000 }
          ]
        }
      };
      
      const result = SearchQueryParser.toApiFilter(query);
      
      expect(result.filters).toEqual({
        $and: [
          { status: '1' },
          { value: { $gt: 1000 } }
        ]
      });
    });

    it('should convert complex operators to API format', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'name', operator: SearchOperator.CONTAINS, value: 'john' },
            { field: 'email', operator: SearchOperator.STARTS_WITH, value: 'admin' },
            { field: 'status', operator: SearchOperator.IN, value: [1, 2, 3] },
            { field: 'value', operator: SearchOperator.BETWEEN, value: [100, 500] },
            { field: 'phone', operator: SearchOperator.IS_NULL, value: null }
          ]
        }
      };
      
      const result = SearchQueryParser.toApiFilter(query);
      
      expect(result.filters).toEqual({
        $and: [
          { name: { $like: '%john%' } },
          { email: { $like: 'admin%' } },
          { status: { $in: [1, 2, 3] } },
          { value: { $gte: 100, $lte: 500 } },
          { phone: null }
        ]
      });
    });

    it('should handle single condition without wrapper', () => {
      const query = {
        entities: ['customers'],
        filters: {
          operator: LogicalOperator.AND,
          conditions: [
            { field: 'status', operator: SearchOperator.EQUALS, value: '1' }
          ]
        }
      };
      
      const result = SearchQueryParser.toApiFilter(query);
      
      expect(result.filters).toEqual({ status: '1' });
    });
  });
});