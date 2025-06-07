# Search Tools Documentation

The Search Tools provide powerful search and discovery capabilities across all PerfexCRM entities. These tools enable comprehensive data discovery, cross-entity searches, and advanced filtering to quickly locate specific information within your CRM system.

## Overview

Advanced search capabilities are essential for efficient data management, providing:

- Cross-entity search functionality across all PerfexCRM modules
- Advanced filtering and sorting options
- Real-time search with relevance scoring
- Search history and saved search queries
- Full-text search with auto-completion
- Performance-optimized search indexing

---

## Available Tools (9 total)

### 1. `perfex_global_search`

**Description**: Perform comprehensive search across all PerfexCRM entities with relevance scoring and filtering.

**Parameters**:
- `query` (required): Search query string
- `entities` (optional): Array of entity types to search ('customers', 'projects', 'tasks', 'invoices', etc.)
- `limit` (optional): Maximum number of results per entity (default: 10)
- `include_inactive` (optional): Include inactive/deleted records (default: false)
- `date_from` (optional): Search records from date (YYYY-MM-DD)
- `date_to` (optional): Search records to date (YYYY-MM-DD)

**Example Usage**:
```
"Search for 'TechCorp' across all entities"
"Find everything related to 'project management' in customers and projects"
"Global search for 'invoice' created this month"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "query": "TechCorp",
    "total_results": 23,
    "execution_time_ms": 145,
    "results": {
      "customers": [
        {
          "id": "123",
          "type": "customer",
          "title": "TechCorp Solutions",
          "description": "Technology consulting company specializing in web development",
          "relevance_score": 0.95,
          "match_fields": ["company", "description"],
          "url": "/customers/123",
          "created_date": "2024-01-15",
          "status": "active"
        }
      ],
      "projects": [
        {
          "id": "456",
          "type": "project", 
          "title": "TechCorp Website Redesign",
          "description": "Complete website redesign for TechCorp Solutions",
          "relevance_score": 0.88,
          "match_fields": ["name", "description"],
          "customer_name": "TechCorp Solutions",
          "url": "/projects/456",
          "created_date": "2024-01-20",
          "status": "in_progress"
        }
      ],
      "invoices": [
        {
          "id": "789",
          "type": "invoice",
          "title": "Invoice #INV-2024-001",
          "description": "Website development services for TechCorp",
          "relevance_score": 0.82,
          "match_fields": ["description", "customer_name"],
          "amount": "15000.00",
          "url": "/invoices/789",
          "created_date": "2024-01-25",
          "status": "sent"
        }
      ]
    }
  }
}
```

---

### 2. `perfex_search_customers`

**Description**: Advanced customer search with filters and sorting options.

**Parameters**:
- `query` (required): Search query for customer name, email, or description
- `limit` (optional): Maximum number of results (default: 50)
- `offset` (optional): Number of results to skip (default: 0)
- `sort_by` (optional): Sort field ('name', 'created_date', 'relevance')
- `sort_order` (optional): Sort direction ('asc', 'desc')
- `country` (optional): Filter by country
- `active` (optional): Filter by active status

**Example Usage**:
```
"Search for customers containing 'technology'"
"Find customers in United States sorted by creation date"
"Search for active customers with 'consulting' in their description"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "123",
      "company": "TechCorp Solutions",
      "vat": "US123456789",
      "phonenumber": "+1-555-0123",
      "country": "United States",
      "city": "San Francisco",
      "zip": "94102",
      "state": "California",
      "address": "123 Tech Street",
      "website": "https://techcorp.com",
      "active": "1",
      "groups_in": ["technology", "consulting"],
      "datecreated": "2024-01-15 10:00:00",
      "relevance_score": 0.92,
      "match_fields": ["company", "description", "website"],
      "total_projects": 5,
      "total_invoices": 12
    }
  ],
  "total_matches": 15,
  "search_term": "technology"
}
```

---

### 3. `perfex_search_projects`

**Description**: Search projects with advanced filtering by status, customer, and date ranges.

**Parameters**:
- `query` (required): Search query for project name or description
- `customer_id` (optional): Filter by specific customer
- `status` (optional): Filter by project status
- `limit` (optional): Maximum number of results (default: 50)
- `date_created_from` (optional): Filter by creation date from
- `date_created_to` (optional): Filter by creation date to

