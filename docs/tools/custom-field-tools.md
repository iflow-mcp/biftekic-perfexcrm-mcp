# Custom Field Tools Documentation

The Custom Field Tools provide comprehensive management of custom fields across all PerfexCRM entities. These tools enable flexible data handling, allowing you to extend standard entity structures with custom attributes tailored to your business needs.

## Overview

Custom fields are essential for business flexibility, providing:

- Flexible data schema extension for any entity type
- Type-safe custom data management (text, number, date, dropdown, etc.)
- Entity-specific field definitions and validation
- Bulk custom field operations
- Custom field value history and auditing

---

## Available Tools (5 total)

### 1. `perfex_get_custom_field_definitions`

**Description**: Retrieve custom field definitions (schema) for specific entity types.

**Parameters**:
- `entity_type` (required): Type of entity ('customers', 'projects', 'tasks', 'invoices', etc.)
- `active_only` (optional): Return only active field definitions (default: true)

**Example Usage**:
```
"Get all custom field definitions for customers"
"Show custom field schema for projects"
"List all available custom fields for tasks"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity_type": "customers",
    "fields": [
      {
        "id": "1",
        "name": "industry_sector",
        "label": "Industry Sector",
        "type": "dropdown",
        "required": false,
        "options": [
          {"value": "technology", "label": "Technology"},
          {"value": "healthcare", "label": "Healthcare"},
          {"value": "finance", "label": "Finance"}
        ],
        "active": true,
        "display_order": 1,
        "validation_rules": {
          "max_length": null,
          "min_value": null,
          "max_value": null
        }
      },
      {
        "id": "2",
        "name": "annual_revenue",
        "label": "Annual Revenue",
        "type": "number",
        "required": false,
        "options": null,
        "active": true,
        "display_order": 2,
        "validation_rules": {
          "min_value": 0,
          "max_value": 999999999
        }
      }
    ]
  }
}
```

---

### 2. `perfex_get_custom_field_values`

**Description**: Retrieve custom field values for a specific entity instance.

**Parameters**:
- `entity_type` (required): Type of entity ('customers', 'projects', 'tasks', etc.)
- `entity_id` (required): ID of the specific entity instance
- `field_names` (optional): Array of specific field names to retrieve

**Example Usage**:
```
"Get all custom field values for customer ID 123"
"Show custom fields for project ID 456"
"Get industry_sector and annual_revenue fields for customer ID 789"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity_type": "customers",
    "entity_id": "123",
    "fields": {
      "industry_sector": {
        "field_id": "1",
        "name": "industry_sector",
        "label": "Industry Sector",
        "type": "dropdown",
        "value": "technology",
        "display_value": "Technology",
        "last_updated": "2024-01-15 14:30:00",
        "updated_by": "admin@company.com"
      },
      "annual_revenue": {
        "field_id": "2",
        "name": "annual_revenue", 
        "label": "Annual Revenue",
        "type": "number",
        "value": "5000000",
        "display_value": "$5,000,000",
        "last_updated": "2024-01-10 09:15:00",
        "updated_by": "sales@company.com"
      },
      "contract_renewal_date": {
        "field_id": "3",
        "name": "contract_renewal_date",
        "label": "Contract Renewal Date",
        "type": "date",
        "value": "2024-12-31",
        "display_value": "December 31, 2024",
        "last_updated": "2024-01-01 12:00:00",
        "updated_by": "admin@company.com"
      }
    }
  }
}
```

---

### 3. `perfex_set_custom_field_values`

**Description**: Set multiple custom field values for an entity in a single operation.

**Parameters**:
- `entity_type` (required): Type of entity
- `entity_id` (required): ID of the entity instance
- `fields` (required): Object containing field names and their values

**Example Usage**:
```
"Set custom fields for customer ID 123: industry_sector=technology, annual_revenue=5000000"
"Update project ID 456 custom fields: priority_level=high, estimated_hours=120"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity_type": "customers",
    "entity_id": "123",
    "updated_fields": {
      "industry_sector": {
        "old_value": "finance",
        "new_value": "technology",
        "status": "updated"
      },
      "annual_revenue": {
        "old_value": "3000000",
        "new_value": "5000000", 
        "status": "updated"
      },
      "company_size": {
        "old_value": null,
        "new_value": "large",
        "status": "created"
      }
    },
    "validation_errors": [],
    "total_updated": 3,
    "timestamp": "2024-01-15 14:30:00"
  },
  "message": "Custom fields updated successfully"
}
```

---

### 4. `perfex_update_custom_field_value`

**Description**: Update a single custom field value with validation and history tracking.

**Parameters**:
- `entity_type` (required): Type of entity
- `entity_id` (required): ID of the entity instance  
- `field_name` (required): Name of the custom field to update
- `value` (required): New value for the field
- `validate_only` (optional): Only validate without saving (default: false)

