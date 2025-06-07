/**
 * Entity relationship management types for PerfexCRM
 * Provides structured relationship tracking between entities
 */

/**
 * Supported entity types in the system
 */
export enum EntityType {
  CUSTOMER = 'customer',
  PROJECT = 'project', 
  TASK = 'task',
  MILESTONE = 'milestone',
  CONTACT = 'contact',
  CUSTOM_FIELD = 'custom_field'
}

/**
 * Relationship types between entities
 */
export enum RelationshipType {
  // One-to-Many relationships
  CUSTOMER_TO_PROJECTS = 'customer_to_projects',
  CUSTOMER_TO_CONTACTS = 'customer_to_contacts',
  PROJECT_TO_TASKS = 'project_to_tasks',
  PROJECT_TO_MILESTONES = 'project_to_milestones',
  
  // Many-to-One relationships  
  TASK_TO_PROJECT = 'task_to_project',
  TASK_TO_CUSTOMER = 'task_to_customer',
  TASK_TO_MILESTONE = 'task_to_milestone',
  CONTACT_TO_CUSTOMER = 'contact_to_customer',
  MILESTONE_TO_PROJECT = 'milestone_to_project',
  
  // Many-to-Many relationships (for future extensibility)
  PROJECT_MEMBERS = 'project_members',
  TASK_ASSIGNEES = 'task_assignees',
  TASK_FOLLOWERS = 'task_followers'
}

/**
 * Base relationship interface
 */
export interface EntityRelationship {
  id: string;
  sourceEntityType: EntityType;
  sourceEntityId: string;
  targetEntityType: EntityType;
  targetEntityId: string;
  relationshipType: RelationshipType;
  createdAt?: string;
  metadata?: Record<string, any>;
}

/**
 * Relationship query options
 */
export interface RelationshipQueryOptions {
  sourceEntityType?: EntityType;
  sourceEntityId?: string;
  targetEntityType?: EntityType;
  targetEntityId?: string;
  relationshipType?: RelationshipType;
  includeMetadata?: boolean;
  limit?: number;
  offset?: number;
}

/**
 * Relationship validation rules
 */
export interface RelationshipRule {
  sourceEntityType: EntityType;
  targetEntityType: EntityType;
  relationshipType: RelationshipType;
  isRequired: boolean;
  isUnique: boolean;
  cascadeDelete: boolean;
  customValidation?: (source: any, target: any) => boolean;
}

/**
 * Bulk operation types
 */
export enum BulkOperationType {
  DELETE = 'delete',
  UPDATE = 'update',
  CREATE = 'create',
  LINK = 'link',
  UNLINK = 'unlink'
}

/**
 * Bulk operation request
 */
export interface BulkOperationRequest {
  operation: BulkOperationType;
  entityType: EntityType;
  entityIds: string[];
  targetData?: Record<string, any>;
  relationships?: {
    type: RelationshipType;
    targetEntityType: EntityType;
    targetEntityId: string;
  }[];
  options?: {
    cascadeDelete?: boolean;
    skipValidation?: boolean;
    batchSize?: number;
  };
}

/**
 * Bulk operation result
 */
export interface BulkOperationResult {
  success: boolean;
  totalRequested: number;
  totalProcessed: number;
  totalSuccessful: number;
  totalFailed: number;
  errors: {
    entityId: string;
    error: string;
    details?: any;
  }[];
  warnings: string[];
  processedIds: string[];
  failedIds: string[];
  duration: number;
}

/**
 * Relationship validation result
 */
export interface RelationshipValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestedActions?: string[];
}

/**
 * Entity dependency tree
 */
export interface EntityDependency {
  entityType: EntityType;
  entityId: string;
  dependencies: {
    entityType: EntityType;
    entityId: string;
    relationshipType: RelationshipType;
    count: number;
  }[];
}

/**
 * Cascade operation options
 */
export interface CascadeOptions {
  enableCascadeDelete: boolean;
  enableCascadeUpdate: boolean;
  maxDepth: number;
  skipRelationshipTypes?: RelationshipType[];
}

/**
 * Predefined relationship rules for PerfexCRM entities
 */
