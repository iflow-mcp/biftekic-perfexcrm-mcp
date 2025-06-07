/**
 * Relationship Manager for PerfexCRM entities
 * Handles entity relationships, validation, and dependency tracking
 */

import { PerfexHttpClient } from '../clients/PerfexHttpClient.js';
import {
  EntityType,
  RelationshipType,
  EntityRelationship,
  RelationshipQueryOptions,
  RelationshipRule,
  RelationshipValidationResult,
  EntityDependency,
  CascadeOptions,
  PERFEX_RELATIONSHIP_RULES,
  PERFEX_RELATIONSHIP_MAPPINGS
} from '../types/relationships.js';

export class RelationshipManager {
  private static instance: RelationshipManager;
  private httpClient: PerfexHttpClient;
  private rules: RelationshipRule[];

  private constructor(httpClient?: PerfexHttpClient) {
    this.httpClient = httpClient || PerfexHttpClient.getInstance();
    this.rules = [...PERFEX_RELATIONSHIP_RULES];
  }

  public static getInstance(httpClient?: PerfexHttpClient): RelationshipManager {
    if (!RelationshipManager.instance) {
      RelationshipManager.instance = new RelationshipManager(httpClient);
    }
    return RelationshipManager.instance;
  }

  /**
   * Get all relationships for an entity
   */
  public async getEntityRelationships(
    entityType: EntityType,
    entityId: string,
    options: RelationshipQueryOptions = {}
  ): Promise<EntityRelationship[]> {
    const relationships: EntityRelationship[] = [];

    try {
      // Get outbound relationships (this entity as source)
      const outboundRels = await this.getOutboundRelationships(entityType, entityId, options);
      relationships.push(...outboundRels);

      // Get inbound relationships (this entity as target)
      const inboundRels = await this.getInboundRelationships(entityType, entityId, options);
      relationships.push(...inboundRels);

      return relationships;
    } catch (error) {
      console.error(`Failed to get relationships for ${entityType}:${entityId}:`, error);
      return [];
    }
  }

  /**
   * Get outbound relationships (where this entity is the source)
   */
  private async getOutboundRelationships(
    entityType: EntityType,
    entityId: string,
    _options: RelationshipQueryOptions
  ): Promise<EntityRelationship[]> {
    const relationships: EntityRelationship[] = [];

    switch (entityType) {
      case EntityType.CUSTOMER:
        // Customer -> Projects
        const projects = await this.getRelatedEntities('projects', { customer_id: entityId });
        projects.forEach(project => {
          relationships.push({
            id: `${entityType}-${entityId}-project-${project.id}`,
            sourceEntityType: EntityType.CUSTOMER,
            sourceEntityId: entityId,
            targetEntityType: EntityType.PROJECT,
            targetEntityId: project.id,
            relationshipType: RelationshipType.CUSTOMER_TO_PROJECTS,
            metadata: { projectName: project.name }
          });
        });

        // Customer -> Contacts
        const contacts = await this.getRelatedEntities('contacts', { customer_id: entityId });
        contacts.forEach(contact => {
          relationships.push({
            id: `${entityType}-${entityId}-contact-${contact.id}`,
            sourceEntityType: EntityType.CUSTOMER,
            sourceEntityId: entityId,
            targetEntityType: EntityType.CONTACT,
            targetEntityId: contact.id,
            relationshipType: RelationshipType.CUSTOMER_TO_CONTACTS,
            metadata: { contactName: `${contact.firstname} ${contact.lastname}` }
          });
        });
        break;

      case EntityType.PROJECT:
        // Project -> Tasks
        const tasks = await this.getRelatedEntities('tasks', { rel_type: 'project', rel_id: entityId });
        tasks.forEach(task => {
          relationships.push({
            id: `${entityType}-${entityId}-task-${task.id}`,
            sourceEntityType: EntityType.PROJECT,
            sourceEntityId: entityId,
            targetEntityType: EntityType.TASK,
            targetEntityId: task.id,
            relationshipType: RelationshipType.PROJECT_TO_TASKS,
            metadata: { taskName: task.name }
          });
        });

        // Project -> Milestones
        const milestones = await this.getRelatedEntities('milestones', { project_id: entityId });
        milestones.forEach(milestone => {
          relationships.push({
            id: `${entityType}-${entityId}-milestone-${milestone.id}`,
            sourceEntityType: EntityType.PROJECT,
            sourceEntityId: entityId,
            targetEntityType: EntityType.MILESTONE,
            targetEntityId: milestone.id,
            relationshipType: RelationshipType.PROJECT_TO_MILESTONES,
            metadata: { milestoneName: milestone.name }
          });
        });
        break;

      case EntityType.TASK:
        // Task -> Milestone (if milestone_id exists)
        const taskData = await this.getEntityById('tasks', entityId);
        if (taskData?.milestone_id) {
          relationships.push({
            id: `${entityType}-${entityId}-milestone-${taskData.milestone_id}`,
            sourceEntityType: EntityType.TASK,
            sourceEntityId: entityId,
            targetEntityType: EntityType.MILESTONE,
            targetEntityId: taskData.milestone_id,
            relationshipType: RelationshipType.TASK_TO_MILESTONE
          });
        }
        break;
    }

    return relationships;
  }

