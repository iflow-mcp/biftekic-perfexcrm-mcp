# Relationship Tools Documentation

The Relationship Tools provide comprehensive management of data relationships and dependencies across all PerfexCRM entities. These tools enable relationship mapping, dependency tracking, data integrity enforcement, and intelligent relationship-based operations.

## Overview

Relationship management is critical for maintaining data integrity and enabling sophisticated CRM operations, providing:

- Cross-entity relationship mapping and visualization
- Dependency tracking and cascade operations
- Data integrity validation and enforcement
- Relationship-based search and analytics
- Automated relationship synchronization
- Impact analysis for data modifications

---

## Available Tools (10 total)

### 1. `perfex_get_relationships`

**Description**: Retrieve relationship information for a specific entity including all related entities and dependency mapping.

**Parameters**:
- `entity_type` (required): Type of primary entity ('customers', 'projects', 'tasks', etc.)
- `entity_id` (required): ID of the primary entity
- `relationship_types` (optional): Array of relationship types to include
- `depth` (optional): Relationship depth to traverse (default: 1, max: 3)
- `include_metadata` (optional): Include relationship metadata (default: true)

**Example Usage**:
```
"Get all relationships for customer ID 123"
"Show project dependencies for project ID 456"
"Get deep relationships for task ID 789 with depth 2"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity": {
      "type": "customers",
      "id": "123",
      "name": "TechCorp Solutions"
    },
    "relationships": {
      "direct": [
        {
          "entity_type": "projects",
          "entity_id": "456",
          "entity_name": "Website Redesign",
          "relationship_type": "owns",
          "created_at": "2024-01-15 10:00:00",
          "strength": 1.0,
          "metadata": {
            "project_value": 75000,
            "status": "active",
            "priority": "high"
          }
        },
        {
          "entity_type": "contacts",
          "entity_id": "789",
          "entity_name": "John Smith",
          "relationship_type": "has_contact",
          "created_at": "2024-01-10 14:30:00",
          "strength": 0.9,
          "metadata": {
            "is_primary": true,
            "role": "CTO"
          }
        }
      ],
      "indirect": [
        {
          "entity_type": "tasks",
          "entity_id": "101",
          "entity_name": "Database Design",
          "relationship_type": "contains",
          "path": ["customers:123", "projects:456", "tasks:101"],
          "depth": 2,
          "strength": 0.7
        }
      ]
    },
    "relationship_summary": {
      "total_relationships": 15,
      "direct_relationships": 8,
      "indirect_relationships": 7,
      "entity_types_connected": ["projects", "contacts", "invoices", "tasks"],
      "strongest_relationship": {
        "entity_type": "projects",
        "entity_id": "456",
        "strength": 1.0
      }
    },
    "dependency_map": {
      "depends_on": [],
      "dependents": [
        {
          "entity_type": "projects",
          "entity_id": "456",
          "dependency_type": "hard",
          "impact_level": "high"
        }
      ]
    }
  }
}
```

---

### 2. `perfex_create_relationship`

**Description**: Create a new relationship between two entities with metadata and validation.

**Parameters**:
- `source_entity_type` (required): Type of source entity
- `source_entity_id` (required): ID of source entity
- `target_entity_type` (required): Type of target entity
- `target_entity_id` (required): ID of target entity
- `relationship_type` (required): Type of relationship
- `metadata` (optional): Additional relationship metadata
- `bidirectional` (optional): Create bidirectional relationship (default: false)
- `validate_integrity` (optional): Validate data integrity (default: true)

**Example Usage**:
```
"Create relationship between customer 123 and project 456"
"Link task 789 to milestone 101 with dependency type"
"Create bidirectional relationship between projects 456 and 789"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "relationship_id": "rel_456",
    "source": {
      "entity_type": "customers",
      "entity_id": "123",
      "entity_name": "TechCorp Solutions"
    },
    "target": {
      "entity_type": "projects", 
      "entity_id": "456",
      "entity_name": "Website Redesign"
    },
    "relationship_type": "owns",
    "bidirectional": false,
    "created_at": "2024-01-25 15:30:00",
    "metadata": {
      "project_value": 75000,
      "start_date": "2024-02-01",
      "priority": "high"
    },
    "validation_results": {
      "integrity_check": "passed",
      "circular_dependency": "none",
      "business_rules": "passed"
    },
    "impact_analysis": {
      "affected_entities": 2,
      "cascade_operations": 0,
      "notifications_triggered": 3
    }
  },
  "message": "Relationship created successfully"
}
```

