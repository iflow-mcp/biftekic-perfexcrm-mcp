# Tool Documentation

This directory contains detailed documentation for all available MCP tools in the PerfexCRM server.

## Tool Categories

- [Customer Tools](customer-tools.md) - Customer management operations (6 tools)
- [Project Tools](project-tools.md) - Project management operations (6 tools)  
- [Task Tools](task-tools.md) - Task management operations (6 tools)

## Tool Naming Convention

All tools follow the pattern: `perfex_[action]_[entity]`

**Actions:**
- `list` - Retrieve multiple records
- `get` - Retrieve single record by ID
- `create` - Create new record
- `search` - Search records by keyword
- `update` - Update existing record
- `delete` - Delete record by ID

**Entities:**
- `customers` - Customer records
- `projects` - Project records
- `tasks` - Task records

## Common Parameters

### Response Format

All tools return responses in this format:

```json
{
  "success": true,
  "data": {...},
  "message": "Operation completed successfully"
}
```

### Error Format

Error responses follow this format:

```json
{
  "success": false,
  "error": "Error description",
  "details": "Additional error details"
}
```

### Pagination

List operations support pagination parameters:

- `limit` (number, optional): Maximum records to return (default: 100)
- `offset` (number, optional): Number of records to skip (default: 0)

### Search Operations

Search operations accept:

- `search` (string, required): Keyword to search for

Search is performed across relevant fields for each entity type.

## Tool Schemas

All tools are registered with JSON Schema validation to ensure proper parameter types and required fields. Invalid parameters will result in validation errors before API calls are made.