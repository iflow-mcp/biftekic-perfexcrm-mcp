import { ToolRegistry } from '../ToolRegistry.js';
import { TaskTools } from './taskTools.js';

export function registerTaskTools(registry: ToolRegistry): void {
  const tools = TaskTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { TaskTools };
export * from '../../types/task.js';