---

### 3. `perfex_update_relationship`

**Description**: Update existing relationship metadata, type, or properties.

**Parameters**:
- `relationship_id` (required): ID of relationship to update
- `relationship_type` (optional): New relationship type
- `metadata` (optional): Updated metadata
- `strength` (optional): Relationship strength (0.0 to 1.0)
- `validate_changes` (optional): Validate changes before applying (default: true)

**Example Usage**:
```
"Update relationship rel_456 with new metadata"
"Change relationship type to 'manages' for rel_789"
"Update relationship strength to 0.8"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "relationship_id": "rel_456",
    "updated_fields": {
      "metadata": {
        "priority": "critical",
        "estimated_hours": 160
      },
      "strength": 0.9
    },
    "previous_values": {
      "metadata": {
        "priority": "high",
        "estimated_hours": 120
      },
      "strength": 0.8
    },
    "updated_at": "2024-01-25 15:30:00",
    "validation_results": {
      "integrity_maintained": true,
      "business_rules": "passed",
      "impact_level": "low"
    },
    "change_impact": {
      "affected_queries": 3,
      "cache_invalidations": 5,
      "notifications_sent": 2
    }
  },
  "message": "Relationship updated successfully"
}
```

---

### 4. `perfex_delete_relationship`

**Description**: Delete a relationship with impact analysis and cascade options.

**Parameters**:
- `relationship_id` (required): ID of relationship to delete
- `cascade_delete` (optional): Delete dependent relationships (default: false)
- `force_delete` (optional): Force delete despite dependencies (default: false)
- `preserve_history` (optional): Keep relationship in history (default: true)

**Example Usage**:
```
"Delete relationship rel_456 with cascade"
"Remove relationship but preserve history"
"Force delete relationship despite dependencies"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "relationship_id": "rel_456",
    "deleted_at": "2024-01-25 15:30:00",
    "cascade_operations": {
      "relationships_deleted": 3,
      "entities_affected": 5,
      "cache_invalidations": 8
    },
    "preservation": {
      "history_preserved": true,
      "archive_location": "relationship_history",
      "recovery_possible": true
    },
    "impact_analysis": {
      "orphaned_entities": [],
      "broken_dependencies": 0,
      "affected_workflows": 2,
      "data_integrity": "maintained"
    },
    "cleanup_performed": {
      "cached_data": "cleared",
      "search_indexes": "updated",
      "audit_trail": "created"
    }
  },
  "message": "Relationship deleted successfully"
}
```

---

### 5. `perfex_find_related_entities`

**Description**: Find entities related to a given entity through various relationship paths.

**Parameters**:
- `entity_type` (required): Type of source entity
- `entity_id` (required): ID of source entity
- `target_entity_types` (optional): Array of target entity types to find
- `relationship_types` (optional): Array of relationship types to follow
- `max_depth` (optional): Maximum search depth (default: 2)
- `min_strength` (optional): Minimum relationship strength (default: 0.1)

