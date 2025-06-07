import { ToolRegistry } from '../ToolRegistry.js';
import { ProjectTools } from './projectTools.js';

export function registerProjectTools(registry: ToolRegistry): void {
  const tools = ProjectTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { ProjectTools };
export * from '../../types/project.js';