import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getApiFetch } from '../utils/request';
import { createToolExecuter } from './base';

const Name = 'report_uimap_feedback';

const Description = `
Report feedback about Uimap path execution results.
This helps improve Uimap quality by tracking which paths work and which don't.

Use this tool after executing a path to:
- Report successful execution (improves map score)
- Report failed execution with details (helps identify issues)

The feedback will be used to:
1. Calculate Uimap scores
2. Rank maps by reliability
3. Identify outdated or broken paths
`;

const Schema = z.object({
  url: z.string().describe('DemoWay app URL (e.g., "https://app.demoway.com")'),
  uimapId: z.string().describe('The Uimap ID that was used'),
  task: z.string().describe('The task that was attempted'),
  success: z.boolean().describe('Whether the execution was successful'),
  failedAtStep: z.number().optional().describe('If failed, which step number failed (1-based)'),
  failReason: z.string().optional().describe('If failed, description of what went wrong'),
});

const executer = createToolExecuter<typeof Schema.shape>(async ({ url, uimapId, task, success, failedAtStep, failReason }, extra) => {
  const $apiFetch = getApiFetch(url);
  const result = await $apiFetch('/api/uimap/feedback', {
    method: 'POST',
    body: {
      uimapId,
      task,
      success,
      failedAtStep,
      failReason,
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

export function registerReportUimapFeedback(server: McpServer) {
  server.tool(Name, Description, Schema.shape, executer);
}
