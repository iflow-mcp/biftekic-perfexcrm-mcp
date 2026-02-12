// @ts-nocheck
import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { ErrorHandler, StandardResponse } from '../../errors/ErrorHandler.js';
import { CommonValidationSchemas } from '../../validation/ValidationSchema.js';
import { 
  Customer, 
  CreateCustomerRequest,
  UpdateCustomerRequest
} from '../../types/customer.js';

export class CustomerTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || CustomerTools.httpClient;
    return [
      CustomerTools.createListCustomersTool(client),
      CustomerTools.createGetCustomerTool(client),
      CustomerTools.createCreateCustomerTool(client),
      CustomerTools.createUpdateCustomerTool(client),
      CustomerTools.createDeleteCustomerTool(client),
      CustomerTools.createSearchCustomersTool(client),
    ];
  }

  private static createListCustomersTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_list_customers',
      description: 'Retrieve all customers from PerfexCRM',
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
            description: 'Number of customers per page (optional)',
            minimum: 1,
            maximum: 100,
          },
        },
        additionalProperties: false,
      },
      handler: async (args: { page?: number; limit?: number }) => {
        try {
          const params: Record<string, any> = {};
          if (args.page) params.page = args.page;
          if (args.limit) params.limit = args.limit;

          const response = await httpClient.get<Customer[]>('/customers', {
            params: Object.keys(params).length > 0 ? params : undefined,
          });

          // Handle different response formats
          if (Array.isArray(response)) {
            return {
              status: true,
              data: response,
              count: response.length,
              message: `Retrieved ${response.length} customers`,
            };
          } else if (response && typeof response === 'object' && 'status' in response) {
            return response;
          } else {
            return {
              status: true,
              data: response ? [response] : [],
              count: response ? 1 : 0,
              message: 'Customers retrieved successfully',
            };
          }
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to retrieve customers',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createGetCustomerTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_customer',
      description: 'Retrieve a specific customer by ID from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Customer ID',
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: string }) => {
        try {
          const response = await httpClient.get<Customer>(`/customers/${args.id}`);
          
          return {
            status: true,
            data: response,
            message: `Customer ${args.id} retrieved successfully`,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to retrieve customer ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createCreateCustomerTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_create_customer',
      description: 'Create a new customer in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          company: {
            type: 'string',
            description: 'Customer company name (required)',
          },
          vat: {
            type: 'string',
            description: 'VAT number (optional)',
          },
          phonenumber: {
            type: 'string',
            description: 'Customer phone number (optional)',
          },
          website: {
            type: 'string',
            description: 'Customer website URL (optional)',
          },
          groups_in: {
            type: 'array',
            items: { type: 'number' },
            description: 'Customer group IDs (optional)',
          },
          default_language: {
            type: 'string',
            description: 'Default language for customer (optional)',
          },
          default_currency: {
            type: 'string',
            description: 'Default currency for customer (optional)',
          },
          address: {
            type: 'string',
            description: 'Customer address (optional)',
          },
          city: {
            type: 'string',
            description: 'Customer city (optional)',
          },
          state: {
            type: 'string',
            description: 'Customer state (optional)',
          },
          zip: {
            type: 'string',
            description: 'Customer ZIP code (optional)',
          },
          country: {
            type: 'string',
            description: 'Customer country (optional)',
          },
          billing_street: {
            type: 'string',
            description: 'Billing address street (optional)',
          },
          billing_city: {
            type: 'string',
            description: 'Billing address city (optional)',
          },
          billing_state: {
            type: 'string',
            description: 'Billing address state (optional)',
          },
          billing_zip: {
            type: 'string',
            description: 'Billing address ZIP (optional)',
          },
          billing_country: {
            type: 'string',
            description: 'Billing address country (optional)',
          },
          shipping_street: {
            type: 'string',
            description: 'Shipping address street (optional)',
          },
          shipping_city: {
            type: 'string',
            description: 'Shipping address city (optional)',
          },
          shipping_state: {
            type: 'string',
            description: 'Shipping address state (optional)',
          },
          shipping_zip: {
            type: 'string',
            description: 'Shipping address ZIP (optional)',
          },
          shipping_country: {
            type: 'string',
            description: 'Shipping address country (optional)',
          },
          partnership_type: {
            type: 'string',
            description: 'Partnership type (optional)',
          },
          custom_fields: {
            type: 'object',
            description: 'Custom field values as key-value pairs (optional)',
            additionalProperties: true,
          },
        },
        required: ['company'],
        additionalProperties: false,
      },
      handler: async (args: CreateCustomerRequest): Promise<StandardResponse<Customer>> => {
        // Validate input
        const validationSchema = CommonValidationSchemas.createCustomerSchema();
        const validationResult = validationSchema.validate(args);
        
        const validationError = ErrorHandler.validateToolArguments(validationResult, 'perfex_create_customer');
        if (validationError) {
          return validationError;
        }

        try {
          const response = await httpClient.post<Customer>('/customers', args);
          return ErrorHandler.createSuccessResponse(
            response.data!, 
            'Customer created successfully'
          );
        } catch (error: any) {
          return ErrorHandler.createErrorResponse(error, 'perfex_create_customer');
        }
      },
    };
  }

  private static createUpdateCustomerTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_update_customer',
      description: 'Update an existing customer in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Customer ID (required)',
          },
          company: {
            type: 'string',
            description: 'Customer company name (optional for updates)',
          },
          vat: {
            type: 'string',
            description: 'VAT number (optional)',
          },
          phonenumber: {
            type: 'string',
            description: 'Customer phone number (optional)',
          },
          website: {
            type: 'string',
            description: 'Customer website URL (optional)',
          },
          groups_in: {
            type: 'array',
            items: { type: 'number' },
            description: 'Customer group IDs (optional)',
          },
          default_language: {
            type: 'string',
            description: 'Default language for customer (optional)',
          },
          default_currency: {
            type: 'string',
            description: 'Default currency for customer (optional)',
          },
          address: {
            type: 'string',
            description: 'Customer address (optional)',
          },
          city: {
            type: 'string',
            description: 'Customer city (optional)',
          },
          state: {
            type: 'string',
            description: 'Customer state (optional)',
          },
          zip: {
            type: 'string',
            description: 'Customer ZIP code (optional)',
          },
          country: {
            type: 'string',
            description: 'Customer country (optional)',
          },
          billing_street: {
            type: 'string',
            description: 'Billing address street (optional)',
          },
          billing_city: {
            type: 'string',
            description: 'Billing address city (optional)',
          },
          billing_state: {
            type: 'string',
            description: 'Billing address state (optional)',
          },
          billing_zip: {
            type: 'string',
            description: 'Billing address ZIP (optional)',
          },
          billing_country: {
            type: 'string',
            description: 'Billing address country (optional)',
          },
          shipping_street: {
            type: 'string',
            description: 'Shipping address street (optional)',
          },
          shipping_city: {
            type: 'string',
            description: 'Shipping address city (optional)',
          },
          shipping_state: {
            type: 'string',
            description: 'Shipping address state (optional)',
          },
          shipping_zip: {
            type: 'string',
            description: 'Shipping address ZIP (optional)',
          },
          shipping_country: {
            type: 'string',
            description: 'Shipping address country (optional)',
          },
          partnership_type: {
            type: 'string',
            description: 'Partnership type (optional)',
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
      handler: async (args: UpdateCustomerRequest & { id: string }) => {
        try {
          const { id, ...updateData } = args;
          const response = await httpClient.put(`/customers/${id}`, updateData);
          
          return {
            status: true,
            message: response.message || 'Customer updated successfully',
            data: response.data || response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to update customer ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createDeleteCustomerTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_delete_customer',
      description: 'Delete a customer from PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Customer ID to delete',
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: string }) => {
        try {
          const response = await httpClient.delete(`/delete/customers/${args.id}`);
          
          return {
            status: true,
            message: response.message || 'Customer deleted successfully',
            data: response.data || response,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to delete customer ${args.id}`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createSearchCustomersTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_search_customers',
      description: 'Search for customers by keyword in PerfexCRM',
      inputSchema: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Search keyword to find customers',
            minLength: 1,
          },
        },
        required: ['search'],
        additionalProperties: false,
      },
      handler: async (args: { search: string }) => {
        try {
          const response = await httpClient.get<Customer[]>(
            `/customers/search/${encodeURIComponent(args.search)}`
          );

          // Handle different response formats
          if (Array.isArray(response)) {
            return {
              status: true,
              data: response,
              count: response.length,
              message: `Found ${response.length} customers matching "${args.search}"`,
            };
          } else if (response && typeof response === 'object') {
            const customers = Array.isArray(response) ? response : [response];
            return {
              status: true,
              data: customers,
              count: customers.length,
              message: `Found ${customers.length} customers matching "${args.search}"`,
            };
          } else {
            return {
              status: true,
              data: [],
              count: 0,
              message: `No customers found matching "${args.search}"`,
            };
          }
        } catch (error: any) {
          return {
            status: false,
            error: error.message || `Failed to search for customers with "${args.search}"`,
            details: error.response?.data || error,
          };
        }
      },
    };
  }
}