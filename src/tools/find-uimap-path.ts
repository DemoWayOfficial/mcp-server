import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getApiFetch } from '../utils/request';
import { createToolExecuter } from './base';

const Name = 'find_uimap_path';

const Description = `
Find the navigation path between two URLs using an existing UIMap.
This tool uses BFS to find the shortest path from a source URL to a target URL.

Use this when you:
- Know your current page and target page
- Need step-by-step navigation instructions
- Want to verify a navigation path exists
`;

const Schema = z.object({
  uiMapId: z.string().describe('The UIMap ID to use for path finding'),
  from: z.string().describe('Source URL (current page)'),
  to: z.string().describe('Target URL (destination page)'),
});

const executer = createToolExecuter<typeof Schema.shape>(async ({ uiMapId, from, to }, extra) => {
  const $apiFetch = getApiFetch(from);
  const result = await $apiFetch(`/api/uimap/${uiMapId}/path`, {
    query: {
      from,
      to,
    },
    signal: extra.signal,
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
});

export function registerFindUIMapPath(server: McpServer) {
  server.tool(Name, Description, Schema.shape, executer);
}