**Example Usage**:
```
"Find all tasks related to customer 123"
"Find projects and invoices connected to contact 456"
"Find entities related through 'dependency' relationships"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "source_entity": {
      "type": "customers",
      "id": "123",
      "name": "TechCorp Solutions"
    },
    "search_criteria": {
      "target_entity_types": ["tasks", "invoices"],
      "max_depth": 2,
      "min_strength": 0.1
    },
    "related_entities": [
      {
        "entity_type": "tasks",
        "entity_id": "789",
        "entity_name": "Database Design",
        "relationship_path": [
          {
            "from": "customers:123",
            "to": "projects:456", 
            "type": "owns",
            "strength": 1.0
          },
          {
            "from": "projects:456",
            "to": "tasks:789",
            "type": "contains",
            "strength": 0.8
          }
        ],
        "total_strength": 0.8,
        "depth": 2,
        "metadata": {
          "status": "in_progress",
          "assigned_to": "John Developer",
          "due_date": "2024-02-15"
        }
      }
    ],
    "relationship_statistics": {
      "total_entities_found": 25,
      "by_entity_type": {
        "tasks": 15,
        "invoices": 8,
        "estimates": 2
      },
      "by_depth": {
        "1": 8,
        "2": 17
      },
      "average_strength": 0.73
    }
  }
}
```

---

### 6. `perfex_analyze_dependencies`

**Description**: Analyze dependencies between entities to understand impact of changes.

**Parameters**:
- `entity_type` (required): Type of entity to analyze
- `entity_id` (required): ID of entity to analyze
- `analysis_type` (optional): Type of analysis ('impact', 'dependency', 'circular', 'all')
- `include_suggestions` (optional): Include optimization suggestions (default: true)

**Example Usage**:
```
"Analyze dependencies for project 456"
"Check for circular dependencies in customer 123"
"Get impact analysis for deleting task 789"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "entity": {
      "type": "projects",
      "id": "456",
      "name": "Website Redesign"
    },
    "analysis_type": "all",
    "dependency_analysis": {
      "depends_on": [
        {
          "entity_type": "customers",
          "entity_id": "123",
          "dependency_type": "hard",
          "criticality": "high",
          "description": "Project requires active customer"
        },
        {
          "entity_type": "milestones",
          "entity_id": "101",
          "dependency_type": "soft",
          "criticality": "medium",
          "description": "Project follows milestone schedule"
        }
      ],
      "dependents": [
        {
          "entity_type": "tasks",
          "entity_id": "789",
          "dependency_type": "hard",
          "criticality": "high",
          "impact_if_changed": "Tasks would become orphaned"
        },
        {
          "entity_type": "invoices",
          "entity_id": "1001",
          "dependency_type": "soft",
          "criticality": "medium",
          "impact_if_changed": "Invoice project reference would be invalid"
        }
      ]
    },
    "circular_dependencies": [],
    "impact_analysis": {
      "deletion_impact": {
        "entities_affected": 15,
        "cascade_deletes_required": 8,
        "orphaned_entities": 7,
        "data_loss_risk": "medium"
      },
      "modification_impact": {
        "entities_to_update": 5,
        "cache_invalidations": 12,
        "search_reindexing": true,
        "notification_recipients": 8
      }
    },
    "optimization_suggestions": [
      {
        "type": "reduce_dependency",
        "description": "Consider making milestone dependency optional",
        "benefit": "Increased project flexibility",
        "effort": "low"
      },
      {
        "type": "add_relationship",
        "description": "Add direct customer-task relationships for better tracking",
        "benefit": "Improved data integrity",
        "effort": "medium"
      }
    ],
    "health_score": {
      "overall": 85,
      "dependency_clarity": 90,
      "circular_dependency_risk": 100,
      "impact_complexity": 75
    }
  }
}
```

---

### 7. `perfex_map_entity_graph`

**Description**: Generate a comprehensive graph visualization of entity relationships.

**Parameters**:
- `root_entity_type` (optional): Root entity type for graph generation
- `root_entity_id` (optional): Root entity ID for graph generation
- `max_depth` (optional): Maximum graph depth (default: 3)
- `entity_types` (optional): Array of entity types to include
- `layout` (optional): Graph layout type ('hierarchical', 'circular', 'force')
- `include_metadata` (optional): Include edge metadata (default: false)

