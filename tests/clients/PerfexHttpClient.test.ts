import MockAdapter from 'axios-mock-adapter';
import { PerfexHttpClient } from '../../src/clients/PerfexHttpClient';
import { ConfigurationManager } from '../../src/config/ConfigurationManager';
import { PerfexAPIError } from '../../src/types/http';

jest.mock('../../src/config/ConfigurationManager');

describe('PerfexHttpClient', () => {
  let mockAxios: MockAdapter;
  let client: PerfexHttpClient;
  let mockConfig: jest.Mocked<ConfigurationManager>;

  beforeEach(() => {
    // Reset singletons
    PerfexHttpClient.resetInstance();
    ConfigurationManager.resetInstance();

    // Mock configuration
    mockConfig = {
      getConfig: jest.fn().mockReturnValue({
        baseUrl: 'https://example.com/api',
        authToken: 'test-token',
        timeout: 30000,
        retryAttempts: 3,
        logLevel: 'error',
      }),
      getBaseUrl: jest.fn().mockReturnValue('https://example.com/api'),
      getAuthToken: jest.fn().mockReturnValue('test-token'),
      getTimeout: jest.fn().mockReturnValue(30000),
      getRetryAttempts: jest.fn().mockReturnValue(3),
      getLogLevel: jest.fn().mockReturnValue('error'),
    } as any;

    (ConfigurationManager.getInstance as jest.Mock).mockReturnValue(mockConfig);

    client = PerfexHttpClient.getInstance();
    
    // Get the axios instance from the client
    const axiosInstance = (client as any).axiosInstance;
    mockAxios = new MockAdapter(axiosInstance);
  });

  afterEach(() => {
    mockAxios.restore();
    jest.clearAllMocks();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = PerfexHttpClient.getInstance();
      const instance2 = PerfexHttpClient.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('GET Requests', () => {
    it('should make successful GET request', async () => {
      const mockResponse = { status: true, data: { id: 1, name: 'Test' } };
      mockAxios.onGet('/customers/1').reply(200, mockResponse);

      const result = await client.get('/customers/1');
      
      expect(result).toEqual(mockResponse);
      expect(mockAxios.history.get[0].headers?.authtoken).toBe('test-token');
    });

    it('should include query parameters', async () => {
      const mockResponse = { status: true, data: [] };
      mockAxios.onGet('/customers').reply(200, mockResponse);

      await client.get('/customers', { params: { page: 1, limit: 10 } });
      
      expect(mockAxios.history.get[0].params).toEqual({ page: 1, limit: 10 });
    });
  });

  describe('POST Requests', () => {
    it('should make successful POST request with form data', async () => {
      const mockResponse = { status: true, message: 'Customer created' };
      mockAxios.onPost('/customers').reply(200, mockResponse);

      const result = await client.post('/customers', {
        company: 'Test Company',
        vat: '123456',
      });

      expect(result).toEqual(mockResponse);
      
      // Check form data was sent
      const sentData = mockAxios.history.post[0].data;
      expect(sentData.constructor.name).toBe('FormData');
    });

    it('should handle arrays in form data', async () => {
      mockAxios.onPost('/projects').reply(200, { status: true });

      await client.post('/projects', {
        name: 'Test Project',
        members: [1, 2, 3],
      });

      const sentData = mockAxios.history.post[0].data;
      const formDataString = sentData._streams.join('');
      expect(formDataString).toContain('members[0]');
      expect(formDataString).toContain('members[1]');
      expect(formDataString).toContain('members[2]');
    });

    it('should handle nested objects in form data', async () => {
      mockAxios.onPost('/customers').reply(200, { status: true });

      await client.post('/customers', {
        company: 'Test',
        custom_fields: {
          field1: 'value1',
          field2: 'value2',
        },
      });

      const sentData = mockAxios.history.post[0].data;
      const formDataString = sentData._streams.join('');
      expect(formDataString).toContain('custom_fields[field1]');
      expect(formDataString).toContain('custom_fields[field2]');
    });
  });

  describe('PUT Requests', () => {
    it('should make successful PUT request', async () => {
      const mockResponse = { status: true, message: 'Customer updated' };
      mockAxios.onPut('/customers/1').reply(200, mockResponse);

      const result = await client.put('/customers/1', {
        company: 'Updated Company',
      });

      expect(result).toEqual(mockResponse);
      expect(mockAxios.history.put[0].data.constructor.name).toBe('FormData');
    });
  });

  describe('DELETE Requests', () => {
    it('should make successful DELETE request', async () => {
      const mockResponse = { status: true, message: 'Customer deleted' };
      mockAxios.onDelete('/customers/1').reply(200, mockResponse);

      const result = await client.delete('/customers/1');

      expect(result).toEqual(mockResponse);
      expect(mockAxios.history.delete[0].headers?.authtoken).toBe('test-token');
    });
  });

  describe('Error Handling', () => {
    it('should handle 401 authentication error', async () => {
      mockAxios.onGet('/customers').reply(401, { message: 'Unauthorized' });

      await expect(client.get('/customers')).rejects.toThrow(PerfexAPIError);
      
      try {
        await client.get('/customers');
      } catch (error) {
        expect(error).toBeInstanceOf(PerfexAPIError);
        expect((error as PerfexAPIError).statusCode).toBe(401);
        expect((error as PerfexAPIError).message).toContain('Authentication failed');
      }
    });

    it('should handle 404 not found error', async () => {
      mockAxios.onGet('/customers/999').reply(404, { message: 'Not found' });

      await expect(client.get('/customers/999')).rejects.toThrow(PerfexAPIError);
      
      try {
        await client.get('/customers/999');
      } catch (error) {
        expect((error as PerfexAPIError).statusCode).toBe(404);
        expect((error as PerfexAPIError).message).toContain('Resource not found');
      }
    });

    it('should handle network errors', async () => {
      mockAxios.onGet('/customers').networkError();

      await expect(client.get('/customers')).rejects.toThrow(PerfexAPIError);
      
      try {
        await client.get('/customers');
      } catch (error) {
        expect((error as PerfexAPIError).statusCode).toBe(0);
        expect((error as PerfexAPIError).message).toContain('Network Error');
      }
    });

    it('should extract error message from response', async () => {
      mockAxios.onGet('/customers').reply(400, { 
        status: false, 
        message: 'Custom error message' 
      });

      try {
        await client.get('/customers');
      } catch (error) {
        expect((error as PerfexAPIError).message).toBe('Custom error message');
      }
    });
  });

  describe('Retry Logic', () => {
    it('should retry on 5xx errors', async () => {
      mockAxios
        .onGet('/customers')
        .replyOnce(500)
        .onGet('/customers')
        .replyOnce(503)
        .onGet('/customers')
        .reply(200, { status: true, data: [] });

      const result = await client.get('/customers');
      expect(result).toEqual({ status: true, data: [] });
      expect(mockAxios.history.get).toHaveLength(3);
    }, 10000);

    it('should not retry on 4xx errors', async () => {
      mockAxios.onGet('/customers').reply(400, { message: 'Bad request' });

      await expect(client.get('/customers')).rejects.toThrow(PerfexAPIError);
      expect(mockAxios.history.get).toHaveLength(1);
    });

    it('should respect max retry attempts', async () => {
      mockAxios.onGet('/customers').reply(500);

      await expect(client.get('/customers')).rejects.toThrow(PerfexAPIError);
      // 1 original + 3 retries = 4 total
      expect(mockAxios.history.get).toHaveLength(4);
    }, 15000);
  });

  describe('Request/Response Logging', () => {
    it('should log requests in debug mode', async () => {
      mockConfig.getLogLevel.mockReturnValue('debug');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      mockAxios.onGet('/customers').reply(200, { status: true });
      
      await client.get('/customers');

      expect(consoleErrorSpy).toHaveBeenCalledWith('[PerfexMCP] GET /customers');
      expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Response 200'));
      
      consoleErrorSpy.mockRestore();
    });

    it('should not log in production mode', async () => {
      mockConfig.getLogLevel.mockReturnValue('error');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      mockAxios.onGet('/customers').reply(200, { status: true });
      
      await client.get('/customers');

      expect(consoleErrorSpy).not.toHaveBeenCalledWith(expect.stringContaining('[PerfexMCP] GET'));
      
      consoleErrorSpy.mockRestore();
    });
  });
});