/**
 * Realistic Data Scenarios Integration Tests
 * Tests the system with realistic business scenarios and data patterns
 */

import { jest } from '@jest/globals';
import { ToolRegistry } from '../../src/tools/ToolRegistry.js';
import { PerformanceMonitor } from '../../src/utils/performance/PerformanceMonitor.js';

// Import all tool registration functions
import { registerCustomerTools } from '../../src/tools/customer/index.js';
import { registerProjectTools } from '../../src/tools/project/index.js';
import { registerTaskTools } from '../../src/tools/task/index.js';
import { registerMilestoneTools } from '../../src/tools/milestone/index.js';
import { registerContactTools } from '../../src/tools/contact/index.js';
import { registerCustomFieldTools } from '../../src/tools/customField/index.js';
import { registerSearchTools } from '../../src/tools/search/index.js';
import { registerPerformanceTools } from '../../src/tools/performance/index.js';

describe('Realistic Data Scenarios Integration Tests', () => {
  let toolRegistry: ToolRegistry;
  let performanceMonitor: PerformanceMonitor;

  // Realistic test data scenarios
  const realisticCompanies = [
    {
      name: 'TechnoSoft Solutions Inc.',
      email: 'contact@technosoft.com',
      phone: '+1-555-0123',
      address: '1234 Innovation Drive',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      country: 'United States',
      website: 'https://technosoft.com',
      industry: 'Software Development',
      employees: 150,
      annual_revenue: 2500000
    },
    {
      name: 'Global Manufacturing Corp',
      email: 'info@globalmanufacturing.com',
      phone: '+1-555-0456',
      address: '5678 Industrial Boulevard',
      city: 'Detroit',
      state: 'MI',
      zip: '48201',
      country: 'United States',
      website: 'https://globalmanufacturing.com',
      industry: 'Manufacturing',
      employees: 500,
      annual_revenue: 15000000
    },
    {
      name: 'Creative Design Studio Ltd',
      email: 'hello@creativedesign.co.uk',
      phone: '+44-20-7946-0958',
      address: '123 Regent Street',
      city: 'London',
      state: 'England',
      zip: 'W1B 4HA',
      country: 'United Kingdom',
      website: 'https://creativedesign.co.uk',
      industry: 'Design & Marketing',
      employees: 25,
      annual_revenue: 800000
    },
    {
      name: 'DataFlow Analytics GmbH',
      email: 'kontakt@dataflow.de',
      phone: '+49-30-12345678',
      address: 'Unter den Linden 1',
      city: 'Berlin',
      state: 'Berlin',
      zip: '10117',
      country: 'Germany',
      website: 'https://dataflow.de',
      industry: 'Data Analytics',
      employees: 75,
      annual_revenue: 1200000
    },
    {
      name: 'NextGen Startup Hub',
      email: 'team@nextgenstartup.com',
      phone: '+1-555-0789',
      address: '999 Startup Lane',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      country: 'United States',
      website: 'https://nextgenstartup.com',
      industry: 'Technology Incubator',
      employees: 12,
      annual_revenue: 300000
    }
  ];

  const realisticProjects = [
    {
      customer_company: 'TechnoSoft Solutions Inc.',
      name: 'Enterprise CRM System Overhaul',
      description: 'Complete redesign and implementation of customer relationship management system with modern UI/UX, advanced analytics, and integration capabilities.',
      start_date: '2024-01-15',
      deadline: '2024-08-30',
      project_value: 450000,
      status: 'in_progress',
      priority: '1',
      billing_type: 'fixed_rate'
    },
    {
      customer_company: 'Global Manufacturing Corp',
      name: 'Supply Chain Optimization Platform',
      description: 'Development of AI-powered supply chain management platform to optimize inventory, reduce costs, and improve delivery times.',
      start_date: '2024-02-01',
      deadline: '2024-12-15',
      project_value: 750000,
      status: 'planning',
      priority: '1',
      billing_type: 'hourly_rate'
    },
    {
      customer_company: 'Creative Design Studio Ltd',
      name: 'Brand Identity Refresh Campaign',
      description: 'Complete brand identity redesign including logo, website, marketing materials, and brand guidelines for digital transformation.',
      start_date: '2024-03-01',
      deadline: '2024-06-30',
      project_value: 85000,
      status: 'in_progress',
      priority: '2',
      billing_type: 'fixed_rate'
    },
    {
      customer_company: 'DataFlow Analytics GmbH',
      name: 'Real-time Analytics Dashboard',
      description: 'Custom analytics dashboard with real-time data processing, advanced visualizations, and automated reporting capabilities.',
      start_date: '2024-01-10',
      deadline: '2024-07-15',
      project_value: 320000,
      status: 'in_progress',
      priority: '1',
      billing_type: 'milestone_based'
    },
    {
      customer_company: 'NextGen Startup Hub',
      name: 'MVP Development Program',
      description: 'Rapid prototyping and MVP development services for multiple startup companies in the incubator program.',
      start_date: '2024-02-15',
      deadline: '2024-11-30',
      project_value: 180000,
      status: 'planning',
      priority: '2',
      billing_type: 'hourly_rate'
    }
  ];

  const realisticTasks = [
    // Tasks for Enterprise CRM System Overhaul
    {
      project_name: 'Enterprise CRM System Overhaul',
      name: 'Requirements Gathering and Analysis',
      description: 'Conduct stakeholder interviews, analyze current system, and document detailed requirements.',
      priority: '1',
      status: 'completed',
      start_date: '2024-01-15',
      due_date: '2024-02-15',
      estimated_hours: 120,
      billable: true
    },
    {
      project_name: 'Enterprise CRM System Overhaul',
      name: 'Database Architecture Design',
      description: 'Design scalable database architecture to support 10x growth in data volume.',
      priority: '1',
      status: 'in_progress',
      start_date: '2024-02-16',
      due_date: '2024-03-15',
      estimated_hours: 80,
      billable: true
    },
    {
      project_name: 'Enterprise CRM System Overhaul',
      name: 'API Development - Customer Module',
      description: 'Develop RESTful APIs for customer management with authentication and rate limiting.',
      priority: '1',
      status: 'pending',
      start_date: '2024-03-16',
      due_date: '2024-04-30',
      estimated_hours: 160,
      billable: true
    },
    // Tasks for Supply Chain Optimization Platform
    {
      project_name: 'Supply Chain Optimization Platform',
      name: 'AI Model Research and Development',
      description: 'Research and develop machine learning models for demand forecasting and inventory optimization.',
      priority: '1',
      status: 'planning',
      start_date: '2024-02-01',
      due_date: '2024-05-01',
      estimated_hours: 240,
      billable: true
    },
    {
      project_name: 'Supply Chain Optimization Platform',
      name: 'Legacy System Integration Planning',
      description: 'Analyze existing ERP systems and plan integration strategy with minimal disruption.',
      priority: '2',
      status: 'pending',
      start_date: '2024-02-15',
      due_date: '2024-04-15',
      estimated_hours: 100,
      billable: true
    },
    // Tasks for Brand Identity Refresh Campaign
    {
      project_name: 'Brand Identity Refresh Campaign',
      name: 'Market Research and Competitor Analysis',
      description: 'Comprehensive market research and analysis of competitor brand positioning.',
      priority: '1',
      status: 'completed',
      start_date: '2024-03-01',
      due_date: '2024-03-20',
      estimated_hours: 60,
      billable: true
    },
    {
      project_name: 'Brand Identity Refresh Campaign',
      name: 'Logo Design Concepts',
      description: 'Create multiple logo design concepts with variations and style guidelines.',
      priority: '1',
      status: 'in_progress',
      start_date: '2024-03-21',
      due_date: '2024-04-15',
      estimated_hours: 80,
      billable: true
    }
  ];

  beforeAll(async () => {
    // Reset singletons
    ToolRegistry.resetInstance();
    (PerformanceMonitor as any).instance = null;

    // Setup performance monitoring
    performanceMonitor = PerformanceMonitor.getInstance({
      enabled: true,
      collectRequestMetrics: true,
      sampleRate: 100
    });

    // Setup tool registry
    toolRegistry = ToolRegistry.getInstance();
    
    // Register all tools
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
  });

  describe('Business Workflow Scenarios', () => {
    it('should handle complete client onboarding workflow', async () => {
      const startTime = Date.now();
      const profilerId = performanceMonitor.startProfiling('client_onboarding_workflow');

      try {
        // Scenario: New client "TechnoSoft Solutions" comes in
        const client = realisticCompanies[0];

        // 1. Initial client search to check for duplicates
        const duplicateCheck = await toolRegistry.executeTool('search_entities', {
          query: client.name,
          entities: ['customers'],
          limit: 5
        });

        expect(duplicateCheck).toHaveProperty('content');
        const searchResults = JSON.parse(duplicateCheck.content[0].text);
        expect(searchResults).toHaveProperty('results');

        // 2. Create new customer record
        const customerResult = await toolRegistry.executeTool('create_customer', {
          name: client.name,
          email: client.email,
          phone: client.phone,
          address: client.address,
          city: client.city,
          state: client.state,
          zip: client.zip,
          country: client.country,
          website: client.website
        });

        expect(customerResult).toHaveProperty('content');

        // 3. Add primary contact
        const contactResult = await toolRegistry.executeTool('create_contact', {
          customer_id: '123', // Mock customer ID
          firstname: 'Sarah',
          lastname: 'Johnson',
          email: 'sarah.johnson@technosoft.com',
          position: 'CTO',
          phone: '+1-555-0123',
          is_primary: true
        });

        expect(contactResult).toHaveProperty('content');

        // 4. Set up custom fields for industry-specific data
        const customFieldResult = await toolRegistry.executeTool('create_custom_field', {
          fieldto: 'customers',
          name: 'Industry Sector',
          type: 'select',
          options: ['Software Development', 'Manufacturing', 'Healthcare', 'Finance', 'Retail']
        });

        expect(customFieldResult).toHaveProperty('content');

        // 5. Create initial project
        const projectData = realisticProjects[0];
        const projectResult = await toolRegistry.executeTool('create_project', {
          name: projectData.name,
          customer_id: '123',
          description: projectData.description,
          start_date: projectData.start_date,
          deadline: projectData.deadline,
          project_value: projectData.project_value,
          status: projectData.status,
          priority: projectData.priority
        });

        expect(projectResult).toHaveProperty('content');

        // 6. Search across all related entities
        const relationshipSearch = await toolRegistry.executeTool('search_relationships', {
          sourceEntity: 'customers',
          sourceId: '123',
          targetEntity: 'projects'
        });

        expect(relationshipSearch).toHaveProperty('content');

        // 7. Generate initial performance baseline
        const performanceReport = await toolRegistry.executeTool('generate_performance_report', {
          timeRange: {
            start: startTime,
            end: Date.now()
          }
        });

        expect(performanceReport).toHaveProperty('content');

      } finally {
        const profileResult = performanceMonitor.stopProfiling(profilerId);
        expect(profileResult.duration).toBeGreaterThan(0);
      }
    });

    it('should handle project management lifecycle', async () => {
      // Scenario: Managing a complex software development project
      const project = realisticProjects[0];
      const projectTasks = realisticTasks.filter(task => 
        task.project_name === project.name
      );

      // 1. Create project milestones
      const milestones = [
        {
          project_id: '456',
          name: 'Requirements Phase Complete',
          description: 'All requirements gathered and approved by stakeholders',
          due_date: '2024-02-15',
          milestone_order: 1
        },
        {
          project_id: '456',
          name: 'System Architecture Approved',
          description: 'Technical architecture reviewed and approved',
          due_date: '2024-03-15',
          milestone_order: 2
        },
        {
          project_id: '456',
          name: 'MVP Development Complete',
          description: 'Minimum viable product ready for testing',
          due_date: '2024-06-30',
          milestone_order: 3
        }
      ];

      for (const milestone of milestones) {
        const milestoneResult = await toolRegistry.executeTool('create_milestone', milestone);
        expect(milestoneResult).toHaveProperty('content');
      }

      // 2. Create detailed tasks
      for (const taskData of projectTasks) {
        const taskResult = await toolRegistry.executeTool('create_task', {
          name: taskData.name,
          project_id: '456',
          description: taskData.description,
          priority: taskData.priority,
          status: taskData.status,
          start_date: taskData.start_date,
          due_date: taskData.due_date,
          billable: taskData.billable
        });

        expect(taskResult).toHaveProperty('content');
      }

      // 3. Search for project progress
      const progressSearch = await toolRegistry.executeTool('search_entities', {
        entities: ['tasks', 'milestones'],
        filters: {
          operator: 'and',
          conditions: [
            { field: 'project_id', operator: 'eq', value: '456' },
            { field: 'status', operator: 'in', value: ['in_progress', 'completed'] }
          ]
        },
        sort: [{ field: 'due_date', direction: 'asc' }]
      });

      expect(progressSearch).toHaveProperty('content');

      // 4. Get project analytics
      const projectAnalytics = await toolRegistry.executeTool('search_natural_language', {
        query: 'tasks in Enterprise CRM project with high priority due this month'
      });

      expect(projectAnalytics).toHaveProperty('content');
    });

    it('should handle multi-client portfolio management', async () => {
      // Scenario: Agency managing multiple clients and projects simultaneously
      
      const startTime = Date.now();

      // 1. Create multiple clients
      for (const [index, company] of realisticCompanies.entries()) {
        const customerResult = await toolRegistry.executeTool('create_customer', {
          name: company.name,
          email: company.email,
          phone: company.phone,
          address: company.address,
          city: company.city,
          state: company.state,
          country: company.country,
          website: company.website
        });

        expect(customerResult).toHaveProperty('content');

        // Add realistic delay and track performance
        performanceMonitor.recordRequest({
          id: `customer_creation_${index}`,
          method: 'POST',
          endpoint: '/api/customers',
          startTime: Date.now() - 150,
          endTime: Date.now(),
          duration: 150,
          success: true,
          tags: { workflow: 'portfolio_management', client: company.name }
        });
      }

      // 2. Create projects for each client
      for (const [index, project] of realisticProjects.entries()) {
        const projectResult = await toolRegistry.executeTool('create_project', {
          name: project.name,
          customer_id: `${index + 100}`, // Mock IDs
          description: project.description,
          start_date: project.start_date,
          deadline: project.deadline,
          project_value: project.project_value,
          status: project.status,
          priority: project.priority
        });

        expect(projectResult).toHaveProperty('content');
      }

      // 3. Portfolio overview search
      const portfolioOverview = await toolRegistry.executeTool('search_entities', {
        entities: ['customers', 'projects'],
        filters: {
          operator: 'and',
          conditions: [
            { field: 'status', operator: 'eq', value: 'in_progress' }
          ]
        },
        includeRelated: true,
        facets: ['status', 'priority', 'country']
      });

      expect(portfolioOverview).toHaveProperty('content');
      const portfolioData = JSON.parse(portfolioOverview.content[0].text);
      expect(portfolioData).toHaveProperty('facets');

      // 4. Financial analysis search
      const financialAnalysis = await toolRegistry.executeTool('search_natural_language', {
        query: 'projects with value greater than 500000 ordered by deadline'
      });

      expect(financialAnalysis).toHaveProperty('content');

      // 5. Resource allocation analysis
      const resourceAnalysis = await toolRegistry.executeTool('search_entities', {
        entities: ['tasks'],
        filters: {
          operator: 'and',
          conditions: [
            { field: 'status', operator: 'in', value: ['in_progress', 'pending'] },
            { field: 'priority', operator: 'eq', value: '1' }
          ]
        },
        sort: [{ field: 'due_date', direction: 'asc' }],
        limit: 20
      });

      expect(resourceAnalysis).toHaveProperty('content');

      // 6. Generate portfolio performance report
      const portfolioReport = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: startTime,
          end: Date.now()
        },
        includeRecommendations: true
      });

      expect(portfolioReport).toHaveProperty('content');
    });
  });

  describe('Real-world Data Patterns', () => {
    it('should handle varying data quality and formats', async () => {
      // Test with realistic data inconsistencies
      
      const inconsistentData = [
        {
          // Clean, complete data
          name: 'Perfect Data Corp',
          email: 'contact@perfectdata.com',
          phone: '+1-555-0123',
          country: 'United States'
        },
        {
          // Missing optional fields
          name: 'Minimal Info LLC',
          email: 'info@minimal.com'
          // Missing phone, address, etc.
        },
        {
          // International formatting
          name: 'Européen Société SARL',
          email: 'contact@europeen.fr',
          phone: '+33 1 42 86 83 26',
          country: 'France'
        },
        {
          // Legacy format data
          name: 'LEGACY_SYSTEM_IMPORT_CO',
          email: 'ADMIN@LEGACY-SYSTEM.COM',
          phone: '5551234567', // No formatting
          country: 'USA' // Non-standard country code
        }
      ];

      for (const [index, data] of inconsistentData.entries()) {
        const result = await toolRegistry.executeTool('create_customer', data);
        expect(result).toHaveProperty('content');

        // Should handle all formats gracefully
        performanceMonitor.recordRequest({
          id: `data_quality_${index}`,
          method: 'POST',
          endpoint: '/api/customers',
          startTime: Date.now() - 100,
          endTime: Date.now(),
          duration: 100,
          success: true,
          tags: { data_quality: 'mixed', pattern: ['clean', 'minimal', 'international', 'legacy'][index] }
        });
      }

      // Search should handle all data formats
      const qualitySearch = await toolRegistry.executeTool('search_entities', {
        query: 'Corp LLC SARL CO',
        entities: ['customers'],
        highlight: true
      });

      expect(qualitySearch).toHaveProperty('content');
    });

    it('should handle high-volume realistic search patterns', async () => {
      // Simulate realistic search patterns from business users
      
      const realisticSearchQueries = [
        // Executive searches
        'customers with annual revenue greater than 1 million',
        'high priority projects due this quarter',
        'overdue tasks assigned to development team',
        
        // Sales team searches
        'prospects in California with software industry',
        'customers without active projects',
        'contacts with CTO or CEO title',
        
        // Project manager searches
        'tasks completed this week',
        'projects over budget by 20 percent',
        'milestones due next month',
        
        // Support team searches
        'customers with recent support tickets',
        'projects with status on hold',
        'contacts who haven\'t responded in 30 days',
        
        // Finance team searches
        'invoices pending payment over 30 days',
        'projects with hourly billing rate',
        'customers with credit limit exceeded'
      ];

      const searchResults = [];
      for (const [index, query] of realisticSearchQueries.entries()) {
        const startTime = Date.now();
        
        const searchResult = await toolRegistry.executeTool('search_natural_language', {
          query,
          limit: 10
        });

        const duration = Date.now() - startTime;
        
        expect(searchResult).toHaveProperty('content');
        searchResults.push({
          query,
          duration,
          success: true
        });

        // Track search performance
        performanceMonitor.recordRequest({
          id: `realistic_search_${index}`,
          method: 'GET',
          endpoint: '/api/search',
          startTime: startTime,
          endTime: Date.now(),
          duration,
          success: true,
          tags: { 
            search_type: 'natural_language',
            user_role: ['executive', 'sales', 'project_manager', 'support', 'finance'][Math.floor(index / 3)]
          }
        });
      }

      // Analyze search performance patterns
      const avgSearchTime = searchResults.reduce((sum, result) => sum + result.duration, 0) / searchResults.length;
      expect(avgSearchTime).toBeLessThan(5000); // Should be under 5 seconds on average

      // Most searches should succeed
      const successRate = searchResults.filter(r => r.success).length / searchResults.length;
      expect(successRate).toBeGreaterThan(0.8); // At least 80% success rate
    });

    it('should handle realistic business rule scenarios', async () => {
      // Test complex business scenarios with realistic constraints
      
      // Scenario 1: Project budget and timeline management
      const budgetProject = {
        name: 'Budget-Constrained E-commerce Platform',
        customer_id: '789',
        description: 'E-commerce platform with strict budget and timeline constraints',
        start_date: '2024-04-01',
        deadline: '2024-09-30',
        project_value: 125000,
        budget_hours: 800,
        hourly_rate: 150
      };

      const projectResult = await toolRegistry.executeTool('create_project', budgetProject);
      expect(projectResult).toHaveProperty('content');

      // Create tasks that test budget constraints
      const budgetTasks = [
        {
          name: 'UI/UX Design Phase',
          project_id: '789',
          estimated_hours: 120,
          priority: '1',
          status: 'in_progress'
        },
        {
          name: 'Backend Development',
          project_id: '789',
          estimated_hours: 300,
          priority: '1',
          status: 'pending'
        },
        {
          name: 'Frontend Development',
          project_id: '789',
          estimated_hours: 280,
          priority: '1',
          status: 'pending'
        },
        {
          name: 'Testing and QA',
          project_id: '789',
          estimated_hours: 100,
          priority: '2',
          status: 'pending'
        }
      ];

      for (const task of budgetTasks) {
        const taskResult = await toolRegistry.executeTool('create_task', task);
        expect(taskResult).toHaveProperty('content');
      }

      // Search for budget analysis
      const budgetAnalysis = await toolRegistry.executeTool('search_entities', {
        entities: ['tasks'],
        filters: {
          operator: 'and',
          conditions: [
            { field: 'project_id', operator: 'eq', value: '789' }
          ]
        },
        facets: ['status', 'priority']
      });

      expect(budgetAnalysis).toHaveProperty('content');

      // Scenario 2: Multi-stakeholder approval workflow
      const approvalContacts = [
        {
          customer_id: '789',
          firstname: 'Alice',
          lastname: 'Chen',
          email: 'alice.chen@client.com',
          position: 'Product Manager',
          is_primary: true
        },
        {
          customer_id: '789',
          firstname: 'Bob',
          lastname: 'Williams',
          email: 'bob.williams@client.com',
          position: 'Technical Director',
          is_primary: false
        },
        {
          customer_id: '789',
          firstname: 'Carol',
          lastname: 'Davis',
          email: 'carol.davis@client.com',
          position: 'Finance Manager',
          is_primary: false
        }
      ];

      for (const contact of approvalContacts) {
        const contactResult = await toolRegistry.executeTool('create_contact', contact);
        expect(contactResult).toHaveProperty('content');
      }

      // Search for stakeholder communication
      const stakeholderSearch = await toolRegistry.executeTool('search_relationships', {
        sourceEntity: 'customers',
        sourceId: '789',
        targetEntity: 'contacts'
      });

      expect(stakeholderSearch).toHaveProperty('content');
    });
  });

  describe('Performance Under Realistic Load', () => {
    it('should maintain performance with realistic data volumes', async () => {
      const startTime = Date.now();
      const operations = [];

      // Simulate a busy day of operations
      const dailyOperations = [
        // Morning: Customer management
        ...Array.from({ length: 5 }, (_, i) => ({
          tool: 'create_customer',
          args: { name: `Morning Client ${i}`, email: `client${i}@morning.com` },
          expectedDuration: 200
        })),
        
        // Mid-morning: Project creation
        ...Array.from({ length: 8 }, (_, i) => ({
          tool: 'create_project',
          args: { name: `Project ${i}`, customer_id: `${100 + i}`, description: 'Daily project creation' },
          expectedDuration: 250
        })),
        
        // Midday: Heavy search activity
        ...Array.from({ length: 15 }, (_, i) => ({
          tool: 'search_entities',
          args: { query: `search query ${i}`, entities: ['customers', 'projects'] },
          expectedDuration: 150
        })),
        
        // Afternoon: Task management
        ...Array.from({ length: 12 }, (_, i) => ({
          tool: 'create_task',
          args: { name: `Afternoon Task ${i}`, project_id: `${200 + i}`, description: 'Task created in afternoon rush' },
          expectedDuration: 180
        })),
        
        // Evening: Reporting and analysis
        ...Array.from({ length: 3 }, (_, i) => ({
          tool: 'search_natural_language',
          args: { query: `projects completed this week ${i}` },
          expectedDuration: 300
        }))
      ];

      // Execute operations with realistic timing
      for (const [index, operation] of dailyOperations.entries()) {
        const operationStart = Date.now();
        
        try {
          const result = await toolRegistry.executeTool(operation.tool, operation.args);
          expect(result).toHaveProperty('content');
          
          const actualDuration = Date.now() - operationStart;
          operations.push({
            tool: operation.tool,
            duration: actualDuration,
            expected: operation.expectedDuration,
            success: true
          });

          // Record for performance monitoring
          performanceMonitor.recordRequest({
            id: `daily_ops_${index}`,
            method: 'POST',
            endpoint: `/tools/${operation.tool}`,
            startTime: operationStart,
            endTime: Date.now(),
            duration: actualDuration,
            success: true,
            tags: { 
              workload: 'realistic_daily',
              time_period: index < 5 ? 'morning' : index < 13 ? 'midday' : index < 25 ? 'afternoon' : 'evening'
            }
          });

        } catch (error) {
          operations.push({
            tool: operation.tool,
            duration: Date.now() - operationStart,
            expected: operation.expectedDuration,
            success: false,
            error: error
          });
        }

        // Add realistic delay between operations
        await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
      }

      // Analyze performance results
      const successfulOps = operations.filter(op => op.success);
      const totalSuccessRate = successfulOps.length / operations.length;
      
      expect(totalSuccessRate).toBeGreaterThan(0.8); // At least 80% success rate

      const avgDuration = successfulOps.reduce((sum, op) => sum + op.duration, 0) / successfulOps.length;
      expect(avgDuration).toBeLessThan(2000); // Average under 2 seconds

      // Generate comprehensive performance report
      const comprehensiveReport = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: startTime,
          end: Date.now()
        },
        includeRecommendations: true
      });

      expect(comprehensiveReport).toHaveProperty('content');
      const reportData = JSON.parse(comprehensiveReport.content[0].text);
      
      // Should have captured all operations
      expect(reportData.requests.total).toBeGreaterThanOrEqual(dailyOperations.length);
      
      // Should provide meaningful recommendations
      expect(Array.isArray(reportData.recommendations)).toBe(true);
    });

    it('should handle realistic concurrent user scenarios', async () => {
      // Simulate multiple users working simultaneously
      
      const userScenarios = [
        // User 1: Sales rep entering new leads
        {
          name: 'sales_rep_1',
          operations: Array.from({ length: 3 }, (_, i) => ({
            tool: 'create_customer',
            args: { name: `Lead ${i} from Sales Rep 1`, email: `lead${i}@salesrep1.com` }
          }))
        },
        
        // User 2: Project manager updating tasks
        {
          name: 'project_manager_1',
          operations: Array.from({ length: 4 }, (_, i) => ({
            tool: 'create_task',
            args: { name: `PM Task ${i}`, project_id: '500', description: 'Task from project manager' }
          }))
        },
        
        // User 3: Executive running searches and reports
        {
          name: 'executive_1',
          operations: [
            { tool: 'search_natural_language', args: { query: 'high value customers this quarter' } },
            { tool: 'search_entities', args: { entities: ['projects'], filters: { operator: 'and', conditions: [{ field: 'status', operator: 'eq', value: 'in_progress' }] } } },
            { tool: 'generate_performance_report', args: { timeRange: { start: Date.now() - 86400000, end: Date.now() } } }
          ]
        },
        
        // User 4: Support team member searching
        {
          name: 'support_1',
          operations: Array.from({ length: 5 }, (_, i) => ({
            tool: 'search_entities',
            args: { query: `support query ${i}`, entities: ['customers', 'contacts'] }
          }))
        }
      ];

      // Execute all user scenarios concurrently
      const concurrentPromises = userScenarios.map(async (user) => {
        const userResults = [];
        
        for (const [opIndex, operation] of user.operations.entries()) {
          const opStart = Date.now();
          try {
            const result = await toolRegistry.executeTool(operation.tool, operation.args);
            const duration = Date.now() - opStart;
            
            userResults.push({
              user: user.name,
              operation: operation.tool,
              duration,
              success: true
            });

            // Track per-user metrics
            performanceMonitor.recordRequest({
              id: `concurrent_${user.name}_${opIndex}`,
              method: 'POST',
              endpoint: `/tools/${operation.tool}`,
              startTime: opStart,
              endTime: Date.now(),
              duration,
              success: true,
              tags: { user: user.name, scenario: 'concurrent_users' }
            });

          } catch (error) {
            userResults.push({
              user: user.name,
              operation: operation.tool,
              duration: Date.now() - opStart,
              success: false,
              error
            });
          }
        }
        
        return userResults;
      });

      const allResults = await Promise.all(concurrentPromises);
      const flatResults = allResults.flat();

      // Analyze concurrent performance
      const successfulConcurrent = flatResults.filter(r => r.success);
      const concurrentSuccessRate = successfulConcurrent.length / flatResults.length;
      
      expect(concurrentSuccessRate).toBeGreaterThan(0.7); // At least 70% success under concurrent load
      
      // Check that no user was completely blocked
      userScenarios.forEach(user => {
        const userResults = flatResults.filter(r => r.user === user.name);
        const userSuccessCount = userResults.filter(r => r.success).length;
        expect(userSuccessCount).toBeGreaterThan(0); // Each user should have some successful operations
      });
    });
  });
});