**Example Usage**:
```
"Generate entity graph for customer 123"
"Map full relationship graph with hierarchical layout"
"Create circular graph visualization for project dependencies"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "graph_id": "graph_456",
    "generated_at": "2024-01-25 15:30:00",
    "root_entity": {
      "type": "customers",
      "id": "123",
      "name": "TechCorp Solutions"
    },
    "graph_statistics": {
      "total_nodes": 45,
      "total_edges": 78,
      "max_depth": 3,
      "entity_types": ["customers", "projects", "tasks", "invoices", "contacts"],
      "layout_type": "hierarchical"
    },
    "nodes": [
      {
        "id": "customers:123",
        "type": "customers",
        "label": "TechCorp Solutions",
        "level": 0,
        "position": {"x": 0, "y": 0},
        "properties": {
          "size": 20,
          "color": "#3498db",
          "shape": "circle"
        },
        "metadata": {
          "total_projects": 5,
          "total_invoices": 12,
          "account_value": 250000
        }
      },
      {
        "id": "projects:456",
        "type": "projects",
        "label": "Website Redesign",
        "level": 1,
        "position": {"x": 200, "y": 100},
        "properties": {
          "size": 15,
          "color": "#e74c3c",
          "shape": "square"
        }
      }
    ],
    "edges": [
      {
        "id": "edge_1",
        "source": "customers:123",
        "target": "projects:456",
        "relationship_type": "owns",
        "strength": 1.0,
        "properties": {
          "width": 3,
          "color": "#2ecc71",
          "style": "solid"
        },
        "metadata": {
          "created_at": "2024-01-15",
          "project_value": 75000
        }
      }
    ],
    "clusters": [
      {
        "id": "cluster_projects",
        "name": "Project Cluster",
        "entities": ["projects:456", "projects:457", "projects:458"],
        "center": {"x": 200, "y": 150},
        "cohesion_score": 0.85
      }
    ],
    "graph_metrics": {
      "density": 0.67,
      "clustering_coefficient": 0.23,
      "average_path_length": 2.1,
      "centrality_scores": {
        "customers:123": 0.95,
        "projects:456": 0.78
      }
    }
  }
}
```

---

### 8. `perfex_sync_relationships`

**Description**: Synchronize relationships across systems and validate consistency.

**Parameters**:
- `sync_scope` (optional): Scope of synchronization ('entity', 'type', 'all')
- `entity_type` (optional): Specific entity type to sync
- `entity_id` (optional): Specific entity ID to sync
- `dry_run` (optional): Analyze without making changes (default: true)
- `fix_inconsistencies` (optional): Automatically fix found issues (default: false)

**Example Usage**:
```
"Sync all customer relationships"
"Validate project relationship consistency"
"Fix inconsistencies in task dependencies"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "sync_id": "sync_789",
    "sync_scope": "entity",
    "entity_type": "customers",
    "entity_id": "123",
    "started_at": "2024-01-25 15:30:00",
    "completed_at": "2024-01-25 15:32:00",
    "dry_run": false,
    "summary": {
      "relationships_checked": 156,
      "inconsistencies_found": 8,
      "inconsistencies_fixed": 6,
      "manual_review_required": 2
    },
    "inconsistencies": [
      {
        "type": "orphaned_relationship",
        "relationship_id": "rel_456",
        "description": "Project relationship exists but project was deleted",
        "severity": "high",
        "auto_fix": "relationship_deleted",
        "fixed": true
      },
      {
        "type": "circular_dependency",
        "entities": ["projects:456", "tasks:789", "projects:456"],
        "description": "Circular dependency detected in project-task relationships",
        "severity": "medium",
        "auto_fix": "not_possible",
        "fixed": false,
        "manual_action_required": "Review task-project relationships"
      }
    ],
    "validation_results": {
      "referential_integrity": "passed",
      "business_rules": "passed_with_warnings",
      "data_consistency": "passed",
      "relationship_constraints": "failed",
      "overall_health": "good"
    },
    "recommendations": [
      "Schedule regular relationship validation",
      "Implement stricter relationship constraints",
      "Review business rules for circular dependencies"
    ]
  }
}
```

---

### 9. `perfex_relationship_analytics`

**Description**: Generate analytics and insights about relationship patterns and trends.

