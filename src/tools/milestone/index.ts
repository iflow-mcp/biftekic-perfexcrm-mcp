import { ToolRegistry } from '../ToolRegistry.js';
import { MilestoneTools } from './milestoneTools.js';

export function registerMilestoneTools(registry: ToolRegistry): void {
  const tools = MilestoneTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { MilestoneTools };
export * from '../../types/milestone.js';