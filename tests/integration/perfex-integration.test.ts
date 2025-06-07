// Set up environment before any imports
process.env.PERFEX_API_BASE_URL = 'https://uredno.com';
process.env.PERFEX_API_TOKEN = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiQmlmdGVrIiwibmFtZSI6IlBhdmxpYyIsIkFQSV9USU1FIjoxNzQ4MTk4MTQ2fQ.Dl5h15iF-MftdoZ2X5OoyeCwwatw3MOClLOwb-L_DJY';
process.env.PERFEX_LOG_LEVEL = 'debug';
process.env.PERFEX_TIMEOUT = '30000';

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { ConfigurationManager } from '../../src/config/ConfigurationManager.js';
import { PerfexHttpClient } from '../../src/clients/PerfexHttpClient.js';
import { CustomerTools } from '../../src/tools/customer/customerTools.js';
import { ContactTools } from '../../src/tools/contact/contactTools.js';
import { ProjectTools } from '../../src/tools/project/projectTools.js';
import { MilestoneTools } from '../../src/tools/milestone/milestoneTools.js';
import { TaskTools } from '../../src/tools/task/taskTools.js';
// import { CustomFieldTools } from '../../src/tools/customField/customFieldTools.js';

/**
 * Integration Tests with Real PerfexCRM Server (uredno.com)
 * 
 * This test suite validates our MCP implementation against a real PerfexCRM server
 * using the Biftek account at https://uredno.com
 * 
 * Test Scenario: Complete chemical analysis project workflow
 */