**Example Usage**:
```
"Update custom field industry_sector to 'healthcare' for customer ID 123"
"Set the priority_level field to 'critical' for project ID 456"
"Validate that annual_revenue value 1000000 is valid for customer ID 789"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity_type": "customers",
    "entity_id": "123",
    "field_name": "industry_sector",
    "field_id": "1",
    "old_value": "technology",
    "new_value": "healthcare",
    "display_value": "Healthcare",
    "validation_passed": true,
    "value_history": [
      {
        "value": "finance",
        "updated_date": "2024-01-01 10:00:00",
        "updated_by": "admin@company.com"
      },
      {
        "value": "technology", 
        "updated_date": "2024-01-10 14:00:00",
        "updated_by": "sales@company.com"
      }
    ],
    "updated_by": "manager@company.com",
    "updated_date": "2024-01-15 14:30:00"
  },
  "message": "Custom field updated successfully"
}
```

---

### 5. `perfex_delete_custom_field_value`

**Description**: Delete a custom field value with safety checks and history preservation.

**Parameters**:
- `entity_type` (required): Type of entity
- `entity_id` (required): ID of the entity instance
- `field_name` (required): Name of the custom field to delete
- `preserve_history` (optional): Keep value history (default: true)

**Example Usage**:
```
"Delete custom field industry_sector for customer ID 123"
"Remove the priority_level field value from project ID 456"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity_type": "customers",
    "entity_id": "123", 
    "field_name": "industry_sector",
    "field_id": "1",
    "deleted_value": "healthcare",
    "history_preserved": true,
    "deletion_date": "2024-01-15 14:30:00",
    "deleted_by": "admin@company.com",
    "impact_analysis": {
      "related_reports": 2,
      "dependent_calculations": 0,
      "affected_workflows": 1
    }
  },
  "message": "Custom field value deleted successfully"
}
```

---

## Custom Field Types

### Supported Field Types

| Type | Description | Example Values | Validation |
|------|-------------|----------------|------------|
| `text` | Single-line text | "Company ABC" | max_length |
| `textarea` | Multi-line text | "Detailed description..." | max_length |
| `number` | Numeric values | 1000, 25.50 | min_value, max_value |
| `date` | Date values | "2024-12-31" | date_format, min_date, max_date |
| `datetime` | Date and time | "2024-12-31 14:30:00" | datetime_format |
| `dropdown` | Select from options | "option1" | must_be_in_options |
| `checkbox` | Boolean values | true, false | boolean |
| `email` | Email addresses | "user@domain.com" | email_format |
| `url` | Web URLs | "https://example.com" | url_format |
| `phone` | Phone numbers | "+1-555-0123" | phone_format |
| `currency` | Monetary values | 1000.00 | currency_format, min_value |

---

## Common Use Cases

### 1. **Customer Data Enhancement**
```
1. "Get custom field definitions for customers"
2. "Set custom fields for customer ID 123: industry_sector=technology, annual_revenue=5000000, company_size=large"
3. "Update contract_renewal_date to 2025-12-31 for customer ID 123"
4. "Get all custom field values for customer TechCorp"
```

### 2. **Project Metadata Management**
```
1. "Get custom field schema for projects"
2. "Set project ID 456 custom fields: priority_level=high, estimated_hours=120, technology_stack=react"
3. "Update budget_allocated field to 75000 for project ID 456"
4. "Show all custom fields for project Website Redesign"
```

### 3. **Task Custom Attributes**
```
1. "Get custom field definitions for tasks"
2. "Set complexity_score=8 and skill_required=senior for task ID 789"
3. "Update estimated_effort to 16 hours for task ID 789"
4. "Delete custom field complexity_score for task ID 789"
```

### 4. **Bulk Custom Field Operations**
```
1. "Get all customers with custom field industry_sector=technology"
2. "Update annual_revenue for all customers in the healthcare sector"
3. "Set default values for newly required custom fields"
4. "Validate custom field values across all entities"
```

---

## Best Practices

### Data Quality and Validation
- **Type Consistency**: Ensure values match the expected field type
- **Required Fields**: Always populate required custom fields
- **Option Validation**: For dropdown fields, ensure values exist in the options list
- **Format Validation**: Follow format rules for email, phone, URL, and date fields

### Performance Optimization
- **Selective Retrieval**: Use `field_names` parameter to retrieve only needed fields
- **Batch Operations**: Use `set_custom_field_values` for multiple field updates
- **Caching Strategy**: Cache field definitions for frequently accessed entity types
- **Validation First**: Use `validate_only` flag to test values before actual updates

### Data Governance
- **History Tracking**: Maintain value history for audit trails
- **Access Control**: Implement proper permissions for custom field modifications
- **Documentation**: Document custom field business rules and usage
- **Regular Cleanup**: Remove unused custom field values periodically

### Integration Patterns
- **Schema Discovery**: Always check field definitions before setting values
- **Error Handling**: Implement robust error handling for validation failures
- **Backup Strategy**: Backup custom field data before bulk operations
- **Migration Planning**: Plan custom field changes during system updates

---

## Advanced Features

