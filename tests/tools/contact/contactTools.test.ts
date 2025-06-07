import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient.js';
import { ContactTools } from '../../../src/tools/contact/contactTools.js';
import { CONTACT_PERMISSIONS } from '../../../src/types/contact.js';

// Mock the PerfexHttpClient
jest.mock('../../../src/clients/PerfexHttpClient.js');

describe('Contact Tools', () => {
  let mockHttpClient: jest.Mocked<PerfexHttpClient>;
  let tools: any[];

  beforeEach(() => {
    jest.clearAllMocks();
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      getInstance: jest.fn()
    } as any;
    
    // Get all tools
    tools = ContactTools.getTools(mockHttpClient);
  });

  describe('perfex_list_contacts', () => {
    const tool = () => tools.find(t => t.name === 'perfex_list_contacts');

    it('should list all contacts for a customer', async () => {
      const mockContacts = [
        { id: '1', firstname: 'John', lastname: 'Doe', email: 'john@example.com' },
        { id: '2', firstname: 'Jane', lastname: 'Smith', email: 'jane@example.com' }
      ];

      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: mockContacts
      });

      const result = await tool().handler({ customer_id: 1 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/contacts/1');
      expect(result).toEqual({
        status: true,
        data: mockContacts,
        count: 2,
        message: 'Retrieved 2 contacts for customer 1'
      });
    });

    it('should handle empty contact list', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      const result = await tool().handler({ customer_id: 1 });

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'Retrieved 0 contacts for customer 1'
      });
    });

    it('should handle errors gracefully', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Network error'));

      const result = await tool().handler({ customer_id: 1 });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('perfex_get_contact', () => {
    const tool = () => tools.find(t => t.name === 'perfex_get_contact');

    it('should get a specific contact', async () => {
      const mockContact = {
        id: '1',
        firstname: 'John',
        lastname: 'Doe',
        email: 'john@example.com'
      };

      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: mockContact
      });

      const result = await tool().handler({ customer_id: 1, contact_id: 1 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/contacts/1/1');
      expect(result).toEqual({
        status: true,
        data: mockContact,
        message: 'Contact retrieved successfully'
      });
    });
  });

  describe('perfex_create_contact', () => {
    const tool = () => tools.find(t => t.name === 'perfex_create_contact');

    it('should create a contact successfully', async () => {
      const mockResponse = {
        status: true,
        message: 'Contact created successfully',
        data: { id: '1', firstname: 'John', lastname: 'Doe' }
      };

      mockHttpClient.post.mockResolvedValue(mockResponse);

      const result = await tool().handler({
        customer_id: 1,
        firstname: 'John',
        lastname: 'Doe',
        email: 'john.doe@example.com',
        title: 'Manager',
        permissions: [1, 2, 3]
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/contacts/', {
        customer_id: '1',
        firstname: 'John',
        lastname: 'Doe',
        email: 'john.doe@example.com',
        title: 'Manager',
        permissions: [1, 2, 3]
      });

      expect(result).toEqual({
        status: true,
        message: 'Contact created successfully',
        data: mockResponse.data
      });
    });

    it('should handle all optional fields correctly', async () => {
      const mockResponse = {
        status: true,
        message: 'Success'
      };

      mockHttpClient.post.mockResolvedValue(mockResponse);

      await tool().handler({
        customer_id: 1,
        firstname: 'John',
        lastname: 'Doe',
        email: 'john@example.com',
        phonenumber: '+1234567890',
        direction: 'ltr',
        password: 'securepass',
        is_primary: 'on',
        donotsendwelcomeemail: true,
        send_set_password_email: true,
        invoice_emails: 'invoice_emails',
        project_emails: 'project_emails'
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/contacts/', expect.objectContaining({
        customer_id: '1',
        firstname: 'John',
        lastname: 'Doe',
        email: 'john@example.com',
        phonenumber: '+1234567890',
        direction: 'ltr',
        password: 'securepass',
        is_primary: 'on',
        donotsendwelcomeemail: '1',
        send_set_password_email: '1',
        invoice_emails: 'invoice_emails',
        project_emails: 'project_emails'
      }));
    });

    it('should handle API errors', async () => {
      const mockResponse = {
        status: false,
        message: 'Email already exists',
        error: 'This email is already in use'
      };

      mockHttpClient.post.mockResolvedValue(mockResponse);

      const result = await tool().handler({
        customer_id: 1,
        firstname: 'John',
        lastname: 'Doe',
        email: 'existing@example.com'
      });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('perfex_update_contact', () => {
    const tool = () => tools.find(t => t.name === 'perfex_update_contact');

    it('should update a contact successfully', async () => {
      const mockResponse = {
        status: true,
        message: 'Contact updated successfully'
      };

      mockHttpClient.put.mockResolvedValue(mockResponse);

      const result = await tool().handler({
        id: 1,
        firstname: 'Jane',
        lastname: 'Smith',
        email: 'jane.smith@example.com',
        permissions: [4, 5, 6]
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/contacts/1', {
        firstname: 'Jane',
        lastname: 'Smith',
        email: 'jane.smith@example.com',
        permissions: [4, 5, 6]
      });

      expect(result).toEqual({
        status: true,
        message: 'Contact updated successfully',
        data: undefined
      });
    });

    it('should include customer_id when changing association', async () => {
      const mockResponse = {
        status: true
      };

      mockHttpClient.put.mockResolvedValue(mockResponse);

      await tool().handler({
        id: 1,
        firstname: 'Jane',
        lastname: 'Smith',
        email: 'jane@example.com',
        customer_id: 2
      });

      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/contacts/1', expect.objectContaining({
        customer_id: '2'
      }));
    });
  });

  describe('perfex_delete_contact', () => {
    const tool = () => tools.find(t => t.name === 'perfex_delete_contact');

    it('should delete a contact successfully', async () => {
      const mockResponse = {
        status: true,
        message: 'Contact deleted successfully'
      };

      mockHttpClient.delete.mockResolvedValue(mockResponse);

      const result = await tool().handler({ id: 1 });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/api/delete/contacts/1');
      expect(result).toEqual({
        status: true,
        message: 'Contact deleted successfully'
      });
    });

    it('should handle deletion errors', async () => {
      const mockResponse = {
        status: false,
        message: 'Contact not found'
      };

      mockHttpClient.delete.mockResolvedValue(mockResponse);

      const result = await tool().handler({ id: 999 });

      expect(result.status).toBe(false);
      expect(result.error).toBe('Contact not found');
    });
  });

  describe('perfex_search_contacts', () => {
    const tool = () => tools.find(t => t.name === 'perfex_search_contacts');

    it('should search contacts successfully', async () => {
      const mockContacts = [
        { id: '1', firstname: 'John', lastname: 'Doe', email: 'john@example.com' }
      ];

      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: mockContacts
      });

      const result = await tool().handler({ keysearch: 'john' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/contacts/search/john');
      expect(result).toEqual({
        status: true,
        data: mockContacts,
        count: 1,
        search_term: 'john',
        message: 'Found 1 contacts matching "john"'
      });
    });

    it('should handle special characters in search', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: []
      });

      await tool().handler({ keysearch: 'test@example.com' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/contacts/search/test%40example.com');
    });

    it('should handle non-array responses', async () => {
      mockHttpClient.get.mockResolvedValue({
        status: true,
        data: null
      });

      const result = await tool().handler({ keysearch: 'test' });

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        search_term: 'test',
        message: 'Found 0 contacts matching "test"'
      });
    });
  });

  describe('perfex_list_contact_permissions', () => {
    const tool = () => tools.find(t => t.name === 'perfex_list_contact_permissions');

    it('should list all contact permissions', async () => {
      const result = await tool().handler({});

      expect(result).toEqual({
        status: true,
        data: CONTACT_PERMISSIONS,
        count: CONTACT_PERMISSIONS.length,
        message: 'Contact permissions retrieved successfully'
      });
    });

    it('should include all expected permissions', async () => {
      const result = await tool().handler({});
      const permissions = result.data as typeof CONTACT_PERMISSIONS;

      expect(permissions).toHaveLength(6);
      expect(permissions.map(p => p.id)).toEqual([1, 2, 3, 4, 5, 6]);
      expect(permissions.map(p => p.name)).toEqual([
        'Invoices', 'Estimates', 'Contracts', 'Proposals', 'Support', 'Projects'
      ]);
    });
  });

  describe('getTools', () => {
    it('should return all contact tools', () => {
      expect(tools).toHaveLength(7);
      expect(tools.map(t => t.name)).toEqual([
        'perfex_list_contacts',
        'perfex_get_contact',
        'perfex_create_contact',
        'perfex_update_contact',
        'perfex_delete_contact',
        'perfex_search_contacts',
        'perfex_list_contact_permissions'
      ]);
    });

    it('should have proper descriptions and schemas for all tools', () => {
      tools.forEach(tool => {
        expect(tool.description).toBeTruthy();
        expect(tool.inputSchema).toBeDefined();
        expect(tool.handler).toBeDefined();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      const tool = tools.find(t => t.name === 'perfex_create_contact');
      const networkError = new Error('Network error');
      
      mockHttpClient.post.mockRejectedValue(networkError);

      const result = await tool.handler({
        customer_id: 1,
        firstname: 'John',
        lastname: 'Doe',
        email: 'john@example.com'
      });

      expect(result.status).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});