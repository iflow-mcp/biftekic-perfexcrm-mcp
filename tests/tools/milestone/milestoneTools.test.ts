import { MilestoneTools } from '../../../src/tools/milestone/milestoneTools.js';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient.js';
import { jest } from '@jest/globals';

// Mock the HTTP client
jest.mock('../../../src/clients/PerfexHttpClient.js');

describe('MilestoneTools', () => {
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
    tools = MilestoneTools.getTools(mockHttpClient);
  });

  describe('Tool Registration', () => {
    it('should register all 6 milestone tools', () => {
      expect(tools).toHaveLength(6);
    });

    it('should register tools with correct names', () => {
      const toolNames = tools.map(tool => tool.name);
      expect(toolNames).toEqual([
        'perfex_list_milestones',
        'perfex_get_milestone', 
        'perfex_create_milestone',
        'perfex_update_milestone',
        'perfex_delete_milestone',
        'perfex_search_milestones'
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

  describe('perfex_list_milestones', () => {
    const listTool = () => tools.find(t => t.name === 'perfex_list_milestones');

    it('should list all milestones successfully', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: '1', name: 'Phase 1', project_id: '10', due_date: '2024-07-01' },
          { id: '2', name: 'Phase 2', project_id: '10', due_date: '2024-08-01' }
        ]
      };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listTool().handler({});

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones');
      expect(result).toEqual({
        success: true,
        data: mockResponse.data,
        message: 'Milestones retrieved successfully'
      });
    });

    it('should filter by project_id', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await listTool().handler({ project_id: 10 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones?project_id=10');
    });

    it('should support pagination', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await listTool().handler({ limit: 50, offset: 10 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones?limit=50&offset=10');
    });

    it('should handle errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Network error'));

      await expect(listTool().handler({})).rejects.toThrow('Network error');
    });
  });

  describe('perfex_get_milestone', () => {
    const getTool = () => tools.find(t => t.name === 'perfex_get_milestone');

    it('should get milestone by ID successfully', async () => {
      const mockResponse = {
        status: true,
        data: { id: '1', name: 'Phase 1', project_id: '10', due_date: '2024-07-01' }
      };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await getTool().handler({ milestone_id: 1 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones/1');
      expect(result).toEqual({
        success: true,
        data: mockResponse.data,
        message: 'Milestone retrieved successfully'
      });
    });

    it('should handle errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Milestone not found'));

      await expect(getTool().handler({ milestone_id: 999 })).rejects.toThrow('Milestone not found');
    });
  });

  describe('perfex_create_milestone', () => {
    const createTool = () => tools.find(t => t.name === 'perfex_create_milestone');

    it('should create milestone successfully', async () => {
      const mockResponse = {
        status: true,
        data: { id: '1', name: 'New Phase', project_id: '10', due_date: '2024-07-01' }
      };
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const params = {
        name: 'New Phase',
        project_id: 10,
        due_date: '2024-07-01'
      };

      const result = await createTool().handler(params);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/milestones', {
        name: 'New Phase',
        project_id: 10,
        due_date: '2024-07-01',
        description: '',
        color: '#28a745',
        milestone_order: 0,
        hide_from_customer: '0'
      });
      expect(result).toEqual({
        success: true,
        data: mockResponse.data,
        message: 'Milestone created successfully'
      });
    });

    it('should create milestone with all optional fields', async () => {
      const mockResponse = { status: true, data: { id: '1' } };
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const params = {
        name: 'Advanced Phase',
        project_id: 10,
        due_date: '2024-07-01',
        description: 'Important milestone',
        color: '#ff0000',
        milestone_order: 5,
        hide_from_customer: true
      };

      await createTool().handler(params);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/milestones', {
        name: 'Advanced Phase',
        project_id: 10,
        due_date: '2024-07-01',
        description: 'Important milestone',
        color: '#ff0000',
        milestone_order: 5,
        hide_from_customer: '1'
      });
    });

    it('should handle errors', async () => {
      mockHttpClient.post.mockRejectedValue(new Error('Validation failed'));

      const params = {
        name: 'Test Phase',
        project_id: 10,
        due_date: '2024-07-01'
      };

      await expect(createTool().handler(params)).rejects.toThrow('Validation failed');
    });
  });

  describe('perfex_update_milestone', () => {
    const updateTool = () => tools.find(t => t.name === 'perfex_update_milestone');

    it('should update milestone successfully', async () => {
      const mockResponse = {
        status: true,
        data: { id: '1', name: 'Updated Phase', due_date: '2024-08-01' }
      };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const params = {
        milestone_id: 1,
        name: 'Updated Phase',
        due_date: '2024-08-01'
      };

      const result = await updateTool().handler(params);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/milestones/1', {
        name: 'Updated Phase',
        due_date: '2024-08-01'
      });
      expect(result).toEqual({
        success: true,
        data: mockResponse.data,
        message: 'Milestone updated successfully'
      });
    });

    it('should handle partial updates', async () => {
      const mockResponse = { status: true, data: { id: '1' } };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      await updateTool().handler({ milestone_id: 1, name: 'New Name' });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/milestones/1', {
        name: 'New Name'
      });
    });

    it('should handle boolean fields correctly', async () => {
      const mockResponse = { status: true, data: { id: '1' } };
      mockHttpClient.put.mockResolvedValue(mockResponse);

      await updateTool().handler({ 
        milestone_id: 1, 
        hide_from_customer: true 
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/milestones/1', {
        hide_from_customer: '1'
      });
    });

    it('should handle errors', async () => {
      mockHttpClient.put.mockRejectedValue(new Error('Update failed'));

      await expect(updateTool().handler({ milestone_id: 1, name: 'Test' }))
        .rejects.toThrow('Update failed');
    });
  });

  describe('perfex_delete_milestone', () => {
    const deleteTool = () => tools.find(t => t.name === 'perfex_delete_milestone');

    it('should delete milestone successfully', async () => {
      mockHttpClient.delete.mockResolvedValue({ status: true });

      const result = await deleteTool().handler({ milestone_id: 1 });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/delete/milestones/1');
      expect(result).toEqual({
        success: true,
        data: null,
        message: 'Milestone deleted successfully'
      });
    });

    it('should handle errors', async () => {
      mockHttpClient.delete.mockRejectedValue(new Error('Delete failed'));

      await expect(deleteTool().handler({ milestone_id: 1 }))
        .rejects.toThrow('Delete failed');
    });
  });

  describe('perfex_search_milestones', () => {
    const searchTool = () => tools.find(t => t.name === 'perfex_search_milestones');

    it('should search milestones successfully', async () => {
      const mockResponse = {
        status: true,
        data: [
          { id: '1', name: 'Phase 1', project_id: '10' },
          { id: '2', name: 'Phase 2', project_id: '10' }
        ]
      };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchTool().handler({ search: 'phase' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones/search/phase');
      expect(result).toEqual({
        success: true,
        data: mockResponse.data,
        message: 'Search completed successfully'
      });
    });

    it('should search with project filter', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await searchTool().handler({ search: 'phase', project_id: 10 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones/search/phase?project_id=10');
    });

    it('should encode search parameters', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      await searchTool().handler({ search: 'phase & design' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/milestones/search/phase%20%26%20design');
    });

    it('should handle errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Search failed'));

      await expect(searchTool().handler({ search: 'test' }))
        .rejects.toThrow('Search failed');
    });
  });

  describe('Input Schema Validation', () => {
    it('should require milestone_id for get tool', () => {
      const getTool = tools.find(t => t.name === 'perfex_get_milestone');
      expect(getTool.inputSchema.required).toContain('milestone_id');
    });

    it('should require name, project_id, and due_date for create tool', () => {
      const createTool = tools.find(t => t.name === 'perfex_create_milestone');
      expect(createTool.inputSchema.required).toEqual(['name', 'project_id', 'due_date']);
    });

    it('should require milestone_id for update tool', () => {
      const updateTool = tools.find(t => t.name === 'perfex_update_milestone');
      expect(updateTool.inputSchema.required).toEqual(['milestone_id']);
    });

    it('should require milestone_id for delete tool', () => {
      const deleteTool = tools.find(t => t.name === 'perfex_delete_milestone');
      expect(deleteTool.inputSchema.required).toContain('milestone_id');
    });

    it('should require search for search tool', () => {
      const searchTool = tools.find(t => t.name === 'perfex_search_milestones');
      expect(searchTool.inputSchema.required).toContain('search');
    });
  });
});