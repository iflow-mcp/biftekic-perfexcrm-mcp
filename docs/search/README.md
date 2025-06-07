# Advanced Search and Filtering

The PerfexCRM MCP Server provides comprehensive search capabilities that allow you to find and filter data across all entities with powerful query syntax, relevance scoring, and relationship traversal.

## Overview

The search system includes:

- **Full-text search** across all entity types
- **Advanced filtering** with complex boolean logic
- **Natural language queries** that are parsed into structured searches  
- **Cross-entity relationship search** to find connected data
- **Search result ranking** with relevance scoring
- **Saved searches** for reusable queries
- **Autocomplete suggestions** for query assistance
- **Faceted search** for data exploration
- **Performance optimization** with caching and rate limiting

## Quick Start

### Basic Text Search

```typescript
// Search for "software" across all entities
{
  "query": "software",
  "entities": ["all"],
  "limit": 20
}
```

### Entity-Specific Search  

```typescript
// Search customers only
{
  "query": "john doe",
  "entities": ["customers"],
  "limit": 50
}
```

### Advanced Filtering

```typescript
{
  "entities": ["customers"],
  "filters": {
    "operator": "and",
    "conditions": [
      { "field": "active", "operator": "eq", "value": "1" },
      { "field": "country", "operator": "in", "value": ["US", "CA", "UK"] },
      { "field": "value", "operator": "gt", "value": 10000 }
    ]
  },
  "sort": [
    { "field": "value", "direction": "desc" },
    { "field": "name", "direction": "asc" }
  ]
}
```

## Search Tools

### search_entities

Advanced search across PerfexCRM entities with filters, sorting, and facets.

**Parameters:**
- `query` (string, optional): Full-text search query
- `entities` (array, optional): Entity types to search (`["customers", "contacts", "projects", "tasks", "milestones"]` or `["all"]`)
- `filters` (object, optional): Filter conditions as JSON object
- `sort` (array, optional): Sort fields with direction
- `limit` (number, optional): Maximum results (1-1000, default: 50)
- `offset` (number, optional): Results offset for pagination
- `includeRelated` (boolean, optional): Include related entity data
- `highlight` (boolean, optional): Highlight matching terms in results
- `facets` (array, optional): Fields to calculate facets for

**Example:**
```json
{
  "query": "software",
  "entities": ["customers", "contacts"],
  "filters": {
    "operator": "and",
    "conditions": [
      { "field": "active", "operator": "eq", "value": "1" },
      { "field": "country", "operator": "eq", "value": "US" }
    ]
  },
  "sort": [{ "field": "name", "direction": "asc" }],
  "limit": 25,
  "highlight": true,
  "facets": ["country", "industry"]
}
```

### search_natural_language

Search using natural language queries that are automatically parsed.

**Parameters:**
- `query` (string): Natural language search query
- `limit` (number, optional): Maximum results (default: 50)

**Examples:**
```json
{ "query": "active customers in California created last month" }
{ "query": "high priority tasks due next week" }
{ "query": "projects with status completed and value > 50000" }
```

### save_search

Save a search query for later reuse.

**Parameters:**
- `name` (string): Name for the saved search
- `description` (string, optional): Description of the search
- `query` (object): The search query to save
- `isPublic` (boolean, optional): Whether search is public (default: false)
- `tags` (array, optional): Tags for categorizing

### get_saved_searches

Retrieve all saved search queries.

### execute_saved_search

Execute a previously saved search by ID.

**Parameters:**
- `id` (string): Saved search ID

### search_relationships

Find relationships between entities.

**Parameters:**
- `sourceEntity` (string): Source entity type
- `sourceId` (string, optional): Specific source entity ID
- `targetEntity` (string): Target entity type to find relationships with
- `relationshipType` (string, optional): Specific relationship type
- `depth` (number, optional): Relationship traversal depth (1-3, default: 1)

