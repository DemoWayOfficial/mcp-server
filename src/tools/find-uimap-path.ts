import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getApiFetch } from '../utils/request';
import { createToolExecuter } from './base';

const Name = 'find_uimap_path';

const Description = `
Find the shortest navigation path between two URLs using an existing Uimap.

Use this when you:
- Know your current page and target page
- Need step-by-step navigation instructions
- Want to verify a navigation path exists
`;

const Schema = z.object({
  url: z.string().describe('DemoWay app URL (e.g., "https://app.demoway.com")'),
  uimapId: z.string().describe('The Uimap ID to use for path finding'),
  from: z.string().describe('Source URL (current page)'),
  to: z.string().describe('Target URL (destination page)'),
});

const executer = createToolExecuter<typeof Schema.shape>(async ({ url, uimapId, from, to }, extra) => {
  const $apiFetch = getApiFetch(url);
  const result = await $apiFetch(`/api/uimap/${uimapId}/path`, {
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
        text: JSON.stringify(result),
      },
    ],
  };
});

export function registerFindUimapPath(server: McpServer) {
  server.tool(Name, Description, Schema.shape, executer);
}
