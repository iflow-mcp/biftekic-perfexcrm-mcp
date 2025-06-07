/**
 * Tests for SearchQueryBuilder
 */

import { SearchQueryBuilder, search } from '../../../src/utils/search/SearchQueryBuilder.js';
import { 
  SearchOperator, 
  LogicalOperator,
  SortDirection 
} from '../../../src/types/search.js';

describe('SearchQueryBuilder', () => {
  let builder: SearchQueryBuilder;

  beforeEach(() => {
    builder = new SearchQueryBuilder();
  });

  describe('Basic query building', () => {
    it('should build simple text search', () => {
      const query = builder
        .query('john doe')
        .build();
      
      expect(query.query).toBe('john doe');
      expect(query.entities).toEqual(['all']);
    });

    it('should specify entities', () => {
      const query = builder
        .entities('customers', 'contacts')
        .build();
      
      expect(query.entities).toEqual(['customers', 'contacts']);
    });

    it('should add where conditions', () => {
      const query = builder
        .where('status', SearchOperator.EQUALS, 'active')
        .where('priority', SearchOperator.GREATER_THAN, 2)
        .build();
      
      expect(query.filters?.conditions).toHaveLength(2);
      expect(query.filters?.conditions[0]).toEqual({
        field: 'status',
        operator: SearchOperator.EQUALS,
        value: 'active',
        dataType: 'string'
      });
    });

    it('should add sort fields', () => {
      const query = builder
        .sortBy('name', SortDirection.ASC)
        .sortBy('dateadded', SortDirection.DESC)
        .build();
      
      expect(query.sort).toEqual([
        { field: 'name', direction: SortDirection.ASC },
        { field: 'dateadded', direction: SortDirection.DESC }
      ]);
    });

    it('should set pagination', () => {
      const query = builder
        .limit(50)
        .offset(100)
        .build();
      
      expect(query.limit).toBe(50);
      expect(query.offset).toBe(100);
    });

    it('should enable features', () => {
      const query = builder
        .includeRelated()
        .highlight()
        .select('id', 'name', 'email')
        .facets('country', 'status')
        .build();
      
      expect(query.includeRelated).toBe(true);
      expect(query.highlight).toBe(true);
      expect(query.fields).toEqual(['id', 'name', 'email']);
      expect(query.facets).toEqual(['country', 'status']);
    });
  });

  describe('Complex conditions', () => {
    it('should build OR conditions', () => {
      const query = builder
        .where('status', SearchOperator.EQUALS, '1')
        .or('status', SearchOperator.EQUALS, '2')
        .build();
      
      // Should create an OR group containing both conditions
      expect(query.filters?.conditions).toHaveLength(1);
      const orGroup = query.filters?.conditions[0] as any;
      expect(orGroup.operator).toBe(LogicalOperator.OR);
      expect(orGroup.conditions).toHaveLength(2);
    });

    it('should build NOT conditions', () => {
      const query = builder
        .not('status', SearchOperator.EQUALS, 'inactive')
        .build();
      
      expect(query.filters?.conditions).toHaveLength(1);
      const notGroup = query.filters?.conditions[0] as any;
      expect(notGroup.operator).toBe(LogicalOperator.NOT);
      expect(notGroup.conditions).toHaveLength(1);
    });

    it('should build nested where groups', () => {
      const query = builder
        .where('active', SearchOperator.EQUALS, true)
        .whereGroup(sub => {
          sub.where('country', SearchOperator.EQUALS, 'US')
             .or('country', SearchOperator.EQUALS, 'CA');
        })
        .build();
      
      expect(query.filters?.conditions).toHaveLength(2);
      expect(query.filters?.conditions[0]).toHaveProperty('field', 'active');
      
      const nestedGroup = query.filters?.conditions[1] as any;
      expect(nestedGroup.operator).toBe(LogicalOperator.AND);
      expect(nestedGroup.conditions).toHaveLength(1);
      
      const orGroup = nestedGroup.conditions[0] as any;
      expect(orGroup.operator).toBe(LogicalOperator.OR);
    });

    it('should build OR where groups', () => {
      const query = builder
        .where('type', SearchOperator.EQUALS, 'customer')
        .orWhereGroup(sub => {
          sub.where('vip', SearchOperator.EQUALS, true)
             .where('value', SearchOperator.GREATER_THAN, 10000);
        })
        .build();
      
      // Should create an OR between original condition and new group
      expect(query.filters?.conditions).toHaveLength(1);
      const orGroup = query.filters?.conditions[0] as any;
      expect(orGroup.operator).toBe(LogicalOperator.OR);
      expect(orGroup.conditions).toHaveLength(2);
    });
  });

  describe('Helper methods', () => {
    it('should filter active records', () => {
      const query = builder.activeOnly().build();
      
      expect(query.filters?.conditions).toHaveLength(1);
      expect(query.filters?.conditions[0]).toEqual({
        field: 'active',
        operator: SearchOperator.EQUALS,
        value: '1',
        dataType: 'string'
      });
    });

    it('should filter by creation date', () => {
      const date = new Date('2024-01-01');
      
      const afterQuery = builder.createdAfter(date).build();
      expect(afterQuery.filters?.conditions[0]).toEqual({
        field: 'dateadded',
        operator: SearchOperator.AFTER,
        value: date.toISOString(),
        dataType: 'date'
      });
      
      builder = new SearchQueryBuilder();
      const beforeQuery = builder.createdBefore(date).build();
      expect(beforeQuery.filters?.conditions[0]).toEqual({
        field: 'dateadded',
        operator: SearchOperator.BEFORE,
        value: date.toISOString(),
        dataType: 'date'
      });
      
      builder = new SearchQueryBuilder();
      const betweenQuery = builder.createdBetween(
        new Date('2024-01-01'),
        new Date('2024-12-31')
      ).build();
      expect(betweenQuery.filters?.conditions[0].operator).toBe(SearchOperator.DATE_BETWEEN);
    });

    it('should filter by status', () => {
      const singleStatus = builder.withStatus(1).build();
      expect(singleStatus.filters?.conditions[0]).toEqual({
        field: 'status',
        operator: SearchOperator.EQUALS,
        value: 1,
        dataType: 'number'
      });
      
      builder = new SearchQueryBuilder();
      const multiStatus = builder.withStatus(1, 2, 3).build();
      expect(multiStatus.filters?.conditions[0]).toEqual({
        field: 'status',
        operator: SearchOperator.IN,
        value: [1, 2, 3],
        dataType: 'array'
      });
    });

    it('should filter by name', () => {
      const query = builder.withName('john').build();
      
      expect(query.filters?.conditions[0]).toEqual({
        field: 'name',
        operator: SearchOperator.CONTAINS,
        value: 'john',
        dataType: 'string'
      });
    });

    it('should paginate results', () => {
      const query = builder.paginate(3, 25).build();
      
      expect(query.limit).toBe(25);
      expect(query.offset).toBe(50); // (3-1) * 25
    });
  });

  describe('Fluent API chaining', () => {
    it('should support complex chained queries', () => {
      const query = builder
        .entities('customers', 'contacts')
        .query('software')
        .activeOnly()
        .whereGroup(sub => {
          sub.where('country', SearchOperator.IN, ['US', 'CA', 'UK'])
             .where('value', SearchOperator.GREATER_THAN, 5000);
        })
        .orWhereGroup(sub => {
          sub.where('vip', SearchOperator.EQUALS, true)
             .where('referral', SearchOperator.EQUALS, 'partner');
        })
        .withPriority(1, 2)
        .createdAfter('2024-01-01')
        .sortBy('value', SortDirection.DESC)
        .sortBy('name', SortDirection.ASC)
        .paginate(2, 50)
        .includeRelated()
        .highlight()
        .facets('country', 'industry')
        .build();
      
      expect(query.entities).toEqual(['customers', 'contacts']);
      expect(query.query).toBe('software');
      expect(query.limit).toBe(50);
      expect(query.offset).toBe(50);
      expect(query.includeRelated).toBe(true);
      expect(query.highlight).toBe(true);
      expect(query.facets).toEqual(['country', 'industry']);
      expect(query.sort).toHaveLength(2);
      expect(query.filters?.conditions.length).toBeGreaterThan(0);
    });
  });

  describe('Data type inference', () => {
    it('should infer string type', () => {
      const query = builder
        .where('name', SearchOperator.EQUALS, 'John')
        .build();
      
      expect(query.filters?.conditions[0]).toHaveProperty('dataType', 'string');
    });

    it('should infer number type', () => {
      const query = builder
        .where('id', SearchOperator.EQUALS, 123)
        .build();
      
      expect(query.filters?.conditions[0]).toHaveProperty('dataType', 'number');
    });

    it('should infer boolean type', () => {
      const query = builder
        .where('active', SearchOperator.EQUALS, true)
        .build();
      
      expect(query.filters?.conditions[0]).toHaveProperty('dataType', 'boolean');
    });

    it('should infer date type', () => {
      const query = builder
        .where('dateadded', SearchOperator.EQUALS, new Date())
        .build();
      
      expect(query.filters?.conditions[0]).toHaveProperty('dataType', 'date');
    });

    it('should infer array type', () => {
      const query = builder
        .where('tags', SearchOperator.IN, ['tag1', 'tag2'])
        .build();
      
      expect(query.filters?.conditions[0]).toHaveProperty('dataType', 'array');
    });
  });

  describe('Empty condition cleanup', () => {
    it('should remove empty condition groups', () => {
      const query = builder
        .whereGroup(() => {
          // Empty group - should be removed
        })
        .where('status', SearchOperator.EQUALS, 'active')
        .build();
      
      expect(query.filters?.conditions).toHaveLength(1);
      expect(query.filters?.conditions[0]).toHaveProperty('field', 'status');
    });
  });

  describe('Factory function', () => {
    it('should create builder using factory function', () => {
      const query = search()
        .entities('customers')
        .query('test')
        .build();
      
      expect(query.entities).toEqual(['customers']);
      expect(query.query).toBe('test');
    });
  });

  describe('Error handling', () => {
    it('should throw error when executing without search engine', async () => {
      await expect(builder.execute()).rejects.toThrow(
        'Search engine not configured. Pass search engine to constructor.'
      );
    });
  });
});