describe('PerfexCRM Integration Tests - uredno.com', () => {
  let httpClient: PerfexHttpClient;
  let testData: {
    customer?: any;
    contacts?: any[];
    project?: any;
    milestones?: any[];
    tasks?: any[];
    customFields?: any[];
  } = {};

  beforeAll(async () => {
    // Initialize HTTP client for tests
    httpClient = PerfexHttpClient.getInstance();
    
    console.log('🚀 Starting PerfexCRM Integration Tests');
    console.log('📍 Server: https://uredno.com');
    console.log('👤 User: Biftek/Pavlic');
  });

  afterAll(async () => {
    console.log('🧹 Cleaning up test data...');
    
    // Cleanup in reverse order to respect dependencies
    try {
      // Delete tasks first
      if (testData.tasks?.length) {
        const taskTools = TaskTools.getTools(httpClient);
        const deleteTool = taskTools.find(t => t.name === 'perfex_delete_task');
        
        for (const task of testData.tasks) {
          if (task.id) {
            try {
              await deleteTool?.handler({ id: parseInt(task.id) });
              console.log(`✅ Deleted test task: ${task.name}`);
            } catch (error) {
              console.log(`⚠️ Could not delete task ${task.name}: ${error}`);
            }
          }
        }
      }

      // Delete milestones
      if (testData.milestones?.length) {
        const milestoneTools = MilestoneTools.getTools(httpClient);
        const deleteTool = milestoneTools.find(t => t.name === 'perfex_delete_milestone');
        
        for (const milestone of testData.milestones) {
          if (milestone.id) {
            try {
              await deleteTool?.handler({ id: parseInt(milestone.id) });
              console.log(`✅ Deleted test milestone: ${milestone.name}`);
            } catch (error) {
              console.log(`⚠️ Could not delete milestone ${milestone.name}: ${error}`);
            }
          }
        }
      }

      // Delete project
      if (testData.project?.id) {
        const projectTools = ProjectTools.getTools(httpClient);
        const deleteTool = projectTools.find(t => t.name === 'perfex_delete_project');
        
        try {
          await deleteTool?.handler({ id: parseInt(testData.project.id) });
          console.log(`✅ Deleted test project: ${testData.project.name}`);
        } catch (error) {
          console.log(`⚠️ Could not delete project: ${error}`);
        }
      }

      // Delete contacts
      if (testData.contacts?.length) {
        const contactTools = ContactTools.getTools(httpClient);
        const deleteTool = contactTools.find(t => t.name === 'perfex_delete_contact');
        
        for (const contact of testData.contacts) {
          if (contact.id) {
            try {
              await deleteTool?.handler({ id: parseInt(contact.id) });
              console.log(`✅ Deleted test contact: ${contact.firstname} ${contact.lastname}`);
            } catch (error) {
              console.log(`⚠️ Could not delete contact: ${error}`);
            }
          }
        }
      }

      // Delete customer last
      if (testData.customer?.userid) {
        const customerTools = CustomerTools.getTools(httpClient);
        const deleteTool = customerTools.find(t => t.name === 'perfex_delete_customer');
        
        try {
          await deleteTool?.handler({ id: testData.customer.userid });
          console.log(`✅ Deleted test customer: ${testData.customer.company}`);
        } catch (error) {
          console.log(`⚠️ Could not delete customer: ${error}`);
        }
      }

      console.log('🏁 Integration test cleanup completed');
    } catch (error) {
      console.log('⚠️ Some cleanup operations failed:', error);
    }
  });

  describe('Environment Setup and Validation', () => {
    it('should connect to uredno.com PerfexCRM server', async () => {
      // Test basic connectivity with a simple API call
      try {
        const customerTools = CustomerTools.getTools(httpClient);
        const listTool = customerTools.find(t => t.name === 'perfex_list_customers');
        
        const result = await listTool?.handler({ page: 1, limit: 1 });
        
        expect(result).toBeDefined();
        expect(result.status).toBe(true);
        console.log('✅ Successfully connected to uredno.com PerfexCRM');
        console.log(`📊 Server response time: ${Date.now()}ms`);
      } catch (error) {
        console.error('❌ Failed to connect to PerfexCRM server:', error);
        throw error;
      }
    }, 30000);

    it('should validate API token authentication', async () => {
      const config = ConfigurationManager.getInstance();
      expect(config.getConfig().authToken).toBeTruthy();
      expect(config.getConfig().baseUrl).toBe('https://uredno.com/api');
      console.log('✅ API token and base URL configured correctly');
      console.log(`🔑 Token: ${config.getConfig().authToken.substring(0, 20)}...`);
      console.log(`🌐 Full API URL: ${config.getConfig().baseUrl}`);
    });
  });

  describe('Customer and Contact Integration', () => {
    it('should create test customer "Biftek Chemicals Ltd."', async () => {
      const customerTools = CustomerTools.getTools(httpClient);
      const createTool = customerTools.find(t => t.name === 'perfex_create_customer');
      
      const customerData = {
        company: 'Biftek Chemicals Ltd. (Test)',
        address: '123 Chemical Street',
        city: 'Zagreb',
        country: 191, // Croatia
        phonenumber: '+385-1-234-5678',
        website: 'https://biftek-chemicals.test'
      };

      const result = await createTool?.handler(customerData);
      
      console.log('🔍 Customer creation result:', JSON.stringify(result, null, 2));
      
      // Customer tools use StandardResponse format with 'success' field
      expect(result.success).toBe(true);
      
      // For now, let's skip the data check and see if we get customer ID from listing
      if (!result.data) {
        console.log('⚠️ No data in create response, will search for created customer');
        
        // List customers to find the one we just created
        const listTool = CustomerTools.getTools(httpClient).find(t => t.name === 'perfex_list_customers');
        const listResult = await listTool?.handler({ limit: 50 });
        
        console.log('📋 Listed customers:', JSON.stringify(listResult, null, 2));
        
        // Find our test customer by company name
        const ourCustomer = listResult.data?.find((c: any) => c.company?.includes('Biftek Chemicals Ltd.'));
        if (ourCustomer) {
          testData.customer = ourCustomer;
          console.log(`✅ Found created customer with ID: ${testData.customer.userid}`);
        }
      } else {
        testData.customer = result.data;
        console.log(`✅ Created test customer with ID: ${testData.customer.userid}`);
      }
      
      expect(testData.customer).toBeDefined();
      console.log(`🏢 Company: ${testData.customer.company}`);
    }, 30000);

    it('should create primary contact "Pavlic Test" with email permissions', async () => {
      expect(testData.customer?.userid).toBeDefined();
      
      const contactTools = ContactTools.getTools(httpClient);
      const createTool = contactTools.find(t => t.name === 'perfex_create_contact');
      
      const contactData = {
        customer_id: parseInt(testData.customer.userid),
        firstname: 'Pavlic',
        lastname: 'Test',
        email: 'pavlic.test@biftek-chemicals.test',
        title: 'CEO',
        is_primary: 'on',
        permissions: [1, 2, 3, 6], // Invoices, Estimates, Contracts, Projects
        invoice_emails: 'invoice_emails',
        estimate_emails: 'estimate_emails',
        project_emails: 'project_emails'
      };

      console.log('🔍 Contact data being sent:', JSON.stringify(contactData, null, 2));

      const result = await createTool?.handler(contactData);
      
      console.log('🔍 Primary contact creation result:', JSON.stringify(result, null, 2));
      
      expect(result.status).toBe(true);
      expect(result.data).toBeDefined();
      
      if (!testData.contacts) testData.contacts = [];
      testData.contacts.push(result.data);
      console.log(`✅ Created primary contact: ${contactData.firstname} ${contactData.lastname}`);
      console.log(`📧 Email: ${contactData.email}`);
      console.log(`🔑 Permissions: ${contactData.permissions.join(', ')}`);
    }, 30000);

    it('should create secondary contact "Lab Manager" with project permissions', async () => {
      expect(testData.customer?.userid).toBeDefined();
      
      const contactTools = ContactTools.getTools(httpClient);
      const createTool = contactTools.find(t => t.name === 'perfex_create_contact');
      
      const contactData = {
        customer_id: parseInt(testData.customer.userid),
        firstname: 'Lab',
        lastname: 'Manager',
        email: 'lab.manager@biftek-chemicals.test',
        title: 'Laboratory Manager',
        is_primary: 'off',
        permissions: [6], // Projects only
        project_emails: 'project_emails'
      };

      const result = await createTool?.handler(contactData);
      
      expect(result.status).toBe(true);
      expect(result.data).toBeDefined();
      
      testData.contacts?.push(result.data);
      console.log(`✅ Created secondary contact: ${contactData.firstname} ${contactData.lastname}`);
      console.log(`📧 Email: ${contactData.email}`);
      console.log(`🔑 Permissions: ${contactData.permissions.join(', ')}`);
    }, 30000);

    it('should verify customer-contact relationships', async () => {
      expect(testData.customer?.userid).toBeDefined();
      expect(testData.contacts?.length).toBe(2);
      
      const contactTools = ContactTools.getTools(httpClient);
      const listTool = contactTools.find(t => t.name === 'perfex_list_contacts');
      
      const result = await listTool?.handler({ 
        customer_id: parseInt(testData.customer.userid) 
      });
      
      expect(result.status).toBe(true);
      expect(result.data.length).toBe(2);
      
      const primaryContact = result.data.find((c: any) => c.is_primary === '1');
      const secondaryContact = result.data.find((c: any) => c.is_primary === '0');
      
      expect(primaryContact).toBeDefined();
      expect(secondaryContact).toBeDefined();
      expect(primaryContact.firstname).toBe('Pavlic');
      expect(secondaryContact.firstname).toBe('Lab');
      
      console.log('✅ Customer-contact relationships verified');
      console.log(`👤 Primary: ${primaryContact.firstname} ${primaryContact.lastname}`);
      console.log(`👤 Secondary: ${secondaryContact.firstname} ${secondaryContact.lastname}`);
    }, 30000);
  });

  describe('Project and Milestone Integration', () => {
    it('should create project "Chemical Analysis System"', async () => {
      expect(testData.customer?.userid).toBeDefined();
      
      const projectTools = ProjectTools.getTools(httpClient);
      const createTool = projectTools.find(t => t.name === 'perfex_create_project');
      
      const projectData = {
        name: 'Chemical Analysis System (Test)',
        description: 'Development of automated chemical analysis system for laboratory testing',
        clientid: parseInt(testData.customer.userid),
        start_date: '2025-01-15',
        deadline: '2025-06-30',
        status: 2, // In Progress
        billing_type: 1 // Fixed Rate
      };

      const result = await createTool?.handler(projectData);
      
      console.log('🔍 Project creation result:', JSON.stringify(result, null, 2));
      
      expect(result.status).toBe(true);
      
      // Project creation doesn't return project data, need to search for it
      if (!result.data || !result.data.id) {
        console.log('⚠️ No project data in create response, will search for created project');
        
        // List projects to find the one we just created
        const listTool = ProjectTools.getTools(httpClient).find(t => t.name === 'perfex_list_projects');
        const listResult = await listTool?.handler({ limit: 50 });
        
        console.log('📋 Listed projects (first few):', JSON.stringify(listResult?.data?.slice(0, 3), null, 2));
        
        // Find our test project by name
        const ourProject = listResult?.data?.find((p: any) => p.name?.includes('Chemical Analysis System'));
        if (ourProject) {
          testData.project = ourProject;
          console.log(`✅ Found created project with ID: ${testData.project.id}`);
        }
      } else {
        testData.project = result.data;
        console.log(`✅ Created test project with ID: ${testData.project.id}`);
      }
      
      expect(testData.project).toBeDefined();
      console.log(`📋 Name: ${testData.project.name}`);
      console.log(`👤 Customer: ${testData.customer.company}`);
      console.log(`📅 Timeline: ${projectData.start_date} - ${projectData.deadline}`);
    }, 30000);

    it('should create milestone "Planning Phase"', async () => {
      expect(testData.project?.id).toBeDefined();
      
      const milestoneTools = MilestoneTools.getTools(httpClient);
      const createTool = milestoneTools.find(t => t.name === 'perfex_create_milestone');
      
      const milestoneData = {
        name: 'Planning Phase',
        description: 'Initial planning and requirements gathering for chemical analysis system',
        due_date: '2025-02-15',
        project_id: parseInt(testData.project.id),
        milestone_order: 1
      };

      const result = await createTool?.handler(milestoneData);
      
      expect(result.status).toBe(true);
      expect(result.data).toBeDefined();
      
      if (!testData.milestones) testData.milestones = [];
      testData.milestones.push(result.data);
      console.log(`✅ Created milestone: ${milestoneData.name}`);
      console.log(`📅 Due date: ${milestoneData.due_date}`);
      console.log(`📊 Order: ${milestoneData.milestone_order}`);
    }, 30000);

    it('should create milestone "Development Phase"', async () => {
      expect(testData.project?.id).toBeDefined();
      
      const milestoneTools = MilestoneTools.getTools(httpClient);
      const createTool = milestoneTools.find(t => t.name === 'perfex_create_milestone');
      
      const milestoneData = {
        name: 'Development Phase',
        description: 'System development and implementation of chemical analysis features',
        due_date: '2025-05-15',
        project_id: parseInt(testData.project.id),
        milestone_order: 2
      };

      const result = await createTool?.handler(milestoneData);
      
      expect(result.status).toBe(true);
      expect(result.data).toBeDefined();
      
      testData.milestones?.push(result.data);
      console.log(`✅ Created milestone: ${milestoneData.name}`);
      console.log(`📅 Due date: ${milestoneData.due_date}`);
      console.log(`📊 Order: ${milestoneData.milestone_order}`);
    }, 30000);

    it('should create milestone "Testing Phase"', async () => {
      expect(testData.project?.id).toBeDefined();
      
      const milestoneTools = MilestoneTools.getTools(httpClient);
      const createTool = milestoneTools.find(t => t.name === 'perfex_create_milestone');
      
      const milestoneData = {
        name: 'Testing Phase',
        description: 'Testing and quality assurance of the chemical analysis system',
        due_date: '2025-06-15',
        project_id: parseInt(testData.project.id),
        milestone_order: 3
      };

      const result = await createTool?.handler(milestoneData);
      
      expect(result.status).toBe(true);
      expect(result.data).toBeDefined();
      
      testData.milestones?.push(result.data);
      console.log(`✅ Created milestone: ${milestoneData.name}`);
      console.log(`📅 Due date: ${milestoneData.due_date}`);
      console.log(`📊 Order: ${milestoneData.milestone_order}`);
    }, 30000);

    it('should verify project-milestone relationships', async () => {
      expect(testData.project?.id).toBeDefined();
      expect(testData.milestones?.length).toBe(3);
      
      const milestoneTools = MilestoneTools.getTools(httpClient);
      const listTool = milestoneTools.find(t => t.name === 'perfex_list_milestones');
      
      const result = await listTool?.handler({ 
        project_id: parseInt(testData.project.id) 
      });
      
      expect(result.status).toBe(true);
      expect(result.data.length).toBe(3);
      
      // Verify ordering
      const sortedMilestones = result.data.sort((a: any, b: any) => 
        parseInt(a.milestone_order) - parseInt(b.milestone_order)
      );
      
      expect(sortedMilestones[0].name).toContain('Planning');
      expect(sortedMilestones[1].name).toContain('Development');
      expect(sortedMilestones[2].name).toContain('Testing');
      
      console.log('✅ Project-milestone relationships verified');
      console.log(`📋 Project: ${testData.project.name}`);
      console.log(`🎯 Milestones: ${result.data.length} created in correct order`);
    }, 30000);
  });
}); // Integration test suite