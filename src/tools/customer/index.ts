import { ToolRegistry } from '../ToolRegistry.js';
import { CustomerTools } from './customerTools.js';

export function registerCustomerTools(registry: ToolRegistry): void {
  const tools = CustomerTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { CustomerTools };
export * from '../../types/customer.js';