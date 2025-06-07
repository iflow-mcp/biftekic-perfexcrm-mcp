import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { 
  Project, 
  CreateProjectRequest,
  UpdateProjectRequest
} from '../../types/project.js';

export class ProjectTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || ProjectTools.httpClient;
    return [
      ProjectTools.createListProjectsTool(client),
      ProjectTools.createGetProjectTool(client),
      ProjectTools.createCreateProjectTool(client),
      ProjectTools.createUpdateProjectTool(client),
      ProjectTools.createDeleteProjectTool(client),
      ProjectTools.createSearchProjectsTool(client),
    ];
  }

  private static createListProjectsTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_list_projects',
      description: 'Retrieve all projects from PerfexCRM',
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
            description: 'Number of projects per page (optional)',
            minimum: 1,
            maximum: 100,
          },
          customer_id: {
            type: 'string',
            description: 'Filter projects by customer ID (optional)',
          },
          status: {
            type: 'string',
            description: 'Filter projects by status (optional)',
          },
        },
        additionalProperties: false,
      },
      handler: async (args: { page?: number; limit?: number; customer_id?: string; status?: string }) => {
        try {
          const params: Record<string, any> = {};
          if (args.page) params.page = args.page;
          if (args.limit) params.limit = args.limit;
          if (args.customer_id) params.customer_id = args.customer_id;
          if (args.status) params.status = args.status;

          const response = await httpClient.get<Project[]>('/projects', {
            params: Object.keys(params).length > 0 ? params : undefined,
          });

          // Handle different response formats
          if (Array.isArray(response)) {
            return {
              status: true,
              data: response,
              count: response.length,
              message: `Retrieved ${response.length} projects`,
            };
          } else if (response && typeof response === 'object' && 'status' in response) {
            return response;
          } else {
            return {
              status: true,
              data: response ? [response] : [],
              count: response ? 1 : 0,
              message: 'Projects retrieved successfully',
            };
          }
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to retrieve projects',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createGetProjectTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_project',
      description: 'Retrieve a specific project by ID from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Project ID',
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: string }) => {
        try {
          const response = await httpClient.get<Project>(`/projects/${args.id}`);
          
          return {
            status: true,
            data: response,
            message: `Project ${args.id} retrieved successfully`,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to retrieve project ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createCreateProjectTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_create_project',
      description: 'Create a new project in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Project name (required)',
          },
          customer_id: {
            type: 'string',
            description: 'Customer ID (required)',
          },
          billing_type: {
            type: 'string',
            description: 'Billing type (required): 1=Fixed Rate, 2=Project Hours, 3=Task Hours',
          },
          start_date: {
            type: 'string',
            description: 'Project start date in YYYY-MM-DD format (required)',
            format: 'date',
          },
          status: {
            type: 'string',
            description: 'Project status (required): 1=Not Started, 2=In Progress, 3=On Hold, 4=Cancelled, 5=Finished',
          },
          project_cost: {
            type: 'string',
            description: 'Project cost (optional)',
          },
          estimated_hours: {
            type: 'string',
            description: 'Estimated hours for the project (optional)',
          },
          project_rate_per_hour: {
            type: 'string',
            description: 'Hourly rate for the project (optional)',
          },
          members: {
            type: 'array',
            items: { 
              oneOf: [
                { type: 'string' },
                { type: 'number' }
              ]
            },
            description: 'Project team member IDs (optional)',
          },
          deadline: {
            type: 'string',
            description: 'Project deadline in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          tags: {
            type: 'string',
            description: 'Project tags (optional)',
          },
          description: {
            type: 'string',
            description: 'Project description (optional)',
          },
          send_project_created_email: {
            type: 'string',
            description: 'Send project created email notification: 1=Yes, 0=No (optional)',
            enum: ['0', '1'],
          },
          custom_fields: {
            type: 'object',
            description: 'Custom field values as key-value pairs (optional)',
            additionalProperties: true,
          },
        },
        required: ['name', 'customer_id', 'billing_type', 'start_date', 'status'],
        additionalProperties: false,
      },
      handler: async (args: CreateProjectRequest) => {
        try {
          const response = await httpClient.post('/projects', args);
          
          return {
            status: true,
            message: response.message || 'Project created successfully',
            data: response.data || response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to create project',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createSearchProjectsTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_search_projects',
      description: 'Search for projects by keyword in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Search keyword to find projects',
            minLength: 1,
          },
        },
        required: ['search'],
        additionalProperties: false,
      },
      handler: async (args: { search: string }) => {
        try {
          const response = await httpClient.get<Project[]>(
            `/projects/search/${encodeURIComponent(args.search)}`
          );

          // Handle different response formats
          if (Array.isArray(response)) {
            return {
              status: true,
              data: response,
              count: response.length,
              message: `Found ${response.length} projects matching "${args.search}"`,
            };
          } else if (response && typeof response === 'object') {
            const projects = Array.isArray(response) ? response : [response];
            return {
              status: true,
              data: projects,
              count: projects.length,
              message: `Found ${projects.length} projects matching "${args.search}"`,
            };
          } else {
            return {
              status: true,
              data: [],
              count: 0,
              message: `No projects found matching "${args.search}"`,
            };
          }
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to search for projects with "${args.search}"`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createUpdateProjectTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_update_project',
      description: 'Update an existing project in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Project ID to update (required)',
          },
          name: {
            type: 'string',
            description: 'Project name (optional)',
          },
          customer_id: {
            type: 'string',
            description: 'Customer ID (optional)',
          },
          billing_type: {
            type: 'string',
            description: 'Billing type (optional): 1=Fixed Rate, 2=Project Hours, 3=Task Hours',
          },
          start_date: {
            type: 'string',
            description: 'Project start date in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          status: {
            type: 'string',
            description: 'Project status (optional): 1=Not Started, 2=In Progress, 3=On Hold, 4=Cancelled, 5=Finished',
          },
          project_cost: {
            type: 'string',
            description: 'Project cost (optional)',
          },
          estimated_hours: {
            type: 'string',
            description: 'Estimated hours for the project (optional)',
          },
          project_rate_per_hour: {
            type: 'string',
            description: 'Hourly rate for the project (optional)',
          },
          members: {
            type: 'array',
            items: { 
              oneOf: [
                { type: 'string' },
                { type: 'number' }
              ]
            },
            description: 'Project team member IDs (optional)',
          },
          deadline: {
            type: 'string',
            description: 'Project deadline in YYYY-MM-DD format (optional)',
            format: 'date',
          },
          tags: {
            type: 'string',
            description: 'Project tags (optional)',
          },
          description: {
            type: 'string',
            description: 'Project description (optional)',
          },
          send_project_created_email: {
            type: 'string',
            description: 'Send project created email notification: 1=Yes, 0=No (optional)',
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
      handler: async (args: UpdateProjectRequest & { id: string }) => {
        try {
          const { id, ...updateData } = args;
          const response = await httpClient.put(`/projects/${id}`, updateData);
          
          return {
            status: true,
            message: response.message || `Project ${id} updated successfully`,
            data: response.data || response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to update project ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createDeleteProjectTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_delete_project',
      description: 'Delete a project from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Project ID to delete',
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: string }) => {
        try {
          const response = await httpClient.delete(`/projects/${args.id}`);
          
          return {
            status: true,
            message: response.message || `Project ${args.id} deleted successfully`,
            data: response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to delete project ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }
}