**Example:**
```json
{
  "sourceEntity": "customers",
  "sourceId": "123",
  "targetEntity": "projects",
  "relationshipType": "has_project"
}
```

### get_search_suggestions

Get autocomplete suggestions for search queries.

**Parameters:**
- `query` (string): Partial query to get suggestions for
- `entity` (string, optional): Entity type for context
- `field` (string, optional): Field name for value suggestions
- `limit` (number, optional): Maximum suggestions (default: 10)

### get_search_stats

Get search usage statistics.

### get_filter_presets

Get available filter presets for common search patterns.

## Search Operators

### Text Operators
- `eq` - Equals
- `neq` - Not equals  
- `contains` - Contains text
- `not_contains` - Does not contain text
- `starts_with` - Starts with text
- `ends_with` - Ends with text
- `matches` - Regex match

### Numeric Operators
- `gt` - Greater than
- `gte` - Greater than or equal
- `lt` - Less than
- `lte` - Less than or equal
- `between` - Between two values

### Array Operators
- `in` - Value is in array
- `not_in` - Value is not in array

### Date Operators
- `before` - Before date
- `after` - After date
- `date_between` - Between two dates

### Null Operators
- `is_null` - Field is null
- `is_not_null` - Field is not null

### Existence Operators
- `exists` - Field exists
- `not_exists` - Field does not exist

## Logical Operators

- `and` - All conditions must be true
- `or` - At least one condition must be true
- `not` - Negate condition

## Natural Language Query Syntax

The system can parse natural language queries into structured searches:

### Entity Specification
```
"in:customers,contacts john doe"
// Search for "john doe" in customers and contacts
```

### Field Filters
```
"status:active priority>2 country:US"
// Filter by status=active AND priority>2 AND country=US
```

### Sort Specification
```
"sort:name,value:desc active customers"
// Sort by name ASC, then value DESC
```

### Limit Specification
```
"limit:50 recent projects"
// Limit results to 50
```

### Complex Example
```
"in:customers,contacts sort:name:asc limit:25 status:active country:\"United States\" software company"
```

## Filter Presets

Common filter patterns are available as presets:

### active_only
```json
{
  "operator": "and",
  "conditions": [
    { "field": "active", "operator": "eq", "value": "1" }
  ]
}
```

### recent
```json
{
  "operator": "and", 
  "conditions": [
    { "field": "dateadded", "operator": "after", "value": "[30 days ago]" }
  ]
}
```

### high_priority
```json
{
  "operator": "and",
  "conditions": [
    { "field": "priority", "operator": "in", "value": ["1", "2"] }
  ]
}
```

## Fluent Query Builder

For programmatic use, a fluent query builder is available:

```typescript
import { search } from './utils/search/SearchQueryBuilder.js';

const results = await search()
  .entities('customers', 'contacts')
  .query('software')
  .activeOnly()
  .whereGroup(sub => {
    sub.where('country', 'in', ['US', 'CA', 'UK'])
       .where('value', 'gt', 5000);
  })
  .orWhereGroup(sub => {
    sub.where('vip', 'eq', true)
       .where('referral', 'eq', 'partner');
  })
  .withPriority(1, 2)
  .createdAfter('2024-01-01')
  .sortBy('value', 'desc')
  .sortBy('name', 'asc')
  .paginate(2, 50)
  .includeRelated()
  .highlight()
  .facets('country', 'industry')
  .execute();
```

## Search Response Format

```typescript
{
  "results": [
    {
      "entity": "customers",
      "id": "123",
      "data": { /* entity data */ },
      "score": 95.5,
      "matches": [
        {
          "field": "name",
          "value": "Software Solutions Inc",
          "matchedTerms": ["software"],
          "score": 50,
          "highlight": "<mark>Software</mark> Solutions Inc"
        }
      ],
      "related": {
        "projects": [/* related projects */],
        "contacts": [/* related contacts */]
      }
    }
  ],
  "total": 156,
  "page": 1,
  "pageSize": 50,
  "query": { /* original query */ },
  "executionTime": 45,
  "facets": {
    "country": {
      "field": "country",
      "values": [
        { "value": "US", "count": 89 },
        { "value": "CA", "count": 34 },
        { "value": "UK", "count": 23 }
      ]
    }
  }
}
```