**Example Usage**:
```
"Search for projects containing 'mobile app'"
"Find all projects for customer TechCorp with status in_progress"
"Search for completed projects created this year"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "456",
      "name": "Mobile App Development",
      "description": "Native mobile application for iOS and Android",
      "status": "in_progress",
      "customer_id": "123",
      "customer_name": "TechCorp Solutions",
      "date_created": "2024-01-20",
      "start_date": "2024-02-01",
      "deadline": "2024-06-30",
      "total_rate": "75000.00",
      "progress_percentage": 35,
      "relevance_score": 0.89,
      "match_fields": ["name", "description"],
      "assigned_members": 4,
      "total_tasks": 28,
      "completed_tasks": 10
    }
  ],
  "total_matches": 8,
  "search_term": "mobile app"
}
```

---

### 4. `perfex_search_tasks`

**Description**: Search tasks with filtering by assignee, status, priority, and project.

**Parameters**:
- `query` (required): Search query for task name or description
- `project_id` (optional): Filter by specific project
- `assigned_to` (optional): Filter by assignee ID
- `status` (optional): Filter by task status
- `priority` (optional): Filter by priority level
- `limit` (optional): Maximum number of results (default: 50)

**Example Usage**:
```
"Search for tasks containing 'database'"
"Find high priority tasks assigned to john@company.com"
"Search for incomplete tasks in project Website Redesign"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "789",
      "name": "Database Schema Design",
      "description": "Design the database schema for user management system",
      "status": "in_progress",
      "priority": "high",
      "project_id": "456",
      "project_name": "Mobile App Development",
      "assigned_to": "15",
      "assigned_to_name": "John Developer",
      "due_date": "2024-02-15",
      "created_date": "2024-01-25",
      "estimated_hours": "16",
      "logged_hours": "8.5",
      "relevance_score": 0.94,
      "match_fields": ["name", "description"],
      "milestone_name": "Development Phase",
      "tags": ["database", "backend", "design"]
    }
  ],
  "total_matches": 12,
  "search_term": "database"
}
```

---

### 5. `perfex_search_invoices`

**Description**: Search invoices with advanced filtering by amount, status, and date ranges.

**Parameters**:
- `query` (required): Search query for invoice number, description, or customer
- `customer_id` (optional): Filter by specific customer
- `status` (optional): Filter by invoice status
- `amount_from` (optional): Filter by minimum amount
- `amount_to` (optional): Filter by maximum amount
- `date_from` (optional): Filter by invoice date from
- `date_to` (optional): Filter by invoice date to
- `limit` (optional): Maximum number of results (default: 50)

**Example Usage**:
```
"Search for invoices containing 'consulting'"
"Find unpaid invoices over $5000 for this month"
"Search for invoices from customer TechCorp"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1001",
      "number": "INV-2024-001",
      "customer_id": "123",
      "customer_name": "TechCorp Solutions",
      "status": "sent",
      "date": "2024-01-25",
      "duedate": "2024-02-24",
      "total": "15000.00",
      "subtotal": "12500.00",
      "total_tax": "2500.00",
      "currency": "USD",
      "relevance_score": 0.87,
      "match_fields": ["number", "description", "customer_name"],
      "days_overdue": 0,
      "payment_status": "pending",
      "items_count": 5
    }
  ],
  "total_matches": 6,
  "search_term": "consulting"
}
```

---

### 6. `perfex_search_contacts`

**Description**: Search customer contacts across all customers with role and permission filtering.

**Parameters**:
- `query` (required): Search query for contact name, email, or title
- `customer_id` (optional): Filter by specific customer
- `active` (optional): Filter by active status
- `permissions` (optional): Filter by specific permissions
- `limit` (optional): Maximum number of results (default: 50)

**Example Usage**:
```
"Search for contacts with 'manager' in their title"
"Find contacts with email domain '@techcorp.com'"
"Search for active contacts with projects permission"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "456",
      "customer_id": "123",
      "customer_company": "TechCorp Solutions",
      "firstname": "John",
      "lastname": "Manager",
      "email": "john.manager@techcorp.com",
      "title": "Project Manager",
      "phonenumber": "+1-555-0123",
      "active": "1",
      "is_primary": "0",
      "permissions": ["projects", "invoices"],
      "last_login": "2024-01-20 14:30:00",
      "relevance_score": 0.91,
      "match_fields": ["title", "email", "firstname", "lastname"]
    }
  ],
  "total_matches": 8,
  "search_term": "manager"
}
```

---

### 7. `perfex_advanced_search`

**Description**: Perform complex searches with multiple criteria, boolean operators, and field-specific filtering.

