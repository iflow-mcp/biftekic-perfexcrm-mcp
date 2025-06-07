/**
 * Search tools module exports
 */

export { searchTools, handleSearchTool, searchExamples } from './searchTools.js';
export { SearchEngine } from '../../utils/search/SearchEngine.js';
export { SearchQueryBuilder, search } from '../../utils/search/SearchQueryBuilder.js';
export { SearchQueryParser } from '../../utils/search/SearchQueryParser.js';

// Re-export search types for convenience
export {
  SearchQuery,
  SearchResponse,
  SearchResult,
  SearchOperator,
  LogicalOperator,
  SortDirection,
  SearchableEntity,
  ISearchEngine,
  ISearchQueryBuilder,
  FILTER_PRESETS
} from '../../types/search.js';

import { ToolRegistry } from '../ToolRegistry.js';
import { searchTools, handleSearchTool } from './searchTools.js';

export function registerSearchTools(registry: ToolRegistry): void {
  for (const tool of searchTools) {
    registry.registerTool({
      ...tool,
      handler: async (args) => handleSearchTool(tool.name, args)
    });
  }
}