import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { PerfexHttpClient } from '../../src/clients/PerfexHttpClient.js';
import { RelationshipManager } from '../../src/utils/RelationshipManager.js';
import { EntityType, RelationshipType } from '../../src/types/relationships.js';

// Mock the PerfexHttpClient
jest.mock('../../src/clients/PerfexHttpClient.js');

describe('RelationshipManager', () => {
  let mockHttpClient: jest.Mocked<PerfexHttpClient>;
  let relationshipManager: RelationshipManager;

  beforeEach(() => {
    jest.clearAllMocks();
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      getInstance: jest.fn()
    } as any;

    relationshipManager = RelationshipManager.getInstance(mockHttpClient);
  });

  describe('getInstance', () => {
    it('should return a singleton instance', () => {
      const instance1 = RelationshipManager.getInstance(mockHttpClient);
      const instance2 = RelationshipManager.getInstance(mockHttpClient);
      expect(instance1).toBe(instance2);
    });
  });

  describe('getEntityRelationships', () => {
    it('should get customer relationships (projects and contacts)', async () => {
      // Mock customer projects
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', name: 'Project Alpha', customer_id: '123' },
          { id: '2', name: 'Project Beta', customer_id: '123' }
        ]
      });

      // Mock customer contacts
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', firstname: 'John', lastname: 'Doe', userid: '123' },
          { id: '2', firstname: 'Jane', lastname: 'Smith', userid: '123' }
        ]
      });

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(relationships).toHaveLength(4); // 2 projects + 2 contacts
      expect(relationships.filter(r => r.targetEntityType === EntityType.PROJECT)).toHaveLength(2);
      expect(relationships.filter(r => r.targetEntityType === EntityType.CONTACT)).toHaveLength(2);
    });

    it('should get project relationships (tasks and milestones)', async () => {
      // Mock project tasks
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', name: 'Task 1', rel_type: 'project', rel_id: '456' },
          { id: '2', name: 'Task 2', rel_type: 'project', rel_id: '456' }
        ]
      });

      // Mock project milestones
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', name: 'Milestone 1', project_id: '456' }
        ]
      });

      // Mock project details for inbound relationships
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: { id: '456', name: 'Test Project', clientid: '123' }
      });

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.PROJECT,
        '456'
      );

      expect(relationships).toHaveLength(4); // 2 tasks + 1 milestone + 1 customer
      expect(relationships.filter(r => r.relationshipType === RelationshipType.PROJECT_TO_TASKS)).toHaveLength(2);
      expect(relationships.filter(r => r.relationshipType === RelationshipType.PROJECT_TO_MILESTONES)).toHaveLength(1);
      expect(relationships.filter(r => r.relationshipType === RelationshipType.CUSTOMER_TO_PROJECTS)).toHaveLength(1);
    });

    it('should get task relationships', async () => {
      // Mock task details
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: { 
          id: '789', 
          name: 'Test Task', 
          rel_type: 'project', 
          rel_id: '456',
          milestone_id: '999'
        }
      });

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.TASK,
        '789'
      );

      expect(relationships).toHaveLength(2); // 1 milestone + 1 project
      expect(relationships.filter(r => r.relationshipType === RelationshipType.TASK_TO_MILESTONE)).toHaveLength(1);
      expect(relationships.filter(r => r.relationshipType === RelationshipType.PROJECT_TO_TASKS)).toHaveLength(1);
    });

    it('should handle API errors gracefully', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API Error'));

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(relationships).toEqual([]);
    });

    it('should handle empty responses', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(relationships).toEqual([]);
    });
  });

  describe('validateEntityRelationships', () => {
    it('should validate entity relationships successfully', async () => {
      // Mock empty relationships for simplicity
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const validation = await relationshipManager.validateEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(validation.isValid).toBeDefined();
      expect(validation.errors).toBeDefined();
      expect(validation.warnings).toBeDefined();
      expect(validation.suggestedActions).toBeDefined();
    });

    it('should detect missing required relationships', async () => {
      // Mock project without customer relationship
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const validation = await relationshipManager.validateEntityRelationships(
        EntityType.PROJECT,
        '456'
      );

      expect(validation.isValid).toBe(false);
      expect(validation.errors.some(e => e.includes('Required relationship missing'))).toBe(true);
    });

    it('should handle validation errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Validation failed'));

      const validation = await relationshipManager.validateEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Validation failed: Validation failed');
    });
  });

  describe('getEntityDependencies', () => {
    it('should get customer dependencies', async () => {
      // Mock customer projects
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', name: 'Project 1' },
          { id: '2', name: 'Project 2' }
        ]
      });

      // Mock customer contacts
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', firstname: 'John', lastname: 'Doe' }
        ]
      });

      // Mock count queries
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const dependencies = await relationshipManager.getEntityDependencies(
        EntityType.CUSTOMER,
        '123',
        { enableCascadeDelete: true, enableCascadeUpdate: false, maxDepth: 2 }
      );

      expect(dependencies.entityType).toBe(EntityType.CUSTOMER);
      expect(dependencies.entityId).toBe('123');
      expect(dependencies.dependencies).toBeDefined();
    });

    it('should handle entities with no dependencies', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const dependencies = await relationshipManager.getEntityDependencies(
        EntityType.TASK,
        '789'
      );

      expect(dependencies.dependencies).toHaveLength(0);
    });

    it('should handle dependency lookup errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Dependency lookup failed'));

      const dependencies = await relationshipManager.getEntityDependencies(
        EntityType.CUSTOMER,
        '123'
      );

      expect(dependencies.dependencies).toEqual([]);
    });
  });

  describe('linkEntities', () => {
    it('should link task to milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const success = await relationshipManager.linkEntities(
        EntityType.TASK,
        '789',
        EntityType.MILESTONE,
        '999',
        RelationshipType.TASK_TO_MILESTONE
      );

      expect(success).toBe(true);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/789', {
        milestone_id: '999'
      });
    });

    it('should link task to project successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const success = await relationshipManager.linkEntities(
        EntityType.TASK,
        '789',
        EntityType.PROJECT,
        '456',
        RelationshipType.TASK_TO_PROJECT
      );

      expect(success).toBe(true);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/789', {
        rel_id: '456',
        rel_type: 'project'
      });
    });

    it('should reject invalid relationships', async () => {
      const success = await relationshipManager.linkEntities(
        EntityType.CUSTOMER,
        '123',
        EntityType.TASK,
        '789',
        RelationshipType.TASK_TO_MILESTONE // Invalid relationship
      );

      expect(success).toBe(false);
    });

    it('should handle linking errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Update failed'));

      const success = await relationshipManager.linkEntities(
        EntityType.TASK,
        '789',
        EntityType.MILESTONE,
        '999',
        RelationshipType.TASK_TO_MILESTONE
      );

      expect(success).toBe(false);
    });

    it('should reject relationships without mappings', async () => {
      const success = await relationshipManager.linkEntities(
        EntityType.CUSTOMER,
        '123',
        EntityType.PROJECT,
        '456',
        RelationshipType.CUSTOMER_TO_PROJECTS // No mapping defined for this direction
      );

      expect(success).toBe(false);
    });
  });

  describe('unlinkEntities', () => {
    it('should unlink task from milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const success = await relationshipManager.unlinkEntities(
        EntityType.TASK,
        '789',
        RelationshipType.TASK_TO_MILESTONE
      );

      expect(success).toBe(true);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/789', {
        milestone_id: null
      });
    });

    it('should unlink task from project successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const success = await relationshipManager.unlinkEntities(
        EntityType.TASK,
        '789',
        RelationshipType.TASK_TO_PROJECT
      );

      expect(success).toBe(true);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/789', {
        rel_id: null,
        rel_type: null
      });
    });

    it('should handle unlinking errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Update failed'));

      const success = await relationshipManager.unlinkEntities(
        EntityType.TASK,
        '789',
        RelationshipType.TASK_TO_MILESTONE
      );

      expect(success).toBe(false);
    });

    it('should reject relationships without mappings', async () => {
      const success = await relationshipManager.unlinkEntities(
        EntityType.CUSTOMER,
        '123',
        RelationshipType.CUSTOMER_TO_PROJECTS // No mapping defined
      );

      expect(success).toBe(false);
    });
  });

  describe('relationship rules management', () => {
    it('should add custom relationship rules', () => {
      const initialRulesCount = relationshipManager.getRelationshipRules().length;

      relationshipManager.addRelationshipRule({
        sourceEntityType: EntityType.CUSTOMER,
        targetEntityType: EntityType.TASK,
        relationshipType: RelationshipType.CUSTOMER_TO_CONTACTS,
        isRequired: false,
        isUnique: false,
        cascadeDelete: false
      });

      const newRulesCount = relationshipManager.getRelationshipRules().length;
      expect(newRulesCount).toBe(initialRulesCount + 1);
    });

    it('should remove relationship rules', () => {
      const initialRulesCount = relationshipManager.getRelationshipRules().length;

      relationshipManager.removeRelationshipRule(
        EntityType.CUSTOMER,
        EntityType.PROJECT,
        RelationshipType.CUSTOMER_TO_PROJECTS
      );

      const newRulesCount = relationshipManager.getRelationshipRules().length;
      expect(newRulesCount).toBe(initialRulesCount - 1);
    });

    it('should return all relationship rules', () => {
      const rules = relationshipManager.getRelationshipRules();
      expect(Array.isArray(rules)).toBe(true);
      expect(rules.length).toBeGreaterThan(0);
      
      rules.forEach(rule => {
        expect(rule.sourceEntityType).toBeDefined();
        expect(rule.targetEntityType).toBeDefined();
        expect(rule.relationshipType).toBeDefined();
        expect(typeof rule.isRequired).toBe('boolean');
        expect(typeof rule.isUnique).toBe('boolean');
        expect(typeof rule.cascadeDelete).toBe('boolean');
      });
    });
  });

  describe('error handling', () => {
    it('should handle unknown entity types gracefully', () => {
      expect(() => {
        // @ts-ignore - Testing runtime error handling
        relationshipManager.linkEntities(
          'unknown_entity' as EntityType,
          '123',
          EntityType.PROJECT,
          '456',
          RelationshipType.TASK_TO_PROJECT
        );
      }).not.toThrow();
    });

    it('should handle malformed API responses', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: null // Malformed response
      });

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(relationships).toEqual([]);
    });

    it('should handle network timeouts', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('ETIMEDOUT'));

      const relationships = await relationshipManager.getEntityRelationships(
        EntityType.CUSTOMER,
        '123'
      );

      expect(relationships).toEqual([]);
    });
  });
});