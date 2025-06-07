import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { 
  Milestone, 
  CreateMilestoneRequest,
  UpdateMilestoneRequest,
  ListMilestonesRequest,
  SearchMilestonesRequest
} from '../../types/milestone.js';

export class MilestoneTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || MilestoneTools.httpClient;
    return [
      MilestoneTools.createListMilestonesTool(client),
      MilestoneTools.createGetMilestoneTool(client),
      MilestoneTools.createCreateMilestoneTool(client),
      MilestoneTools.createUpdateMilestoneTool(client),
      MilestoneTools.createDeleteMilestoneTool(client),
      MilestoneTools.createSearchMilestonesTool(client),
    ];
  }

  private static createListMilestonesTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_list_milestones',
      description: 'Retrieve all milestones from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'number',
            description: 'Filter milestones by project ID (optional)',
            minimum: 1,
          },
          limit: {
            type: 'number',
            description: 'Number of milestones per page (optional)',
            minimum: 1,
            maximum: 100,
          },
          offset: {
            type: 'number',
            description: 'Number of milestones to skip (optional)',
            minimum: 0,
          },
        },
        additionalProperties: false,
      },
      handler: async (params: ListMilestonesRequest) => {
        try {
          const queryParams = new URLSearchParams();
          if (params.project_id) queryParams.append('project_id', params.project_id.toString());
          if (params.limit) queryParams.append('limit', params.limit.toString());
          if (params.offset) queryParams.append('offset', params.offset.toString());

          const queryString = queryParams.toString();
          const endpoint = queryString ? `/milestones?${queryString}` : '/milestones';
          
          const response = await httpClient.get<Milestone[]>(endpoint);
          return {
            success: true,
            data: response.data,
            message: 'Milestones retrieved successfully',
          };
        } catch (error) {
          throw error;
        }
      },
    };
  }

  private static createGetMilestoneTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_milestone',
      description: 'Retrieve a specific milestone by ID',
      inputSchema: {
        type: 'object',
        properties: {
          milestone_id: {
            type: 'number',
            description: 'The ID of the milestone to retrieve',
            minimum: 1,
          },
        },
        required: ['milestone_id'],
        additionalProperties: false,
      },
      handler: async (params: { milestone_id: number }) => {
        try {
          const response = await httpClient.get<Milestone>(`/milestones/${params.milestone_id}`);
          return {
            success: true,
            data: response.data,
            message: 'Milestone retrieved successfully',
          };
        } catch (error) {
          throw error;
        }
      },
    };
  }

  private static createCreateMilestoneTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_create_milestone',
      description: 'Create a new milestone in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Milestone name',
            minLength: 1,
          },
          project_id: {
            type: 'number',
            description: 'Project ID this milestone belongs to',
            minimum: 1,
          },
          due_date: {
            type: 'string',
            description: 'Due date for the milestone (YYYY-MM-DD format)',
            pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          },
          description: {
            type: 'string',
            description: 'Milestone description (optional)',
          },
          color: {
            type: 'string',
            description: 'Milestone color (hex color code, optional)',
            pattern: '^#[0-9A-Fa-f]{6}$',
          },
          milestone_order: {
            type: 'number',
            description: 'Order/position of milestone (optional)',
            minimum: 0,
          },
          hide_from_customer: {
            type: 'boolean',
            description: 'Whether to hide milestone from customer (optional)',
          },
        },
        required: ['name', 'project_id', 'due_date'],
        additionalProperties: false,
      },
      handler: async (params: CreateMilestoneRequest) => {
        try {
          const milestoneData = {
            name: params.name,
            project_id: params.project_id,
            due_date: params.due_date,
            description: params.description || '',
            color: params.color || '#28a745',
            milestone_order: params.milestone_order || 0,
            hide_from_customer: params.hide_from_customer ? '1' : '0',
          };

          const response = await httpClient.post<Milestone>('/milestones', milestoneData);
          return {
            success: true,
            data: response.data,
            message: 'Milestone created successfully',
          };
        } catch (error) {
          throw error;
        }
      },
    };
  }

  private static createUpdateMilestoneTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_update_milestone',
      description: 'Update an existing milestone',
      inputSchema: {
        type: 'object',
        properties: {
          milestone_id: {
            type: 'number',
            description: 'The ID of the milestone to update',
            minimum: 1,
          },
          name: {
            type: 'string',
            description: 'Milestone name',
            minLength: 1,
          },
          description: {
            type: 'string',
            description: 'Milestone description',
          },
          due_date: {
            type: 'string',
            description: 'Due date for the milestone (YYYY-MM-DD format)',
            pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          },
          color: {
            type: 'string',
            description: 'Milestone color (hex color code)',
            pattern: '^#[0-9A-Fa-f]{6}$',
          },
          milestone_order: {
            type: 'number',
            description: 'Order/position of milestone',
            minimum: 0,
          },
          hide_from_customer: {
            type: 'boolean',
            description: 'Whether to hide milestone from customer',
          },
        },
        required: ['milestone_id'],
        additionalProperties: false,
      },
      handler: async (params: UpdateMilestoneRequest) => {
        try {
          const updateData: any = {};
          if (params.name) updateData.name = params.name;
          if (params.description !== undefined) updateData.description = params.description;
          if (params.due_date) updateData.due_date = params.due_date;
          if (params.color) updateData.color = params.color;
          if (params.milestone_order !== undefined) updateData.milestone_order = params.milestone_order;
          if (params.hide_from_customer !== undefined) updateData.hide_from_customer = params.hide_from_customer ? '1' : '0';

          const response = await httpClient.put<Milestone>(`/milestones/${params.milestone_id}`, updateData);
          return {
            success: true,
            data: response.data,
            message: 'Milestone updated successfully',
          };
        } catch (error) {
          throw error;
        }
      },
    };
  }

  private static createDeleteMilestoneTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_delete_milestone',
      description: 'Delete a milestone from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          milestone_id: {
            type: 'number',
            description: 'The ID of the milestone to delete',
            minimum: 1,
          },
        },
        required: ['milestone_id'],
        additionalProperties: false,
      },
      handler: async (params: { milestone_id: number }) => {
        try {
          await httpClient.delete(`/delete/milestones/${params.milestone_id}`);
          return {
            success: true,
            data: null,
            message: 'Milestone deleted successfully',
          };
        } catch (error) {
          throw error;
        }
      },
    };
  }

  private static createSearchMilestonesTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_search_milestones',
      description: 'Search milestones by keyword',
      inputSchema: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Search keyword',
            minLength: 1,
          },
          project_id: {
            type: 'number',
            description: 'Filter search results by project ID (optional)',
            minimum: 1,
          },
        },
        required: ['search'],
        additionalProperties: false,
      },
      handler: async (params: SearchMilestonesRequest) => {
        try {
          let endpoint = `/milestones/search/${encodeURIComponent(params.search)}`;
          if (params.project_id) {
            endpoint += `?project_id=${params.project_id}`;
          }
          
          const response = await httpClient.get<Milestone[]>(endpoint);
          return {
            success: true,
            data: response.data,
            message: 'Search completed successfully',
          };
        } catch (error) {
          throw error;
        }
      },
    };
  }
}