## Relationship Search

Find connections between entities:

```typescript
// Find all projects for a specific customer
{
  "sourceEntity": "customers",
  "sourceId": "123", 
  "targetEntity": "projects"
}

// Find customers who have high-value projects
{
  "sourceEntity": "customers",
  "targetEntity": "projects",
  "filters": {
    "operator": "and",
    "conditions": [
      { "field": "project_value", "operator": "gt", "value": 50000 }
    ]
  }
}
```

## Performance Optimization

The search system includes several performance optimizations:

### Caching
- Search results are cached for 5 minutes
- Cache keys include query fingerprint
- Cache is tagged by entity types for selective invalidation

### Rate Limiting
- Search requests are rate limited to prevent abuse
- High-priority requests (saved searches) get precedence
- Request queuing with timeout handling

### Result Ranking
- Relevance scoring based on term frequency
- Boost for exact matches in important fields (name, email)
- Recency bonus for recently created items
- Filter match bonus

## Best Practices

### Query Optimization
1. **Limit entity scope** - Search specific entities instead of "all" when possible
2. **Use filters** - Combine text search with filters for better performance
3. **Paginate results** - Use reasonable page sizes (25-100 items)
4. **Cache frequently used searches** - Save common queries for reuse

### Filter Design
1. **Index-friendly filters** - Use equality and range operators on indexed fields
2. **Combine conditions logically** - Use AND for narrowing, OR for broadening
3. **Avoid complex regex** - Use starts_with/ends_with instead of regex when possible

### Relationship Queries
1. **Limit traversal depth** - Keep relationship depth to 1-2 levels
2. **Filter at source** - Apply filters to reduce the data set early
3. **Use specific relationship types** - Filter by relationship type when known

## Error Handling

The search system provides detailed error messages for:

- Invalid query syntax
- Unsupported operators
- Missing required fields
- Malformed filter conditions
- Timeout errors

Example error response:
```json
{
  "error": "Invalid search query: Limit must be between 1 and 1000",
  "code": "VALIDATION_ERROR",
  "details": {
    "field": "limit",
    "provided": 5000,
    "expected": "1-1000"
  }
}
```

## Integration Examples

### Basic Search in Claude
```
Search for active customers in California:
{
  "entities": ["customers"],
  "filters": {
    "operator": "and",
    "conditions": [
      { "field": "active", "operator": "eq", "value": "1" },
      { "field": "state", "operator": "eq", "value": "CA" }
    ]
  }
}
```

### Complex Multi-Entity Search
```
Find software companies and their key contacts:
{
  "query": "software",
  "entities": ["customers", "contacts"],
  "filters": {
    "operator": "and", 
    "conditions": [
      { "field": "active", "operator": "eq", "value": "1" },
      { "field": "value", "operator": "gt", "value": 10000 }
    ]
  },
  "includeRelated": true,
  "highlight": true,
  "facets": ["country", "industry"],
  "sort": [{ "field": "value", "direction": "desc" }]
}
```

### Saved Search Workflow
```
1. Create and save a search:
{
  "name": "High Value Software Customers",
  "query": {
    "query": "software",
    "entities": ["customers"],
    "filters": {
      "operator": "and",
      "conditions": [
        { "field": "value", "operator": "gt", "value": 50000 }
      ]
    }
  }
}

2. Execute the saved search later:
{
  "id": "search_12345"
}
```

This search system provides a powerful and flexible way to find and analyze data across your PerfexCRM system, with performance optimizations and user-friendly features for both programmatic and interactive use.