**Parameters**:
- `analysis_type` (required): Type of analysis ('patterns', 'trends', 'performance', 'health')
- `time_range` (optional): Time range for trend analysis (default: '30d')
- `entity_types` (optional): Array of entity types to analyze
- `include_predictions` (optional): Include trend predictions (default: false)

**Example Usage**:
```
"Analyze relationship patterns across all entities"
"Show relationship trends for the last quarter"
"Get relationship health analytics with predictions"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "analysis_type": "patterns",
    "time_range": "30d",
    "generated_at": "2024-01-25 15:30:00",
    "relationship_patterns": {
      "most_common_relationships": [
        {
          "type": "customer_owns_project",
          "count": 1250,
          "percentage": 23.4,
          "average_strength": 0.95,
          "trend": "increasing"
        },
        {
          "type": "project_contains_task",
          "count": 3450,
          "percentage": 64.7,
          "average_strength": 0.82,
          "trend": "stable"
        }
      ],
      "relationship_clusters": [
        {
          "cluster_name": "High-Value Projects",
          "entity_count": 45,
          "avg_relationship_density": 0.78,
          "key_characteristics": ["high_value", "multiple_contacts", "long_duration"]
        }
      ],
      "anomalies": [
        {
          "type": "isolated_entity",
          "entity_type": "projects",
          "entity_id": "999",
          "description": "Project with no customer relationship",
          "severity": "high"
        }
      ]
    },
    "relationship_trends": {
      "relationship_growth": {
        "daily_average": 12.5,
        "weekly_trend": "increasing",
        "monthly_growth_rate": 8.2
      },
      "relationship_quality": {
        "average_strength": 0.76,
        "strength_trend": "improving",
        "quality_distribution": {
          "strong": 45,
          "medium": 35,
          "weak": 20
        }
      }
    },
    "performance_metrics": {
      "relationship_query_performance": {
        "avg_response_time_ms": 45,
        "p95_response_time_ms": 120,
        "cache_hit_rate_percent": 87
      },
      "relationship_maintenance": {
        "orphaned_relationships_percent": 2.1,
        "sync_success_rate_percent": 98.5,
        "validation_frequency_hours": 24
      }
    },
    "health_indicators": {
      "overall_health_score": 85,
      "integrity_score": 92,
      "consistency_score": 88,
      "performance_score": 76,
      "maintenance_score": 82
    },
    "predictions": {
      "next_month_relationship_count": 5850,
      "predicted_orphaned_relationships": 15,
      "performance_trend": "stable",
      "recommended_optimizations": [
        "Increase cache TTL for relationship queries",
        "Implement relationship pre-loading for common patterns"
      ]
    }
  }
}
```

---

### 10. `perfex_bulk_relationship_operations`

**Description**: Perform bulk operations on relationships for efficiency and consistency.

**Parameters**:
- `operation` (required): Type of operation ('create', 'update', 'delete', 'validate')
- `relationships` (required): Array of relationship definitions or IDs
- `batch_size` (optional): Number of operations per batch (default: 100)
- `validate_before_execute` (optional): Validate all operations before execution (default: true)
- `continue_on_error` (optional): Continue processing if individual operations fail (default: false)

**Example Usage**:
```
"Create bulk relationships between customers and projects"
"Update metadata for multiple task dependencies"
"Validate consistency of all project relationships"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "operation_id": "bulk_op_456",
    "operation": "create",
    "started_at": "2024-01-25 15:30:00",
    "completed_at": "2024-01-25 15:32:00",
    "total_operations": 150,
    "batch_size": 100,
    "results": {
      "successful": 145,
      "failed": 5,
      "skipped": 0,
      "success_rate_percent": 96.7
    },
    "batch_results": [
      {
        "batch_number": 1,
        "operations_count": 100,
        "successful": 98,
        "failed": 2,
        "duration_seconds": 45,
        "errors": [
          {
            "operation_index": 23,
            "error": "Target entity not found",
            "source_entity": "customers:999",
            "target_entity": "projects:invalid"
          }
        ]
      },
      {
        "batch_number": 2,
        "operations_count": 50,
        "successful": 47,
        "failed": 3,
        "duration_seconds": 23
      }
    ],
    "validation_summary": {
      "pre_validation_passed": 148,
      "pre_validation_failed": 2,
      "integrity_checks_passed": 145,
      "business_rule_violations": 3
    },
    "created_relationships": [
      {
        "relationship_id": "rel_1001",
        "source": "customers:123",
        "target": "projects:456",
        "type": "owns"
      }
    ],
    "performance_metrics": {
      "total_duration_seconds": 120,
      "operations_per_second": 1.25,
      "database_queries": 245,
      "cache_operations": 67
    },
    "rollback_info": {
      "rollback_possible": true,
      "rollback_operations": 145,
      "rollback_estimated_time_minutes": 3
    }
  },
  "message": "Bulk relationship operation completed successfully"
}
```

