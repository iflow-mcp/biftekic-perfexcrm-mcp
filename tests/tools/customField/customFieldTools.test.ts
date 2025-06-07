import { CustomFieldTools } from '../../../src/tools/customField/customFieldTools.js';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient.js';
import { jest } from '@jest/globals';

// Mock the HTTP client
jest.mock('../../../src/clients/PerfexHttpClient.js');

describe('CustomFieldTools', () => {
  let mockHttpClient: jest.Mocked<PerfexHttpClient>;
  let tools: any[];

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Create mock HTTP client
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as any;

    // Get tools with mocked client
    tools = CustomFieldTools.getTools(mockHttpClient);
  });

  describe('Tool Registration', () => {
    it('should register all 5 custom field tools', () => {
      expect(tools).toHaveLength(5);
    });

    it('should register tools with correct names', () => {
      const toolNames = tools.map(tool => tool.name);
      expect(toolNames).toEqual([
        'perfex_get_custom_field_definitions',
        'perfex_get_custom_field_values',
        'perfex_set_custom_field_values',
        'perfex_update_custom_field_value',
        'perfex_delete_custom_field_value'
      ]);
    });

    it('should have valid schemas for all tools', () => {
      tools.forEach(tool => {
        expect(tool.inputSchema).toBeDefined();
        expect(tool.inputSchema.type).toBe('object');
        expect(tool.handler).toBeDefined();
        expect(typeof tool.handler).toBe('function');
      });
    });
  });

  describe('perfex_get_custom_field_definitions', () => {
    const getDefinitionsTool = () => tools.find(t => t.name === 'perfex_get_custom_field_definitions');

    it('should get all custom field definitions successfully', async () => {
      const mockResponse = {
        status: true,
        data: [
          {
            id: '1',
            name: 'Company Size',
            slug: 'company_size',
            type: 'select',
            options: 'Small|Medium|Large',
            required: false,
            belongs_to: 'customers',
            active: true
          },
          {
            id: '2',
            name: 'Project Priority',
            slug: 'project_priority',
            type: 'select',
            options: 'Low|Medium|High|Critical',
            required: true,
            belongs_to: 'projects',
            active: true
          }
        ]
      };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await getDefinitionsTool().handler({});

      expect(mockHttpClient.get).toHaveBeenCalledWith('/custom_fields');
      expect(result).toMatchObject({
        success: true,
        data: mockResponse.data,
        message: 'Custom field definitions retrieved successfully'
      });
    });

    it('should filter by entity type', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await getDefinitionsTool().handler({ entity: 'customers' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/custom_fields?entity=customers');
    });

    it('should filter by active status', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await getDefinitionsTool().handler({ active_only: false });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/custom_fields?active_only=false');
    });

    it('should combine entity and active filters', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await getDefinitionsTool().handler({ entity: 'projects', active_only: true });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/custom_fields?entity=projects&active_only=true');
    });

    it('should handle errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Network error'));

      const result = await getDefinitionsTool().handler({});

      expect(result).toMatchObject({
        success: false,
        error: expect.stringContaining('Network error')
      });
    });
  });

  describe('perfex_get_custom_field_values', () => {
    const getValuesTool = () => tools.find(t => t.name === 'perfex_get_custom_field_values');

    it('should get custom field values for entity successfully', async () => {
      const mockResponse = {
        status: true,
        data: {
          '1': 'Large',
          '2': 'Technology',
          'custom_field_3': 'Additional Info'
        }
      };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await getValuesTool().handler({
        entity: 'customers',
        entity_id: 123
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/custom_fields/customers/123');
      expect(result).toMatchObject({
        success: true,
        data: mockResponse.data,
        message: 'Custom field values retrieved successfully'
      });
    });

    it('should handle different entity types', async () => {
      const mockResponse = { status: true, data: {} };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await getValuesTool().handler({
        entity: 'projects',
        entity_id: 456
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/custom_fields/projects/456');
    });

    it('should handle errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Entity not found'));

      const result = await getValuesTool().handler({
        entity: 'customers',
        entity_id: 999
      });

      expect(result).toMatchObject({
        success: false,
        error: expect.stringContaining('Entity not found')
      });
    });
  });

  describe('perfex_set_custom_field_values', () => {
    const setValuesTool = () => tools.find(t => t.name === 'perfex_set_custom_field_values');

    it('should set multiple custom field values successfully', async () => {
      const mockResponse = {
        status: true,
        data: {
          '1': 'Medium',
          '2': 'Manufacturing',
          'custom_field_3': 'Updated Info'
        }
      };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const values = {
        '1': 'Medium',
        '2': 'Manufacturing',
        'custom_field_3': 'Updated Info'
      };

      const result = await setValuesTool().handler({
        entity: 'customers',
        entity_id: 123,
        values
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/custom_fields/customers/123', {
        custom_fields: values
      });
      expect(result).toMatchObject({
        success: true,
        data: mockResponse.data,
        message: 'Custom field values updated successfully'
      });
    });

    it('should handle different entity types', async () => {
      const mockResponse = { status: true, data: {} };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const values = { '5': 'High' };

      await setValuesTool().handler({
        entity: 'projects',
        entity_id: 456,
        values
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/custom_fields/projects/456', {
        custom_fields: values
      });
    });

    it('should handle errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Validation failed'));

      const result = await setValuesTool().handler({
        entity: 'customers',
        entity_id: 123,
        values: { '1': 'Invalid Value' }
      });

      expect(result).toMatchObject({
        success: false,
        error: expect.stringContaining('Validation failed')
      });
    });
  });

  describe('perfex_update_custom_field_value', () => {
    const updateValueTool = () => tools.find(t => t.name === 'perfex_update_custom_field_value');

    it('should update single custom field value successfully', async () => {
      const mockResponse = {
        status: true,
        data: {
          '1': 'Small'
        }
      };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const result = await updateValueTool().handler({
        entity: 'customers',
        entity_id: 123,
        field_id: '1',
        value: 'Small'
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/custom_fields/customers/123/1', {
        value: 'Small'
      });
      expect(result).toMatchObject({
        success: true,
        data: mockResponse.data,
        message: 'Custom field value updated successfully'
      });
    });

    it('should handle field slugs', async () => {
      const mockResponse = { status: true, data: {} };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      await updateValueTool().handler({
        entity: 'projects',
        entity_id: 456,
        field_id: 'project_priority',
        value: 'Critical'
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/custom_fields/projects/456/project_priority', {
        value: 'Critical'
      });
    });

    it('should handle errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Field not found'));

      const result = await updateValueTool().handler({
        entity: 'customers',
        entity_id: 123,
        field_id: 'invalid_field',
        value: 'test'
      });

      expect(result).toMatchObject({
        success: false,
        error: expect.stringContaining('Field not found')
      });
    });
  });

  describe('perfex_delete_custom_field_value', () => {
    const deleteValueTool = () => tools.find(t => t.name === 'perfex_delete_custom_field_value');

    it('should delete custom field value successfully', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      const result = await deleteValueTool().handler({
        entity: 'customers',
        entity_id: 123,
        field_id: '1'
      });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/custom_fields/customers/123/1');
      expect(result).toMatchObject({
        success: true,
        data: null,
        message: 'Custom field value deleted successfully'
      });
    });

    it('should handle field slugs', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      await deleteValueTool().handler({
        entity: 'projects',
        entity_id: 456,
        field_id: 'project_priority'
      });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/custom_fields/projects/456/project_priority');
    });

    it('should handle errors', async () => {
      mockHttpClient.delete.mockRejectedValue(new Error('Delete failed'));

      const result = await deleteValueTool().handler({
        entity: 'customers',
        entity_id: 123,
        field_id: '1'
      });

      expect(result).toMatchObject({
        success: false,
        error: expect.stringContaining('Delete failed')
      });
    });
  });

  describe('Input Schema Validation', () => {
    it('should have no required parameters for get definitions tool', () => {
      const getDefinitionsTool = tools.find(t => t.name === 'perfex_get_custom_field_definitions');
      expect(getDefinitionsTool.inputSchema.required).toBeUndefined();
    });

    it('should require entity and entity_id for get values tool', () => {
      const getValuesTool = tools.find(t => t.name === 'perfex_get_custom_field_values');
      expect(getValuesTool.inputSchema.required).toEqual(['entity', 'entity_id']);
    });

    it('should require entity, entity_id, and values for set values tool', () => {
      const setValuesTool = tools.find(t => t.name === 'perfex_set_custom_field_values');
      expect(setValuesTool.inputSchema.required).toEqual(['entity', 'entity_id', 'values']);
    });

    it('should require entity, entity_id, field_id, and value for update tool', () => {
      const updateValueTool = tools.find(t => t.name === 'perfex_update_custom_field_value');
      expect(updateValueTool.inputSchema.required).toEqual(['entity', 'entity_id', 'field_id', 'value']);
    });

    it('should require entity, entity_id, and field_id for delete tool', () => {
      const deleteValueTool = tools.find(t => t.name === 'perfex_delete_custom_field_value');
      expect(deleteValueTool.inputSchema.required).toEqual(['entity', 'entity_id', 'field_id']);
    });

    it('should have valid entity enum for all tools', () => {
      const expectedEntities = ['customers', 'leads', 'staff', 'contacts', 'projects', 'tasks', 'invoices', 'estimates', 'expenses', 'contracts', 'proposals', 'items', 'subscriptions'];
      
      tools.forEach(tool => {
        if (tool.inputSchema.properties.entity) {
          expect(tool.inputSchema.properties.entity.enum).toEqual(expectedEntities);
        }
      });
    });
  });

  describe('Field Type Support', () => {
    it('should support all custom field entity types', () => {
      const getDefinitionsTool = tools.find(t => t.name === 'perfex_get_custom_field_definitions');
      const entityEnum = getDefinitionsTool.inputSchema.properties.entity.enum;
      
      expect(entityEnum).toContain('customers');
      expect(entityEnum).toContain('projects');
      expect(entityEnum).toContain('tasks');
      expect(entityEnum).toContain('leads');
      expect(entityEnum).toContain('invoices');
      expect(entityEnum).toContain('estimates');
      expect(entityEnum).toContain('contracts');
      expect(entityEnum).toContain('proposals');
      expect(entityEnum).toContain('items');
      expect(entityEnum).toContain('subscriptions');
      expect(entityEnum).toContain('expenses');
      expect(entityEnum).toContain('staff');
      expect(entityEnum).toContain('contacts');
    });

    it('should accept boolean for active_only parameter', () => {
      const getDefinitionsTool = tools.find(t => t.name === 'perfex_get_custom_field_definitions');
      expect(getDefinitionsTool.inputSchema.properties.active_only.type).toBe('boolean');
    });

    it('should require minimum 1 property in values object', () => {
      const setValuesTool = tools.find(t => t.name === 'perfex_set_custom_field_values');
      expect(setValuesTool.inputSchema.properties.values.minProperties).toBe(1);
    });
  });
});