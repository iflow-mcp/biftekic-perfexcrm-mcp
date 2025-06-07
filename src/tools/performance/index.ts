/**
 * Performance monitoring tools exports
 */

import { ToolRegistry, PerfexTool } from '../ToolRegistry.js';
import { performanceTools, handlePerformanceTool, performanceExamples } from './performanceTools.js';

export { performanceTools, handlePerformanceTool, performanceExamples };

export function registerPerformanceTools(registry: ToolRegistry): void {
  performanceTools.forEach(tool => {
    const perfexTool: PerfexTool = {
      ...tool,
      handler: async (args: any) => handlePerformanceTool(tool.name, args)
    };
    registry.registerTool(perfexTool);
  });
}