export const PERFEX_RELATIONSHIP_RULES: RelationshipRule[] = [
  // Customer relationships
  {
    sourceEntityType: EntityType.CUSTOMER,
    targetEntityType: EntityType.PROJECT,
    relationshipType: RelationshipType.CUSTOMER_TO_PROJECTS,
    isRequired: false,
    isUnique: false,
    cascadeDelete: true
  },
  {
    sourceEntityType: EntityType.CUSTOMER,
    targetEntityType: EntityType.CONTACT,
    relationshipType: RelationshipType.CUSTOMER_TO_CONTACTS,
    isRequired: false,
    isUnique: false,
    cascadeDelete: true
  },
  
  // Project relationships
  {
    sourceEntityType: EntityType.PROJECT,
    targetEntityType: EntityType.CUSTOMER,
    relationshipType: RelationshipType.PROJECT_TO_TASKS,
    isRequired: true,
    isUnique: true,
    cascadeDelete: false
  },
  {
    sourceEntityType: EntityType.PROJECT,
    targetEntityType: EntityType.TASK,
    relationshipType: RelationshipType.PROJECT_TO_TASKS,
    isRequired: false,
    isUnique: false,
    cascadeDelete: true
  },
  {
    sourceEntityType: EntityType.PROJECT,
    targetEntityType: EntityType.MILESTONE,
    relationshipType: RelationshipType.PROJECT_TO_MILESTONES,
    isRequired: false,
    isUnique: false,
    cascadeDelete: true
  },
  
  // Task relationships
  {
    sourceEntityType: EntityType.TASK,
    targetEntityType: EntityType.PROJECT,
    relationshipType: RelationshipType.TASK_TO_PROJECT,
    isRequired: true,
    isUnique: true,
    cascadeDelete: false
  },
  {
    sourceEntityType: EntityType.TASK,
    targetEntityType: EntityType.MILESTONE,
    relationshipType: RelationshipType.TASK_TO_MILESTONE,
    isRequired: false,
    isUnique: true,
    cascadeDelete: false
  },
  
  // Contact relationships
  {
    sourceEntityType: EntityType.CONTACT,
    targetEntityType: EntityType.CUSTOMER,
    relationshipType: RelationshipType.CONTACT_TO_CUSTOMER,
    isRequired: true,
    isUnique: true,
    cascadeDelete: false
  },
  
  // Milestone relationships
  {
    sourceEntityType: EntityType.MILESTONE,
    targetEntityType: EntityType.PROJECT,
    relationshipType: RelationshipType.MILESTONE_TO_PROJECT,
    isRequired: true,
    isUnique: true,
    cascadeDelete: false
  }
];

/**
 * Common relationship field mappings for PerfexCRM
 */
export const PERFEX_RELATIONSHIP_MAPPINGS: Record<RelationshipType, {
  sourceField: string;
  targetField: string;
  relationField?: string;
  relationValue?: string;
}> = {
  [RelationshipType.TASK_TO_PROJECT]: {
    sourceField: 'rel_id',
    targetField: 'id',
    relationField: 'rel_type',
    relationValue: 'project'
  },
  [RelationshipType.TASK_TO_CUSTOMER]: {
    sourceField: 'rel_id', 
    targetField: 'id',
    relationField: 'rel_type',
    relationValue: 'customer'
  },
  [RelationshipType.TASK_TO_MILESTONE]: {
    sourceField: 'milestone_id',
    targetField: 'id'
  },
  [RelationshipType.CONTACT_TO_CUSTOMER]: {
    sourceField: 'customer_id',
    targetField: 'id'
  },
  [RelationshipType.MILESTONE_TO_PROJECT]: {
    sourceField: 'project_id',
    targetField: 'id'
  },
  [RelationshipType.PROJECT_TO_TASKS]: {
    sourceField: 'id',
    targetField: 'rel_id',
    relationField: 'rel_type',
    relationValue: 'project'
  },
  // Add missing mappings with placeholder values
  [RelationshipType.CUSTOMER_TO_PROJECTS]: {
    sourceField: 'id',
    targetField: 'clientid'
  },
  [RelationshipType.CUSTOMER_TO_CONTACTS]: {
    sourceField: 'id',
    targetField: 'userid'
  },
  [RelationshipType.PROJECT_TO_MILESTONES]: {
    sourceField: 'id',
    targetField: 'project_id'
  },
  [RelationshipType.PROJECT_MEMBERS]: {
    sourceField: 'id',
    targetField: 'project_id'
  },
  [RelationshipType.TASK_ASSIGNEES]: {
    sourceField: 'id',
    targetField: 'taskid'
  },
  [RelationshipType.TASK_FOLLOWERS]: {
    sourceField: 'id',
    targetField: 'taskid'
  }
};