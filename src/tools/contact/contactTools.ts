import { PerfexTool } from '../ToolRegistry.js';
import { PerfexHttpClient } from '../../clients/PerfexHttpClient.js';
import { 
  CreateContactRequest, 
  UpdateContactRequest, 
  ContactResponse,
  CONTACT_PERMISSIONS
} from '../../types/contact.js';

export class ContactTools {
  private static httpClient = PerfexHttpClient.getInstance();

  public static getTools(httpClient?: PerfexHttpClient): PerfexTool[] {
    const client = httpClient || ContactTools.httpClient;
    return [
      ContactTools.createListContactsTool(client),
      ContactTools.createGetContactTool(client),
      ContactTools.createCreateContactTool(client),
      ContactTools.createUpdateContactTool(client),
      ContactTools.createDeleteContactTool(client),
      ContactTools.createSearchContactsTool(client),
      ContactTools.createListPermissionsTool(),
    ];
  }

  private static createListContactsTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_list_contacts',
      description: 'List all contacts for a specific customer',
      inputSchema: {
        type: 'object',
        properties: {
          customer_id: {
            type: 'number',
            description: 'Customer ID to get contacts for',
            minimum: 1,
          },
        },
        required: ['customer_id'],
        additionalProperties: false,
      },
      handler: async (args: { customer_id: number }) => {
        try {
          const response = await httpClient.get<ContactResponse[]>(`/api/contacts/${args.customer_id}`);
          
          // Handle the response which could be an array or wrapped in data property
          const contacts = response.data || response;
          const contactArray = Array.isArray(contacts) ? contacts : [];
          
          return {
            status: true,
            data: contactArray,
            count: contactArray.length,
            message: `Retrieved ${contactArray.length} contacts for customer ${args.customer_id}`,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to retrieve contacts',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createGetContactTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_get_contact',
      description: 'Get a specific contact by customer ID and contact ID',
      inputSchema: {
        type: 'object',
        properties: {
          customer_id: {
            type: 'number',
            description: 'Customer ID',
            minimum: 1,
          },
          contact_id: {
            type: 'number',
            description: 'Contact ID',
            minimum: 1,
          },
        },
        required: ['customer_id', 'contact_id'],
        additionalProperties: false,
      },
      handler: async (args: { customer_id: number; contact_id: number }) => {
        try {
          const response = await httpClient.get<ContactResponse>(
            `/api/contacts/${args.customer_id}/${args.contact_id}`
          );
          
          // Handle the response which could be direct or wrapped in data property
          const contact = response.data || response;
          
          return {
            status: true,
            data: contact,
            message: 'Contact retrieved successfully',
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to retrieve contact',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createCreateContactTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_create_contact',
      description: 'Create a new contact for a customer',
      inputSchema: {
        type: 'object',
        properties: {
          customer_id: {
            type: 'number',
            description: 'Customer ID to associate the contact with',
            minimum: 1,
          },
          firstname: {
            type: 'string',
            description: 'Contact first name',
            minLength: 1,
          },
          lastname: {
            type: 'string',
            description: 'Contact last name',
            minLength: 1,
          },
          email: {
            type: 'string',
            description: 'Contact email address',
            format: 'email',
          },
          title: {
            type: 'string',
            description: 'Contact position/job title',
          },
          phonenumber: {
            type: 'string',
            description: 'Contact phone number',
          },
          direction: {
            type: 'string',
            description: 'Text direction',
            enum: ['rtl', 'ltr'],
          },
          password: {
            type: 'string',
            description: 'Contact password (required only if sending set password email)',
          },
          is_primary: {
            type: 'string',
            description: 'Set as primary contact',
            enum: ['on', 'off'],
          },
          donotsendwelcomeemail: {
            type: 'boolean',
            description: 'Skip sending welcome email',
          },
          send_set_password_email: {
            type: 'boolean',
            description: 'Send password setup email',
          },
          permissions: {
            type: 'array',
            description: `Contact permissions: ${CONTACT_PERMISSIONS.map(p => `${p.id}=${p.name}`).join(', ')}`,
            items: {
              type: 'number',
              minimum: 1,
              maximum: 6,
            },
          },
          invoice_emails: {
            type: 'string',
            description: 'Enable invoice email notifications (set to "invoice_emails")',
          },
          estimate_emails: {
            type: 'string',
            description: 'Enable estimate email notifications (set to "estimate_emails")',
          },
          credit_note_emails: {
            type: 'string',
            description: 'Enable credit note email notifications (set to "credit_note_emails")',
          },
          contract_emails: {
            type: 'string',
            description: 'Enable contract email notifications (set to "contract_emails")',
          },
          task_emails: {
            type: 'string',
            description: 'Enable task email notifications (set to "task_emails")',
          },
          project_emails: {
            type: 'string',
            description: 'Enable project email notifications (set to "project_emails")',
          },
          ticket_emails: {
            type: 'string',
            description: 'Enable ticket email notifications (set to "ticket_emails")',
          },
        },
        required: ['customer_id', 'firstname', 'lastname', 'email'],
        additionalProperties: false,
      },
      handler: async (args: CreateContactRequest & { [key: string]: any }) => {
        try {
          // Prepare form data
          const formData: Record<string, any> = {
            customer_id: args.customer_id.toString(),
            firstname: args.firstname,
            lastname: args.lastname,
            email: args.email,
          };

          // Add optional fields
          if (args.title) formData.title = args.title;
          if (args.phonenumber) formData.phonenumber = args.phonenumber;
          if (args.direction) formData.direction = args.direction;
          if (args.password) formData.password = args.password;
          if (args.is_primary) formData.is_primary = args.is_primary;
          if (args.donotsendwelcomeemail) formData.donotsendwelcomeemail = '1';
          if (args.send_set_password_email) formData.send_set_password_email = '1';
          
          // Handle permissions array
          if (args.permissions && args.permissions.length > 0) {
            formData.permissions = args.permissions;
          }

          // Handle email notification flags
          const emailFields = ['invoice_emails', 'estimate_emails', 'credit_note_emails', 
                              'contract_emails', 'task_emails', 'project_emails', 'ticket_emails'];
          emailFields.forEach(field => {
            if (args[field]) {
              formData[field] = field; // Set field name as value when enabled
            }
          });

          const response = await httpClient.post<any>('/api/contacts/', formData);

          if (!response.status) {
            return {
              status: false,
              error: response.message || 'Failed to create contact',
              details: response.error || response.data?.error || response,
            };
          }

          return {
            status: true,
            message: response.message || 'Contact created successfully',
            data: response.data,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to create contact',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createUpdateContactTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_update_contact',
      description: 'Update an existing contact',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'number',
            description: 'Contact ID to update',
            minimum: 1,
          },
          customer_id: {
            type: 'number',
            description: 'Customer ID (if changing association)',
            minimum: 1,
          },
          firstname: {
            type: 'string',
            description: 'Contact first name',
            minLength: 1,
          },
          lastname: {
            type: 'string',
            description: 'Contact last name',
            minLength: 1,
          },
          email: {
            type: 'string',
            description: 'Contact email address',
            format: 'email',
          },
          title: {
            type: 'string',
            description: 'Contact position/job title',
          },
          phonenumber: {
            type: 'string',
            description: 'Contact phone number',
          },
          direction: {
            type: 'string',
            description: 'Text direction',
            enum: ['rtl', 'ltr'],
          },
          password: {
            type: 'string',
            description: 'Contact password',
          },
          is_primary: {
            type: 'string',
            description: 'Set as primary contact',
            enum: ['on', 'off'],
          },
          donotsendwelcomeemail: {
            type: 'boolean',
            description: 'Skip sending welcome email',
          },
          send_set_password_email: {
            type: 'boolean',
            description: 'Send password setup email',
          },
          permissions: {
            type: 'array',
            description: `Contact permissions: ${CONTACT_PERMISSIONS.map(p => `${p.id}=${p.name}`).join(', ')}`,
            items: {
              type: 'number',
              minimum: 1,
              maximum: 6,
            },
          },
          invoice_emails: {
            type: 'string',
            description: 'Enable invoice email notifications',
          },
          estimate_emails: {
            type: 'string',
            description: 'Enable estimate email notifications',
          },
          credit_note_emails: {
            type: 'string',
            description: 'Enable credit note email notifications',
          },
          contract_emails: {
            type: 'string',
            description: 'Enable contract email notifications',
          },
          task_emails: {
            type: 'string',
            description: 'Enable task email notifications',
          },
          project_emails: {
            type: 'string',
            description: 'Enable project email notifications',
          },
          ticket_emails: {
            type: 'string',
            description: 'Enable ticket email notifications',
          },
        },
        required: ['id', 'firstname', 'lastname', 'email'],
        additionalProperties: false,
      },
      handler: async (args: UpdateContactRequest & { id: number; [key: string]: any }) => {
        try {
          const { id, ...updateData } = args;
          
          // Prepare form data
          const formData: Record<string, any> = {
            firstname: updateData.firstname,
            lastname: updateData.lastname,
            email: updateData.email,
          };

          // Add optional fields
          if (updateData.customer_id) formData.customer_id = updateData.customer_id.toString();
          if (updateData.title) formData.title = updateData.title;
          if (updateData.phonenumber) formData.phonenumber = updateData.phonenumber;
          if (updateData.direction) formData.direction = updateData.direction;
          if (updateData.password) formData.password = updateData.password;
          if (updateData.is_primary) formData.is_primary = updateData.is_primary;
          if (updateData.donotsendwelcomeemail) formData.donotsendwelcomeemail = '1';
          if (updateData.send_set_password_email) formData.send_set_password_email = '1';
          
          // Handle permissions array
          if (updateData.permissions && updateData.permissions.length > 0) {
            formData.permissions = updateData.permissions;
          }

          // Handle email notification flags
          const emailFields = ['invoice_emails', 'estimate_emails', 'credit_note_emails', 
                              'contract_emails', 'task_emails', 'project_emails', 'ticket_emails'];
          emailFields.forEach(field => {
            if (updateData[field]) {
              formData[field] = field; // Set field name as value when enabled
            }
          });

          const response = await httpClient.put<any>(`/api/contacts/${id}`, formData);

          if (!response.status) {
            return {
              status: false,
              error: response.message || 'Failed to update contact',
              details: response.error || response.data?.error || response,
            };
          }

          return {
            status: true,
            message: response.message || 'Contact updated successfully',
            data: response.data,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to update contact',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createDeleteContactTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_delete_contact',
      description: 'Delete a contact',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'number',
            description: 'Contact ID to delete',
            minimum: 1,
          },
        },
        required: ['id'],
        additionalProperties: false,
      },
      handler: async (args: { id: number }) => {
        try {
          const response = await httpClient.delete<any>(`/api/delete/contacts/${args.id}`);

          if (!response.status) {
            return {
              status: false,
              error: response.message || 'Failed to delete contact',
              details: response.error || response.data?.error || response,
            };
          }

          return {
            status: true,
            message: response.message || 'Contact deleted successfully',
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to delete contact',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createSearchContactsTool(httpClient: PerfexHttpClient): PerfexTool {
    return {
      name: 'perfex_search_contacts',
      description: 'Search contacts by keywords',
      inputSchema: {
        type: 'object',
        properties: {
          keysearch: {
            type: 'string',
            description: 'Search keywords',
            minLength: 1,
          },
        },
        required: ['keysearch'],
        additionalProperties: false,
      },
      handler: async (args: { keysearch: string }) => {
        try {
          const response = await httpClient.get<ContactResponse[]>(
            `/api/contacts/search/${encodeURIComponent(args.keysearch)}`
          );
          
          // Handle the response which could be an array or wrapped in data property
          const contacts = response.data || response;
          const contactArray = Array.isArray(contacts) ? contacts : [];

          return {
            status: true,
            data: contactArray,
            count: contactArray.length,
            search_term: args.keysearch,
            message: `Found ${contactArray.length} contacts matching "${args.keysearch}"`,
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to search contacts',
            details: error.response?.data || error,
          };
        }
      },
    };
  }

  private static createListPermissionsTool(): PerfexTool {
    return {
      name: 'perfex_list_contact_permissions',
      description: 'List all available contact permissions',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      handler: async () => {
        try {
          return {
            status: true,
            data: CONTACT_PERMISSIONS,
            count: CONTACT_PERMISSIONS.length,
            message: 'Contact permissions retrieved successfully',
          };
        } catch (error: any) {
          return {
            status: false,
            error: error.message || 'Failed to list contact permissions',
            details: error.response?.data || error,
          };
        }
      },
    };
  }
}