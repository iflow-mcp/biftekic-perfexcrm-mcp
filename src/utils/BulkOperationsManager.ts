/**
 * Bulk Operations Manager for PerfexCRM entities
 * Handles bulk create, update, delete, and relationship operations
 */

import { PerfexHttpClient } from '../clients/PerfexHttpClient.js';
import { RelationshipManager } from './RelationshipManager.js';
import {
  EntityType,
  BulkOperationType,
  BulkOperationRequest,
  BulkOperationResult,
  RelationshipType
} from '../types/relationships.js';

export class BulkOperationsManager {
  private static instance: BulkOperationsManager;
  private httpClient: PerfexHttpClient;
  private relationshipManager: RelationshipManager;
  private readonly DEFAULT_BATCH_SIZE = 10;
  private readonly MAX_BATCH_SIZE = 50;

  private constructor(httpClient?: PerfexHttpClient) {
    this.httpClient = httpClient || PerfexHttpClient.getInstance();
    this.relationshipManager = RelationshipManager.getInstance(this.httpClient);
  }

  public static getInstance(httpClient?: PerfexHttpClient): BulkOperationsManager {
    if (!BulkOperationsManager.instance) {
      BulkOperationsManager.instance = new BulkOperationsManager(httpClient);
    }
    return BulkOperationsManager.instance;
  }

