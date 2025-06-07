import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { 
  Task, 
  CreateTaskRequest,
  UpdateTaskRequest
} from '../../types/task.js';

export class TaskTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || TaskTools.httpClient;
    return [
      TaskTools.createListTasksTool(client),
      TaskTools.createGetTaskTool(client),
      TaskTools.createCreateTaskTool(client),
      TaskTools.createUpdateTaskTool(client),
      TaskTools.createDeleteTaskTool(client),
      TaskTools.createSearchTasksTool(client),
    ];
  }

  private static createListTasksTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_list_tasks',
      description: 'Retrieve all tasks from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          page: {
            type: 'number',
            description: 'Page number for pagination (optional)',
            minimum: 1,
          },
          limit: {
            type: 'number',
            description: 'Number of tasks per page (optional)',
            minimum: 1,
            maximum: 100,
          },
          rel_id: {
            type: 'string',
            description: 'Filter tasks by related entity ID (optional)',
          },
          rel_type: {
            type: 'string',
            description: 'Filter tasks by related entity type (optional)',
          },
          status: {
            type: 'string',
            description: 'Filter tasks by status (optional): 1=Not Started, 2=In Progress, 3=Testing, 4=Awaiting Feedback, 5=Complete',
          },
          assignee: {
            type: 'string',
            description: 'Filter tasks by assignee staff ID (optional)',
          },
        },
        additionalProperties: false,
      },
      handler: async (args: { page?: number; limit?: number; rel_id?: string; rel_type?: string; status?: string; assignee?: string }) => {
        try {
          const params: Record<string, any> = {};
          if (args.page) params.page = args.page;
          if (args.limit) params.limit = args.limit;
          if (args.rel_id) params.rel_id = args.rel_id;
          if (args.rel_type) params.rel_type = args.rel_type;
          if (args.status) params.status = args.status;
          if (args.assignee) params.assignee = args.assignee;

          const response = await httpClient.get<Task[]>('/tasks', {
            params: Object.keys(params).length > 0 ? params : undefined,
          });

          // Handle different response formats
          if (Array.isArray(response)) {
            return {
              status: true,
              data: response,
              count: response.length,
              message: `Retrieved ${response.length} tasks`,
            };
          } else if (response && typeof response === 'object' && 'status' in response) {
            return response;
          } else {
            return {
              status: true,
              data: response ? [response] : [],
              count: response ? 1 : 0,
              message: 'Tasks retrieved successfully',
            };
          }
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to retrieve tasks',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createGetTaskTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_task',
      description: 'Retrieve a specific task by ID from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Task ID',
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: string }) => {
        try {
          const response = await httpClient.get<Task>(`/tasks/${args.id}`);
          
          return {
            status: true,
            data: response,
            message: `Task ${args.id} retrieved successfully`,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to retrieve task ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createCreateTaskTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_create_task',
      description: 'Create a new task in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Task name (required)',
          },
          rel_id: {
            type: 'string',
            description: 'Related entity ID (required) - typically project ID',
          },
          rel_type: {
            type: 'string',
            description: 'Related entity type (required) - typically "project"',
            enum: ['project', 'customer', 'lead', 'contract', 'ticket', 'expense', 'estimate', 'invoice', 'proposal'],
          },
          description: {
            type: 'string',
            description: 'Task description (optional)',
          },
          priority: {
            type: 'string',
            description: 'Task priority (optional): 1=Low, 2=Medium, 3=High, 4=Urgent',
            enum: ['1', '2', '3', '4'],
          },
          startdate: {
            type: 'string',
            description: 'Task start date in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          duedate: {
            type: 'string',
            description: 'Task due date in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          assignees: {
            type: 'array',
            items: { 
              oneOf: [
                { type: 'string' },
                { type: 'number' }
              ]
            },
            description: 'Staff member IDs to assign to this task (optional)',
          },
          followers: {
            type: 'array',
            items: { 
              oneOf: [
                { type: 'string' },
                { type: 'number' }
              ]
            },
            description: 'Staff member IDs to follow this task (optional)',
          },
          milestone_id: {
            type: 'string',
            description: 'Milestone ID to associate with this task (optional)',
          },
          is_public: {
            type: 'string',
            description: 'Make task visible to customer: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          billable: {
            type: 'string',
            description: 'Mark task as billable: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          hourly_rate: {
            type: 'string',
            description: 'Hourly rate for this task (optional)',
          },
          tags: {
            type: 'string',
            description: 'Task tags (optional)',
          },
          visible_to_customer: {
            type: 'string',
            description: 'Task visible to customer: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          recurring: {
            type: 'string',
            description: 'Make task recurring: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          repeat_every: {
            type: 'string',
            description: 'Repeat interval for recurring tasks (optional)',
          },
          recurring_type: {
            type: 'string',
            description: 'Recurring type (optional): day, week, month, year',
            enum: ['day', 'week', 'month', 'year'],
          },
          cycles: {
            type: 'string',
            description: 'Number of cycles for recurring task (optional)',
          },
          custom_recurring: {
            type: 'string',
            description: 'Custom recurring pattern: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          custom_fields: {
            type: 'object',
            description: 'Custom field values as key-value pairs (optional)',
            additionalProperties: true,
          },
        },
        required: ['name', 'rel_id', 'rel_type'],
        additionalProperties: false,
      },
      handler: async (args: CreateTaskRequest) => {
        try {
          const response = await httpClient.post('/tasks', args);
          
          return {
            status: true,
            message: response.message || 'Task created successfully',
            data: response.data || response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to create task',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createSearchTasksTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_search_tasks',
      description: 'Search for tasks by keyword in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Search keyword to find tasks',
            minLength: 1,
          },
        },
        required: ['search'],
        additionalProperties: false,
      },
      handler: async (args: { search: string }) => {
        try {
          const response = await httpClient.get<Task[]>(
            `/tasks/search/${encodeURIComponent(args.search)}`
          );

          // Handle different response formats
          if (Array.isArray(response)) {
            return {
              status: true,
              data: response,
              count: response.length,
              message: `Found ${response.length} tasks matching "${args.search}"`,
            };
          } else if (response && typeof response === 'object') {
            const tasks = Array.isArray(response) ? response : [response];
            return {
              status: true,
              data: tasks,
              count: tasks.length,
              message: `Found ${tasks.length} tasks matching "${args.search}"`,
            };
          } else {
            return {
              status: true,
              data: [],
              count: 0,
              message: `No tasks found matching "${args.search}"`,
            };
          }
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to search for tasks with "${args.search}"`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createUpdateTaskTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_update_task',
      description: 'Update an existing task in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Task ID to update (required)',
          },
          name: {
            type: 'string',
            description: 'Task name (optional)',
          },
          description: {
            type: 'string',
            description: 'Task description (optional)',
          },
          status: {
            type: 'string',
            description: 'Task status (optional): 1=Not Started, 2=In Progress, 3=Testing, 4=Awaiting Feedback, 5=Complete',
            enum: ['1', '2', '3', '4', '5'],
          },
          priority: {
            type: 'string',
            description: 'Task priority (optional): 1=Low, 2=Medium, 3=High, 4=Urgent',
            enum: ['1', '2', '3', '4'],
          },
          startdate: {
            type: 'string',
            description: 'Task start date in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          duedate: {
            type: 'string',
            description: 'Task due date in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          assignees: {
            type: 'array',
            items: { 
              oneOf: [
                { type: 'string' },
                { type: 'number' }
              ]
            },
            description: 'Staff member IDs to assign to this task (optional)',
          },
          followers: {
            type: 'array',
            items: { 
              oneOf: [
                { type: 'string' },
                { type: 'number' }
              ]
            },
            description: 'Staff member IDs to follow this task (optional)',
          },
          milestone_id: {
            type: 'string',
            description: 'Milestone ID to associate with this task (optional)',
          },
          is_public: {
            type: 'string',
            description: 'Make task visible to customer: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          billable: {
            type: 'string',
            description: 'Mark task as billable: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          hourly_rate: {
            type: 'string',
            description: 'Hourly rate for this task (optional)',
          },
          tags: {
            type: 'string',
            description: 'Task tags (optional)',
          },
          visible_to_customer: {
            type: 'string',
            description: 'Task visible to customer: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          custom_fields: {
            type: 'object',
            description: 'Custom field values as key-value pairs (optional)',
            additionalProperties: true,
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: UpdateTaskRequest & { id: string }) => {
        try {
          const { id, ...updateData } = args;
          const response = await httpClient.put(`/tasks/${id}`, updateData);
          
          return {
            status: true,
            message: response.message || `Task ${id} updated successfully`,
            data: response.data || response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to update task ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createDeleteTaskTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_delete_task',
      description: 'Delete a task from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Task ID to delete',
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: string }) => {
        try {
          const response = await httpClient.delete(`/tasks/${args.id}`);
          
          return {
            status: true,
            message: response.message || `Task ${args.id} deleted successfully`,
            data: response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to delete task ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }
}