// @ts-nocheck
import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { ErrorHandler, StandardResponse } from '../../errors/ErrorHandler.js';
import { 
  CustomFieldDefinition,
  CustomFieldValueResponse,
  GetCustomFieldDefinitionsRequest,
  GetCustomFieldValuesRequest,
  SetCustomFieldValuesRequest,
  UpdateCustomFieldValueRequest,
  DeleteCustomFieldValueRequest
} from '../../types/customField.js';

export class CustomFieldTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || CustomFieldTools.httpClient;
    return [
      CustomFieldTools.createGetCustomFieldDefinitionsTool(client),
      CustomFieldTools.createGetCustomFieldValuesTool(client),
      CustomFieldTools.createSetCustomFieldValuesTool(client),
      CustomFieldTools.createUpdateCustomFieldValueTool(client),
      CustomFieldTools.createDeleteCustomFieldValueTool(client),
    ];
  }

  private static createGetCustomFieldDefinitionsTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_custom_field_definitions',
      description: 'Retrieve custom field definitions for specified entity types or all entities',
      inputSchema: {
        type: 'object',
        properties: {
          entity: {
            type: 'string',
            description: 'Filter by specific entity type (optional)',
            enum: ['customers', 'leads', 'staff', 'contacts', 'projects', 'tasks', 'invoices', 'estimates', 'expenses', 'contracts', 'proposals', 'items', 'subscriptions']
          },
          active_only: {
            type: 'boolean',
            description: 'Return only active custom fields (optional, default: true)',
          },
        },
        additionalProperties: false,
      },
      handler: async (args: GetCustomFieldDefinitionsRequest): Promise<StandardResponse<CustomFieldDefinition[]>> => {
        try {
          const queryParams = new URLSearchParams();
          if (args.entity) queryParams.append('entity', args.entity);
          if (args.active_only !== undefined) queryParams.append('active_only', args.active_only.toString());
          
          const queryString = queryParams.toString();
          const endpoint = queryString ? `/custom_fields?${queryString}` : '/custom_fields';
          
          const response = await httpClient.get<CustomFieldDefinition[]>(endpoint);
          return ErrorHandler.createSuccessResponse(
            response.data!,
            'Custom field definitions retrieved successfully'
          );
        } catch (error: any) {
          return ErrorHandler.createErrorResponse(error, 'perfex_get_custom_field_definitions');
        }
      },
    };
  }

  private static createGetCustomFieldValuesTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_custom_field_values',
      description: 'Retrieve custom field values for a specific entity instance',
      inputSchema: {
        type: 'object',
        properties: {
          entity: {
            type: 'string',
            description: 'Entity type',
            enum: ['customers', 'leads', 'staff', 'contacts', 'projects', 'tasks', 'invoices', 'estimates', 'expenses', 'contracts', 'proposals', 'items', 'subscriptions']
          },
          entity_id: {
            type: 'number',
            description: 'ID of the entity instance',
            minimum: 1,
          },
        },
        required: ['entity', 'entity_id'],
        additionalProperties: false,
      },
      handler: async (args: GetCustomFieldValuesRequest): Promise<StandardResponse<CustomFieldValueResponse>> => {
        try {
          const endpoint = `/custom_fields/${args.entity}/${args.entity_id}`;
          const response = await httpClient.get<CustomFieldValueResponse>(endpoint);
          
          return ErrorHandler.createSuccessResponse(
            response.data!,
            'Custom field values retrieved successfully'
          );
        } catch (error: any) {
          return ErrorHandler.createErrorResponse(error, 'perfex_get_custom_field_values');
        }
      },
    };
  }

  private static createSetCustomFieldValuesTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_set_custom_field_values',
      description: 'Set multiple custom field values for a specific entity instance',
      inputSchema: {
        type: 'object',
        properties: {
          entity: {
            type: 'string',
            description: 'Entity type',
            enum: ['customers', 'leads', 'staff', 'contacts', 'projects', 'tasks', 'invoices', 'estimates', 'expenses', 'contracts', 'proposals', 'items', 'subscriptions']
          },
          entity_id: {
            type: 'number',
            description: 'ID of the entity instance',
            minimum: 1,
          },
          values: {
            type: 'object',
            description: 'Custom field values as key-value pairs (field_id or slug -> value)',
            additionalProperties: {
              type: 'string'
            },
            minProperties: 1,
          },
        },
        required: ['entity', 'entity_id', 'values'],
        additionalProperties: false,
      },
      handler: async (args: SetCustomFieldValuesRequest): Promise<StandardResponse<CustomFieldValueResponse>> => {
        try {
          const endpoint = `/custom_fields/${args.entity}/${args.entity_id}`;
          
          // Convert values to format expected by PerfexCRM API
          const customFieldData = {
            custom_fields: args.values
          };
          
          const response = await httpClient.put<CustomFieldValueResponse>(endpoint, customFieldData);
          return ErrorHandler.createSuccessResponse(
            response.data!,
            'Custom field values updated successfully'
          );
        } catch (error: any) {
          return ErrorHandler.createErrorResponse(error, 'perfex_set_custom_field_values');
        }
      },
    };
  }

  private static createUpdateCustomFieldValueTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_update_custom_field_value',
      description: 'Update a single custom field value for a specific entity instance',
      inputSchema: {
        type: 'object',
        properties: {
          entity: {
            type: 'string',
            description: 'Entity type',
            enum: ['customers', 'leads', 'staff', 'contacts', 'projects', 'tasks', 'invoices', 'estimates', 'expenses', 'contracts', 'proposals', 'items', 'subscriptions']
          },
          entity_id: {
            type: 'number',
            description: 'ID of the entity instance',
            minimum: 1,
          },
          field_id: {
            type: 'string',
            description: 'Custom field ID or slug',
            minLength: 1,
          },
          value: {
            type: 'string',
            description: 'New value for the custom field',
          },
        },
        required: ['entity', 'entity_id', 'field_id', 'value'],
        additionalProperties: false,
      },
      handler: async (args: UpdateCustomFieldValueRequest): Promise<StandardResponse<CustomFieldValueResponse>> => {
        try {
          const endpoint = `/custom_fields/${args.entity}/${args.entity_id}/${args.field_id}`;
          
          const customFieldData = {
            value: args.value
          };
          
          const response = await httpClient.put<CustomFieldValueResponse>(endpoint, customFieldData);
          return ErrorHandler.createSuccessResponse(
            response.data!,
            'Custom field value updated successfully'
          );
        } catch (error: any) {
          return ErrorHandler.createErrorResponse(error, 'perfex_update_custom_field_value');
        }
      },
    };
  }

  private static createDeleteCustomFieldValueTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_delete_custom_field_value',
      description: 'Delete a custom field value for a specific entity instance',
      inputSchema: {
        type: 'object',
        properties: {
          entity: {
            type: 'string',
            description: 'Entity type',
            enum: ['customers', 'leads', 'staff', 'contacts', 'projects', 'tasks', 'invoices', 'estimates', 'expenses', 'contracts', 'proposals', 'items', 'subscriptions']
          },
          entity_id: {
            type: 'number',
            description: 'ID of the entity instance',
            minimum: 1,
          },
          field_id: {
            type: 'string',
            description: 'Custom field ID or slug',
            minLength: 1,
          },
        },
        required: ['entity', 'entity_id', 'field_id'],
        additionalProperties: false,
      },
      handler: async (args: DeleteCustomFieldValueRequest): Promise<StandardResponse<null>> => {
        try {
          const endpoint = `/custom_fields/${args.entity}/${args.entity_id}/${args.field_id}`;
          
          await httpClient.delete(endpoint);
          return ErrorHandler.createSuccessResponse(
            null,
            'Custom field value deleted successfully'
          );
        } catch (error: any) {
          return ErrorHandler.createErrorResponse(error, 'perfex_delete_custom_field_value');
        }
      },
    };
  }
}