---

## Common Use Cases

### 1. **Relationship Discovery**
```
1. "Get all relationships for customer TechCorp"
2. "Find all tasks related to project Website Redesign"
3. "Map entity graph for customer ID 123"
4. "Analyze dependencies for project ID 456"
```

### 2. **Relationship Management**
```
1. "Create relationship between customer 123 and project 456"
2. "Update relationship metadata with new priority level"
3. "Delete obsolete task dependencies"
4. "Sync customer relationships after data migration"
```

### 3. **Data Integrity**
```
1. "Validate relationship consistency across all projects"
2. "Check for circular dependencies in project structure"
3. "Fix orphaned relationships after entity deletion"
4. "Analyze impact of deleting customer ID 123"
```

### 4. **Analytics and Optimization**
```
1. "Generate relationship analytics for the last quarter"
2. "Identify relationship patterns in high-value accounts"
3. "Create performance report for relationship queries"
4. "Optimize relationship structure based on usage patterns"
```

---

## Best Practices

### Relationship Design
- **Clear Semantics**: Use descriptive relationship types that clearly indicate the nature of the connection
- **Appropriate Granularity**: Balance between too many micro-relationships and overly broad connections
- **Bidirectional Considerations**: Carefully consider when relationships should be bidirectional
- **Strength Modeling**: Use relationship strength to indicate importance and priority

### Data Integrity
- **Referential Integrity**: Ensure all relationships point to valid, existing entities
- **Cascade Rules**: Define clear cascade behaviors for entity deletions and modifications
- **Validation Rules**: Implement business rule validation for relationship creation
- **Circular Dependency Prevention**: Actively check for and prevent circular dependencies

### Performance Optimization
- **Relationship Indexing**: Properly index relationship tables for efficient querying
- **Caching Strategy**: Cache frequently accessed relationship data
- **Bulk Operations**: Use bulk operations for efficiency when managing many relationships
- **Query Optimization**: Optimize relationship traversal queries for deep graphs

### Monitoring and Maintenance
- **Regular Validation**: Schedule regular relationship consistency checks
- **Health Monitoring**: Monitor relationship system health and performance
- **Analytics Review**: Regularly review relationship patterns and trends
- **Cleanup Procedures**: Implement procedures for cleaning up orphaned relationships

---

## Advanced Features

### Relationship Strength Calculation
```typescript
// Example: Calculate relationship strength based on multiple factors
const calculateRelationshipStrength = (
  relationshipType: string,
  metadata: any,
  entityData: any
) => {
  let strength = 0.5; // Base strength
  
  // Factor in relationship type
  const typeWeights = {
    'owns': 1.0,
    'manages': 0.9,
    'depends_on': 0.8,
    'references': 0.3
  };
  
  strength = typeWeights[relationshipType] || 0.5;
  
  // Adjust based on business value
  if (metadata.project_value > 50000) strength += 0.1;
  if (metadata.priority === 'high') strength += 0.1;
  if (metadata.status === 'active') strength += 0.1;
  
  // Factor in entity characteristics
  if (entityData.customer_tier === 'enterprise') strength += 0.2;
  
  return Math.min(strength, 1.0);
};
```

