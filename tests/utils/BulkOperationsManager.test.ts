import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { PerfexHttpClient } from '../../src/clients/PerfexHttpClient.js';
import { BulkOperationsManager } from '../../src/utils/BulkOperationsManager.js';
import { 
  EntityType, 
  BulkOperationType, 
  RelationshipType,
  BulkOperationRequest 
} from '../../src/types/relationships.js';

// Mock the PerfexHttpClient and RelationshipManager
jest.mock('../../src/clients/PerfexHttpClient.js');
jest.mock('../../src/utils/RelationshipManager.js');

describe('BulkOperationsManager', () => {
  let mockHttpClient: jest.Mocked<PerfexHttpClient>;
  let bulkManager: BulkOperationsManager;

  beforeEach(() => {
    jest.clearAllMocks();
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      getInstance: jest.fn()
    } as any;

    bulkManager = BulkOperationsManager.getInstance(mockHttpClient);
  });

  describe('getInstance', () => {
    it('should return a singleton instance', () => {
      const instance1 = BulkOperationsManager.getInstance(mockHttpClient);
      const instance2 = BulkOperationsManager.getInstance(mockHttpClient);
      expect(instance1).toBe(instance2);
    });
  });

  describe('bulkDelete', () => {
    it('should delete multiple customers successfully', async () => {
      mockHttpClient.delete.mockResolvedValue({
        status: true,
        message: 'Customer deleted successfully'
      });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123', '456', '789'],
        false
      );

      expect(result.success).toBe(true);
      expect(result.totalRequested).toBe(3);
      expect(result.totalSuccessful).toBe(3);
      expect(result.totalFailed).toBe(0);
      expect(result.processedIds).toEqual(['123', '456', '789']);
      expect(result.failedIds).toEqual([]);
      expect(mockHttpClient.delete).toHaveBeenCalledTimes(3);
    });

    it('should handle partial failures in bulk delete', async () => {
      mockHttpClient.delete
        .mockResolvedValueOnce({ status: true })
        .mockRejectedValueOnce(new Error('Customer not found'))
        .mockResolvedValueOnce({ status: true });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123', '456', '789']
      );

      expect(result.success).toBe(false); // Overall failure due to one failed
      expect(result.totalSuccessful).toBe(2);
      expect(result.totalFailed).toBe(1);
      expect(result.processedIds).toEqual(['123', '789']);
      expect(result.failedIds).toEqual(['456']);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].entityId).toBe('456');
    });

    it('should process entities in batches', async () => {
      const entityIds = Array.from({ length: 25 }, (_, i) => `${i + 1}`);
      
      mockHttpClient.delete.mockResolvedValue({
        status: true,
        message: 'Customer deleted successfully'
      });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        entityIds,
        false
      );

      expect(result.totalRequested).toBe(25);
      expect(result.totalSuccessful).toBe(25);
      expect(mockHttpClient.delete).toHaveBeenCalledTimes(25);
    });

    it('should handle cascade delete', async () => {
      // Mock dependency lookup
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      mockHttpClient.delete.mockResolvedValue({
        status: true,
        message: 'Customer deleted successfully'
      });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123'],
        true // cascade delete
      );

      expect(result.success).toBe(true);
      expect(result.totalSuccessful).toBe(1);
    });
  });

  describe('bulkUpdate', () => {
    it('should update multiple entities successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Customer updated successfully'
      });

      const updateData = { website: 'https://example.com', active: 1 };
      const result = await bulkManager.bulkUpdate(
        EntityType.CUSTOMER,
        ['123', '456'],
        updateData
      );

      expect(result.success).toBe(true);
      expect(result.totalRequested).toBe(2);
      expect(result.totalSuccessful).toBe(2);
      expect(result.totalFailed).toBe(0);
      expect(mockHttpClient.put).toHaveBeenCalledTimes(2);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/customers/123', updateData);
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/customers/456', updateData);
    });

    it('should handle update failures', async () => {
      mockHttpClient.put
        .mockResolvedValueOnce({ status: true })
        .mockRejectedValueOnce(new Error('Validation failed'))
        .mockResolvedValueOnce({ status: true });

      const result = await bulkManager.bulkUpdate(
        EntityType.PROJECT,
        ['123', '456', '789'],
        { status: 'completed' }
      );

      expect(result.success).toBe(false);
      expect(result.totalSuccessful).toBe(2);
      expect(result.totalFailed).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].entityId).toBe('456');
    });

    it('should validate different entity types', async () => {
      mockHttpClient.put.mockResolvedValue({ status: true });

      // Test different entity types
      const entityTypes = [EntityType.CUSTOMER, EntityType.PROJECT, EntityType.TASK];
      
      for (const entityType of entityTypes) {
        const result = await bulkManager.bulkUpdate(
          entityType,
          ['123'],
          { test: 'data' }
        );

        expect(result.success).toBe(true);
        
        const expectedEndpoint = {
          [EntityType.CUSTOMER]: '/api/customers/123',
          [EntityType.PROJECT]: '/api/projects/123',
          [EntityType.TASK]: '/api/tasks/123'
        }[entityType];

        expect(mockHttpClient.put).toHaveBeenCalledWith(expectedEndpoint, { test: 'data' });
      }
    });
  });

  describe('bulkLink', () => {
    it('should link multiple tasks to milestone successfully', async () => {
      mockHttpClient.put.mockResolvedValue({
        status: true,
        message: 'Task updated successfully'
      });

      const result = await bulkManager.bulkLink(
        EntityType.TASK,
        ['123', '456', '789'],
        EntityType.MILESTONE,
        '999',
        RelationshipType.TASK_TO_MILESTONE
      );

      expect(result.success).toBe(true);
      expect(result.totalRequested).toBe(3);
      expect(result.totalSuccessful).toBe(3);
      expect(result.totalFailed).toBe(0);
      expect(mockHttpClient.put).toHaveBeenCalledTimes(3);
    });

    it('should handle linking failures', async () => {
      mockHttpClient.put
        .mockResolvedValueOnce({ status: true })
        .mockRejectedValueOnce(new Error('Invalid milestone'))
        .mockResolvedValueOnce({ status: true });

      const result = await bulkManager.bulkLink(
        EntityType.TASK,
        ['123', '456', '789'],
        EntityType.MILESTONE,
        '999',
        RelationshipType.TASK_TO_MILESTONE
      );

      expect(result.success).toBe(false);
      expect(result.totalSuccessful).toBe(2);
      expect(result.totalFailed).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].entityId).toBe('456');
    });
  });

  describe('executeBulkOperation', () => {
    it('should validate bulk operation requests', async () => {
      const invalidRequest: BulkOperationRequest = {
        operation: BulkOperationType.DELETE,
        entityType: EntityType.CUSTOMER,
        entityIds: [] // Empty array should fail
      };

      const result = await bulkManager.executeBulkOperation(invalidRequest);

      expect(result.success).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Entity IDs are required');
    });

    it('should reject requests with too many entities', async () => {
      const largeRequest: BulkOperationRequest = {
        operation: BulkOperationType.DELETE,
        entityType: EntityType.CUSTOMER,
        entityIds: Array.from({ length: 1001 }, (_, i) => `${i + 1}`)
      };

      const result = await bulkManager.executeBulkOperation(largeRequest);

      expect(result.success).toBe(false);
      expect(result.errors[0].error).toContain('Maximum 1000 entities allowed');
    });

    it('should validate update operations require target data', async () => {
      const updateRequest: BulkOperationRequest = {
        operation: BulkOperationType.UPDATE,
        entityType: EntityType.CUSTOMER,
        entityIds: ['123', '456']
        // Missing targetData
      };

      const result = await bulkManager.executeBulkOperation(updateRequest);

      expect(result.success).toBe(false);
      expect(result.errors[0].error).toContain('Target data is required');
    });

    it('should validate link operations require relationships', async () => {
      const linkRequest: BulkOperationRequest = {
        operation: BulkOperationType.LINK,
        entityType: EntityType.TASK,
        entityIds: ['123', '456']
        // Missing relationships
      };

      const result = await bulkManager.executeBulkOperation(linkRequest);

      expect(result.success).toBe(false);
      expect(result.errors[0].error).toContain('Relationships are required');
    });

    it('should respect batch size limits', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      const request: BulkOperationRequest = {
        operation: BulkOperationType.DELETE,
        entityType: EntityType.CUSTOMER,
        entityIds: ['1', '2', '3', '4', '5'],
        options: {
          batchSize: 2
        }
      };

      const result = await bulkManager.executeBulkOperation(request);

      expect(result.success).toBe(true);
      expect(result.totalSuccessful).toBe(5);
      // Should process in 3 batches: [1,2], [3,4], [5]
    });

    it('should enforce maximum batch size', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      const request: BulkOperationRequest = {
        operation: BulkOperationType.DELETE,
        entityType: EntityType.CUSTOMER,
        entityIds: ['1', '2', '3'],
        options: {
          batchSize: 100 // Should be capped at 50
        }
      };

      const result = await bulkManager.executeBulkOperation(request);

      expect(result.success).toBe(true);
      // Should still process successfully with capped batch size
    });

    it('should include operation duration', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      const request: BulkOperationRequest = {
        operation: BulkOperationType.DELETE,
        entityType: EntityType.CUSTOMER,
        entityIds: ['123']
      };

      const result = await bulkManager.executeBulkOperation(request);

      expect(result.duration).toBeGreaterThan(0);
      expect(typeof result.duration).toBe('number');
    });

    it('should handle unsupported operations', async () => {
      const request: BulkOperationRequest = {
        // @ts-ignore - Testing runtime error handling
        operation: 'UNSUPPORTED_OPERATION' as BulkOperationType,
        entityType: EntityType.CUSTOMER,
        entityIds: ['123']
      };

      const result = await bulkManager.executeBulkOperation(request);

      expect(result.success).toBe(false);
      expect(result.errors[0].error).toContain('Unsupported bulk operation');
    });
  });

  describe('getOperationStats', () => {
    it('should return entity statistics', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: [
          { id: '1', name: 'Customer 1' },
          { id: '2', name: 'Customer 2' },
          { id: '3', name: 'Customer 3' }
        ]
      });

      const stats = await bulkManager.getOperationStats(EntityType.CUSTOMER);

      expect(stats.totalEntities).toBe(3);
      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/customers');
    });

    it('should handle API errors in stats', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API Error'));

      const stats = await bulkManager.getOperationStats(EntityType.CUSTOMER);

      expect(stats.totalEntities).toBe(0);
    });

    it('should handle non-array responses', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: null
      });

      const stats = await bulkManager.getOperationStats(EntityType.CUSTOMER);

      expect(stats.totalEntities).toBe(0);
    });
  });

  describe('error handling and edge cases', () => {
    it('should handle network timeouts', async () => {
      mockHttpClient.delete.mockRejectedValue(new Error('ETIMEDOUT'));

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123', '456']
      );

      expect(result.success).toBe(false);
      expect(result.totalFailed).toBe(2);
      expect(result.errors).toHaveLength(2);
    });

    it('should continue processing after individual failures', async () => {
      mockHttpClient.delete
        .mockRejectedValueOnce(new Error('Error 1'))
        .mockRejectedValueOnce(new Error('Error 2'))
        .mockResolvedValueOnce({ status: true });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123', '456', '789']
      );

      expect(result.totalProcessed).toBe(3);
      expect(result.totalSuccessful).toBe(1);
      expect(result.totalFailed).toBe(2);
      expect(result.processedIds).toEqual(['789']);
      expect(result.failedIds).toEqual(['123', '456']);
    });

    it('should handle unknown entity types', async () => {
      const result = await bulkManager.bulkDelete(
        // @ts-ignore - Testing runtime error handling
        'unknown_entity' as EntityType,
        ['123']
      );

      expect(result.success).toBe(false);
      expect(result.errors[0].error).toContain('Unknown entity type');
    });

    it('should validate entity ID format', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123', '', 'abc'] // Empty string should be handled
      );

      expect(result.totalProcessed).toBe(3);
      // All should be processed, even with empty string
    });

    it('should respect cascade delete options', async () => {
      // Mock dependency queries
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      mockHttpClient.delete.mockResolvedValue({ status: true });

      const result = await bulkManager.bulkDelete(
        EntityType.CUSTOMER,
        ['123'],
        true // cascade delete
      );

      expect(result.success).toBe(true);
      // Additional dependency queries should have been made
      expect(mockHttpClient.get).toHaveBeenCalled();
    });

    it('should handle relationship manager errors gracefully', async () => {
      const request: BulkOperationRequest = {
        operation: BulkOperationType.LINK,
        entityType: EntityType.TASK,
        entityIds: ['123'],
        relationships: [{
          type: RelationshipType.TASK_TO_MILESTONE,
          targetEntityType: EntityType.MILESTONE,
          targetEntityId: '456'
        }]
      };

      // Mock relationship manager to throw error
      mockHttpClient.put.mockRejectedValue(new Error('Relationship error'));

      const result = await bulkManager.executeBulkOperation(request);

      expect(result.success).toBe(false);
      expect(result.totalFailed).toBe(1);
      expect(result.errors[0].error).toContain('Relationship error');
    });
  });
});