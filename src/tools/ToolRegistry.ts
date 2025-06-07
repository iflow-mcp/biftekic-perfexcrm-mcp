import { Tool } from '@modelcontextprotocol/sdk/types.js';

export interface PerfexTool extends Tool {
  handler: (args: any) => Promise<any>;
}

export class ToolRegistry {
  private static instance: ToolRegistry;
  private tools: Map<string, PerfexTool>;

  private constructor() {
    this.tools = new Map();
  }

  public static getInstance(): ToolRegistry {
    if (!ToolRegistry.instance) {
      ToolRegistry.instance = new ToolRegistry();
    }
    return ToolRegistry.instance;
  }

  public registerTool(tool: PerfexTool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool with name '${tool.name}' is already registered`);
    }
    this.tools.set(tool.name, tool);
  }

  public getTool(name: string): PerfexTool | undefined {
    return this.tools.get(name);
  }

  public getAllTools(): PerfexTool[] {
    return Array.from(this.tools.values());
  }

  public getToolNames(): string[] {
    return Array.from(this.tools.keys());
  }

  public hasTool(name: string): boolean {
    return this.tools.has(name);
  }

  public unregisterTool(name: string): boolean {
    return this.tools.delete(name);
  }

  public clear(): void {
    this.tools.clear();
  }

  // Get tools as MCP-compatible format
  public getMCPTools(): Tool[] {
    return this.getAllTools().map(({ handler, ...tool }) => tool);
  }

  // Execute a tool by name
  public async executeTool(name: string, args: any): Promise<any> {
    const tool = this.getTool(name);
    if (!tool) {
      throw new Error(`Tool '${name}' not found in registry`);
    }
    return tool.handler(args);
  }

  // Reset singleton for testing
  public static resetInstance(): void {
    ToolRegistry.instance = null as any;
  }
}