import { ToolRegistry, PerfexTool } from '../../src/tools/ToolRegistry';

describe('ToolRegistry', () => {
  let registry: ToolRegistry;

  beforeEach(() => {
    ToolRegistry.resetInstance();
    registry = ToolRegistry.getInstance();
  });

  afterEach(() => {
    ToolRegistry.resetInstance();
  });

  const createMockTool = (name: string): PerfexTool => ({
    name,
    description: `Mock ${name} tool`,
    inputSchema: {
      type: 'object',
      properties: {},
    },
    handler: jest.fn().mockResolvedValue({ success: true }),
  });

  describe('Tool Registration', () => {
    it('should register a tool successfully', () => {
      const tool = createMockTool('test-tool');
      registry.registerTool(tool);

      expect(registry.hasTool('test-tool')).toBe(true);
      expect(registry.getTool('test-tool')).toBe(tool);
    });

    it('should throw error when registering duplicate tool names', () => {
      const tool1 = createMockTool('duplicate-tool');
      const tool2 = createMockTool('duplicate-tool');

      registry.registerTool(tool1);
      expect(() => registry.registerTool(tool2)).toThrow(
        "Tool with name 'duplicate-tool' is already registered"
      );
    });

    it('should register multiple tools with different names', () => {
      const tool1 = createMockTool('tool-1');
      const tool2 = createMockTool('tool-2');
      const tool3 = createMockTool('tool-3');

      registry.registerTool(tool1);
      registry.registerTool(tool2);
      registry.registerTool(tool3);

      expect(registry.getAllTools()).toHaveLength(3);
      expect(registry.getToolNames()).toEqual(['tool-1', 'tool-2', 'tool-3']);
    });
  });

  describe('Tool Retrieval', () => {
    it('should retrieve a registered tool by name', () => {
      const tool = createMockTool('get-tool');
      registry.registerTool(tool);

      const retrieved = registry.getTool('get-tool');
      expect(retrieved).toBe(tool);
    });

    it('should return undefined for non-existent tool', () => {
      expect(registry.getTool('non-existent')).toBeUndefined();
    });

    it('should check if a tool exists', () => {
      const tool = createMockTool('exists-tool');
      registry.registerTool(tool);

      expect(registry.hasTool('exists-tool')).toBe(true);
      expect(registry.hasTool('not-exists')).toBe(false);
    });

    it('should get all registered tools', () => {
      const tool1 = createMockTool('all-1');
      const tool2 = createMockTool('all-2');

      registry.registerTool(tool1);
      registry.registerTool(tool2);

      const allTools = registry.getAllTools();
      expect(allTools).toHaveLength(2);
      expect(allTools).toContain(tool1);
      expect(allTools).toContain(tool2);
    });
  });

  describe('Tool Execution', () => {
    it('should execute a registered tool', async () => {
      const mockHandler = jest.fn().mockResolvedValue({ result: 'success' });
      const tool: PerfexTool = {
        name: 'execute-tool',
        description: 'Test execution',
        inputSchema: { type: 'object', properties: {} },
        handler: mockHandler,
      };

      registry.registerTool(tool);
      const result = await registry.executeTool('execute-tool', { param: 'value' });

      expect(mockHandler).toHaveBeenCalledWith({ param: 'value' });
      expect(result).toEqual({ result: 'success' });
    });

    it('should throw error when executing non-existent tool', async () => {
      await expect(registry.executeTool('non-existent', {})).rejects.toThrow(
        "Tool 'non-existent' not found in registry"
      );
    });
  });

  describe('Tool Management', () => {
    it('should unregister a tool', () => {
      const tool = createMockTool('unregister-tool');
      registry.registerTool(tool);

      expect(registry.hasTool('unregister-tool')).toBe(true);
      expect(registry.unregisterTool('unregister-tool')).toBe(true);
      expect(registry.hasTool('unregister-tool')).toBe(false);
    });

    it('should return false when unregistering non-existent tool', () => {
      expect(registry.unregisterTool('non-existent')).toBe(false);
    });

    it('should clear all tools', () => {
      registry.registerTool(createMockTool('clear-1'));
      registry.registerTool(createMockTool('clear-2'));
      registry.registerTool(createMockTool('clear-3'));

      expect(registry.getAllTools()).toHaveLength(3);
      registry.clear();
      expect(registry.getAllTools()).toHaveLength(0);
    });
  });

  describe('MCP Compatibility', () => {
    it('should return MCP-compatible tool format', () => {
      const tool = createMockTool('mcp-tool');
      registry.registerTool(tool);

      const mcpTools = registry.getMCPTools();
      expect(mcpTools).toHaveLength(1);
      expect(mcpTools[0]).toEqual({
        name: 'mcp-tool',
        description: 'Mock mcp-tool tool',
        inputSchema: { type: 'object', properties: {} },
      });
      // Handler should be excluded
      expect((mcpTools[0] as any).handler).toBeUndefined();
    });
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = ToolRegistry.getInstance();
      const instance2 = ToolRegistry.getInstance();

      expect(instance1).toBe(instance2);
    });

    it('should maintain state across getInstance calls', () => {
      const tool = createMockTool('singleton-tool');
      ToolRegistry.getInstance().registerTool(tool);

      const newInstance = ToolRegistry.getInstance();
      expect(newInstance.hasTool('singleton-tool')).toBe(true);
    });
  });
});