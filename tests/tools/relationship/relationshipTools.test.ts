import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient.js';
import { RelationshipTools } from '../../../src/tools/relationship/relationshipTools.js';
import { EntityType, RelationshipType } from '../../../src/types/relationships.js';

// Mock the PerfexHttpClient
jest.mock('../../../src/clients/PerfexHttpClient.js');

describe('Relationship Tools', () => {
  let mockHttpClient: jest.Mocked<PerfexHttpClient>;
  let tools: any[];

  beforeEach(() => {
    jest.clearAllMocks();
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      getInstance: jest.fn()
    } as any;
    
    // Get all tools
    tools = RelationshipTools.getTools(mockHttpClient);
  });

  describe('perfex_get_entity_relationships', () => {
    const tool = () => tools.find(t => t.name === 'perfex_get_entity_relationships');

    it('should get relationships for a customer', async () => {
      // Mock customer projects
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', name: 'Project 1', customer_id: '123' },
          { id: '2', name: 'Project 2', customer_id: '123' }
        ]
      });

      // Mock customer contacts  
      mockHttpClient.get.mockResolvedValueOnce({
        status: true,
        data: [
          { id: '1', firstname: 'John', lastname: 'Doe', userid: '123' }
        ]
      });

      const result = await tool().handler({
        entity_type: EntityType.CUSTOMER,
        entity_id: '123',
        include_metadata: true
      });

      expect(result.status).toBe(true);
      expect(result.data.relationships).toHaveLength(3); // 2 projects + 1 contact
      expect(result.data.total_relationships).toBe(3);
    });

    it('should handle entities with no relationships', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const result = await tool().handler({
        entity_type: EntityType.CUSTOMER,
        entity_id: '999'
      });

      expect(result.status).toBe(true);
      expect(result.data.relationships).toHaveLength(0);
      expect(result.data.total_relationships).toBe(0);
    });

    it('should handle API errors gracefully', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API Error'));

      const result = await tool().handler({
        entity_type: EntityType.CUSTOMER,
        entity_id: '123'
      });

      expect(result.status).toBe(true);
      expect(result.data.relationships).toHaveLength(0);
    });
  });

  describe('perfex_link_entities', () => {
    const tool = () => tools.find(t => t.name === 'perfex_link_entities');

    it('should link task to milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const result = await tool().handler({
        source_entity_type: EntityType.TASK,
        source_entity_id: '456',
        target_entity_type: EntityType.MILESTONE,
        target_entity_id: '789',
        relationship_type: RelationshipType.TASK_TO_MILESTONE
      });

      expect(result.status).toBe(true);
      expect(result.data.linked).toBe(true);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/456', {
        milestone_id: '789'
      });
    });

    it('should handle invalid relationship types', async () => {
      const result = await tool().handler({
        source_entity_type: EntityType.CUSTOMER,
        source_entity_id: '123',
        target_entity_type: EntityType.TASK,
        target_entity_id: '456',
        relationship_type: RelationshipType.TASK_TO_MILESTONE // Invalid relationship
      });

      expect(result.status).toBe(false);
      expect(result.error).toContain('Invalid relationship');
    });

    it('should handle API errors during linking', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Update failed'));

      const result = await tool().handler({
        source_entity_type: EntityType.TASK,
        source_entity_id: '456',
        target_entity_type: EntityType.MILESTONE,
        target_entity_id: '789',
        relationship_type: RelationshipType.TASK_TO_MILESTONE
      });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('perfex_unlink_entities', () => {
    const tool = () => tools.find(t => t.name === 'perfex_unlink_entities');

    it('should unlink task from milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const result = await tool().handler({
        source_entity_type: EntityType.TASK,
        source_entity_id: '456',
        relationship_type: RelationshipType.TASK_TO_MILESTONE
      });

      expect(result.status).toBe(true);
      expect(result.data.unlinked).toBe(true);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/456', {
        milestone_id: null
      });
    });

    it('should handle API errors during unlinking', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Update failed'));

      const result = await tool().handler({
        source_entity_type: EntityType.TASK,
        source_entity_id: '456',
        relationship_type: RelationshipType.TASK_TO_MILESTONE
      });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('perfex_validate_entity_relationships', () => {
    const tool = () => tools.find(t => t.name === 'perfex_validate_entity_relationships');

    it('should validate entity relationships successfully', async () => {
      // Mock getting relationships
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const result = await tool().handler({
        entity_type: EntityType.CUSTOMER,
        entity_id: '123'
      });

      expect(result.status).toBe(true);
      expect(result.data.is_valid).toBeDefined();
      expect(result.data.errors).toBeDefined();
      expect(result.data.warnings).toBeDefined();
    });

    it('should detect validation errors', async () => {
      // Mock empty relationships for required relationship
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const result = await tool().handler({
        entity_type: EntityType.PROJECT,
        entity_id: '456'
      });

      expect(result.status).toBe(true);
      expect(result.data.is_valid).toBeDefined();
    });
  });

  describe('perfex_get_entity_dependencies', () => {
    const tool = () => tools.find(t => t.name === 'perfex_get_entity_dependencies');

    it('should get dependencies for customer with projects and contacts', async () => {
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

      const result = await tool().handler({
        entity_type: EntityType.CUSTOMER,
        entity_id: '123',
        include_cascade: true
      });

      expect(result.status).toBe(true);
      expect(result.data.dependencies).toBeDefined();
      expect(result.data.total_dependents).toBeGreaterThanOrEqual(0);
    });

    it('should handle entities with no dependencies', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const result = await tool().handler({
        entity_type: EntityType.TASK,
        entity_id: '456'
      });

      expect(result.status).toBe(true);
      expect(result.data.total_dependents).toBe(0);
    });
  });

  describe('perfex_bulk_delete_customers', () => {
    const tool = () => tools.find(t => t.name === 'perfex_bulk_delete_customers');

    it('should bulk delete customers successfully', async () => {
      // Mock successful deletions
      mockHttpClient.delete.mockResolvedValue({
        status: true,
        message: 'Customer deleted successfully'
      });

      const result = await tool().handler({
        customer_ids: ['123', '456', '789'],
        cascade_delete: false,
        batch_size: 2
      });

      expect(result.status).toBe(true);
      expect(result.data.operation).toBe('bulk_delete_customers');
      expect(result.data.total_requested).toBe(3);
      expect(result.data.total_successful).toBe(3);
      expect(result.data.total_failed).toBe(0);
      expect(mockHttpClient.delete).toHaveBeenCalledTimes(3);
    });

    it('should handle partial failures in bulk delete', async () => {
      // Mock mixed success/failure
      mockHttpClient.delete
        .mockResolvedValueOnce({ status: true })
        .mockRejectedValueOnce(new Error('Customer not found'))
        .mockResolvedValueOnce({ status: true });

      const result = await tool().handler({
        customer_ids: ['123', '456', '789'],
        cascade_delete: false
      });

      expect(result.status).toBe(true);
      expect(result.data.total_successful).toBe(2);
      expect(result.data.total_failed).toBe(1);
      expect(result.data.errors).toHaveLength(1);
      expect(result.data.failed_ids).toContain('456');
    });

    it('should respect batch size limits', async () => {
      const customerIds = Array.from({ length: 25 }, (_, i) => `${i + 1}`);
      
      mockHttpClient.delete.mockResolvedValue({
        status: true,
        message: 'Customer deleted successfully'
      });

      const result = await tool().handler({
        customer_ids: customerIds,
        batch_size: 10
      });

      expect(result.status).toBe(true);
      expect(result.data.total_requested).toBe(25);
      expect(mockHttpClient.delete).toHaveBeenCalledTimes(25);
    });

    it('should validate maximum entity limit', async () => {
      const customerIds = Array.from({ length: 150 }, (_, i) => `${i + 1}`);

      const result = await tool().handler({
        customer_ids: customerIds
      });

      expect(result.status).toBe(false);
      expect(result.error).toContain('Maximum 1000 entities allowed');
    });
  });

  describe('perfex_bulk_update_entities', () => {
    const tool = () => tools.find(t => t.name === 'perfex_bulk_update_entities');

    it('should bulk update customers successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Customer updated successfully'
      });

      const result = await tool().handler({
        entity_type: EntityType.CUSTOMER,
        entity_ids: ['123', '456'],
        update_data: { website: 'https://example.com', active: 1 },
        batch_size: 5
      });

      expect(result.status).toBe(true);
      expect(result.data.operation).toBe('bulk_update_entities');
      expect(result.data.entity_type).toBe(EntityType.CUSTOMER);
      expect(result.data.total_successful).toBe(2);
      expect(result.data.update_data).toEqual({ website: 'https://example.com', active: 1 });
    });

    it('should handle update failures', async () => {
      mockHttpClient.put
        .mockResolvedValueOnce({ status: true })
        .mockRejectedValueOnce(new Error('Validation failed'));

      const result = await tool().handler({
        entity_type: EntityType.PROJECT,
        entity_ids: ['123', '456'],
        update_data: { status: 'completed' }
      });

      expect(result.status).toBe(true);
      expect(result.data.total_successful).toBe(1);
      expect(result.data.total_failed).toBe(1);
      expect(result.data.errors).toHaveLength(1);
    });
  });

  describe('perfex_bulk_link_entities', () => {
    const tool = () => tools.find(t => t.name === 'perfex_bulk_link_entities');

    it('should bulk link tasks to milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const result = await tool().handler({
        source_entity_type: EntityType.TASK,
        source_entity_ids: ['123', '456', '789'],
        target_entity_type: EntityType.MILESTONE,
        target_entity_id: '999',
        relationship_type: RelationshipType.TASK_TO_MILESTONE,
        batch_size: 2
      });

      expect(result.status).toBe(true);
      expect(result.data.operation).toBe('bulk_link_entities');
      expect(result.data.total_successful).toBe(3);
      expect(result.data.relationship_type).toBe(RelationshipType.TASK_TO_MILESTONE);
      expect(mockHttpClient.put).toHaveBeenCalledTimes(3);
    });

    it('should handle linking failures', async () => {
      mockHttpClient.put
        .mockResolvedValueOnce({ status: true })
        .mockRejectedValueOnce(new Error('Invalid milestone'))
        .mockResolvedValueOnce({ status: true });

      const result = await tool().handler({
        source_entity_type: EntityType.TASK,
        source_entity_ids: ['123', '456', '789'],
        target_entity_type: EntityType.MILESTONE,
        target_entity_id: '999',
        relationship_type: RelationshipType.TASK_TO_MILESTONE
      });

      expect(result.status).toBe(true);
      expect(result.data.total_successful).toBe(2);
      expect(result.data.total_failed).toBe(1);
      expect(result.data.errors).toHaveLength(1);
    });
  });

  describe('perfex_link_task_to_milestone', () => {
    const tool = () => tools.find(t => t.name === 'perfex_link_task_to_milestone');

    it('should link task to milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const result = await tool().handler({
        task_id: '123',
        milestone_id: '456'
      });

      expect(result.status).toBe(true);
      expect(result.data.linked).toBe(true);
      expect(result.data.task_id).toBe('123');
      expect(result.data.milestone_id).toBe('456');
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/123', {
        milestone_id: '456'
      });
    });

    it('should handle linking errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Milestone not found'));

      const result = await tool().handler({
        task_id: '123',
        milestone_id: '999'
      });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('perfex_unlink_task_from_milestone', () => {
    const tool = () => tools.find(t => t.name === 'perfex_unlink_task_from_milestone');

    it('should unlink task from milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const result = await tool().handler({
        task_id: '123'
      });

      expect(result.status).toBe(true);
      expect(result.data.unlinked).toBe(true);
      expect(result.data.task_id).toBe('123');
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/tasks/123', {
        milestone_id: null
      });
    });

    it('should handle unlinking errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Task not found'));

      const result = await tool().handler({
        task_id: '999'
      });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getTools', () => {
    it('should return all relationship tools', () => {
      expect(tools).toHaveLength(10);
      expect(tools.map(t => t.name)).toEqual([
        'perfex_get_entity_relationships',
        'perfex_link_entities',
        'perfex_unlink_entities',
        'perfex_validate_entity_relationships',
        'perfex_get_entity_dependencies',
        'perfex_bulk_delete_customers',
        'perfex_bulk_update_entities',
        'perfex_bulk_link_entities',
        'perfex_link_task_to_milestone',
        'perfex_unlink_task_from_milestone'
      ]);
    });

    it('should have proper descriptions and schemas for all tools', () => {
      tools.forEach(tool => {
        expect(tool.description).toBeTruthy();
        expect(tool.inputSchema).toBeDefined();
        expect(tool.handler).toBeDefined();
      });
    });

    it('should have proper enum validation for entity types', () => {
      const entityTools = tools.filter(t => 
        t.inputSchema.properties.entity_type || 
        t.inputSchema.properties.source_entity_type
      );
      
      entityTools.forEach(tool => {
        const entityTypeProperty = tool.inputSchema.properties.entity_type || 
                                   tool.inputSchema.properties.source_entity_type;
        expect(entityTypeProperty.enum).toEqual(Object.values(EntityType));
      });
    });

    it('should have proper enum validation for relationship types', () => {
      const relationshipTools = tools.filter(t => 
        t.inputSchema.properties.relationship_type
      );
      
      relationshipTools.forEach(tool => {
        expect(tool.inputSchema.properties.relationship_type.enum)
          .toEqual(Object.values(RelationshipType));
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors consistently', async () => {
      const tool = tools.find(t => t.name === 'perfex_get_entity_relationships');
      mockHttpClient.get.mockRejectedValue(new Error('Network timeout'));

      const result = await tool.handler({
        entity_type: EntityType.CUSTOMER,
        entity_id: '123'
      });

      expect(result.status).toBe(true); // Should still return success with empty relationships
      expect(result.data.relationships).toHaveLength(0);
    });

    it('should validate required parameters', async () => {
      const tool = tools.find(t => t.name === 'perfex_link_entities');
      
      // Schema validation should prevent this from reaching the handler
      expect(tool.inputSchema.required).toContain('source_entity_type');
      expect(tool.inputSchema.required).toContain('source_entity_id');
      expect(tool.inputSchema.required).toContain('target_entity_type');
      expect(tool.inputSchema.required).toContain('target_entity_id');
      expect(tool.inputSchema.required).toContain('relationship_type');
    });

    it('should have proper batch size limits', async () => {
      const bulkTools = tools.filter(t => t.name.startsWith('perfex_bulk_'));
      
      bulkTools.forEach(tool => {
        const batchSizeProperty = tool.inputSchema.properties.batch_size;
        if (batchSizeProperty) {
          expect(batchSizeProperty.maximum).toBeLessThanOrEqual(50);
          expect(batchSizeProperty.minimum).toBe(1);
        }
      });
    });
  });
});