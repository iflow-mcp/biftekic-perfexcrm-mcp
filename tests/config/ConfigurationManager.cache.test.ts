import { ConfigurationManager } from '../../src/config/ConfigurationManager.js';
import { DEFAULT_CACHE_CONFIG } from '../../src/types/cache.js';

describe('ConfigurationManager - Cache Configuration', () => {
  let configManager: ConfigurationManager;

  beforeEach(() => {
    // Reset singleton
    ConfigurationManager.resetInstance();
    
    // Clear environment variables
    delete process.env.PERFEX_API_BASE_URL;
    delete process.env.PERFEX_API_TOKEN;
    delete process.env.PERFEX_CACHE_ENABLED;
    delete process.env.PERFEX_CACHE_DEFAULT_TTL_MS;
    delete process.env.PERFEX_CACHE_MAX_ENTRIES;
    delete process.env.PERFEX_CACHE_CLEANUP_INTERVAL_MS;
    delete process.env.PERFEX_CACHE_COMPRESSION_ENABLED;
    delete process.env.PERFEX_CACHE_COMPRESSION_THRESHOLD;
  });

  afterEach(() => {
    ConfigurationManager.resetInstance();
  });

  describe('Cache Configuration Loading', () => {
    beforeEach(() => {
      // Set required environment variables
      process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should load default cache configuration when no env vars set', () => {
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();

      expect(config.cache).toEqual(DEFAULT_CACHE_CONFIG);
    });

    it('should load cache configuration from environment variables', () => {
      process.env.PERFEX_CACHE_ENABLED = 'false';
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '600000';
      process.env.PERFEX_CACHE_MAX_ENTRIES = '2000';
      process.env.PERFEX_CACHE_CLEANUP_INTERVAL_MS = '120000';
      process.env.PERFEX_CACHE_COMPRESSION_ENABLED = 'true';
      process.env.PERFEX_CACHE_COMPRESSION_THRESHOLD = '2048';

      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();

      expect(config.cache).toEqual({
        enabled: false,
        defaultTtlMs: 600000,
        maxEntries: 2000,
        cleanupIntervalMs: 120000,
        compressionEnabled: true,
        compressionThreshold: 2048
      });
    });

    it('should get cache configuration directly', () => {
      process.env.PERFEX_CACHE_ENABLED = 'true';
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '180000';

      configManager = ConfigurationManager.getInstance();
      const cacheConfig = configManager.getCacheConfig();

      expect(cacheConfig.enabled).toBe(true);
      expect(cacheConfig.defaultTtlMs).toBe(180000);
    });
  });

  describe('Boolean Environment Variable Parsing', () => {
    beforeEach(() => {
      process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should parse true boolean values', () => {
      const testCases = ['true', 'TRUE', 'True', '1', 'yes', 'YES', 'Yes'];
      
      testCases.forEach(value => {
        ConfigurationManager.resetInstance();
        process.env.PERFEX_CACHE_ENABLED = value;
        
        configManager = ConfigurationManager.getInstance();
        const config = configManager.getConfig();
        
        expect(config.cache.enabled).toBe(true);
      });
    });

    it('should parse false boolean values', () => {
      const testCases = ['false', 'FALSE', 'False', '0', 'no', 'NO', 'No'];
      
      testCases.forEach(value => {
        ConfigurationManager.resetInstance();
        process.env.PERFEX_CACHE_ENABLED = value;
        
        configManager = ConfigurationManager.getInstance();
        const config = configManager.getConfig();
        
        expect(config.cache.enabled).toBe(false);
      });
    });

    it('should throw error for invalid boolean values', () => {
      process.env.PERFEX_CACHE_ENABLED = 'invalid';
      
      expect(() => {
        ConfigurationManager.getInstance();
      }).toThrow('PERFEX_CACHE_ENABLED must be a boolean value');
    });

    it('should handle whitespace in boolean values', () => {
      process.env.PERFEX_CACHE_ENABLED = '  true  ';
      
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();
      
      expect(config.cache.enabled).toBe(true);
    });
  });

  describe('Positive Integer Validation', () => {
    beforeEach(() => {
      process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should validate positive integer values', () => {
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '300000';
      process.env.PERFEX_CACHE_MAX_ENTRIES = '1000';
      
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();
      
      expect(config.cache.defaultTtlMs).toBe(300000);
      expect(config.cache.maxEntries).toBe(1000);
    });

    it('should throw error for negative values', () => {
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '-1000';
      
      expect(() => {
        ConfigurationManager.getInstance();
      }).toThrow('PERFEX_CACHE_DEFAULT_TTL_MS must be a positive integer');
    });

    it('should throw error for zero values', () => {
      process.env.PERFEX_CACHE_MAX_ENTRIES = '0';
      
      expect(() => {
        ConfigurationManager.getInstance();
      }).toThrow('PERFEX_CACHE_MAX_ENTRIES must be a positive integer');
    });

    it('should throw error for non-numeric values', () => {
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = 'not-a-number';
      
      expect(() => {
        ConfigurationManager.getInstance();
      }).toThrow('PERFEX_CACHE_DEFAULT_TTL_MS must be a positive integer');
    });

    it('should parse decimal values as integers', () => {
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '1000.5';
      
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();
      
      // parseInt will parse 1000.5 as 1000
      expect(config.cache.defaultTtlMs).toBe(1000);
    });
  });

  describe('Configuration Update', () => {
    beforeEach(() => {
      process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should allow updating cache configuration', () => {
      configManager = ConfigurationManager.getInstance();
      
      const newCacheConfig = {
        enabled: false,
        defaultTtlMs: 600000,
        maxEntries: 2000,
        cleanupIntervalMs: 120000,
        compressionEnabled: true,
        compressionThreshold: 2048
      };
      
      configManager.updateConfig({ cache: newCacheConfig });
      
      const updatedConfig = configManager.getConfig();
      expect(updatedConfig.cache).toEqual(newCacheConfig);
    });

    it('should allow partial cache configuration updates', () => {
      configManager = ConfigurationManager.getInstance();
      const originalConfig = configManager.getConfig();
      
      const partialUpdate = {
        cache: {
          ...originalConfig.cache,
          enabled: false,
          defaultTtlMs: 600000
        }
      };
      
      configManager.updateConfig(partialUpdate);
      
      const updatedConfig = configManager.getConfig();
      expect(updatedConfig.cache.enabled).toBe(false);
      expect(updatedConfig.cache.defaultTtlMs).toBe(600000);
      expect(updatedConfig.cache.maxEntries).toBe(originalConfig.cache.maxEntries);
    });
  });

  describe('Environment Variable Combinations', () => {
    beforeEach(() => {
      process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should handle mixed environment variable presence', () => {
      // Set some but not all cache environment variables
      process.env.PERFEX_CACHE_ENABLED = 'false';
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '600000';
      // Leave others undefined to use defaults
      
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();
      
      expect(config.cache.enabled).toBe(false);
      expect(config.cache.defaultTtlMs).toBe(600000);
      expect(config.cache.maxEntries).toBe(DEFAULT_CACHE_CONFIG.maxEntries);
      expect(config.cache.cleanupIntervalMs).toBe(DEFAULT_CACHE_CONFIG.cleanupIntervalMs);
    });
  });

  describe('Edge Cases', () => {
    beforeEach(() => {
      process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
      process.env.PERFEX_API_TOKEN = 'test-token';
    });

    it('should handle empty string environment variables', () => {
      process.env.PERFEX_CACHE_ENABLED = '';
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '';
      
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();
      
      // Should use defaults when empty strings are provided
      expect(config.cache.enabled).toBe(DEFAULT_CACHE_CONFIG.enabled);
      expect(config.cache.defaultTtlMs).toBe(DEFAULT_CACHE_CONFIG.defaultTtlMs);
    });

    it('should handle very large integer values', () => {
      process.env.PERFEX_CACHE_DEFAULT_TTL_MS = '2147483647'; // Max 32-bit signed integer
      
      configManager = ConfigurationManager.getInstance();
      const config = configManager.getConfig();
      
      expect(config.cache.defaultTtlMs).toBe(2147483647);
    });
  });
});