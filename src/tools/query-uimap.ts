import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getApiFetch } from '../utils/request';
import { createToolExecuter } from './base';

const Name = 'query_uimap';

const Description = `
Query UIMap to get the best action plan for completing a task on a specific domain.
This tool returns a structured action plan including:
1. Primary approach: Direct navigation to target page with actions
2. Fallback approach: Step-by-step navigation from entry point

Use this when you need to:
- Navigate to a specific page on a website
- Perform a task like "add a DNS record" or "create a new project"
- Understand the navigation structure of a website
`;

const Schema = z.object({
  domain: z.string().describe('The domain to query (e.g., "dash.cloudflare.com")'),
  task: z.string().describe('The task description (e.g., "add a DNS A record")'),
  uiMapId: z.string().optional().describe('Optional: specific UIMap ID to use (if not provided, best available map will be selected)'),
});

const executer = createToolExecuter<typeof Schema.shape>(async ({ domain, task, uiMapId }, extra) => {
  // Use admin API endpoint
  const $apiFetch = getApiFetch(`https://${domain}`);
  const result = await $apiFetch('/api/uimap/query', {
    method: 'POST',
    body: {
      domain,
      task,
      uiMapId,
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

export function registerQueryUIMap(server: McpServer) {
  server.tool(Name, Description, Schema.shape, executer);
}