  /**
   * Get inbound relationships (where this entity is the target)
   */
  private async getInboundRelationships(
    entityType: EntityType,
    entityId: string,
    _options: RelationshipQueryOptions
  ): Promise<EntityRelationship[]> {
    const relationships: EntityRelationship[] = [];

    switch (entityType) {
      case EntityType.PROJECT:
        // Customer -> Project
        const projectData = await this.getEntityById('projects', entityId);
        if (projectData?.clientid) {
          relationships.push({
            id: `customer-${projectData.clientid}-${entityType}-${entityId}`,
            sourceEntityType: EntityType.CUSTOMER,
            sourceEntityId: projectData.clientid,
            targetEntityType: EntityType.PROJECT,
            targetEntityId: entityId,
            relationshipType: RelationshipType.CUSTOMER_TO_PROJECTS
          });
        }
        break;

      case EntityType.TASK:
        // Project/Customer -> Task
        const taskData = await this.getEntityById('tasks', entityId);
        if (taskData?.rel_id && taskData?.rel_type) {
          const sourceType = taskData.rel_type === 'project' ? EntityType.PROJECT : EntityType.CUSTOMER;
          const relType = taskData.rel_type === 'project' ? 
            RelationshipType.PROJECT_TO_TASKS : 
            RelationshipType.CUSTOMER_TO_CONTACTS;
          
          relationships.push({
            id: `${sourceType}-${taskData.rel_id}-${entityType}-${entityId}`,
            sourceEntityType: sourceType,
            sourceEntityId: taskData.rel_id,
            targetEntityType: EntityType.TASK,
            targetEntityId: entityId,
            relationshipType: relType
          });
        }
        break;

      case EntityType.CONTACT:
        // Customer -> Contact
        const contactData = await this.getEntityById('contacts', entityId);
        if (contactData?.userid) {
          relationships.push({
            id: `customer-${contactData.userid}-${entityType}-${entityId}`,
            sourceEntityType: EntityType.CUSTOMER,
            sourceEntityId: contactData.userid,
            targetEntityType: EntityType.CONTACT,
            targetEntityId: entityId,
            relationshipType: RelationshipType.CUSTOMER_TO_CONTACTS
          });
        }
        break;

      case EntityType.MILESTONE:
        // Project -> Milestone
        const milestoneData = await this.getEntityById('milestones', entityId);
        if (milestoneData?.project_id) {
          relationships.push({
            id: `project-${milestoneData.project_id}-${entityType}-${entityId}`,
            sourceEntityType: EntityType.PROJECT,
            sourceEntityId: milestoneData.project_id,
            targetEntityType: EntityType.MILESTONE,
            targetEntityId: entityId,
            relationshipType: RelationshipType.PROJECT_TO_MILESTONES
          });
        }
        break;
    }

    return relationships;
  }

  /**
   * Validate relationships for an entity
   */
  public async validateEntityRelationships(
    entityType: EntityType,
    entityId: string
  ): Promise<RelationshipValidationResult> {
    const result: RelationshipValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      suggestedActions: []
    };

    try {
      const relationships = await this.getEntityRelationships(entityType, entityId);
      const applicableRules = this.rules.filter(rule => 
        rule.sourceEntityType === entityType || rule.targetEntityType === entityType
      );

      for (const rule of applicableRules) {
        if (rule.sourceEntityType === entityType) {
          // Check outbound relationship rules
          const outboundRels = relationships.filter(rel => 
            rel.relationshipType === rule.relationshipType &&
            rel.targetEntityType === rule.targetEntityType
          );

          if (rule.isRequired && outboundRels.length === 0) {
            result.isValid = false;
            result.errors.push(
              `Required relationship missing: ${entityType} must have ${rule.relationshipType} to ${rule.targetEntityType}`
            );
          }

          if (rule.isUnique && outboundRels.length > 1) {
            result.isValid = false;
            result.errors.push(
              `Unique relationship violated: ${entityType} can only have one ${rule.relationshipType} to ${rule.targetEntityType}`
            );
          }
        }
      }

      // Additional custom validations can be added here

    } catch (error) {
      result.isValid = false;
      result.errors.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return result;
  }

