import { ToolRegistry } from '../ToolRegistry.js';
import { ContactTools } from './contactTools.js';

export function registerContactTools(registry: ToolRegistry): void {
  const tools = ContactTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { ContactTools };
export * from '../../types/contact.js';