**Parameters**:
- `search_criteria` (required): Array of search criteria objects
- `operator` (optional): Boolean operator between criteria ('AND', 'OR')
- `entities` (optional): Array of entity types to search
- `limit` (optional): Maximum number of results (default: 50)
- `include_relationships` (optional): Include related entity data (default: false)

**Example Usage**:
```
"Advanced search: customers in 'technology' industry AND projects with status 'completed'"
"Search for (invoices over $10000) OR (projects with high priority)"
"Find customers created this year AND have active projects"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "search_criteria": [
      {
        "field": "industry",
        "operator": "contains",
        "value": "technology",
        "entity": "customers"
      },
      {
        "field": "status", 
        "operator": "equals",
        "value": "completed",
        "entity": "projects"
      }
    ],
    "operator": "AND",
    "results": [
      {
        "customer": {
          "id": "123",
          "company": "TechCorp Solutions",
          "industry": "Technology Consulting"
        },
        "related_projects": [
          {
            "id": "456",
            "name": "Website Development",
            "status": "completed"
          }
        ],
        "match_score": 0.95
      }
    ],
    "total_matches": 5,
    "execution_time_ms": 230
  }
}
```

---

### 8. `perfex_search_history`

**Description**: Retrieve and manage search history for analytics and saved searches.

**Parameters**:
- `limit` (optional): Number of recent searches to return (default: 20)
- `user_id` (optional): Filter by specific user
- `save_search` (optional): Save current search for future use
- `search_name` (optional): Name for saved search

**Example Usage**:
```
"Show my recent search history"
"Save my last search as 'High Value Customers'"
"Show all saved searches"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "recent_searches": [
      {
        "id": "1",
        "query": "TechCorp",
        "entities": ["customers", "projects"],
        "timestamp": "2024-01-25 14:30:00",
        "results_count": 15,
        "execution_time_ms": 145
      }
    ],
    "saved_searches": [
      {
        "id": "2",
        "name": "High Value Customers",
        "query": "technology",
        "criteria": {
          "total_invoices_over": 50000,
          "active": true
        },
        "created_date": "2024-01-20",
        "last_used": "2024-01-25"
      }
    ],
    "total_recent": 12,
    "total_saved": 3
  }
}
```

---

### 9. `perfex_search_suggestions`

**Description**: Get search suggestions and auto-complete functionality based on existing data.

**Parameters**:
- `query` (required): Partial search query
- `entity_type` (optional): Specific entity type for suggestions
- `limit` (optional): Maximum number of suggestions (default: 10)
- `include_recent` (optional): Include recent search terms (default: true)

**Example Usage**:
```
"Get search suggestions for 'tech'"
"Auto-complete suggestions for customers starting with 'Acme'"
"Suggest recent searches for projects"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "query": "tech",
    "suggestions": [
      {
        "text": "TechCorp Solutions",
        "type": "customer",
        "entity_id": "123",
        "frequency": 15,
        "last_searched": "2024-01-25"
      },
      {
        "text": "technology consulting",
        "type": "keyword",
        "frequency": 8,
        "category": "industry"
      },
      {
        "text": "technical requirements",
        "type": "project_name",
        "entity_id": "456",
        "frequency": 5
      }
    ],
    "recent_related": [
      "technology",
      "technical support",
      "tech stack"
    ],
    "popular_searches": [
      "active customers",
      "overdue invoices", 
      "completed projects"
    ]
  }
}
```

---

## Common Use Cases

### 1. **Quick Data Discovery**
```
1. "Global search for 'mobile development'"
2. "Search suggestions for 'app'"
3. "Find everything related to customer TechCorp"
4. "Search for high-priority tasks due this week"
```

### 2. **Customer Research**
```
1. "Search customers in technology industry"
2. "Find customers with annual revenue over $100k"
3. "Search for customers created this quarter"
4. "Advanced search: active customers AND completed projects"
```

### 3. **Project Management**
```
1. "Search for overdue projects"
2. "Find projects with budget over $50k"
3. "Search for projects assigned to John Developer"
4. "Search projects containing 'mobile' or 'app'"
```

### 4. **Financial Analysis**
```
1. "Search unpaid invoices over $5000"
2. "Find invoices from this quarter"
3. "Search for recurring invoices"
4. "Advanced search: large invoices AND technology customers"
```

---

## Best Practices

### Search Optimization
- **Specific Queries**: Use specific terms for better relevance scores
- **Entity Filtering**: Limit searches to relevant entity types for faster results
- **Date Ranges**: Use date filters to narrow down large result sets
- **Boolean Logic**: Combine criteria with AND/OR for complex searches