### Intelligent Relationship Suggestions
```typescript
// Example: Suggest relationships based on patterns
const suggestRelationships = async (entityType: string, entityId: string) => {
  // Analyze existing patterns
  const analytics = await perfex_relationship_analytics({
    analysis_type: 'patterns',
    time_range: '90d'
  });
  
  // Find similar entities
  const relatedEntities = await perfex_find_related_entities({
    entity_type: entityType,
    entity_id: entityId,
    max_depth: 2
  });
  
  // Generate suggestions based on common patterns
  const suggestions = analytics.data.relationship_patterns
    .most_common_relationships
    .filter(pattern => pattern.trend === 'increasing')
    .map(pattern => ({
      type: pattern.type,
      confidence: pattern.percentage / 100,
      reason: `Common pattern with ${pattern.percentage}% occurrence`
    }));
  
  return suggestions;
};
```

### Relationship Impact Analysis
```typescript
// Example: Analyze the impact of relationship changes
const analyzeRelationshipImpact = async (
  operation: string,
  relationshipId: string
) => {
  // Get current relationship details
  const relationship = await perfex_get_relationships({
    entity_type: 'relationships',
    entity_id: relationshipId
  });
  
  // Analyze dependencies
  const dependencies = await perfex_analyze_dependencies({
    entity_type: relationship.source.entity_type,
    entity_id: relationship.source.entity_id,
    analysis_type: 'impact'
  });
  
  // Calculate impact score
  const impactScore = {
    data_integrity: dependencies.data.circular_dependencies.length === 0 ? 100 : 50,
    business_continuity: dependencies.data.dependency_analysis.dependents.length * 10,
    system_performance: Math.max(0, 100 - dependencies.data.impact_analysis.entities_affected * 2)
  };
  
  return {
    operation,
    relationshipId,
    impactScore,
    recommendations: dependencies.data.optimization_suggestions
  };
};
```

---

## Error Handling

### Common Errors

**Circular Dependency**
```json
{
  "success": false,
  "error": "Circular dependency detected",
  "error_code": "CIRCULAR_DEPENDENCY",
  "details": {
    "path": ["projects:456", "tasks:789", "projects:456"],
    "relationship_type": "depends_on"
  }
}
```

**Invalid Entity Reference**
```json
{
  "success": false,
  "error": "Target entity not found",
  "error_code": "ENTITY_NOT_FOUND",
  "details": {
    "entity_type": "projects",
    "entity_id": "999",
    "relationship_type": "owns"
  }
}
```

**Relationship Constraint Violation**
```json
{
  "success": false,
  "error": "Relationship constraint violation",
  "error_code": "CONSTRAINT_VIOLATION",
  "details": {
    "constraint": "unique_customer_project",
    "description": "Customer can only own one project of this type"
  }
}
```

**Orphaned Relationship**
```json
{
  "success": false,
  "error": "Orphaned relationship detected",
  "error_code": "ORPHANED_RELATIONSHIP",
  "details": {
    "relationship_id": "rel_456",
    "missing_entity": "customers:999",
    "action_required": "delete_or_reassign"
  }
}
```

---

## Security Considerations

### Access Control
- **Relationship Permissions**: Implement granular permissions for relationship operations
- **Entity-Level Security**: Respect entity-level permissions when traversing relationships
- **Sensitive Relationships**: Identify and protect sensitive relationship data
- **Audit Logging**: Log all relationship operations for security auditing

### Data Protection
- **Relationship Encryption**: Encrypt sensitive relationship metadata
- **Privacy Compliance**: Ensure relationship handling complies with privacy regulations
- **Data Anonymization**: Anonymize relationships in non-production environments
- **Retention Policies**: Implement appropriate retention policies for relationship data

### Integrity Protection
- **Input Validation**: Validate all relationship inputs to prevent malicious data
- **Business Rule Enforcement**: Enforce business rules consistently across all operations
- **Change Validation**: Validate relationship changes before applying them
- **Rollback Capabilities**: Maintain rollback capabilities for relationship changes

---

This comprehensive relationship management system provides all the tools needed for sophisticated entity relationship handling, ensuring data integrity, enabling complex analytics, and supporting advanced CRM operations while maintaining performance and security standards.