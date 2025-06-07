import { ProjectTools } from '../../../src/tools/project/projectTools';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient';
import { PerfexAPIError } from '../../../src/types/http';

// Mock the HTTP client module
jest.mock('../../../src/clients/PerfexHttpClient', () => ({
  PerfexHttpClient: {
    getInstance: jest.fn(),
  },
}));

describe('ProjectTools', () => {
  let mockHttpClient: jest.Mocked<PerfexHttpClient>;
  let tools: any[];

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Mock HTTP client
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as any;

    (PerfexHttpClient.getInstance as jest.Mock).mockReturnValue(mockHttpClient);

    // Get tools with mocked HTTP client
    tools = ProjectTools.getTools(mockHttpClient);
  });

  describe('Tool Registration', () => {
    it('should register 6 project tools', () => {
      expect(tools).toHaveLength(6);
      
      const toolNames = tools.map(tool => tool.name);
      expect(toolNames).toContain('perfex_list_projects');
      expect(toolNames).toContain('perfex_get_project');
      expect(toolNames).toContain('perfex_create_project');
      expect(toolNames).toContain('perfex_update_project');
      expect(toolNames).toContain('perfex_delete_project');
      expect(toolNames).toContain('perfex_search_projects');
    });

    it('should have proper tool schemas', () => {
      tools.forEach(tool => {
        expect(tool).toHaveProperty('name');
        expect(tool).toHaveProperty('description');
        expect(tool).toHaveProperty('inputSchema');
        expect(tool).toHaveProperty('handler');
        expect(typeof tool.handler).toBe('function');
      });
    });
  });

  describe('perfex_list_projects', () => {
    let listProjectsTool: any;

    beforeEach(() => {
      listProjectsTool = tools.find(tool => tool.name === 'perfex_list_projects');
    });

    it('should list projects without filters', async () => {
      const mockResponse = [
        { id: '1', name: 'Project A', customer_id: '1' },
        { id: '2', name: 'Project B', customer_id: '2' },
      ] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listProjectsTool.handler({});

      expect(mockHttpClient.get).toHaveBeenCalledWith('/projects', { params: undefined });
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        count: 2,
        message: 'Retrieved 2 projects',
      });
    });

    it('should list projects with pagination and filters', async () => {
      const mockResponse = [{ id: '1', name: 'Project A', customer_id: '1' }] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listProjectsTool.handler({ 
        page: 2, 
        limit: 10, 
        customer_id: '1', 
        status: '2' 
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/projects', {
        params: { page: 2, limit: 10, customer_id: '1', status: '2' },
      });
      expect(result.status).toBe(true);
      expect(result.count).toBe(1);
    });

    it('should handle response with status object', async () => {
      const mockResponse = {
        status: true,
        data: [{ id: '1', name: 'Project A' }],
        message: 'Success',
      } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listProjectsTool.handler({});

      expect(result).toEqual(mockResponse);
    });

    it('should handle empty response', async () => {
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await listProjectsTool.handler({});

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'Projects retrieved successfully',
      });
    });

    it('should handle errors', async () => {
      const error = new PerfexAPIError('Network error', 500);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await listProjectsTool.handler({});

      expect(result).toEqual({
        status: false,
        error: 'Network error',
        details: error,
      });
    });
  });

  describe('perfex_get_project', () => {
    let getProjectTool: any;

    beforeEach(() => {
      getProjectTool = tools.find(tool => tool.name === 'perfex_get_project');
    });

    it('should get project by ID', async () => {
      const mockResponse = { 
        id: '123', 
        name: 'Test Project', 
        customer_id: '1',
        billing_type: '1',
        start_date: '2024-01-01',
        status: '2'
      } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await getProjectTool.handler({ id: '123' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/projects/123');
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        message: 'Project 123 retrieved successfully',
      });
    });

    it('should handle project not found', async () => {
      const error = new PerfexAPIError('Project not found', 404);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await getProjectTool.handler({ id: '999' });

      expect(result).toEqual({
        status: false,
        error: 'Project not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = getProjectTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });
  });

  describe('perfex_create_project', () => {
    let createProjectTool: any;

    beforeEach(() => {
      createProjectTool = tools.find(tool => tool.name === 'perfex_create_project');
    });

    it('should create project with required fields only', async () => {
      const mockResponse = { status: true, message: 'Project created successfully' } as any;
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const projectData = {
        name: 'New Project',
        customer_id: '1',
        billing_type: '1',
        start_date: '2024-01-01',
        status: '1'
      };

      const result = await createProjectTool.handler(projectData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/projects', projectData);
      expect(result).toEqual({
        status: true,
        message: 'Project created successfully',
        data: mockResponse,
      });
    });

    it('should create project with all optional fields', async () => {
      const mockResponse = { status: true, message: 'Project created successfully' } as any;
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const projectData = {
        name: 'Full Project',
        customer_id: '1',
        billing_type: '2',
        start_date: '2024-01-01',
        status: '2',
        project_cost: '10000.00',
        estimated_hours: '100',
        project_rate_per_hour: '100.00',
        members: ['1', '2', '3'],
        deadline: '2024-12-31',
        tags: 'web,development',
        description: 'A comprehensive project',
        send_project_created_email: '1',
        custom_fields: {
          priority: 'high',
          department: 'IT'
        }
      };

      const result = await createProjectTool.handler(projectData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/projects', projectData);
      expect(result.status).toBe(true);
    });

    it('should handle creation errors', async () => {
      const error = new PerfexAPIError('Customer ID not found', 400);
      mockHttpClient.post.mockRejectedValue(error);

      const result = await createProjectTool.handler({
        name: 'Test Project',
        customer_id: '999',
        billing_type: '1',
        start_date: '2024-01-01',
        status: '1'
      });

      expect(result).toEqual({
        status: false,
        error: 'Customer ID not found',
        details: error,
      });
    });

    it('should require all mandatory fields', () => {
      const schema = createProjectTool.inputSchema;
      expect(schema.required).toEqual([
        'name', 'customer_id', 'billing_type', 'start_date', 'status'
      ]);
    });

    it('should have proper schema for billing_type and status', () => {
      const schema = createProjectTool.inputSchema;
      const props = schema.properties;

      expect(props.billing_type.description).toContain('1=Fixed Rate');
      expect(props.status.description).toContain('1=Not Started');
      expect(props.send_project_created_email.enum).toEqual(['0', '1']);
    });

    it('should support both string and number members', () => {
      const schema = createProjectTool.inputSchema;
      const membersSchema = schema.properties.members;

      expect(membersSchema.type).toBe('array');
      expect(membersSchema.items.oneOf).toEqual([
        { type: 'string' },
        { type: 'number' }
      ]);
    });
  });

  describe('perfex_search_projects', () => {
    let searchProjectsTool: any;

    beforeEach(() => {
      searchProjectsTool = tools.find(tool => tool.name === 'perfex_search_projects');
    });

    it('should search projects and return array', async () => {
      const mockResponse = [
        { id: '1', name: 'Test Project' },
        { id: '2', name: 'Another Test Project' },
      ] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchProjectsTool.handler({ search: 'Test' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/projects/search/Test');
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        count: 2,
        message: 'Found 2 projects matching "Test"',
      });
    });

    it('should search projects and return single object', async () => {
      const mockResponse = { id: '1', name: 'Test Project' } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchProjectsTool.handler({ search: 'Test' });

      expect(result).toEqual({
        status: true,
        data: [mockResponse],
        count: 1,
        message: 'Found 1 projects matching "Test"',
      });
    });

    it('should handle no results', async () => {
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await searchProjectsTool.handler({ search: 'NonExistent' });

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'No projects found matching "NonExistent"',
      });
    });

    it('should encode search parameters', async () => {
      const mockResponse: any[] = [];
      mockHttpClient.get.mockResolvedValue(mockResponse as any);

      await searchProjectsTool.handler({ search: 'test & project' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/projects/search/test%20%26%20project');
    });

    it('should handle search errors', async () => {
      const error = new PerfexAPIError('Search failed', 500);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await searchProjectsTool.handler({ search: 'Test' });

      expect(result).toEqual({
        status: false,
        error: 'Search failed',
        details: error,
      });
    });

    it('should require search parameter', () => {
      const schema = searchProjectsTool.inputSchema;
      expect(schema.required).toContain('search');
      expect(schema.properties.search.type).toBe('string');
      expect(schema.properties.search.minLength).toBe(1);
    });
  });

  describe('Input Schema Validation', () => {
    it('should have valid JSON schemas for all tools', () => {
      tools.forEach(tool => {
        const schema = tool.inputSchema;
        expect(schema).toHaveProperty('type', 'object');
        expect(schema).toHaveProperty('properties');
        expect(schema).toHaveProperty('additionalProperties', false);
        
        if (schema.required) {
          expect(Array.isArray(schema.required)).toBe(true);
        }
      });
    });

    it('should have proper date format validation for create project', () => {
      const createTool = tools.find(tool => tool.name === 'perfex_create_project');
      const schema = createTool.inputSchema;
      
      expect(schema.properties.start_date.format).toBe('date');
      expect(schema.properties.deadline.format).toBe('date');
    });
  });

  describe('perfex_update_project', () => {
    let updateProjectTool: any;

    beforeEach(() => {
      updateProjectTool = tools.find(tool => tool.name === 'perfex_update_project');
    });

    it('should update project with partial data', async () => {
      const mockResponse = { status: true, message: 'Project updated successfully' } as any;
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const updateData = {
        id: '123',
        name: 'Updated Project Name',
        status: '3'
      };

      const result = await updateProjectTool.handler(updateData);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/projects/123', {
        name: 'Updated Project Name',
        status: '3'
      });
      expect(result).toEqual({
        status: true,
        message: 'Project updated successfully',
        data: mockResponse,
      });
    });

    it('should update project with all fields', async () => {
      const mockResponse = { status: true, message: 'Project updated successfully' } as any;
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const updateData = {
        id: '123',
        name: 'Updated Project',
        customer_id: '2',
        billing_type: '2',
        start_date: '2024-02-01',
        status: '2',
        project_cost: '15000.00',
        estimated_hours: '150',
        project_rate_per_hour: '100.00',
        members: ['1', '2'],
        deadline: '2024-12-31',
        tags: 'updated,project',
        description: 'Updated description',
        custom_fields: { priority: 'medium' }
      };

      const result = await updateProjectTool.handler(updateData);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/projects/123', {
        name: 'Updated Project',
        customer_id: '2',
        billing_type: '2',
        start_date: '2024-02-01',
        status: '2',
        project_cost: '15000.00',
        estimated_hours: '150',
        project_rate_per_hour: '100.00',
        members: ['1', '2'],
        deadline: '2024-12-31',
        tags: 'updated,project',
        description: 'Updated description',
        custom_fields: { priority: 'medium' }
      });
      expect(result.status).toBe(true);
    });

    it('should handle update errors', async () => {
      const error = new PerfexAPIError('Project not found', 404);
      mockHttpClient.put.mockRejectedValue(error);

      const result = await updateProjectTool.handler({ id: '999', name: 'Updated Name' });

      expect(result).toEqual({
        status: false,
        error: 'Project not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = updateProjectTool.inputSchema;
      expect(schema.required).toEqual(['id']);
      expect(schema.properties.id.type).toBe('string');
    });

    it('should have optional date format validation', () => {
      const schema = updateProjectTool.inputSchema;
      expect(schema.properties.start_date.format).toBe('date');
      expect(schema.properties.deadline.format).toBe('date');
    });
  });

  describe('perfex_delete_project', () => {
    let deleteProjectTool: any;

    beforeEach(() => {
      deleteProjectTool = tools.find(tool => tool.name === 'perfex_delete_project');
    });

    it('should delete project by ID', async () => {
      const mockResponse = { status: true, message: 'Project deleted successfully' } as any;
      mockHttpClient.delete.mockResolvedValue(mockResponse);

      const result = await deleteProjectTool.handler({ id: '123' });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/projects/123');
      expect(result).toEqual({
        status: true,
        message: 'Project deleted successfully',
        data: mockResponse,
      });
    });

    it('should handle delete errors', async () => {
      const error = new PerfexAPIError('Project not found', 404);
      mockHttpClient.delete.mockRejectedValue(error);

      const result = await deleteProjectTool.handler({ id: '999' });

      expect(result).toEqual({
        status: false,
        error: 'Project not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = deleteProjectTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });
  });
});