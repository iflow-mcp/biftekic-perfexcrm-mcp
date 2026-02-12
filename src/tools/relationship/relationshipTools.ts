// @ts-nocheck
import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { RelationshipManager } from '../../utils/RelationshipManager.js';
import { BulkOperationsManager } from '../../utils/BulkOperationsManager.js';
import { ErrorHandler } from '../../errors/ErrorHandler.js';
import {
  EntityType,
  RelationshipType
} from '../../types/relationships.js';

export class RelationshipTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || RelationshipTools.httpClient;
    const relManager = RelationshipManager.getInstance(client);
    const bulkManager = BulkOperationsManager.getInstance(client);
    
    return [
      RelationshipTools.createGetEntityRelationshipsTool(relManager),
      RelationshipTools.createLinkEntitesTool(relManager),
      RelationshipTools.createUnlinkEntitesTool(relManager),
      RelationshipTools.createValidateEntityRelationshipsTool(relManager),
      RelationshipTools.createGetEntityDependenciesTool(relManager),
      RelationshipTools.createBulkDeleteCustomersTool(bulkManager),
      RelationshipTools.createBulkUpdateEntitesTool(bulkManager),
      RelationshipTools.createBulkLinkEntitesTool(bulkManager),
      RelationshipTools.createLinkTaskToMilestoneTool(relManager),
      RelationshipTools.createUnlinkTaskFromMilestoneTool(relManager),
    ];
  }

  private static createGetEntityRelationshipsTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_get_entity_relationships',
      description: 'Get all relationships for a specific entity (customers, projects, tasks, etc.)',
      inputSchema: {
        type: 'object',
        properties: {
          entity_type: {
            type: 'string',
            description: 'Type of entity',
            enum: Object.values(EntityType),
          },
          entity_id: {
            type: 'string',
            description: 'ID of the entity',
            minLength: 1,
          },
          include_metadata: {
            type: 'boolean',
            description: 'Include relationship metadata',
            default: false,
          },
        },
        required: ['entity_type', 'entity_id'],
        additionalProperties: false,
      },
      handler: async (args: {
        entity_type: EntityType;
        entity_id: string;
        include_metadata?: boolean;
      }) => {
        try {
          const relationships = await relationshipManager.getEntityRelationships(
            args.entity_type,
            args.entity_id,
            { includeMetadata: args.include_metadata }
          );

          return {
            status: true,
            data: {
              entity_type: args.entity_type,
              entity_id: args.entity_id,
              relationships,
              total_relationships: relationships.length,
            },
            message: `Found ${relationships.length} relationships for ${args.entity_type}:${args.entity_id}`
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to get entity relationships',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createLinkEntitesTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_link_entities',
      description: 'Create a relationship link between two entities',
      inputSchema: {
        type: 'object',
        properties: {
          source_entity_type: {
            type: 'string',
            description: 'Source entity type',
            enum: Object.values(EntityType),
          },
          source_entity_id: {
            type: 'string',
            description: 'Source entity ID',
            minLength: 1,
          },
          target_entity_type: {
            type: 'string',
            description: 'Target entity type',
            enum: Object.values(EntityType),
          },
          target_entity_id: {
            type: 'string',
            description: 'Target entity ID',
            minLength: 1,
          },
          relationship_type: {
            type: 'string',
            description: 'Type of relationship to create',
            enum: Object.values(RelationshipType),
          },
        },
        required: ['source_entity_type', 'source_entity_id', 'target_entity_type', 'target_entity_id', 'relationship_type'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        source_entity_type: EntityType;
        source_entity_id: string;
        target_entity_type: EntityType;
        target_entity_id: string;
        relationship_type: RelationshipType;
      }) => {
        const success = await relationshipManager.linkEntities(
          args.source_entity_type,
          args.source_entity_id,
          args.target_entity_type,
          args.target_entity_id,
          args.relationship_type
        );

        if (!success) {
          return ErrorHandler.error('Failed to create entity relationship', {
            source: `${args.source_entity_type}:${args.source_entity_id}`,
            target: `${args.target_entity_type}:${args.target_entity_id}`,
            relationship_type: args.relationship_type,
          });
        }

        return ErrorHandler.success({
          linked: true,
          source: `${args.source_entity_type}:${args.source_entity_id}`,
          target: `${args.target_entity_type}:${args.target_entity_id}`,
          relationship_type: args.relationship_type,
        }, `Successfully linked ${args.source_entity_type}:${args.source_entity_id} to ${args.target_entity_type}:${args.target_entity_id}`);
      }),
    };
  }

  private static createUnlinkEntitesTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_unlink_entities',
      description: 'Remove a relationship link between entities',
      inputSchema: {
        type: 'object',
        properties: {
          source_entity_type: {
            type: 'string',
            description: 'Source entity type',
            enum: Object.values(EntityType),
          },
          source_entity_id: {
            type: 'string',
            description: 'Source entity ID',
            minLength: 1,
          },
          relationship_type: {
            type: 'string',
            description: 'Type of relationship to remove',
            enum: Object.values(RelationshipType),
          },
        },
        required: ['source_entity_type', 'source_entity_id', 'relationship_type'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        source_entity_type: EntityType;
        source_entity_id: string;
        relationship_type: RelationshipType;
      }) => {
        const success = await relationshipManager.unlinkEntities(
          args.source_entity_type,
          args.source_entity_id,
          args.relationship_type
        );

        if (!success) {
          return ErrorHandler.error('Failed to remove entity relationship', {
            source: `${args.source_entity_type}:${args.source_entity_id}`,
            relationship_type: args.relationship_type,
          });
        }

        return ErrorHandler.success({
          unlinked: true,
          source: `${args.source_entity_type}:${args.source_entity_id}`,
          relationship_type: args.relationship_type,
        }, `Successfully unlinked ${args.source_entity_type}:${args.source_entity_id} from ${args.relationship_type}`);
      }),
    };
  }

  private static createValidateEntityRelationshipsTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_validate_entity_relationships',
      description: 'Validate all relationships for an entity against business rules',
      inputSchema: {
        type: 'object',
        properties: {
          entity_type: {
            type: 'string',
            description: 'Type of entity to validate',
            enum: Object.values(EntityType),
          },
          entity_id: {
            type: 'string',
            description: 'ID of the entity to validate',
            minLength: 1,
          },
        },
        required: ['entity_type', 'entity_id'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        entity_type: EntityType;
        entity_id: string;
      }) => {
        const validation = await relationshipManager.validateEntityRelationships(
          args.entity_type,
          args.entity_id
        );

        return ErrorHandler.success({
          entity_type: args.entity_type,
          entity_id: args.entity_id,
          is_valid: validation.isValid,
          errors: validation.errors,
          warnings: validation.warnings,
          suggested_actions: validation.suggestedActions,
        }, validation.isValid 
          ? `Entity relationships are valid for ${args.entity_type}:${args.entity_id}`
          : `Found ${validation.errors.length} validation errors for ${args.entity_type}:${args.entity_id}`
        );
      }),
    };
  }

  private static createGetEntityDependenciesTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_get_entity_dependencies',
      description: 'Get all entities that depend on this entity (what would be affected by deletion)',
      inputSchema: {
        type: 'object',
        properties: {
          entity_type: {
            type: 'string',
            description: 'Type of entity',
            enum: Object.values(EntityType),
          },
          entity_id: {
            type: 'string',
            description: 'ID of the entity',
            minLength: 1,
          },
          include_cascade: {
            type: 'boolean',
            description: 'Include cascade delete dependencies',
            default: false,
          },
        },
        required: ['entity_type', 'entity_id'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        entity_type: EntityType;
        entity_id: string;
        include_cascade?: boolean;
      }) => {
        const dependencies = await relationshipManager.getEntityDependencies(
          args.entity_type,
          args.entity_id,
          { 
            enableCascadeDelete: args.include_cascade || false,
            enableCascadeUpdate: false,
            maxDepth: 3
          }
        );

        const totalDependents = dependencies.dependencies.reduce((sum, dep) => sum + dep.count, 0);

        return ErrorHandler.success({
          entity_type: args.entity_type,
          entity_id: args.entity_id,
          dependencies: dependencies.dependencies,
          total_dependents: totalDependents,
          warning: totalDependents > 0 ? 
            `Deleting this ${args.entity_type} would affect ${totalDependents} dependent entities` : 
            undefined
        }, `Found ${totalDependents} dependent entities for ${args.entity_type}:${args.entity_id}`);
      }),
    };
  }

  private static createBulkDeleteCustomersTool(bulkManager: BulkOperationsManager): PerfexTool {
    return {
      name: 'perfex_bulk_delete_customers',
      description: 'Bulk delete multiple customers with optional cascade deletion of related entities',
      inputSchema: {
        type: 'object',
        properties: {
          customer_ids: {
            type: 'array',
            description: 'Array of customer IDs to delete',
            items: {
              type: 'string',
              minLength: 1,
            },
            minItems: 1,
            maxItems: 100,
          },
          cascade_delete: {
            type: 'boolean',
            description: 'Also delete related projects, contacts, etc.',
            default: false,
          },
          batch_size: {
            type: 'number',
            description: 'Number of customers to process in each batch',
            minimum: 1,
            maximum: 50,
            default: 10,
          },
        },
        required: ['customer_ids'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        customer_ids: string[];
        cascade_delete?: boolean;
        batch_size?: number;
      }) => {
        const result = await bulkManager.bulkDelete(
          EntityType.CUSTOMER,
          args.customer_ids,
          args.cascade_delete || false
        );

        return ErrorHandler.success({
          operation: 'bulk_delete_customers',
          total_requested: result.totalRequested,
          total_processed: result.totalProcessed,
          total_successful: result.totalSuccessful,
          total_failed: result.totalFailed,
          successful_ids: result.processedIds,
          failed_ids: result.failedIds,
          errors: result.errors,
          warnings: result.warnings,
          duration_ms: result.duration,
          cascade_delete: args.cascade_delete || false,
        }, `Bulk delete completed: ${result.totalSuccessful}/${result.totalRequested} customers deleted successfully`);
      }),
    };
  }

  private static createBulkUpdateEntitesTool(bulkManager: BulkOperationsManager): PerfexTool {
    return {
      name: 'perfex_bulk_update_entities',
      description: 'Bulk update multiple entities of the same type with common data',
      inputSchema: {
        type: 'object',
        properties: {
          entity_type: {
            type: 'string',
            description: 'Type of entities to update',
            enum: Object.values(EntityType),
          },
          entity_ids: {
            type: 'array',
            description: 'Array of entity IDs to update',
            items: {
              type: 'string',
              minLength: 1,
            },
            minItems: 1,
            maxItems: 100,
          },
          update_data: {
            type: 'object',
            description: 'Data to update for all entities',
            additionalProperties: true,
          },
          batch_size: {
            type: 'number',
            description: 'Number of entities to process in each batch',
            minimum: 1,
            maximum: 50,
            default: 10,
          },
        },
        required: ['entity_type', 'entity_ids', 'update_data'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        entity_type: EntityType;
        entity_ids: string[];
        update_data: Record<string, any>;
        batch_size?: number;
      }) => {
        const result = await bulkManager.bulkUpdate(
          args.entity_type,
          args.entity_ids,
          args.update_data
        );

        return ErrorHandler.success({
          operation: 'bulk_update_entities',
          entity_type: args.entity_type,
          total_requested: result.totalRequested,
          total_processed: result.totalProcessed,
          total_successful: result.totalSuccessful,
          total_failed: result.totalFailed,
          successful_ids: result.processedIds,
          failed_ids: result.failedIds,
          errors: result.errors,
          warnings: result.warnings,
          duration_ms: result.duration,
          update_data: args.update_data,
        }, `Bulk update completed: ${result.totalSuccessful}/${result.totalRequested} ${args.entity_type} entities updated successfully`);
      }),
    };
  }

  private static createBulkLinkEntitesTool(bulkManager: BulkOperationsManager): PerfexTool {
    return {
      name: 'perfex_bulk_link_entities',
      description: 'Bulk link multiple entities to a target entity (e.g., assign multiple tasks to a milestone)',
      inputSchema: {
        type: 'object',
        properties: {
          source_entity_type: {
            type: 'string',
            description: 'Type of source entities',
            enum: Object.values(EntityType),
          },
          source_entity_ids: {
            type: 'array',
            description: 'Array of source entity IDs to link',
            items: {
              type: 'string',
              minLength: 1,
            },
            minItems: 1,
            maxItems: 100,
          },
          target_entity_type: {
            type: 'string',
            description: 'Type of target entity',
            enum: Object.values(EntityType),
          },
          target_entity_id: {
            type: 'string',
            description: 'ID of target entity',
            minLength: 1,
          },
          relationship_type: {
            type: 'string',
            description: 'Type of relationship to create',
            enum: Object.values(RelationshipType),
          },
          batch_size: {
            type: 'number',
            description: 'Number of entities to process in each batch',
            minimum: 1,
            maximum: 50,
            default: 10,
          },
        },
        required: ['source_entity_type', 'source_entity_ids', 'target_entity_type', 'target_entity_id', 'relationship_type'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        source_entity_type: EntityType;
        source_entity_ids: string[];
        target_entity_type: EntityType;
        target_entity_id: string;
        relationship_type: RelationshipType;
        batch_size?: number;
      }) => {
        const result = await bulkManager.bulkLink(
          args.source_entity_type,
          args.source_entity_ids,
          args.target_entity_type,
          args.target_entity_id,
          args.relationship_type
        );

        return ErrorHandler.success({
          operation: 'bulk_link_entities',
          source_entity_type: args.source_entity_type,
          target_entity_type: args.target_entity_type,
          target_entity_id: args.target_entity_id,
          relationship_type: args.relationship_type,
          total_requested: result.totalRequested,
          total_processed: result.totalProcessed,
          total_successful: result.totalSuccessful,
          total_failed: result.totalFailed,
          successful_ids: result.processedIds,
          failed_ids: result.failedIds,
          errors: result.errors,
          warnings: result.warnings,
          duration_ms: result.duration,
        }, `Bulk link completed: ${result.totalSuccessful}/${result.totalRequested} ${args.source_entity_type} entities linked to ${args.target_entity_type}:${args.target_entity_id}`);
      }),
    };
  }

  private static createLinkTaskToMilestoneTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_link_task_to_milestone',
      description: 'Link a task to a specific milestone',
      inputSchema: {
        type: 'object',
        properties: {
          task_id: {
            type: 'string',
            description: 'ID of the task to link',
            minLength: 1,
          },
          milestone_id: {
            type: 'string',
            description: 'ID of the milestone to link to',
            minLength: 1,
          },
        },
        required: ['task_id', 'milestone_id'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        task_id: string;
        milestone_id: string;
      }) => {
        const success = await relationshipManager.linkEntities(
          EntityType.TASK,
          args.task_id,
          EntityType.MILESTONE,
          args.milestone_id,
          RelationshipType.TASK_TO_MILESTONE
        );

        if (!success) {
          return ErrorHandler.error('Failed to link task to milestone', {
            task_id: args.task_id,
            milestone_id: args.milestone_id,
          });
        }

        return ErrorHandler.success({
          linked: true,
          task_id: args.task_id,
          milestone_id: args.milestone_id,
          relationship_type: RelationshipType.TASK_TO_MILESTONE,
        }, `Successfully linked task ${args.task_id} to milestone ${args.milestone_id}`);
      }),
    };
  }

  private static createUnlinkTaskFromMilestoneTool(relationshipManager: RelationshipManager): PerfexTool {
    return {
      name: 'perfex_unlink_task_from_milestone',
      description: 'Remove the link between a task and its milestone',
      inputSchema: {
        type: 'object',
        properties: {
          task_id: {
            type: 'string',
            description: 'ID of the task to unlink',
            minLength: 1,
          },
        },
        required: ['task_id'],
        additionalProperties: false,
      },
      handler: ErrorHandler.withErrorHandling(async (args: {
        task_id: string;
      }) => {
        const success = await relationshipManager.unlinkEntities(
          EntityType.TASK,
          args.task_id,
          RelationshipType.TASK_TO_MILESTONE
        );

        if (!success) {
          return ErrorHandler.error('Failed to unlink task from milestone', {
            task_id: args.task_id,
          });
        }

        return ErrorHandler.success({
          unlinked: true,
          task_id: args.task_id,
          relationship_type: RelationshipType.TASK_TO_MILESTONE,
        }, `Successfully unlinked task ${args.task_id} from its milestone`);
      }),
    };
  }
}