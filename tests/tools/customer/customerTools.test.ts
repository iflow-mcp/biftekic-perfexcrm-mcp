import { CustomerTools } from '../../../src/tools/customer/customerTools';
import { PerfexHttpClient } from '../../../src/clients/PerfexHttpClient';
import { PerfexAPIError } from '../../../src/types/http';

// Mock the HTTP client module
jest.mock('../../../src/clients/PerfexHttpClient', () => ({
  PerfexHttpClient: {
    getInstance: jest.fn(),
  },
}));

describe('CustomerTools', () => {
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
    tools = CustomerTools.getTools(mockHttpClient);
  });

  describe('Tool Registration', () => {
    it('should register 6 customer tools', () => {
      expect(tools).toHaveLength(6);
      
      const toolNames = tools.map(tool => tool.name);
      expect(toolNames).toContain('perfex_list_customers');
      expect(toolNames).toContain('perfex_get_customer');
      expect(toolNames).toContain('perfex_create_customer');
      expect(toolNames).toContain('perfex_update_customer');
      expect(toolNames).toContain('perfex_delete_customer');
      expect(toolNames).toContain('perfex_search_customers');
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

  describe('perfex_list_customers', () => {
    let listCustomersTool: any;

    beforeEach(() => {
      listCustomersTool = tools.find(tool => tool.name === 'perfex_list_customers');
    });

    it('should list customers without pagination', async () => {
      const mockResponse = [
        { id: '1', company: 'Company A' },
        { id: '2', company: 'Company B' },
      ] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listCustomersTool.handler({});

      expect(mockHttpClient.get).toHaveBeenCalledWith('/customers', { params: undefined });
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        count: 2,
        message: 'Retrieved 2 customers',
      });
    });

    it('should list customers with pagination', async () => {
      const mockResponse = [{ id: '1', company: 'Company A' }] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listCustomersTool.handler({ page: 2, limit: 10 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/customers', {
        params: { page: 2, limit: 10 },
      });
      expect(result.status).toBe(true);
      expect(result.count).toBe(1);
    });

    it('should handle response with status object', async () => {
      const mockResponse = {
        status: true,
        data: [{ id: '1', company: 'Company A' }],
        message: 'Success',
      };
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await listCustomersTool.handler({});

      expect(result).toEqual(mockResponse);
    });

    it('should handle empty response', async () => {
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await listCustomersTool.handler({});

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'Customers retrieved successfully',
      });
    });

    it('should handle errors', async () => {
      const error = new PerfexAPIError('Network error', 500);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await listCustomersTool.handler({});

      expect(result).toEqual({
        status: false,
        error: 'Network error',
        details: error,
      });
    });
  });

  describe('perfex_get_customer', () => {
    let getCustomerTool: any;

    beforeEach(() => {
      getCustomerTool = tools.find(tool => tool.name === 'perfex_get_customer');
    });

    it('should get customer by ID', async () => {
      const mockResponse = { id: '123', company: 'Test Company' } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await getCustomerTool.handler({ id: '123' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/customers/123');
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        message: 'Customer 123 retrieved successfully',
      });
    });

    it('should handle customer not found', async () => {
      const error = new PerfexAPIError('Customer not found', 404);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await getCustomerTool.handler({ id: '999' });

      expect(result).toEqual({
        status: false,
        error: 'Customer not found',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = getCustomerTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });
  });

  describe('perfex_create_customer', () => {
    let createCustomerTool: any;

    beforeEach(() => {
      createCustomerTool = tools.find(tool => tool.name === 'perfex_create_customer');
    });

    it('should create customer with required fields only', async () => {
      const mockResponse = { status: true, message: 'Customer created successfully' };
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const customerData = { company: 'New Company' };
      const result = await createCustomerTool.handler(customerData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/customers', customerData);
      expect(result).toEqual({
        status: true,
        message: 'Customer created successfully',
        data: mockResponse,
      });
    });

    it('should create customer with all optional fields', async () => {
      const mockResponse = { status: true, message: 'Customer created successfully' };
      mockHttpClient.post.mockResolvedValue(mockResponse);

      const customerData = {
        company: 'Full Company',
        vat: '123456789',
        phonenumber: '+1234567890',
        website: 'https://example.com',
        address: '123 Main St',
        city: 'Anytown',
        state: 'State',
        zip: '12345',
        country: 'Country',
        billing_street: '456 Billing St',
        billing_city: 'Billing City',
        billing_state: 'Billing State',
        billing_zip: '67890',
        billing_country: 'Billing Country',
        shipping_street: '789 Shipping St',
        shipping_city: 'Shipping City',
        shipping_state: 'Shipping State',
        shipping_zip: '13579',
        shipping_country: 'Shipping Country',
        custom_fields: {
          field1: 'value1',
          field2: 'value2',
        },
      };

      const result = await createCustomerTool.handler(customerData);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/customers', customerData);
      expect(result.status).toBe(true);
    });

    it('should handle creation errors', async () => {
      const error = new PerfexAPIError('Company name required', 400);
      mockHttpClient.post.mockRejectedValue(error);

      const result = await createCustomerTool.handler({ company: '' });

      expect(result).toEqual({
        status: false,
        error: 'Company name required',
        details: error,
      });
    });

    it('should require company field', () => {
      const schema = createCustomerTool.inputSchema;
      expect(schema.required).toContain('company');
      expect(schema.properties.company.type).toBe('string');
    });

    it('should have proper schema for optional fields', () => {
      const schema = createCustomerTool.inputSchema;
      const props = schema.properties;

      expect(props.vat.type).toBe('string');
      expect(props.phonenumber.type).toBe('string');
      expect(props.website.type).toBe('string');
      expect(props.groups_in.type).toBe('array');
      expect(props.groups_in.items.type).toBe('number');
      expect(props.custom_fields.type).toBe('object');
      expect(props.custom_fields.additionalProperties).toBe(true);
    });
  });

  describe('perfex_update_customer', () => {
    let updateCustomerTool: any;

    beforeEach(() => {
      updateCustomerTool = tools.find(tool => tool.name === 'perfex_update_customer');
    });

    it('should update customer with partial data', async () => {
      const mockResponse = { status: true, message: 'Customer updated successfully' };
      mockHttpClient.put.mockResolvedValue(mockResponse as any);

      const updateData = {
        id: '123',
        company: 'Updated Company Name',
        phonenumber: '+1234567890',
      };

      const result = await updateCustomerTool.handler(updateData);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/customers/123', {
        company: 'Updated Company Name',
        phonenumber: '+1234567890',
      });
      expect(result).toEqual({
        status: true,
        message: 'Customer updated successfully',
        data: mockResponse,
      });
    });

    it('should update customer with all fields', async () => {
      const mockResponse = { status: true, message: 'Customer updated successfully' };
      mockHttpClient.put.mockResolvedValue(mockResponse as any);

      const updateData = {
        id: '123',
        company: 'Full Update Company',
        vat: '987654321',
        phonenumber: '+9876543210',
        website: 'https://updated.com',
        address: 'Updated Address',
        city: 'Updated City',
        state: 'Updated State',
        zip: '54321',
        country: 'Updated Country',
        billing_street: 'Updated Billing St',
        shipping_street: 'Updated Shipping St',
        custom_fields: {
          updated_field: 'updated_value',
        },
      };

      const result = await updateCustomerTool.handler(updateData);

      expect(mockHttpClient.put).toHaveBeenCalledWith('/customers/123', {
        company: 'Full Update Company',
        vat: '987654321',
        phonenumber: '+9876543210',
        website: 'https://updated.com',
        address: 'Updated Address',
        city: 'Updated City',
        state: 'Updated State',
        zip: '54321',
        country: 'Updated Country',
        billing_street: 'Updated Billing St',
        shipping_street: 'Updated Shipping St',
        custom_fields: {
          updated_field: 'updated_value',
        },
      });
      expect(result.status).toBe(true);
    });

    it('should handle update errors', async () => {
      const error = new PerfexAPIError('Customer not found', 404);
      mockHttpClient.put.mockRejectedValue(error);

      const result = await updateCustomerTool.handler({ id: '999', company: 'Test' });

      expect(result).toEqual({
        status: false,
        error: 'Customer not found',
        details: error,
      });
    });

    it('should require id field', () => {
      const schema = updateCustomerTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });

    it('should have optional fields for updates', () => {
      const schema = updateCustomerTool.inputSchema;
      const props = schema.properties;

      // Company should be optional for updates
      expect(schema.required).not.toContain('company');
      expect(props.company.type).toBe('string');
      
      // Other fields should be optional too
      expect(props.vat.type).toBe('string');
      expect(props.phonenumber.type).toBe('string');
      expect(props.custom_fields.type).toBe('object');
    });
  });

  describe('perfex_delete_customer', () => {
    let deleteCustomerTool: any;

    beforeEach(() => {
      deleteCustomerTool = tools.find(tool => tool.name === 'perfex_delete_customer');
    });

    it('should delete customer by ID', async () => {
      const mockResponse = { status: true, message: 'Customer deleted successfully' };
      mockHttpClient.delete.mockResolvedValue(mockResponse as any);

      const result = await deleteCustomerTool.handler({ id: '123' });

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/delete/customers/123');
      expect(result).toEqual({
        status: true,
        message: 'Customer deleted successfully',
        data: mockResponse,
      });
    });

    it('should handle delete errors', async () => {
      const error = new PerfexAPIError('Customer not found', 404);
      mockHttpClient.delete.mockRejectedValue(error);

      const result = await deleteCustomerTool.handler({ id: '999' });

      expect(result).toEqual({
        status: false,
        error: 'Customer not found',
        details: error,
      });
    });

    it('should handle delete failure', async () => {
      const error = new PerfexAPIError('Cannot delete customer with active projects', 400);
      mockHttpClient.delete.mockRejectedValue(error);

      const result = await deleteCustomerTool.handler({ id: '123' });

      expect(result).toEqual({
        status: false,
        error: 'Cannot delete customer with active projects',
        details: error,
      });
    });

    it('should require id parameter', () => {
      const schema = deleteCustomerTool.inputSchema;
      expect(schema.required).toContain('id');
      expect(schema.properties.id.type).toBe('string');
    });

    it('should only accept id parameter', () => {
      const schema = deleteCustomerTool.inputSchema;
      expect(Object.keys(schema.properties)).toEqual(['id']);
      expect(schema.additionalProperties).toBe(false);
    });
  });

  describe('perfex_search_customers', () => {
    let searchCustomersTool: any;

    beforeEach(() => {
      searchCustomersTool = tools.find(tool => tool.name === 'perfex_search_customers');
    });

    it('should search customers and return array', async () => {
      const mockResponse = [
        { id: '1', company: 'Test Company' },
        { id: '2', company: 'Another Test Company' },
      ] as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchCustomersTool.handler({ search: 'Test' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/customers/search/Test');
      expect(result).toEqual({
        status: true,
        data: mockResponse,
        count: 2,
        message: 'Found 2 customers matching "Test"',
      });
    });

    it('should search customers and return single object', async () => {
      const mockResponse = { id: '1', company: 'Test Company' } as any;
      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await searchCustomersTool.handler({ search: 'Test' });

      expect(result).toEqual({
        status: true,
        data: [mockResponse],
        count: 1,
        message: 'Found 1 customers matching "Test"',
      });
    });

    it('should handle no results', async () => {
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await searchCustomersTool.handler({ search: 'NonExistent' });

      expect(result).toEqual({
        status: true,
        data: [],
        count: 0,
        message: 'No customers found matching "NonExistent"',
      });
    });

    it('should encode search parameters', async () => {
      const mockResponse: any[] = [];
      mockHttpClient.get.mockResolvedValue(mockResponse as any);

      await searchCustomersTool.handler({ search: 'test & company' });

      expect(mockHttpClient.get).toHaveBeenCalledWith('/customers/search/test%20%26%20company');
    });

    it('should handle search errors', async () => {
      const error = new PerfexAPIError('Search failed', 500);
      mockHttpClient.get.mockRejectedValue(error);

      const result = await searchCustomersTool.handler({ search: 'Test' });

      expect(result).toEqual({
        status: false,
        error: 'Search failed',
        details: error,
      });
    });

    it('should require search parameter', () => {
      const schema = searchCustomersTool.inputSchema;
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
  });
});