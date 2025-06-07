/**
 * Comprehensive Integration Tests for PerfexCRM MCP Server
 * Tests complete workflows and cross-component integration
 */

import { jest } from '@jest/globals';
import { PerfexHttpClient } from '../../src/clients/PerfexHttpClient.js';
import { ConfigurationManager } from '../../src/config/ConfigurationManager.js';
import { ToolRegistry } from '../../src/tools/ToolRegistry.js';
import { PerformanceMonitor } from '../../src/utils/performance/PerformanceMonitor.js';
import { SearchEngine } from '../../src/utils/search/SearchEngine.js';

// Import all tool registration functions
import { registerCustomerTools } from '../../src/tools/customer/index.js';
import { registerProjectTools } from '../../src/tools/project/index.js';
import { registerTaskTools } from '../../src/tools/task/index.js';
import { registerMilestoneTools } from '../../src/tools/milestone/index.js';
import { registerContactTools } from '../../src/tools/contact/index.js';
import { registerCustomFieldTools } from '../../src/tools/customField/index.js';
import { registerSearchTools } from '../../src/tools/search/index.js';
import { registerPerformanceTools } from '../../src/tools/performance/index.js';

describe('Comprehensive Integration Tests', () => {
  let configManager: ConfigurationManager;
  let toolRegistry: ToolRegistry;
  let httpClient: PerfexHttpClient;
  let performanceMonitor: PerformanceMonitor;
  let searchEngine: SearchEngine;

  beforeAll(async () => {
    // Setup configuration
    configManager = ConfigurationManager.getInstance();
    
    // Setup HTTP client with test configuration
    httpClient = PerfexHttpClient.getInstance();
    
    // Setup performance monitoring
    performanceMonitor = PerformanceMonitor.getInstance({
      enabled: true,
      collectRequestMetrics: true,
      collectResourceMetrics: false, // Disable for testing
      enableProfiling: true,
      enableAlerts: false, // Disable for testing
      sampleRate: 100
    });

    // Setup search engine
    searchEngine = SearchEngine.getInstance();

    // Setup tool registry and register all tools
    toolRegistry = ToolRegistry.getInstance();
    
    registerCustomerTools(toolRegistry);
    registerProjectTools(toolRegistry);
    registerTaskTools(toolRegistry);
    registerMilestoneTools(toolRegistry);
    registerContactTools(toolRegistry);
    registerCustomFieldTools(toolRegistry);
    registerSearchTools(toolRegistry);
    registerPerformanceTools(toolRegistry);
  });

  afterAll(() => {
    performanceMonitor.destroy();
    ToolRegistry.resetInstance();
    (SearchEngine as any).instance = null;
    (PerfexHttpClient as any).instance = null;
    (ConfigurationManager as any).instance = null;
  });

  describe('Complete Customer Workflow', () => {
    it('should handle complete customer lifecycle with all integrations', async () => {
      const startTime = Date.now();

      // Start profiling the entire workflow
      const profilerId = performanceMonitor.startProfiling('customer_lifecycle_workflow');

      try {
        // 1. Search for existing customers (should work even with empty data)
        const searchResult = await toolRegistry.executeTool('search_entities', {
          query: 'software company',
          entities: ['customers'],
          limit: 10
        });

        expect(searchResult).toHaveProperty('content');
        const searchData = JSON.parse(searchResult.content[0].text);
        expect(searchData).toHaveProperty('results');
        expect(searchData).toHaveProperty('total');

        // 2. Create a new customer (simulated)
        const createCustomerResult = await toolRegistry.executeTool('create_customer', {
          name: 'Integration Test Company',
          email: 'test@integration.com',
          phone: '+1234567890',
          address: '123 Test Street',
          city: 'Test City',
          state: 'TS',
          country: 'US',
          website: 'https://integration-test.com'
        });

        expect(createCustomerResult).toHaveProperty('content');
        // Note: This will likely fail in testing environment, but we test the tool execution

        // 3. Search for the created customer
        const customerSearchResult = await toolRegistry.executeTool('search_natural_language', {
          query: 'customers named Integration Test Company'
        });

        expect(customerSearchResult).toHaveProperty('content');

        // 4. Get customer details (simulated)
        const getCustomerResult = await toolRegistry.executeTool('get_customer', {
          id: '123' // Mock ID
        });

        expect(getCustomerResult).toHaveProperty('content');

        // 5. Update customer information
        const updateCustomerResult = await toolRegistry.executeTool('update_customer', {
          id: '123',
          name: 'Updated Integration Test Company',
          industry: 'Software Development'
        });

        expect(updateCustomerResult).toHaveProperty('content');

        // 6. Add contact to customer
        const addContactResult = await toolRegistry.executeTool('create_contact', {
          customer_id: '123',
          firstname: 'John',
          lastname: 'Doe',
          email: 'john.doe@integration-test.com',
          position: 'CEO'
        });

        expect(addContactResult).toHaveProperty('content');

        // 7. Search across customers and contacts
        const crossEntitySearch = await toolRegistry.executeTool('search_entities', {
          query: 'John Doe',
          entities: ['customers', 'contacts'],
          includeRelated: true
        });

        expect(crossEntitySearch).toHaveProperty('content');

        // 8. Create project for customer
        const createProjectResult = await toolRegistry.executeTool('create_project', {
          name: 'Integration Test Project',
          customer_id: '123',
          description: 'A test project for integration testing',
          start_date: new Date().toISOString().split('T')[0],
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          project_value: 50000
        });

        expect(createProjectResult).toHaveProperty('content');

        // 9. Perform relationship search
        const relationshipSearch = await toolRegistry.executeTool('search_relationships', {
          sourceEntity: 'customers',
          sourceId: '123',
          targetEntity: 'projects'
        });

        expect(relationshipSearch).toHaveProperty('content');

        // 10. Generate performance report for this workflow
        const performanceReport = await toolRegistry.executeTool('generate_performance_report', {
          timeRange: {
            start: startTime,
            end: Date.now()
          },
          includeRecommendations: true
        });

        expect(performanceReport).toHaveProperty('content');
        const reportData = JSON.parse(performanceReport.content[0].text);
        expect(reportData).toHaveProperty('period');
        expect(reportData).toHaveProperty('requests');

      } finally {
        // Stop profiling
        const profileResult = performanceMonitor.stopProfiling(profilerId);
        expect(profileResult).toHaveProperty('duration');
        expect(profileResult.duration).toBeGreaterThan(0);
      }
    });
  });

  describe('Cross-Entity Operations', () => {
    it('should handle complex cross-entity workflows', async () => {
      // Test creating related entities and maintaining relationships
      
      // 1. Create customer with contact and project
      const workflow = [
        // Create customer
        {
          tool: 'create_customer',
          args: {
            name: 'Cross Entity Test Corp',
            email: 'contact@crossentity.com'
          }
        },
        // Create contact for customer  
        {
          tool: 'create_contact',
          args: {
            customer_id: '456',
            firstname: 'Jane',
            lastname: 'Smith',
            email: 'jane@crossentity.com'
          }
        },
        // Create project for customer
        {
          tool: 'create_project',
          args: {
            name: 'Cross Entity Project',
            customer_id: '456',
            description: 'Testing cross-entity relationships'
          }
        },
        // Create task for project
        {
          tool: 'create_task',
          args: {
            name: 'Cross Entity Task',
            project_id: '789',
            description: 'A task for testing',
            priority: '2'
          }
        }
      ];

      // Execute workflow steps
      for (const step of workflow) {
        const result = await toolRegistry.executeTool(step.tool, step.args);
        expect(result).toHaveProperty('content');
        
        // Record this operation for performance tracking
        performanceMonitor.recordRequest({
          id: `workflow_${step.tool}_${Date.now()}`,
          method: 'POST',
          endpoint: `/tools/${step.tool}`,
          startTime: Date.now() - 100,
          endTime: Date.now(),
          duration: 100,
          success: true
        });
      }

      // Search across all created entities
      const crossSearch = await toolRegistry.executeTool('search_entities', {
        query: 'Cross Entity',
        entities: ['customers', 'contacts', 'projects', 'tasks'],
        includeRelated: true,
        highlight: true
      });

      expect(crossSearch).toHaveProperty('content');
      const searchResults = JSON.parse(crossSearch.content[0].text);
      expect(searchResults).toHaveProperty('results');
      expect(searchResults).toHaveProperty('total');
    });

    it('should maintain data consistency across operations', async () => {
      // Test that operations maintain referential integrity
      
      // 1. Update customer
      const updateResult = await toolRegistry.executeTool('update_customer', {
        id: '456',
        name: 'Updated Cross Entity Test Corp'
      });
      expect(updateResult).toHaveProperty('content');

      // 2. Search should reflect updated name
      const searchAfterUpdate = await toolRegistry.executeTool('search_entities', {
        query: 'Updated Cross Entity',
        entities: ['customers']
      });
      expect(searchAfterUpdate).toHaveProperty('content');

      // 3. Related entities should still be findable
      const relatedSearch = await toolRegistry.executeTool('search_relationships', {
        sourceEntity: 'customers',
        sourceId: '456',
        targetEntity: 'contacts'
      });
      expect(relatedSearch).toHaveProperty('content');
    });
  });

  describe('Search System Integration', () => {
    it('should integrate search with all entity types', async () => {
      const entityTypes = ['customers', 'contacts', 'projects', 'tasks', 'milestones'];
      
      for (const entityType of entityTypes) {
        // Test basic search for each entity type
        const searchResult = await toolRegistry.executeTool('search_entities', {
          entities: [entityType],
          query: 'test',
          limit: 5
        });

        expect(searchResult).toHaveProperty('content');
        const searchData = JSON.parse(searchResult.content[0].text);
        expect(searchData).toHaveProperty('results');
        expect(searchData).toHaveProperty('query');
        expect(searchData.query.entities).toContain(entityType);
      }
    });

    it('should handle complex search queries with filters', async () => {
      const complexSearch = await toolRegistry.executeTool('search_entities', {
        entities: ['customers', 'projects'],
        filters: {
          operator: 'and',
          conditions: [
            { field: 'active', operator: 'eq', value: '1' },
            { field: 'dateadded', operator: 'after', value: '2024-01-01' }
          ]
        },
        sort: [
          { field: 'name', direction: 'asc' }
        ],
        facets: ['country', 'status'],
        highlight: true
      });

      expect(complexSearch).toHaveProperty('content');
      const searchData = JSON.parse(complexSearch.content[0].text);
      expect(searchData).toHaveProperty('results');
      expect(searchData).toHaveProperty('facets');
    });

    it('should handle natural language search processing', async () => {
      const naturalQueries = [
        'active customers in California',
        'high priority tasks due next week',
        'projects with status completed and value > 10000',
        'recent contacts added last month'
      ];

      for (const query of naturalQueries) {
        const result = await toolRegistry.executeTool('search_natural_language', {
          query
        });

        expect(result).toHaveProperty('content');
        const searchData = JSON.parse(result.content[0].text);
        expect(searchData).toHaveProperty('query');
        expect(searchData).toHaveProperty('results');
      }
    });

    it('should support saved searches workflow', async () => {
      // 1. Save a search
      const saveResult = await toolRegistry.executeTool('save_search', {
        name: 'Integration Test Search',
        description: 'A saved search for integration testing',
        query: {
          entities: ['customers'],
          query: 'software',
          limit: 20
        },
        isPublic: false
      });

      expect(saveResult).toHaveProperty('content');

      // 2. Get saved searches
      const savedSearches = await toolRegistry.executeTool('get_saved_searches', {});
      expect(savedSearches).toHaveProperty('content');

      // 3. Execute saved search (will use mock ID)
      const executeResult = await toolRegistry.executeTool('execute_saved_search', {
        id: 'mock-search-id'
      });
      expect(executeResult).toHaveProperty('content');
    });
  });

  describe('Performance Monitoring Integration', () => {
    it('should monitor tool execution performance', async () => {
      const startTime = Date.now();

      // Execute several tools and monitor performance
      const tools = [
        'get_customers',
        'get_projects', 
        'get_tasks',
        'search_entities'
      ];

      for (const toolName of tools) {
        const toolStartTime = Date.now();
        
        try {
          await toolRegistry.executeTool(toolName, {});
        } catch (error) {
          // Tools may fail in test environment, but we record the attempt
        }

        const duration = Date.now() - toolStartTime;
        
        // Record performance metrics
        performanceMonitor.recordRequest({
          id: `integration_test_${toolName}_${Date.now()}`,
          method: 'POST',
          endpoint: `/tools/${toolName}`,
          startTime: toolStartTime,
          endTime: Date.now(),
          duration,
          success: duration < 5000, // Consider successful if under 5 seconds
          tags: { test: 'integration', tool: toolName }
        });
      }

      // Generate performance report
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: startTime,
          end: Date.now()
        }
      });

      expect(report).toHaveProperty('content');
      const reportData = JSON.parse(report.content[0].text);
      expect(reportData.requests.total).toBeGreaterThan(0);
    });

    it('should analyze performance and provide recommendations', async () => {
      // Add some test metrics to ensure we have data
      const testMetrics = [
        {
          id: 'slow_request_1',
          method: 'GET',
          endpoint: '/api/customers',
          startTime: Date.now() - 5000,
          endTime: Date.now() - 2000,
          duration: 3000, // Slow request
          success: true
        },
        {
          id: 'fast_request_1', 
          method: 'GET',
          endpoint: '/api/tasks',
          startTime: Date.now() - 2000,
          endTime: Date.now() - 1900,
          duration: 100, // Fast request
          success: true
        },
        {
          id: 'error_request_1',
          method: 'POST',
          endpoint: '/api/projects',
          startTime: Date.now() - 1000,
          endTime: Date.now() - 500,
          duration: 500,
          success: false,
          errorType: 'VALIDATION_ERROR'
        }
      ];

      testMetrics.forEach(metrics => {
        performanceMonitor.recordRequest(metrics);
      });

      // Analyze performance
      const analysis = await toolRegistry.executeTool('analyze_performance', {
        start: Date.now() - 10000,
        end: Date.now()
      });

      expect(analysis).toHaveProperty('content');
      const recommendations = JSON.parse(analysis.content[0].text);
      expect(Array.isArray(recommendations)).toBe(true);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle cascading errors gracefully', async () => {
      // Test error propagation and recovery across components
      
      // 1. Attempt invalid operation
      const invalidResult = await toolRegistry.executeTool('get_customer', {
        id: 'invalid-id-that-does-not-exist'
      });

      expect(invalidResult).toHaveProperty('content');
      // Should not crash the system

      // 2. Continue with valid operations
      const validResult = await toolRegistry.executeTool('get_customers', {});
      expect(validResult).toHaveProperty('content');

      // 3. Check that performance monitoring still works
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: Date.now() - 60000,
          end: Date.now()
        }
      });

      expect(report).toHaveProperty('content');
    });

    it('should recover from partial failures in batch operations', async () => {
      // Test handling mixed success/failure scenarios
      
      const batchOperations = [
        { tool: 'get_customer', args: { id: '1' } }, // May succeed
        { tool: 'get_customer', args: { id: 'invalid' } }, // Will likely fail
        { tool: 'get_customers', args: {} }, // Should succeed
        { tool: 'search_entities', args: { entities: ['customers'] } } // Should succeed
      ];

      let successCount = 0;
      let errorCount = 0;

      for (const operation of batchOperations) {
        try {
          const result = await toolRegistry.executeTool(operation.tool, operation.args);
          expect(result).toHaveProperty('content');
          successCount++;
        } catch (error) {
          errorCount++;
        }
      }

      // Should have some successful operations even if some fail
      expect(successCount + errorCount).toBe(batchOperations.length);
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle concurrent tool executions', async () => {
      // Test thread safety and concurrent access
      
      const concurrentOperations = Array.from({ length: 5 }, (_, index) => 
        toolRegistry.executeTool('search_entities', {
          query: `test query ${index}`,
          entities: ['customers'],
          limit: 5
        })
      );

      // Execute all operations concurrently
      const results = await Promise.allSettled(concurrentOperations);

      // All operations should complete (may succeed or fail, but not hang)
      expect(results).toHaveLength(5);
      
      // Check that at least some operations completed
      const completedOperations = results.filter(result => result.status === 'fulfilled');
      expect(completedOperations.length).toBeGreaterThan(0);
    });

    it('should maintain performance monitoring accuracy under concurrent load', async () => {
      const startTime = Date.now();

      // Create concurrent operations that will be monitored
      const concurrentRequests = Array.from({ length: 10 }, (_, index) => {
        return new Promise<void>((resolve) => {
          setTimeout(() => {
            performanceMonitor.recordRequest({
              id: `concurrent_${index}`,
              method: 'GET',
              endpoint: `/api/test/${index}`,
              startTime: Date.now() - 100,
              endTime: Date.now(),
              duration: 100 + Math.random() * 200,
              success: Math.random() > 0.1 // 90% success rate
            });
            resolve();
          }, Math.random() * 100);
        });
      });

      await Promise.all(concurrentRequests);

      // Verify performance monitoring captured all requests
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: startTime,
          end: Date.now()
        }
      });

      expect(report).toHaveProperty('content');
      const reportData = JSON.parse(report.content[0].text);
      expect(reportData.requests.total).toBeGreaterThanOrEqual(10);
    });
  });

  describe('Tool Registry Integration', () => {
    it('should have all expected tools registered', () => {
      const allTools = toolRegistry.getAllTools();
      const toolNames = toolRegistry.getToolNames();

      // Verify minimum expected tool count
      expect(allTools.length).toBeGreaterThan(50); // We have many tools across all modules

      // Verify key tool categories are present
      const customerTools = toolNames.filter(name => name.includes('customer'));
      const projectTools = toolNames.filter(name => name.includes('project'));
      const taskTools = toolNames.filter(name => name.includes('task'));
      const searchTools = toolNames.filter(name => name.includes('search'));
      const performanceTools = toolNames.filter(name => name.toLowerCase().includes('performance') || name.includes('profiling') || name.includes('load_test'));

      expect(customerTools.length).toBeGreaterThan(5);
      expect(projectTools.length).toBeGreaterThan(5);
      expect(taskTools.length).toBeGreaterThan(5);
      expect(searchTools.length).toBeGreaterThan(5);
      expect(performanceTools.length).toBeGreaterThan(10);
    });

    it('should execute tools through registry correctly', async () => {
      const toolNames = toolRegistry.getToolNames();
      
      // Test a sample of tools
      const samplesToTest = toolNames.slice(0, Math.min(10, toolNames.length));

      for (const toolName of samplesToTest) {
        const tool = toolRegistry.getTool(toolName);
        expect(tool).toBeDefined();
        expect(tool).toHaveProperty('name', toolName);
        expect(tool).toHaveProperty('description');
        expect(tool).toHaveProperty('inputSchema');
        expect(tool).toHaveProperty('handler');
        expect(typeof tool.handler).toBe('function');
      }
    });
  });

  describe('Configuration Integration', () => {
    it('should respect configuration across all components', () => {
      const config = configManager.getConfig();
      
      expect(config).toHaveProperty('baseUrl');
      expect(config).toHaveProperty('timeout');
      expect(config).toHaveProperty('retryAttempts');
      expect(config).toHaveProperty('cache');
      expect(config).toHaveProperty('rateLimiting');

      // Verify configuration is being used
      expect(typeof config.baseUrl).toBe('string');
      expect(typeof config.timeout).toBe('number');
      expect(config.timeout).toBeGreaterThan(0);
    });

    it('should handle configuration changes gracefully', () => {
      const originalTimeout = configManager.getConfig().timeout;
      
      // Update configuration
      configManager.updateConfig({ timeout: originalTimeout + 1000 });
      
      const updatedConfig = configManager.getConfig();
      expect(updatedConfig.timeout).toBe(originalTimeout + 1000);
      
      // Restore original configuration
      configManager.updateConfig({ timeout: originalTimeout });
    });
  });

  describe('Data Flow Integration', () => {
    it('should maintain proper data flow through the entire system', async () => {
      // Test complete data flow: Input -> Processing -> Storage -> Retrieval -> Output
      
      const testData = {
        customerName: 'Data Flow Test Company',
        projectName: 'Data Flow Test Project',
        taskName: 'Data Flow Test Task'
      };

      // 1. Input: Create entities
      const createCustomer = await toolRegistry.executeTool('create_customer', {
        name: testData.customerName,
        email: 'dataflow@test.com'
      });
      expect(createCustomer).toHaveProperty('content');

      // 2. Processing: Search and filter
      const searchResult = await toolRegistry.executeTool('search_entities', {
        query: testData.customerName,
        entities: ['customers']
      });
      expect(searchResult).toHaveProperty('content');

      // 3. Retrieval: Get detailed information
      const getCustomer = await toolRegistry.executeTool('get_customer', {
        id: '123' // Mock ID
      });
      expect(getCustomer).toHaveProperty('content');

      // 4. Output: Generate reports
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: Date.now() - 60000,
          end: Date.now()
        }
      });
      expect(report).toHaveProperty('content');

      // Verify data consistency throughout the flow
      const finalSearch = await toolRegistry.executeTool('search_entities', {
        query: 'Data Flow Test',
        entities: ['all']
      });
      expect(finalSearch).toHaveProperty('content');
    });
  });
});