### Performance Considerations
- **Result Limits**: Use appropriate limits to avoid overwhelming results
- **Incremental Search**: Build complex searches incrementally
- **Saved Searches**: Save frequently used searches for quick access
- **Search History**: Review search history to identify patterns

### Data Quality
- **Consistent Terminology**: Use consistent terms across entities for better search results
- **Complete Descriptions**: Maintain detailed descriptions for better searchability
- **Tag Management**: Use tags and categories to improve search accuracy
- **Regular Indexing**: Ensure search indexes are updated regularly

### User Experience
- **Auto-complete**: Use search suggestions for faster query building
- **Search History**: Leverage recent searches for quick access
- **Relevance Scoring**: Pay attention to relevance scores for result quality
- **Cross-Entity**: Use global search for comprehensive discovery

---

## Advanced Features

### Complex Search Queries
```typescript
// Example: Multi-criteria search with relationships
const complexSearch = await perfex_advanced_search({
  search_criteria: [
    {
      field: "total_rate",
      operator: "greater_than",
      value: "50000",
      entity: "projects"
    },
    {
      field: "status",
      operator: "equals", 
      value: "active",
      entity: "customers"
    },
    {
      field: "industry",
      operator: "contains",
      value: "technology",
      entity: "customers"
    }
  ],
  operator: "AND",
  include_relationships: true
});
```

### Search Analytics
```typescript
// Example: Analyze search patterns
const searchAnalytics = async () => {
  const history = await perfex_search_history({
    limit: 100
  });
  
  const analytics = {
    most_searched_terms: {},
    popular_entities: {},
    average_execution_time: 0,
    total_searches: history.data.recent_searches.length
  };
  
  history.data.recent_searches.forEach(search => {
    // Count search terms
    analytics.most_searched_terms[search.query] = 
      (analytics.most_searched_terms[search.query] || 0) + 1;
    
    // Track entity preferences
    search.entities?.forEach(entity => {
      analytics.popular_entities[entity] = 
        (analytics.popular_entities[entity] || 0) + 1;
    });
  });
  
  return analytics;
};
```

### Real-time Search
```typescript
// Example: Implement real-time search with debouncing
let searchTimeout;
const realTimeSearch = async (query) => {
  clearTimeout(searchTimeout);
  
  searchTimeout = setTimeout(async () => {
    // Get suggestions first for fast feedback
    const suggestions = await perfex_search_suggestions({
      query: query,
      limit: 5
    });
    
    // Then perform full search if query is long enough
    if (query.length >= 3) {
      const results = await perfex_global_search({
        query: query,
        limit: 20
      });
      
      return {
        suggestions: suggestions.data.suggestions,
        results: results.data.results
      };
    }
    
    return { suggestions: suggestions.data.suggestions };
  }, 300); // 300ms debounce
};
```

---

## Error Handling

### Common Errors

**Invalid Search Query**
```json
{
  "success": false,
  "error": "Invalid search query",
  "error_code": "INVALID_QUERY",
  "details": "Search query must be at least 2 characters long"
}
```

**Search Timeout**
```json
{
  "success": false,
  "error": "Search timeout",
  "error_code": "SEARCH_TIMEOUT",
  "details": "Search query exceeded maximum execution time of 30 seconds"
}
```

**Invalid Entity Type**
```json
{
  "success": false,
  "error": "Invalid entity type",
  "error_code": "INVALID_ENTITY",
  "details": "Entity type 'invalid_entity' is not supported for search"
}
```

**Complex Query Limit**
```json
{
  "success": false,
  "error": "Query too complex",
  "error_code": "QUERY_COMPLEXITY_LIMIT",
  "details": "Advanced search limited to maximum 10 criteria"
}
```

---

## Security Considerations

### Access Control
- **Entity Permissions**: Respect user permissions when returning search results
- **Data Filtering**: Filter sensitive data based on user roles
- **Customer Isolation**: Ensure users only see data they have access to
- **Audit Logging**: Log all search activities for security auditing

### Query Sanitization
- **Input Validation**: Sanitize all search inputs to prevent injection attacks
- **Query Limits**: Implement reasonable limits on query complexity
- **Rate Limiting**: Prevent search abuse with rate limiting
- **Resource Protection**: Protect server resources from expensive searches

---

This comprehensive search system provides powerful data discovery capabilities across all PerfexCRM entities while maintaining security, performance, and user experience standards.