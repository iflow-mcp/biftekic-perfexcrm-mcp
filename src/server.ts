#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ConfigurationManager } from './config/ConfigurationManager.js';
import { ToolRegistry } from './tools/ToolRegistry.js';

class PerfexMCPServer {
  private server: Server;
  private configManager: ConfigurationManager;
  private toolRegistry: ToolRegistry;

  constructor() {
    this.server = new Server(
      {
        name: 'perfexcrm-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.configManager = ConfigurationManager.getInstance();
    this.toolRegistry = ToolRegistry.getInstance();
  }

  private setupHandlers(): void {
    // Handle tool listing
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.toolRegistry.getMCPTools(),
    }));

    // Handle tool execution
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      try {
        const result = await this.toolRegistry.executeTool(name, args);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async loadTools(): Promise<void> {
    const config = this.configManager.getConfig();
    if (config.logLevel === 'debug' || config.logLevel === 'info') {
      console.error('[PerfexMCP] Loading tools...');
    }
    
    // Load customer tools
    const { registerCustomerTools } = await import('./tools/customer/index.js');
    registerCustomerTools(this.toolRegistry);

    // Load project tools
    const { registerProjectTools } = await import('./tools/project/index.js');
    registerProjectTools(this.toolRegistry);

    // Load task tools
    const { registerTaskTools } = await import('./tools/task/index.js');
    registerTaskTools(this.toolRegistry);

    // Load milestone tools
    const { registerMilestoneTools } = await import('./tools/milestone/index.js');
    registerMilestoneTools(this.toolRegistry);

    // Load custom field tools
    const { registerCustomFieldTools } = await import('./tools/customField/index.js');
    registerCustomFieldTools(this.toolRegistry);

    // Load contact tools
    const { registerContactTools } = await import('./tools/contact/index.js');
    registerContactTools(this.toolRegistry);

    // Load cache tools
    const { registerCacheTools } = await import('./tools/cache/index.js');
    registerCacheTools(this.toolRegistry);

    // Load search tools
    const { registerSearchTools } = await import('./tools/search/index.js');
    registerSearchTools(this.toolRegistry);

    // Load performance tools
    const { registerPerformanceTools } = await import('./tools/performance/index.js');
    registerPerformanceTools(this.toolRegistry);
    
    const toolCount = this.toolRegistry.getAllTools().length;
    if (config.logLevel === 'debug' || config.logLevel === 'info') {
      console.error(`[PerfexMCP] Loaded ${toolCount} tools`);
    }
  }

  public async start(): Promise<void> {
    try {
      // Validate configuration on startup
      const config = this.configManager.getConfig();
      console.error('[PerfexMCP] Starting server with configuration:');
      console.error(`[PerfexMCP] Base URL: ${config.baseUrl}`);
      console.error(`[PerfexMCP] Timeout: ${config.timeout}ms`);
      console.error(`[PerfexMCP] Retry Attempts: ${config.retryAttempts}`);
      console.error(`[PerfexMCP] Log Level: ${config.logLevel}`);
      console.error(`[PerfexMCP] Cache Enabled: ${config.cache.enabled}`);

      // Load tools
      await this.loadTools();

      // Setup request handlers
      this.setupHandlers();

      // Start the server
      const transport = new StdioServerTransport();
      await this.server.connect(transport);
      
      console.error('[PerfexMCP] Server started successfully');
    } catch (error) {
      console.error('[PerfexMCP] Failed to start server:', error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new PerfexMCPServer();
server.start().catch((error) => {
  console.error('[PerfexMCP] Fatal error:', error);
  process.exit(1);
});