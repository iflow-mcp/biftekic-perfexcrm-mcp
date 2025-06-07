import { TaskTools } from '../../../src/tools/task/taskTools';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient';
import { PerfexAPIError } from '../../../src/types/http';

// Mock the HTTP client module
jest.mock('../../../src/clients/PerfexHttpClient', () => ({
  PerfexHttpClient: {
    getInstance: jest.fn(),
  },
}));

describe('TaskTools', () => {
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
    tools = TaskTools.getTools(mockHttpClient);
  });

  describe('Tool Registration', () => {
    it('should register 6 task tools', () => {
      expect(tools).toHaveLength(6);
      
      const toolNames = tools.map(tool => tool.name);
      expect(toolNames).toContain('perfex_list_tasks');
      expect(toolNames).toContain('perfex_get_task');
      expect(toolNames).toContain('perfex_create_task');
      expect(toolNames).toContain('perfex_update_task');
      expect(toolNames).toContain('perfex_delete_task');
      expect(toolNames).toContain('perfex_search_tasks');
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

  describe('perfex_list_tasks', () => {
    let listTasksTool: any;

    beforeEach(() => {
      listTasksTool = tools.find(tool => tool.name === 'perfex_list_tasks');
    });

    it('should list tasks without filters', async () => {
      const mockResponse = [
        { id: '1', name: 'Task A', rel_id: '1', rel_type: 'project' },
        { id: '2', name: 'Task B', rel_id: '2', rel_type: 'project' },
      ] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listTasksTool.handler({});

      expect(mockHttpClient.get).toHaveBeenCalledWith('/tasks', { params: undefined });
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        count: 2,
        message: 'Retrieved 2 tasks',
      });
    });

    it('should list tasks with pagination and filters', async () => {
      const mockResponse = [{ id: '1', name: 'Task A', rel_id: '1', rel_type: 'project' }] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listTasksTool.handler({ 
        page: 2, 
        limit: 10, 
        rel_id: '1', 
        rel_type: 'project',
        status: '2',
        assignee: '1'
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/tasks', {
        params: { page: 2, limit: 10, rel_id: '1', rel_type: 'project', status: '2', assignee: '1' },
      });
      expect(result.status).toBe(true);
      expect(result.count).toBe(1);
    });

    it('should handle response with status object', async () => {
      const mockResponse = {
        status: true,
        data: [{ id: '1', name: 'Task A' }],
        message: 'Success',
      } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listTasksTool.handler({});

      expect(result).toEqual(mockResponse);
    });

    it('should handle empty response', async () => {
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await listTasksTool.handler({});

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'Tasks retrieved successfully',
      });
    });

    it('should handle errors', async () => {
      const error = new PerfexAPIError('Network error', 500);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await listTasksTool.handler({});

      expect(result).toEqual({
        status: false,
        error: 'Network error',
        details: error,
      });
    });
  });

  describe('perfex_get_task', () => {
    let getTaskTool: any;

    beforeEach(() => {
      getTaskTool = tools.find(tool => tool.name === 'perfex_get_task');
    });

    it('should get task by ID', async () => {
      const mockResponse = { 
        id: '123', 
        name: 'Test Task', 
        rel_id: '1',
        rel_type: 'project',
        status: '2',
        priority: '3'
      } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await getTaskTool.handler({ id: '123' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/tasks/123');
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        message: 'Task 123 retrieved successfully',
      });
    });

    it('should handle task not found', async () => {
      const error = new PerfexAPIError('Task not found', 404);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await getTaskTool.handler({ id: '999' });

      expect(result).toEqual({
        status: false,
        error: 'Task not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = getTaskTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });
  });

  describe('perfex_create_task', () => {
    let createTaskTool: any;

    beforeEach(() => {
      createTaskTool = tools.find(tool => tool.name === 'perfex_create_task');
    });

    it('should create task with required fields only', async () => {
      const mockResponse = { status: true, message: 'Task created successfully' } as any;
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const taskData = {
        name: 'New Task',
        rel_id: '1',
        rel_type: 'project'
      };

      const result = await createTaskTool.handler(taskData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/tasks', taskData);
      expect(result).toEqual({
        status: true,
        message: 'Task created successfully',
        data: mockResponse,
      });
    });

    it('should create task with all optional fields', async () => {
      const mockResponse = { status: true, message: 'Task created successfully' } as any;
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const taskData = {
        name: 'Full Task',
        rel_id: '1',
        rel_type: 'project',
        description: 'A comprehensive task',
        priority: '3',
        startdate: '2024-01-01',
        duedate: '2024-01-31',
        assignees: ['1', '2'],
        followers: ['3'],
        milestone_id: '1',
        is_public: '1',
        billable: '1',
        hourly_rate: '100.00',
        tags: 'urgent,development',
        visible_to_customer: '1',
        recurring: '1',
        repeat_every: '1',
        recurring_type: 'week',
        cycles: '5',
        custom_recurring: '0',
        custom_fields: {
          complexity: 'high',
          department: 'IT'
        }
      };

      const result = await createTaskTool.handler(taskData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/tasks', taskData);
      expect(result.status).toBe(true);
    });

    it('should handle creation errors', async () => {
      const error = new PerfexAPIError('Project ID not found', 400);
      mockHttpClient.post.mockRejectedValue(error);

      const result = await createTaskTool.handler({
        name: 'Test Task',
        rel_id: '999',
        rel_type: 'project'
      });

      expect(result).toEqual({
        status: false,
        error: 'Project ID not found',
        details: error,
      });
    });

    it('should require all mandatory fields', () => {
      const schema = createTaskTool.inputSchema;
      expect(schema.required).toEqual(['name', 'rel_id', 'rel_type']);
    });

    it('should have proper schema for priority and related type', () => {
      const schema = createTaskTool.inputSchema;
      const props = schema.properties;

      expect(props.priority.description).toContain('1=Low');
      expect(props.rel_type.enum).toContain('project');
      expect(props.is_public.enum).toEqual(['0', '1']);
      expect(props.billable.enum).toEqual(['0', '1']);
    });

    it('should support both string and number assignees/followers', () => {
      const schema = createTaskTool.inputSchema;
      const assigneesSchema = schema.properties.assignees;
      const followersSchema = schema.properties.followers;

      expect(assigneesSchema.type).toBe('array');
      expect(assigneesSchema.items.oneOf).toEqual([
        { type: 'string' },
        { type: 'number' }
      ]);
      expect(followersSchema.items.oneOf).toEqual([
        { type: 'string' },
        { type: 'number' }
      ]);
    });

    it('should have proper date format validation', () => {
      const schema = createTaskTool.inputSchema;
      
      expect(schema.properties.startdate.format).toBe('date');
      expect(schema.properties.duedate.format).toBe('date');
    });
  });

  describe('perfex_search_tasks', () => {
    let searchTasksTool: any;

    beforeEach(() => {
      searchTasksTool = tools.find(tool => tool.name === 'perfex_search_tasks');
    });

    it('should search tasks and return array', async () => {
      const mockResponse = [
        { id: '1', name: 'Test Task' },
        { id: '2', name: 'Another Test Task' },
      ] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchTasksTool.handler({ search: 'Test' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/tasks/search/Test');
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        count: 2,
        message: 'Found 2 tasks matching "Test"',
      });
    });

    it('should search tasks and return single object', async () => {
      const mockResponse = { id: '1', name: 'Test Task' } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchTasksTool.handler({ search: 'Test' });

      expect(result).toEqual({
        status: true,
        data: [mockResponse],
        count: 1,
        message: 'Found 1 tasks matching "Test"',
      });
    });

    it('should handle no results', async () => {
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await searchTasksTool.handler({ search: 'NonExistent' });

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'No tasks found matching "NonExistent"',
      });
    });

    it('should encode search parameters', async () => {
      const mockResponse: any[] = [];
      mockHttpClient.get.mockResolvedValue(mockResponse as any);

      await searchTasksTool.handler({ search: 'test & task' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/tasks/search/test%20%26%20task');
    });

    it('should handle search errors', async () => {
      const error = new PerfexAPIError('Search failed', 500);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await searchTasksTool.handler({ search: 'Test' });

      expect(result).toEqual({
        status: false,
        error: 'Search failed',
        details: error,
      });
    });

    it('should require search parameter', () => {
      const schema = searchTasksTool.inputSchema;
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

    it('should have proper enum validation for status filters', () => {
      const listTool = tools.find(tool => tool.name === 'perfex_list_tasks');
      const createTool = tools.find(tool => tool.name === 'perfex_create_task');
      
      // List tool should allow any status string
      expect(listTool.inputSchema.properties.status.type).toBe('string');
      
      // Create tool should have enum for priority and other fields
      expect(createTool.inputSchema.properties.priority.enum).toEqual(['1', '2', '3', '4']);
      expect(createTool.inputSchema.properties.recurring_type.enum).toEqual(['day', 'week', 'month', 'year']);
    });
  });

  describe('perfex_update_task', () => {
    let updateTaskTool: any;

    beforeEach(() => {
      updateTaskTool = tools.find(tool => tool.name === 'perfex_update_task');
    });

    it('should update task with partial data', async () => {
      const mockResponse = { status: true, message: 'Task updated successfully' } as any;
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const updateData = {
        id: '123',
        name: 'Updated Task Name',
        status: '3'
      };

      const result = await updateTaskTool.handler(updateData);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/tasks/123', {
        name: 'Updated Task Name',
        status: '3'
      });
      expect(result).toEqual({
        status: true,
        message: 'Task updated successfully',
        data: mockResponse,
      });
    });

    it('should update task with all fields', async () => {
      const mockResponse = { status: true, message: 'Task updated successfully' } as any;
      mockHttpClient.put.mockResolvedValue(mockResponse);

      const updateData = {
        id: '123',
        name: 'Updated Task',
        description: 'Updated description',
        status: '2',
        priority: '3',
        startdate: '2024-02-01',
        duedate: '2024-02-28',
        assignees: ['1', '2'],
        followers: ['3'],
        milestone_id: '2',
        is_public: '1',
        billable: '1',
        hourly_rate: '75.00',
        tags: 'updated,urgent',
        visible_to_customer: '1',
        custom_fields: { complexity: 'medium' }
      };

      const result = await updateTaskTool.handler(updateData);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/tasks/123', {
        name: 'Updated Task',
        description: 'Updated description',
        status: '2',
        priority: '3',
        startdate: '2024-02-01',
        duedate: '2024-02-28',
        assignees: ['1', '2'],
        followers: ['3'],
        milestone_id: '2',
        is_public: '1',
        billable: '1',
        hourly_rate: '75.00',
        tags: 'updated,urgent',
        visible_to_customer: '1',
        custom_fields: { complexity: 'medium' }
      });
      expect(result.status).toBe(true);
    });

    it('should handle update errors', async () => {
      const error = new PerfexAPIError('Task not found', 404);
      mockHttpClient.put.mockRejectedValue(error);

      const result = await updateTaskTool.handler({ id: '999', name: 'Updated Name' });

      expect(result).toEqual({
        status: false,
        error: 'Task not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = updateTaskTool.inputSchema;
      expect(schema.required).toEqual(['id']);
      expect(schema.properties.id.type).toBe('string');
    });

    it('should have proper enum validation for status and priority', () => {
      const schema = updateTaskTool.inputSchema;
      expect(schema.properties.status.enum).toEqual(['1', '2', '3', '4', '5']);
      expect(schema.properties.priority.enum).toEqual(['1', '2', '3', '4']);
      expect(schema.properties.is_public.enum).toEqual(['0', '1']);
      expect(schema.properties.billable.enum).toEqual(['0', '1']);
      expect(schema.properties.visible_to_customer.enum).toEqual(['0', '1']);
    });

    it('should have optional date format validation', () => {
      const schema = updateTaskTool.inputSchema;
      expect(schema.properties.startdate.format).toBe('date');
      expect(schema.properties.duedate.format).toBe('date');
    });
  });

  describe('perfex_delete_task', () => {
    let deleteTaskTool: any;

    beforeEach(() => {
      deleteTaskTool = tools.find(tool => tool.name === 'perfex_delete_task');
    });

    it('should delete task by ID', async () => {
      const mockResponse = { status: true, message: 'Task deleted successfully' } as any;
      mockHttpClient.delete.mockResolvedValue(mockResponse);

      const result = await deleteTaskTool.handler({ id: '123' });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/tasks/123');
      expect(result).toEqual({
        status: true,
        message: 'Task deleted successfully',
        data: mockResponse,
      });
    });

    it('should handle delete errors', async () => {
      const error = new PerfexAPIError('Task not found', 404);
      mockHttpClient.delete.mockRejectedValue(error);

      const result = await deleteTaskTool.handler({ id: '999' });

      expect(result).toEqual({
        status: false,
        error: 'Task not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = deleteTaskTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });
  });
});