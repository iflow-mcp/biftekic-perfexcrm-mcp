import { ToolRegistry } from '../ToolRegistry.js';
import { RelationshipTools } from './relationshipTools.js';

export function registerRelationshipTools(registry: ToolRegistry): void {
  const tools = RelationshipTools.getTools();
  tools.forEach(tool => {
    registry.registerTool(tool);
  });
}

export { RelationshipTools };
export * from '../../types/relationships.js';
export * from '../../utils/RelationshipManager.js';
export * from '../../utils/BulkOperationsManager.js';