### Custom Field Automation
```typescript
// Example: Automatically set custom fields based on business rules
const autoSetCustomFields = async (entityType: string, entityId: string, entityData: any) => {
  const fieldDefinitions = await perfex_get_custom_field_definitions({
    entity_type: entityType
  });
  
  const autoFields: any = {};
  
  // Business rule: Set industry_sector based on company domain
  if (entityType === 'customers' && entityData.email) {
    const domain = entityData.email.split('@')[1];
    if (domain.includes('tech') || domain.includes('software')) {
      autoFields.industry_sector = 'technology';
    }
  }
  
  // Business rule: Set priority_level based on project budget
  if (entityType === 'projects' && entityData.total_rate) {
    if (entityData.total_rate > 50000) {
      autoFields.priority_level = 'high';
    } else if (entityData.total_rate > 20000) {
      autoFields.priority_level = 'medium';
    } else {
      autoFields.priority_level = 'low';
    }
  }
  
  if (Object.keys(autoFields).length > 0) {
    await perfex_set_custom_field_values({
      entity_type: entityType,
      entity_id: entityId,
      fields: autoFields
    });
  }
};
```

### Custom Field Reporting
```typescript
// Example: Generate custom field usage report
const generateCustomFieldReport = async () => {
  const entityTypes = ['customers', 'projects', 'tasks', 'invoices'];
  const report: any = {};
  
  for (const entityType of entityTypes) {
    const definitions = await perfex_get_custom_field_definitions({
      entity_type: entityType
    });
    
    report[entityType] = {
      total_fields: definitions.data.fields.length,
      active_fields: definitions.data.fields.filter(f => f.active).length,
      required_fields: definitions.data.fields.filter(f => f.required).length,
      field_types: {}
    };
    
    // Count field types
    definitions.data.fields.forEach(field => {
      report[entityType].field_types[field.type] = 
        (report[entityType].field_types[field.type] || 0) + 1;
    });
  }
  
  return report;
};
```

### Custom Field Migration
```typescript
// Example: Migrate custom field values between entity types
const migrateCustomFields = async (
  sourceEntityType: string,
  targetEntityType: string,
  fieldMapping: { [key: string]: string }
) => {
  // Get source field definitions
  const sourceFields = await perfex_get_custom_field_definitions({
    entity_type: sourceEntityType
  });
  
  // Get target field definitions  
  const targetFields = await perfex_get_custom_field_definitions({
    entity_type: targetEntityType
  });
  
  // Validate field mapping
  const validMappings = Object.entries(fieldMapping).filter(([source, target]) => {
    const sourceField = sourceFields.data.fields.find(f => f.name === source);
    const targetField = targetFields.data.fields.find(f => f.name === target);
    return sourceField && targetField && sourceField.type === targetField.type;
  });
  
  console.log(`Valid mappings: ${validMappings.length}/${Object.keys(fieldMapping).length}`);
  
  return validMappings;
};
```

---

## Error Handling

### Common Errors

**Invalid Entity Type**
```json
{
  "success": false,
  "error": "Invalid entity type",
  "error_code": "INVALID_ENTITY_TYPE",
  "details": "Entity type 'invalid_entity' is not supported"
}
```

**Field Not Found**
```json
{
  "success": false,
  "error": "Custom field not found",
  "error_code": "FIELD_NOT_FOUND",
  "details": "Custom field 'nonexistent_field' does not exist for entity type 'customers'"
}
```

**Validation Error**
```json
{
  "success": false,
  "error": "Field validation failed",
  "error_code": "VALIDATION_ERROR",
  "details": {
    "field_name": "annual_revenue",
    "value": "-1000",
    "validation_rule": "min_value",
    "required_value": "0",
    "message": "Value must be greater than or equal to 0"
  }
}
```

**Required Field Missing**
```json
{
  "success": false,
  "error": "Required field missing",
  "error_code": "REQUIRED_FIELD_MISSING",
  "details": {
    "field_name": "industry_sector",
    "entity_type": "customers",
    "entity_id": "123"
  }
}
```

**Type Mismatch**
```json
{
  "success": false,
  "error": "Field type mismatch",
  "error_code": "TYPE_MISMATCH",
  "details": {
    "field_name": "annual_revenue",
    "expected_type": "number",
    "provided_type": "string",
    "provided_value": "not_a_number"
  }
}
```

---

## Security Considerations

### Data Protection
- **Sensitive Data**: Mark sensitive custom fields appropriately
- **Access Logging**: Log all custom field access and modifications
- **Encryption**: Consider encryption for sensitive custom field values
- **Audit Trail**: Maintain complete audit trails for custom field changes

### Validation and Sanitization
- **Input Sanitization**: Sanitize all custom field inputs to prevent injection attacks
- **Type Validation**: Strictly validate field types and formats
- **Length Limits**: Enforce maximum length limits for text fields
- **Option Validation**: Validate dropdown values against allowed options

### Permission Control
- **Field-Level Permissions**: Implement field-level access control
- **Role-Based Access**: Control custom field access based on user roles
- **Entity-Level Security**: Respect entity-level permissions for custom fields
- **Modification Tracking**: Track who can modify which custom fields

---

This comprehensive custom field management system provides the flexibility needed to extend PerfexCRM entities with business-specific data while maintaining data integrity, type safety, and proper validation throughout the system.