  /**
   * Execute a bulk operation
   */
  public async executeBulkOperation(request: BulkOperationRequest): Promise<BulkOperationResult> {
    const startTime = Date.now();
    const result: BulkOperationResult = {
      success: false,
      totalRequested: request.entityIds.length,
      totalProcessed: 0,
      totalSuccessful: 0,
      totalFailed: 0,
      errors: [],
      warnings: [],
      processedIds: [],
      failedIds: [],
      duration: 0
    };

    try {
      // Validate request
      this.validateBulkRequest(request);

      // Process in batches
      const batchSize = Math.min(
        request.options?.batchSize || this.DEFAULT_BATCH_SIZE,
        this.MAX_BATCH_SIZE
      );

      const batches = this.createBatches(request.entityIds, batchSize);
      
      for (const batch of batches) {
        const batchResult = await this.processBatch(request, batch);
        
        result.totalProcessed += batchResult.totalProcessed;
        result.totalSuccessful += batchResult.totalSuccessful;
        result.totalFailed += batchResult.totalFailed;
        result.errors.push(...batchResult.errors);
        result.warnings.push(...batchResult.warnings);
        result.processedIds.push(...batchResult.processedIds);
        result.failedIds.push(...batchResult.failedIds);

        // Small delay between batches to avoid overwhelming the API
        if (batches.length > 1) {
          await this.delay(100);
        }
      }

      result.success = result.totalFailed === 0;
      result.duration = Date.now() - startTime;

      return result;
    } catch (error) {
      result.duration = Date.now() - startTime;
      result.errors.push({
        entityId: 'BULK_OPERATION',
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
      return result;
    }
  }

  /**
   * Bulk delete entities with optional cascade
   */
  public async bulkDelete(
    entityType: EntityType,
    entityIds: string[],
    cascadeDelete: boolean = false
  ): Promise<BulkOperationResult> {
    const request: BulkOperationRequest = {
      operation: BulkOperationType.DELETE,
      entityType,
      entityIds,
      options: {
        cascadeDelete,
        batchSize: this.DEFAULT_BATCH_SIZE
      }
    };

    return this.executeBulkOperation(request);
  }

  /**
   * Bulk update entities
   */
  public async bulkUpdate(
    entityType: EntityType,
    entityIds: string[],
    updateData: Record<string, any>
  ): Promise<BulkOperationResult> {
    const request: BulkOperationRequest = {
      operation: BulkOperationType.UPDATE,
      entityType,
      entityIds,
      targetData: updateData,
      options: {
        batchSize: this.DEFAULT_BATCH_SIZE
      }
    };

    return this.executeBulkOperation(request);
  }

  /**
   * Bulk link entities to a target
   */
  public async bulkLink(
    sourceEntityType: EntityType,
    sourceEntityIds: string[],
    targetEntityType: EntityType,
    targetEntityId: string,
    relationshipType: RelationshipType
  ): Promise<BulkOperationResult> {
    const request: BulkOperationRequest = {
      operation: BulkOperationType.LINK,
      entityType: sourceEntityType,
      entityIds: sourceEntityIds,
      relationships: [{
        type: relationshipType,
        targetEntityType,
        targetEntityId
      }],
      options: {
        batchSize: this.DEFAULT_BATCH_SIZE
      }
    };

    return this.executeBulkOperation(request);
  }

  /**
   * Process a single batch of operations
   */
  private async processBatch(
    request: BulkOperationRequest,
    entityIds: string[]
  ): Promise<BulkOperationResult> {
    const batchResult: BulkOperationResult = {
      success: false,
      totalRequested: entityIds.length,
      totalProcessed: 0,
      totalSuccessful: 0,
      totalFailed: 0,
      errors: [],
      warnings: [],
      processedIds: [],
      failedIds: [],
      duration: 0
    };

    for (const entityId of entityIds) {
      try {
        batchResult.totalProcessed++;

        switch (request.operation) {
          case BulkOperationType.DELETE:
            await this.deleteEntity(request.entityType, entityId, request.options?.cascadeDelete);
            break;

          case BulkOperationType.UPDATE:
            if (!request.targetData) {
              throw new Error('Update data is required for bulk update operation');
            }
            await this.updateEntity(request.entityType, entityId, request.targetData);
            break;

          case BulkOperationType.LINK:
            if (!request.relationships || request.relationships.length === 0) {
              throw new Error('Relationships are required for bulk link operation');
            }
            for (const rel of request.relationships) {
              await this.relationshipManager.linkEntities(
                request.entityType,
                entityId,
                rel.targetEntityType,
                rel.targetEntityId,
                rel.type
              );
            }
            break;

          case BulkOperationType.UNLINK:
            if (!request.relationships || request.relationships.length === 0) {
              throw new Error('Relationships are required for bulk unlink operation');
            }
            for (const rel of request.relationships) {
              await this.relationshipManager.unlinkEntities(
                request.entityType,
                entityId,
                rel.type
              );
            }
            break;

          default:
            throw new Error(`Unsupported bulk operation: ${request.operation}`);
        }

        batchResult.totalSuccessful++;
        batchResult.processedIds.push(entityId);

      } catch (error) {
        batchResult.totalFailed++;
        batchResult.failedIds.push(entityId);
        batchResult.errors.push({
          entityId,
          error: error instanceof Error ? error.message : 'Unknown error',
          details: error
        });

        // Continue processing other entities unless specified otherwise
        if (!request.options?.skipValidation) {
          console.warn(`Failed to process ${request.entityType}:${entityId}:`, error);
        }
      }
    }

    batchResult.success = batchResult.totalFailed === 0;
    return batchResult;
  }

  /**
   * Delete a single entity
   */
  private async deleteEntity(
    entityType: EntityType,
    entityId: string,
    cascadeDelete: boolean = false
  ): Promise<void> {
    try {
      // Check dependencies if cascade delete is enabled
      if (cascadeDelete) {
        const dependencies = await this.relationshipManager.getEntityDependencies(
          entityType,
          entityId,
          { enableCascadeDelete: true, enableCascadeUpdate: false, maxDepth: 2 }
        );

        // Delete dependent entities first
        for (const dep of dependencies.dependencies) {
          if (dep.count > 0) {
            // Get the actual dependent entities and delete them
            const dependentEntities = await this.getDependentEntities(dep.entityType, entityType, entityId);
            for (const depEntity of dependentEntities) {
              await this.deleteEntity(dep.entityType, depEntity.id, false);
            }
          }
        }
      }

      // Delete the main entity
      const endpoint = this.getEntityEndpoint(entityType);
      await this.httpClient.delete(`/api/delete/${endpoint}/${entityId}`);

    } catch (error) {
      throw new Error(`Failed to delete ${entityType}:${entityId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update a single entity
   */
  private async updateEntity(
    entityType: EntityType,
    entityId: string,
    updateData: Record<string, any>
  ): Promise<void> {
    try {
      const endpoint = this.getEntityEndpoint(entityType);
      await this.httpClient.put(`/api/${endpoint}/${entityId}`, updateData);
    } catch (error) {
      throw new Error(`Failed to update ${entityType}:${entityId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get dependent entities for cascade operations
   */
  private async getDependentEntities(
    dependentType: EntityType,
    parentType: EntityType,
    parentId: string
  ): Promise<any[]> {
    try {
      const endpoint = this.getEntityEndpoint(dependentType);
      const params = this.getDependencyQueryParams(dependentType, parentType, parentId);
      
      if (!params) return [];

      const queryString = new URLSearchParams(params).toString();
      const response = await this.httpClient.get(`/api/${endpoint}?${queryString}`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error(`Failed to get dependent entities:`, error);
      return [];
    }
  }

  /**
   * Get query parameters for finding dependent entities
   */
  private getDependencyQueryParams(
    dependentType: EntityType,
    parentType: EntityType,
    parentId: string
  ): Record<string, string> | null {
    if (parentType === EntityType.CUSTOMER) {
      switch (dependentType) {
        case EntityType.PROJECT:
          return { customer_id: parentId };
        case EntityType.CONTACT:
          return { customer_id: parentId };
        default:
          return null;
      }
    }

    if (parentType === EntityType.PROJECT) {
      switch (dependentType) {
        case EntityType.TASK:
          return { rel_type: 'project', rel_id: parentId };
        case EntityType.MILESTONE:
          return { project_id: parentId };
        default:
          return null;
      }
    }

    return null;
  }

  /**
   * Validate bulk operation request
   */
  private validateBulkRequest(request: BulkOperationRequest): void {
    if (!request.entityIds || request.entityIds.length === 0) {
      throw new Error('Entity IDs are required for bulk operations');
    }

    if (request.entityIds.length > 1000) {
      throw new Error('Maximum 1000 entities allowed per bulk operation');
    }

    if (request.operation === BulkOperationType.UPDATE && !request.targetData) {
      throw new Error('Target data is required for bulk update operations');
    }

    if ((request.operation === BulkOperationType.LINK || request.operation === BulkOperationType.UNLINK) &&
        (!request.relationships || request.relationships.length === 0)) {
      throw new Error('Relationships are required for bulk link/unlink operations');
    }
  }

  /**
   * Create batches from entity IDs
   */
  private createBatches(entityIds: string[], batchSize: number): string[][] {
    const batches: string[][] = [];
    for (let i = 0; i < entityIds.length; i += batchSize) {
      batches.push(entityIds.slice(i, i + batchSize));
    }
    return batches;
  }

  /**
   * Get API endpoint for entity type
   */
  private getEntityEndpoint(entityType: EntityType): string {
    switch (entityType) {
      case EntityType.CUSTOMER: return 'customers';
      case EntityType.PROJECT: return 'projects';
      case EntityType.TASK: return 'tasks';
      case EntityType.MILESTONE: return 'milestones';
      case EntityType.CONTACT: return 'contacts';
      default: throw new Error(`Unknown entity type: ${entityType}`);
    }
  }

  /**
   * Simple delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get operation statistics
   */
  public async getOperationStats(entityType: EntityType): Promise<{
    totalEntities: number;
    lastOperation?: {
      type: BulkOperationType;
      timestamp: number;
      entitiesProcessed: number;
      success: boolean;
    };
  }> {
    try {
      const endpoint = this.getEntityEndpoint(entityType);
      const response = await this.httpClient.get(`/api/${endpoint}`);
      const entities = Array.isArray(response.data) ? response.data : [];

      return {
        totalEntities: entities.length
      };
    } catch (error) {
      return { totalEntities: 0 };
    }
  }
}