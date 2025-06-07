import { ConfigurationManager } from '../../src/config/ConfigurationManager';

describe('ConfigurationManager', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment variables
    process.env = { ...originalEnv };
    // Reset singleton
    ConfigurationManager.resetInstance();
  });

  afterEach(() => {
    process.env = originalEnv;
    ConfigurationManager.resetInstance();
  });

  describe('Environment Variable Loading', () => {
    it('should load configuration from PERFEX_API_BASE_URL and PERFEX_API_TOKEN', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com';
      process.env.PERFEX_API_TOKEN = 'test-token';

      const config = ConfigurationManager.getInstance();
      const settings = config.getConfig();

      expect(settings.baseUrl).toBe('https://example.com/api');
      expect(settings.authToken).toBe('test-token');
    });

    it('should load configuration from PERFEX_BASE_URL and PERFEX_API_KEY as fallback', () => {
      process.env.PERFEX_BASE_URL = 'https://example.com';
      process.env.PERFEX_API_KEY = 'test-key';

      const config = ConfigurationManager.getInstance();
      const settings = config.getConfig();

      expect(settings.baseUrl).toBe('https://example.com/api');
      expect(settings.authToken).toBe('test-key');
    });

    it('should normalize base URL by adding /api suffix', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com';
      process.env.PERFEX_API_TOKEN = 'test-token';

      const config = ConfigurationManager.getInstance();
      expect(config.getBaseUrl()).toBe('https://example.com/api');
    });

    it('should not duplicate /api suffix if already present', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com/api';
      process.env.PERFEX_API_TOKEN = 'test-token';

      const config = ConfigurationManager.getInstance();
      expect(config.getBaseUrl()).toBe('https://example.com/api');
    });

    it('should handle trailing slash correctly', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com/';
      process.env.PERFEX_API_TOKEN = 'test-token';

      const config = ConfigurationManager.getInstance();
      expect(config.getBaseUrl()).toBe('https://example.com/api');
    });
  });

  describe('Required Field Validation', () => {
    it('should throw error if base URL is missing', () => {
      process.env.PERFEX_API_TOKEN = 'test-token';

      expect(() => ConfigurationManager.getInstance()).toThrow(
        'PERFEX_API_BASE_URL or PERFEX_BASE_URL environment variable is required'
      );
    });

    it('should throw error if auth token is missing', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com';

      expect(() => ConfigurationManager.getInstance()).toThrow(
        'PERFEX_API_TOKEN or PERFEX_API_KEY environment variable is required'
      );
    });
  });

  describe('Default Values', () => {
    beforeEach(() => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should use default timeout of 30000ms', () => {
      const config = ConfigurationManager.getInstance();
      expect(config.getTimeout()).toBe(30000);
    });

    it('should use default retry attempts of 3', () => {
      const config = ConfigurationManager.getInstance();
      expect(config.getRetryAttempts()).toBe(3);
    });

    it('should use default log level of info', () => {
      const config = ConfigurationManager.getInstance();
      expect(config.getLogLevel()).toBe('info');
    });

    it('should allow overriding defaults via environment variables', () => {
      process.env.PERFEX_API_TIMEOUT = '60000';
      process.env.PERFEX_API_RETRY_ATTEMPTS = '5';
      process.env.PERFEX_LOG_LEVEL = 'debug';

      const config = ConfigurationManager.getInstance();
      expect(config.getTimeout()).toBe(60000);
      expect(config.getRetryAttempts()).toBe(5);
      expect(config.getLogLevel()).toBe('debug');
    });
  });

  describe('Configuration Updates', () => {
    it('should allow updating configuration for testing', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com';
      process.env.PERFEX_API_TOKEN = 'test-token';

      const config = ConfigurationManager.getInstance();
      config.updateConfig({
        timeout: 45000,
        retryAttempts: 2,
        logLevel: 'debug',
      });

      expect(config.getTimeout()).toBe(45000);
      expect(config.getRetryAttempts()).toBe(2);
      expect(config.getLogLevel()).toBe('debug');
      // Base URL and token should remain unchanged
      expect(config.getBaseUrl()).toBe('https://example.com/api');
      expect(config.getAuthToken()).toBe('test-token');
    });
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      process.env.PERFEX_API_BASE_URL = 'https://example.com';
      process.env.PERFEX_API_TOKEN = 'test-token';

      const instance1 = ConfigurationManager.getInstance();
      const instance2 = ConfigurationManager.getInstance();

      expect(instance1).toBe(instance2);
    });
  });
});