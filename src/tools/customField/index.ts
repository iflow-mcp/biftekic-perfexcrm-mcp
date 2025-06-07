import { ToolRegistry } from '../ToolRegistry.js';
import { CustomFieldTools } from './customFieldTools.js';

export function registerCustomFieldTools(registry: ToolRegistry): void {
  const tools = CustomFieldTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { CustomFieldTools };
export * from '../../types/customField.js';