  /**
   * Get entity dependencies (what would be affected by deleting this entity)
   */
  public async getEntityDependencies(
    entityType: EntityType,
    entityId: string,
    cascadeOptions: CascadeOptions = { enableCascadeDelete: false, enableCascadeUpdate: false, maxDepth: 3 }
  ): Promise<EntityDependency> {
    const dependencies: EntityDependency = {
      entityType,
      entityId,
      dependencies: []
    };

    try {
      const relationships = await this.getEntityRelationships(entityType, entityId);
      
      for (const rel of relationships) {
        // Only consider outbound relationships for dependencies
        if (rel.sourceEntityType === entityType && rel.sourceEntityId === entityId) {
          const rule = this.rules.find(r => 
            r.relationshipType === rel.relationshipType &&
            r.sourceEntityType === rel.sourceEntityType &&
            r.targetEntityType === rel.targetEntityType
          );

          if (rule?.cascadeDelete || cascadeOptions.enableCascadeDelete) {
            // Count entities of this type
            const count = await this.countRelatedEntities(rel.targetEntityType, {
              [this.getRelationshipField(rel.relationshipType, 'target')]: entityId
            });

            dependencies.dependencies.push({
              entityType: rel.targetEntityType,
              entityId: rel.targetEntityId,
              relationshipType: rel.relationshipType,
              count
            });
          }
        }
      }
    } catch (error) {
      console.error(`Failed to get dependencies for ${entityType}:${entityId}:`, error);
    }

    return dependencies;
  }

  /**
   * Link two entities together
   */
  public async linkEntities(
    sourceType: EntityType,
    sourceId: string,
    targetType: EntityType,
    targetId: string,
    relationshipType: RelationshipType
  ): Promise<boolean> {
    try {
      // Validate the relationship is allowed
      const rule = this.rules.find(r => 
        r.sourceEntityType === sourceType &&
        r.targetEntityType === targetType &&
        r.relationshipType === relationshipType
      );

      if (!rule) {
        throw new Error(`Invalid relationship: ${sourceType} -> ${targetType} (${relationshipType})`);
      }

      // Apply the relationship based on PerfexCRM's data model
      const mapping = PERFEX_RELATIONSHIP_MAPPINGS[relationshipType];
      if (!mapping) {
        throw new Error(`No mapping defined for relationship: ${relationshipType}`);
      }

      // Update the source entity with the relationship
      const updateData: Record<string, any> = {};
      updateData[mapping.sourceField] = targetId;
      
      if (mapping.relationField && mapping.relationValue) {
        updateData[mapping.relationField] = mapping.relationValue;
      }

      const endpoint = this.getEntityEndpoint(sourceType);
      await this.httpClient.put(`/api/${endpoint}/${sourceId}`, updateData);

      return true;
    } catch (error) {
      console.error(`Failed to link entities: ${sourceType}:${sourceId} -> ${targetType}:${targetId}:`, error);
      return false;
    }
  }

  /**
   * Unlink two entities
   */
  public async unlinkEntities(
    sourceType: EntityType,
    sourceId: string,
    relationshipType: RelationshipType
  ): Promise<boolean> {
    try {
      const mapping = PERFEX_RELATIONSHIP_MAPPINGS[relationshipType];
      if (!mapping) {
        throw new Error(`No mapping defined for relationship: ${relationshipType}`);
      }

      // Clear the relationship field
      const updateData: Record<string, any> = {};
      updateData[mapping.sourceField] = null;
      
      if (mapping.relationField) {
        updateData[mapping.relationField] = null;
      }

      const endpoint = this.getEntityEndpoint(sourceType);
      await this.httpClient.put(`/api/${endpoint}/${sourceId}`, updateData);

      return true;
    } catch (error) {
      console.error(`Failed to unlink entities: ${sourceType}:${sourceId} (${relationshipType}):`, error);
      return false;
    }
  }

  // Helper methods
  private async getRelatedEntities(endpoint: string, params: Record<string, any>): Promise<any[]> {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await this.httpClient.get(`/api/${endpoint}?${queryString}`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error(`Failed to get related entities from ${endpoint}:`, error);
      return [];
    }
  }

  private async getEntityById(endpoint: string, id: string): Promise<any> {
    try {
      const response = await this.httpClient.get(`/api/${endpoint}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to get entity ${endpoint}:${id}:`, error);
      return null;
    }
  }

  private async countRelatedEntities(entityType: EntityType, params: Record<string, any>): Promise<number> {
    try {
      const endpoint = this.getEntityEndpoint(entityType);
      const entities = await this.getRelatedEntities(endpoint, params);
      return entities.length;
    } catch (error) {
      return 0;
    }
  }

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

  private getRelationshipField(relationshipType: RelationshipType, direction: 'source' | 'target'): string {
    const mapping = PERFEX_RELATIONSHIP_MAPPINGS[relationshipType];
    if (!mapping) {
      throw new Error(`No mapping defined for relationship: ${relationshipType}`);
    }
    return direction === 'source' ? mapping.sourceField : mapping.targetField;
  }

  /**
   * Add a custom relationship rule
   */
  public addRelationshipRule(rule: RelationshipRule): void {
    this.rules.push(rule);
  }

  /**
   * Remove a relationship rule
   */
  public removeRelationshipRule(
    sourceType: EntityType,
    targetType: EntityType,
    relationshipType: RelationshipType
  ): void {
    this.rules = this.rules.filter(rule => 
      !(rule.sourceEntityType === sourceType &&
        rule.targetEntityType === targetType &&
        rule.relationshipType === relationshipType)
    );
  }

  /**
   * Get all relationship rules
   */
  public getRelationshipRules(): RelationshipRule[] {
    return [...this.rules];
  }
}